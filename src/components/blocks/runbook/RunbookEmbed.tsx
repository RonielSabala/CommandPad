import { isSectionFolded, opensSection } from "@/blocks";
import { CssClass, SEMIBOLD_ICON_CLASS } from "@/common/constants/css";
import { AppMode, BlockType, EmbeddedRunbookStatus } from "@/common/enums";
import type { Block, BlockOfType, RunbookBlock } from "@/common/types";
import "@/components/blocks/BlocksList.css";
import "@/components/blocks/note/NoteText.css";
import { Spinner } from "@/components/common/Spinner";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { RunbookIcon } from "@/components/icons";
import { PROVIDER_NAME } from "@/components/modals/cloud/cloudProviders";
import { MessageSlot, splitAtSlot, useTranslation } from "@/i18n";
import { EMPTY_BLOCKS, useStore, useStoreActions } from "@/store/store";
import {
  getBlockOutline,
  sectionsHiding,
  visibleBlocks,
} from "@/utils/blockOutline";
import { embedScopeId } from "@/utils/embeddedRunbook";
import { isFilledImage } from "@/utils/image";
import { classNames } from "@/utils/string";
import {
  useCallback,
  useMemo,
  type ComponentType,
  type ReactNode,
} from "react";
import {
  ArrowRepeat,
  BoxArrowInRight,
  BoxArrowUpRight,
  ShieldExclamation,
} from "react-bootstrap-icons";

import type { HeadingFoldState } from "../note/HeadingFold";
import { EmbedScopeContext } from "./embedContext";
import {
  EmbeddedCommand,
  EmbeddedDivider,
  EmbeddedImage,
  EmbeddedNote,
  type EmbeddedBlockProps,
} from "./EmbeddedBlockViews";
import "./RunbookEmbed.css";
import {
  useEmbeddedRunbook,
  type EmbeddedRunbookState,
} from "./useEmbeddedRunbook";

const EMBEDDED_VIEWS: {
  [T in BlockType]: ComponentType<EmbeddedBlockProps<BlockOfType<T>>>;
} = {
  [BlockType.COMMAND]: EmbeddedCommand,
  [BlockType.NOTE]: EmbeddedNote,
  [BlockType.IMAGE]: EmbeddedImage,
  [BlockType.RUNBOOK]: NestedRunbook,
  [BlockType.DIVIDER]: EmbeddedDivider,
};

interface NoticeProps {
  children: ReactNode;
  error?: boolean;
}

export function EmbedNotice({ children, error }: NoticeProps) {
  return (
    <div className={classNames("runbook-embed-notice", error && "is-error")}>
      {children}
    </div>
  );
}

export function EmbedUnlock({ embed }: { embed: EmbeddedRunbookState }) {
  const t = useTranslation();
  const { unlockEmbeddedRunbook } = useStoreActions();

  const { source } = embed;
  if (!source || !embed.locked) {
    return null;
  }

  return (
    <button
      className={classNames(
        "runbook-embed-unlock",
        CssClass.BTN,
        CssClass.BTN_FLAT_ICON,
      )}
      onClick={() => void unlockEmbeddedRunbook(source)}
      aria-label={t.runbookBlock.unlock}
      {...tooltip(t.runbookBlock.unlock)}
    >
      <ShieldExclamation className={CssClass.ICON_MD} />
    </button>
  );
}

export function EmbedActions({ embed }: { embed: EmbeddedRunbookState }) {
  const t = useTranslation();
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const { openEmbeddedRunbook, refreshEmbeddedRunbook } = useStoreActions();

  const { source } = embed;
  if (!source) {
    return null;
  }

  const canOpen = !!source.local || !!embed.content;
  return (
    <>
      {canOpen && (
        <button
          className={classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON)}
          onClick={() => void openEmbeddedRunbook(source)}
          aria-label={t.runbookBlock.open}
          {...tooltip(t.runbookBlock.open)}
        >
          <BoxArrowUpRight className={CssClass.ICON_MD} />
        </button>
      )}

      {!readMode && !embed.isOpen && !embed.circular && !embed.tooDeep && (
        <button
          className={classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON)}
          onClick={() => void refreshEmbeddedRunbook(source)}
          disabled={embed.refreshing}
          aria-label={t.runbookBlock.refresh}
          {...tooltip(t.runbookBlock.refresh)}
        >
          {embed.refreshing ? (
            <Spinner />
          ) : (
            <ArrowRepeat className={CssClass.ICON_MD} />
          )}
        </button>
      )}
    </>
  );
}

interface BodyProps {
  block: RunbookBlock;
  embed: EmbeddedRunbookState;
  readOnly?: boolean;
  children: ReactNode;
}

export function EmbedBody({
  block,
  embed,
  readOnly = false,
  children,
}: BodyProps) {
  const t = useTranslation();
  const { source } = embed;
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const { signInForEmbeddedRunbooks } = useStoreActions();

  if (!source) {
    const label = block.label.trim();
    if (!block.cloud && label) {
      const [before, after] = splitAtSlot(
        t.runbookBlock.unresolvedLabel,
        MessageSlot.LABEL,
      );

      return (
        <EmbedNotice error>
          <span className={CssClass.NOTE_CODE_NEUTRAL}>
            {before}
            <code className={CssClass.NOTE_CODE}>{label}</code>
            {after}
          </span>
        </EmbedNotice>
      );
    }

    return (
      <EmbedNotice>
        {readMode || readOnly
          ? t.runbookBlock.noSource
          : block.cloud
            ? t.runbookBlock.emptyPath
            : t.runbookBlock.emptyLabel}
      </EmbedNotice>
    );
  }

  if (embed.circular) {
    return <EmbedNotice>{t.runbookBlock.circular}</EmbedNotice>;
  }
  if (embed.tooDeep) {
    return <EmbedNotice>{t.runbookBlock.tooDeep}</EmbedNotice>;
  }
  if (embed.content) {
    return children;
  }

  const provider = source.cloud?.provider;
  switch (embed.status) {
    case EmbeddedRunbookStatus.SIGNED_OUT:
      return (
        provider && (
          <EmbedNotice>
            {t.runbookBlock.signedOut(PROVIDER_NAME[provider])}

            <button
              className={CssClass.BTN}
              onClick={() => void signInForEmbeddedRunbooks(provider)}
            >
              <BoxArrowInRight className={CssClass.ICON_MD} />
              {t.runbookBlock.signIn}
            </button>
          </EmbedNotice>
        )
      );

    case EmbeddedRunbookStatus.MISSING:
      return <EmbedNotice error>{t.runbookBlock.missing}</EmbedNotice>;

    case EmbeddedRunbookStatus.ERROR:
      return <EmbedNotice error>{t.runbookBlock.error}</EmbedNotice>;

    default:
      return (
        <EmbedNotice>
          <Spinner />
          {t.runbookBlock.loading}
        </EmbedNotice>
      );
  }
}

export function EmbeddedBlocks({
  embed,
  scopeId,
}: {
  embed: EmbeddedRunbookState;
  scopeId: string;
}) {
  const t = useTranslation();
  const blocks = embed.content?.blocks ?? EMPTY_BLOCKS;
  const { source, variables, locked } = embed;

  const folds = useStore((state) => state.embeddedSectionFolds);
  const { setEmbeddedSectionFolded } = useStoreActions();

  const isFolded = useCallback(
    (child: Block) =>
      opensSection(child) &&
      (folds[embedScopeId(scopeId, child.id)] ?? isSectionFolded(child)),
    [folds, scopeId],
  );

  const outline = useMemo(
    () => getBlockOutline(blocks, isFolded),
    [blocks, isFolded],
  );
  const shown = useMemo(
    () => visibleBlocks(blocks, outline),
    [blocks, outline],
  );

  const scope = useMemo(
    () => (source ? { source, variables, locked } : null),
    [source, variables, locked],
  );
  const images = useMemo(
    () =>
      blocks.filter(isFilledImage).map((image) => ({
        ...image,
        id: embedScopeId(scopeId, image.id),
        hiddenBy: [...sectionsHiding(blocks, [image.id], isFolded)].map((id) =>
          embedScopeId(scopeId, id),
        ),
      })),
    [blocks, isFolded, scopeId],
  );

  const foldOf = (child: Block): HeadingFoldState | undefined => {
    const size = outline.sizes.get(child.id);
    if (!size) {
      return undefined;
    }

    const folded = isFolded(child);
    return {
      size,
      folded,
      onToggle: () =>
        setEmbeddedSectionFolded(embedScopeId(scopeId, child.id), !folded),
    };
  };

  if (blocks.length === 0) {
    return <EmbedNotice>{t.runbookBlock.empty}</EmbedNotice>;
  }

  return (
    <EmbedScopeContext.Provider value={scope}>
      <div className={classNames(CssClass.BLOCKS_LIST, "runbook-embed-blocks")}>
        {shown.map((child) => {
          const View = EMBEDDED_VIEWS[child.type] as ComponentType<
            EmbeddedBlockProps<Block>
          >;

          return (
            <View
              key={child.id}
              block={child}
              variableMap={embed.variableMap}
              secretKeys={embed.secretKeys}
              scopeId={embedScopeId(scopeId, child.id)}
              trail={embed.nestedTrail}
              images={images}
              fold={foldOf(child)}
            />
          );
        })}
      </div>
    </EmbedScopeContext.Provider>
  );
}

function NestedRunbook({
  block,
  variableMap,
  secretKeys,
  scopeId,
  trail,
}: EmbeddedBlockProps<RunbookBlock>) {
  const embed = useEmbeddedRunbook(block, { variableMap, secretKeys }, trail);

  return (
    <div className="runbook-embed">
      <div className="runbook-embed-header">
        <RunbookIcon
          className={classNames("runbook-embed-icon", SEMIBOLD_ICON_CLASS)}
        />
        <div className={CssClass.RUNBOOK_EMBED_ACTIONS}>
          <EmbedUnlock embed={embed} />
          <EmbedActions embed={embed} />
        </div>
      </div>

      <EmbedBody block={block} embed={embed} readOnly>
        <EmbeddedBlocks embed={embed} scopeId={scopeId} />
      </EmbedBody>
    </div>
  );
}
