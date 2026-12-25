import { TabUnresolvedConfig } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import {
  AppMode,
  BlockType,
  RevealTone,
  UnresolvedCause,
} from "@/common/enums";
import type { Block, Tab } from "@/common/types";
import { VariableSyntax } from "@/common/variableSyntax";
import { FramedSection } from "@/components/common/FramedSection";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { BlockLinks } from "@/components/common/tooltip/BlockLinks";
import type { RichTooltipControls } from "@/components/common/tooltip/richTooltip";
import {
  PLAIN_TOOLTIP_LINK,
  titleName,
} from "@/components/common/tooltip/tooltip";
import { VariableSourceName } from "@/components/common/VariableSourceName";
import {
  LazyVariableTooltipEditor,
  loadVariableTooltipEditor,
  preloadVariableTooltipEditor,
} from "@/components/variables/lazyVariableTooltipEditor";
import { VariablesViewContext } from "@/components/variables/variablesViewContext";
import { getBlockUnresolvedParts } from "@/hooks/useTabUnresolved";
import { MessageSlot, splitAtSlots, useTranslation } from "@/i18n";
import { getActiveTab, useStore, useStoreActions } from "@/store/store";
import { isEmbedBlockUnresolved } from "@/utils/embeddedRunbook";
import {
  getTabSecretKeys,
  getTabVariableMap,
  getVariableKey,
  sourceKey,
  sourceParam,
  type UnresolvedPart,
} from "@/utils/resolution";
import { abbreviate, classNames } from "@/utils/string";
import { isString } from "@/utils/typeGuards";
import { useContext, useMemo, useState } from "react";
import { BoxArrowUpRight } from "react-bootstrap-icons";

import "./TabUnresolvedTooltip.css";

const CAUSE_ORDER = Object.values(UnresolvedCause);

const SUMMARY_SLOTS = [MessageSlot.PROBLEMS, MessageSlot.BLOCKS] as const;
type SummarySlot = (typeof SUMMARY_SLOTS)[number];

const EDITABLE_CAUSES: ReadonlySet<UnresolvedCause> = new Set([
  UnresolvedCause.EMPTY,
  UnresolvedCause.BLANK,
]);

interface Problem {
  cause: UnresolvedCause;
  label: string;
  shortLabel: string;
  key?: string;
  blocks: { block: Block; number: number }[];
}

function partLabel(part: UnresolvedPart): string {
  return part.cause === UnresolvedCause.FAILED ? part.text : part.source;
}

/**
 * A blank's label gives up its key first, so the param it names stays
 * readable.
 */
function shortenLabel(cause: UnresolvedCause, label: string): string {
  const { MIN_KEY_LENGTH, MAX_LABEL_LENGTH } = TabUnresolvedConfig;
  const param =
    cause === UnresolvedCause.BLANK ? sourceParam(label) : undefined;

  if (param === undefined) {
    return abbreviate(label, MAX_LABEL_LENGTH);
  }

  const separator = VariableSyntax.PARAM_SEPARATOR;
  const tail =
    separator +
    abbreviate(param, MAX_LABEL_LENGTH - MIN_KEY_LENGTH - separator.length);

  return (
    abbreviate(sourceKey(label), MAX_LABEL_LENGTH - Array.from(tail).length) +
    tail
  );
}

interface Props {
  tab: Tab;
  tip: RichTooltipControls;
  /** Lists only this block's problems. */
  blockId?: string;
}

export function TabUnresolvedTooltip({ tab, tip, blockId }: Props) {
  const t = useTranslation();
  const { hide } = tip;
  const tabs = useStore((state) => state.tabs);
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const isActive = useStore((state) => getActiveTab(state)?.id === tab.id);
  const libraryFolders = useStore((state) => state.libraryFolders);
  const libraryRunbooks = useStore((state) => state.libraryRunbooks);
  const embeddedRunbooks = useStore((state) => state.embeddedRunbooks);
  const { switchTab, revealVariable, defineVariable } = useStoreActions();

  // Only a panel that can show the variables view reveals one
  const canGoTo = useContext(VariablesViewContext);

  const variableMap = getTabVariableMap(tab.variables);
  const secretKeys = getTabSecretKeys(tab.variables);

  const { groups, problemCount, blockCount } = useMemo(() => {
    const found = new Map<string, Problem>();
    const byCause = new Map<UnresolvedCause, Problem[]>();
    const embedLookup = {
      libraryFolders,
      libraryRunbooks,
      embeddedRunbooks,
      tabs,
    };
    let blockCount = 0;

    const report = (
      block: Block,
      number: number,
      cause: UnresolvedCause,
      label: string,
      key?: string,
    ) => {
      const id = `${cause}\n${label}`;
      let problem = found.get(id);

      if (!problem) {
        problem = {
          cause,
          label,
          shortLabel: shortenLabel(cause, label),
          key,
          blocks: [],
        };
        found.set(id, problem);

        const group = byCause.get(cause) ?? [];
        byCause.set(cause, group);
        group.push(problem);
      }

      // A block breaking twice on the same thing is listed once
      if (problem.blocks.at(-1)?.block !== block) {
        problem.blocks.push({ block, number });
      }
    };

    tab.blocks.forEach((block, index) => {
      if (blockId !== undefined && block.id !== blockId) {
        return;
      }

      const number = index + 1;
      const parts = getBlockUnresolvedParts(
        block,
        variableMap,
        secretKeys,
        embedLookup,
      );

      for (const part of parts) {
        report(
          block,
          number,
          part.cause,
          partLabel(part),
          sourceKey(part.source) || undefined,
        );
      }

      const missing =
        block.type === BlockType.RUNBOOK &&
        isEmbedBlockUnresolved(block, embedLookup, embeddedRunbooks);

      if (missing) {
        report(
          block,
          number,
          UnresolvedCause.MISSING_RUNBOOK,
          block.cloud?.path || block.label,
        );
      }

      if (parts.length > 0 || missing) {
        blockCount += 1;
      }
    });

    const groups = [...byCause].sort(
      ([a], [b]) => CAUSE_ORDER.indexOf(a) - CAUSE_ORDER.indexOf(b),
    );

    return { groups, problemCount: found.size, blockCount };
  }, [
    tab.blocks,
    blockId,
    variableMap,
    secretKeys,
    libraryFolders,
    libraryRunbooks,
    embeddedRunbooks,
    tabs,
  ]);

  const variableIds = useMemo(
    () =>
      new Map(
        tab.variables.map((variable) => [
          getVariableKey(variable),
          variable.id,
        ]),
      ),
    [tab.variables],
  );

  // Pinned while editing
  const [editing, setEditing] = useState<{ id: string; key: string }>();
  const edited = tip.pinned ? editing : undefined;

  const goToVariable = (variableId: string) => {
    hide();
    switchTab(tab.id);
    revealVariable(variableId, RevealTone.UNRESOLVED);
  };

  const edit = (id: string, key: string) => {
    tip.pin();
    void loadVariableTooltipEditor().then(() => setEditing({ id, key }));
  };

  const action = ({ cause, key }: Problem) => {
    if (!key) {
      return null;
    }

    if (cause === UnresolvedCause.UNDEFINED) {
      return (
        !readMode && (
          <button
            type={ButtonType.BUTTON}
            className={PLAIN_TOOLTIP_LINK}
            title={t.tabs.defineVariableTitle(titleName(key))}
            onPointerEnter={preloadVariableTooltipEditor}
            onFocus={preloadVariableTooltipEditor}
            onClick={() => {
              const variableId = defineVariable(tab.id, key);
              if (!variableId) {
                return;
              }

              if (isActive) {
                edit(variableId, key);
              } else {
                goToVariable(variableId);
              }
            }}
          >
            {t.tabs.defineVariable}
          </button>
        )
      );
    }

    const variableId = variableIds.get(key);
    return (
      variableId && (
        <>
          {isActive && EDITABLE_CAUSES.has(cause) && (
            <button
              type={ButtonType.BUTTON}
              className={PLAIN_TOOLTIP_LINK}
              title={
                readMode
                  ? t.command.editValueTitle(titleName(key))
                  : t.command.editVariableTitle(titleName(key))
              }
              onPointerEnter={preloadVariableTooltipEditor}
              onFocus={preloadVariableTooltipEditor}
              onClick={() => edit(variableId, key)}
            >
              {t.command.editVariable}
            </button>
          )}

          {canGoTo && (
            <IconButton
              look={IconButtonLook.FLAT}
              label={t.command.goToDefinition}
              tip={null}
              title={t.command.goToDefinitionTitle(titleName(key))}
              onClick={() => goToVariable(variableId)}
            >
              <BoxArrowUpRight className={CssClass.ICON_SM} />
            </IconButton>
          )}
        </>
      )
    );
  };

  const actions = (problem: Problem) => {
    const content = action(problem);
    return (
      content && <span className={CssClass.TOOLTIP_DIVIDED}>{content}</span>
    );
  };

  if (edited) {
    return (
      <LazyVariableTooltipEditor
        variableId={edited.id}
        onBack={() => setEditing(undefined)}
        actions={
          canGoTo && (
            <button
              type={ButtonType.BUTTON}
              className={PLAIN_TOOLTIP_LINK}
              title={t.command.goToDefinitionTitle(titleName(edited.key))}
              onClick={() => goToVariable(edited.id)}
            >
              {t.command.goToDefinition}
              <BoxArrowUpRight className={CssClass.ICON_SM} />
            </button>
          )
        }
      />
    );
  }

  const summary =
    blockId === undefined
      ? t.tabs.unresolvedSummary(problemCount, blockCount)
      : t.tabs.unresolvedProblems(problemCount);

  const counts: Record<SummarySlot, number> = {
    [MessageSlot.PROBLEMS]: problemCount,
    [MessageSlot.BLOCKS]: blockCount,
  };

  return (
    <div
      className={classNames(CssClass.TOOLTIP_PANEL, "tab-unresolved-tooltip")}
    >
      <p
        className={classNames(CssClass.TOOLTIP_TITLE, CssClass.TOOLTIP_HEADER)}
      >
        {splitAtSlots(summary, SUMMARY_SLOTS).map((piece, index) =>
          isString(piece) ? (
            piece
          ) : (
            <strong
              key={index}
              className={classNames(
                "tab-unresolved-count",
                piece.slot === MessageSlot.BLOCKS && "is-blocks",
              )}
            >
              {counts[piece.slot]}
            </strong>
          ),
        )}
      </p>

      <div
        className={classNames(
          "tab-unresolved-list",
          CssClass.FRAMED_SECTIONS,
          CssClass.TOOLTIP_SCROLL,
        )}
      >
        {groups.map(([cause, problems]) => (
          <FramedSection
            key={cause}
            title={
              <>
                {t.tabs.unresolvedCause[cause]}
                <span className="tab-unresolved-group-count">
                  {problems.length}
                </span>
              </>
            }
            striped
          >
            <ul className="tab-unresolved-table">
              {problems.map((problem) => (
                <li
                  key={problem.label}
                  className={classNames(
                    "tab-unresolved-row",
                    CssClass.FRAMED_ROW,
                  )}
                >
                  <div className="tab-unresolved-problem">
                    <code
                      className="tab-unresolved-label"
                      title={
                        problem.shortLabel === problem.label
                          ? undefined
                          : problem.label
                      }
                    >
                      {problem.cause === UnresolvedCause.BLANK ? (
                        <VariableSourceName source={problem.shortLabel} />
                      ) : (
                        problem.shortLabel
                      )}
                    </code>
                    {actions(problem)}
                  </div>

                  <BlockLinks
                    tabId={tab.id}
                    blocks={problem.blocks}
                    tone={RevealTone.UNRESOLVED}
                    onReveal={hide}
                  />
                </li>
              ))}
            </ul>
          </FramedSection>
        ))}
      </div>
    </div>
  );
}
