import {
  CARRIAGE_RETURN,
  COPY_FEEDBACK_TIMEOUT_MS,
  COPY_WARNING_TIMEOUT_MS,
  LINE_BREAK,
  NON_BREAKING_SPACE,
  PREVIEW_SECRET_MASK,
} from "@/common/config";
import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AriaRole, ButtonType, DataAttr } from "@/common/constants/dom";
import {
  ClampSurface,
  CommandSegmentType,
  TooltipVariant,
  VaultStatus,
} from "@/common/enums";
import type { CommandSegment, ResolvedSpan, SpanOrigin } from "@/common/types";
import { ClampToggle } from "@/components/common/codeEditor/ClampToggle";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { useDomScrollTarget } from "@/components/common/scrollTarget";
import { StickyScrollbar } from "@/components/common/StickyScrollbar";
import {
  useLiveAnchor,
  useRichTooltip,
  type RichTooltipControls,
} from "@/components/common/tooltip/richTooltip";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { useScopedTab } from "@/components/tabs/tabScope";
import { useClampSurface } from "@/hooks/useClampSurface";
import { useTranslation } from "@/i18n";
import { isEncryptedValue } from "@/services/vault";
import { useStore, useStoreActions } from "@/store/store";
import {
  blankFill,
  countCommandLines,
  hasUnresolvedSegments,
  isMaskedSegment,
  maskSpans,
  resolveCommandText,
  resolveCommandToString,
  resolvedSegmentKeys,
  sourcePath,
  spanWriter,
  unresolvedSegmentParts,
  type BlankFill,
  type VariableMap,
} from "@/utils/resolution";
import { classNames, splitLines, stripEnd } from "@/utils/string";
import {
  Fragment,
  memo,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from "react";

import { EmbedScopeContext } from "../runbook/embedContext";
import "./CommandPreview.css";
import { VariableSourceTooltip } from "./VariableSourceTooltip";

const UNRESOLVED_SPAN_CLASS = "token-nesting-unresolved";

/**
 * The tooltip props for `span`, written by `source`, in the `reference`-th
 * reference, and which of that reference's unresolved spans under `source` it
 * is.
 */
type SourceProps = (
  source: string | undefined,
  span: Pick<ResolvedSpan, "operations" | "via" | "derivedFrom">,
  reference?: number,
  occurrence?: number,
) => object;

function HighlightedLines({
  text,
  className,
  props,
}: {
  text: string;
  className: string;
  props: object;
}) {
  const lines = splitLines(text);
  const lastLineIdx = lines.length - 1;

  return lines.map((line, i) => {
    const content = stripEnd(line, CARRIAGE_RETURN);
    const isBlank = content === "" && i > 0 && i < lastLineIdx;

    return (
      <Fragment key={i}>
        {i > 0 && LINE_BREAK}
        {(content !== "" || isBlank) && (
          <span
            className={classNames(className, isBlank && "token-nesting-blank")}
            {...props}
          >
            {isBlank ? NON_BREAKING_SPACE : content}
          </span>
        )}
      </Fragment>
    );
  });
}

function SecretMask() {
  return <span className="token-secret">{PREVIEW_SECRET_MASK}</span>;
}

function NestedText({
  segment,
  reference,
  secretKeys,
  sourceProps,
}: {
  segment: CommandSegment;
  reference?: number;
  secretKeys: ReadonlySet<string>;
  sourceProps: SourceProps;
}) {
  const spans = segment.spans;
  if (!spans) {
    return segment.text;
  }

  const occurrences = new Map<string | undefined, number>();

  return maskSpans(spans, secretKeys).map((span, i) => {
    if (!span) {
      return <SecretMask key={i} />;
    }

    const source = span.source ?? (span.via ? "" : segment.key);
    let occurrence: number | undefined;

    if (span.unresolved) {
      occurrence = occurrences.get(source) ?? 0;
      occurrences.set(source, occurrence + 1);
    }

    return (
      <HighlightedLines
        key={i}
        text={span.text}
        className={classNames(
          `token-nesting-${span.depth}`,
          span.unresolved ? UNRESOLVED_SPAN_CLASS : "token-nesting-resolved",
        )}
        props={sourceProps(source, span, reference, occurrence)}
      />
    );
  });
}

/** The rich tooltip of the hovered span. */
function SpanSourceTooltip({
  tip,
  text,
  variableMap,
  secretKeys,
  onFillBlank,
}: {
  tip: RichTooltipControls;
  text: string;
  variableMap: VariableMap;
  secretKeys: ReadonlySet<string>;
  onFillBlank?: (fill: BlankFill) => void;
}) {
  const anchor = useLiveAnchor(tip.anchor);
  const source = anchor.getAttribute(DataAttr.TOOLTIP) ?? "";
  const operations = anchor.getAttribute(DataAttr.OPERATIONS) ?? undefined;
  const via = anchor.getAttribute(DataAttr.SOURCE_VIA) ?? undefined;
  const derived = anchor.getAttribute(DataAttr.DERIVED_FROM);
  const reference = anchor.getAttribute(DataAttr.REFERENCE_INDEX);
  const occurrence = anchor.getAttribute(DataAttr.SOURCE_OCCURRENCE);

  const path = useMemo(
    () => sourcePath({ source, via, operations }),
    [source, via, operations],
  );
  const resolved = !anchor.classList.contains(UNRESOLVED_SPAN_CLASS);
  const derivedFrom = useMemo(
    () => (derived ? (JSON.parse(derived) as SpanOrigin[]) : undefined),
    [derived],
  );

  // Picking among several candidates resolves the reference again
  const canFill = onFillBlank !== undefined && !resolved && reference !== null;
  const fill = useMemo(
    () =>
      canFill
        ? blankFill(
            text,
            Number(reference),
            source,
            occurrence === null
              ? undefined
              : { index: Number(occurrence), variableMap, secretKeys },
          )
        : null,
    [canFill, text, reference, source, occurrence, variableMap, secretKeys],
  );

  return (
    <VariableSourceTooltip
      source={source}
      path={path}
      derivedFrom={derivedFrom}
      operations={operations}
      resolved={resolved}
      tip={tip}
      onFill={fill ? () => onFillBlank?.(fill) : undefined}
    />
  );
}

function countEncryptedValues(
  segments: readonly CommandSegment[],
  variableMap: VariableMap,
): number {
  const payloads = new Set<string>();

  for (const key of resolvedSegmentKeys(segments)) {
    const value = variableMap[key]?.text;
    if (value && isEncryptedValue(value)) {
      payloads.add(value);
    }
  }

  return payloads.size;
}

interface CopyWarningFix {
  tip: string;
  expanded?: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}

function CopyWarning({
  label,
  className,
  fix,
}: {
  label: string;
  className?: string;
  fix?: CopyWarningFix;
}) {
  return (
    <span className="copy-warning-status" role={AriaRole.STATUS}>
      {fix ? (
        <button
          type={ButtonType.BUTTON}
          className={classNames("copy-warning copy-warning-button", className)}
          aria-expanded={fix.expanded}
          {...tooltip(fix.tip)}
          onClick={fix.onClick}
        >
          {label}
        </button>
      ) : (
        <span className={classNames("copy-warning", className)}>{label}</span>
      )}
    </span>
  );
}

interface CopyWarningProps {
  count: number;
  /** Shown while the copy feedback lasts. */
  copied: boolean;
}

/** Says how many parts were left unresolved. */
function UnresolvedCopyWarning({
  count,
  copied,
  renderList,
}: CopyWarningProps & {
  renderList?: (tip: RichTooltipControls) => ReactNode;
}) {
  const t = useTranslation();
  const tip = useRichTooltip();

  if (!copied && !tip.pinned) {
    return null;
  }

  const label = t.command.copiedUnresolved(count);
  if (!renderList) {
    return <CopyWarning label={label} />;
  }

  return (
    <>
      <CopyWarning
        label={label}
        fix={{
          tip: t.command.showUnresolved,
          expanded: tip.pinned,
          onClick: (event) => tip.open(event.currentTarget),
        }}
      />

      {tip.render(renderList)}
    </>
  );
}

/** Says how many encrypted values were copied. */
function EncryptedCopyWarning({ count, copied }: CopyWarningProps) {
  const t = useTranslation();
  const embed = useContext(EmbedScopeContext);
  const runbookId = useScopedTab((tab) => tab?.runbookId ?? null);
  const { requestVaultUnlock, unlockEmbeddedRunbook } = useStoreActions();
  const [unlocking, setUnlocking] = useState(false);

  const tabLocked = useStore(
    (state) =>
      runbookId !== null && state.vaultStatus[runbookId] === VaultStatus.LOCKED,
  );
  const locked = embed ? embed.locked : tabLocked;

  if (!copied && !unlocking) {
    return null;
  }

  const unlock = () => {
    const prompt = embed
      ? unlockEmbeddedRunbook(embed.source)
      : runbookId !== null && requestVaultUnlock(runbookId);

    if (prompt) {
      setUnlocking(true);
      void prompt.finally(() => setUnlocking(false));
    }
  };

  return (
    <CopyWarning
      label={t.command.copiedEncrypted(count)}
      className="copy-warning-encrypted"
      fix={
        locked ? { tip: t.command.unlockEncrypted, onClick: unlock } : undefined
      }
    />
  );
}

interface CopyWarnings {
  unresolved: number;
  encrypted: number;
}

const NO_WARNINGS: CopyWarnings = { unresolved: 0, encrypted: 0 };

interface Props {
  clampId: string;
  text: string;
  variableMap: VariableMap;
  secretKeys: ReadonlySet<string>;
  surfaceRef: RefObject<HTMLElement | null>;
  actions?: ReactNode;
  /** Offer to fill an unfilled blank in the command's own text. */
  onFillBlank?: (fill: BlankFill) => void;
  /** What the copy warning lists when clicked. */
  renderUnresolved?: (tip: RichTooltipControls) => ReactNode;
}

export const CommandPreview = memo(function CommandPreview({
  clampId,
  text,
  variableMap,
  secretKeys,
  surfaceRef,
  actions,
  onFillBlank,
  renderUnresolved,
}: Props) {
  const t = useTranslation();
  const { copyToClipboard } = useStoreActions();
  const [copied, setCopied] = useState(false);
  const [warnings, setWarnings] = useState(NO_WARNINGS);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const previewRef = useRef<HTMLSpanElement>(null);
  const previewScrollTarget = useDomScrollTarget(previewRef);

  const sourceTip = useRichTooltip();
  const sourceTipProps = sourceTip.props;
  const sourceProps = useCallback<SourceProps>(
    (source, { operations, via, derivedFrom }, reference, occurrence) =>
      source || derivedFrom || spanWriter({ source, via })
        ? {
            ...tooltip(source, TooltipVariant.CODE),
            ...sourceTipProps,
            [DataAttr.REFERENCE_INDEX]: reference,
            [DataAttr.OPERATIONS]: operations,
            [DataAttr.SOURCE_VIA]: via,
            [DataAttr.DERIVED_FROM]: derivedFrom && JSON.stringify(derivedFrom),
            [DataAttr.SOURCE_OCCURRENCE]: occurrence,
          }
        : tooltip(operations, TooltipVariant.CODE),
    [sourceTipProps],
  );

  const segments = useMemo(
    () => resolveCommandText(text, variableMap),
    [text, variableMap],
  );

  const references = useMemo(() => {
    let count = 0;
    return segments.map((segment) =>
      segment.type === CommandSegmentType.LITERAL ? undefined : count++,
    );
  }, [segments]);

  const lines = useMemo(
    () => countCommandLines(segments, secretKeys),
    [segments, secretKeys],
  );

  const hasUnresolved = useMemo(
    () => hasUnresolvedSegments(segments),
    [segments],
  );

  const clamp = useClampSurface(
    clampId,
    ClampSurface.PREVIEW,
    lines,
    surfaceRef,
  );

  useEffect(() => () => clearTimeout(copiedTimer.current), []);

  const copy = () => {
    const resolved = resolveCommandToString(text, variableMap);
    const next = {
      unresolved: hasUnresolved
        ? unresolvedSegmentParts(segments, variableMap, secretKeys).length
        : 0,
      encrypted: countEncryptedValues(segments, variableMap),
    };

    void copyToClipboard(resolved, null).then((written) => {
      if (!written) {
        return;
      }

      clearTimeout(copiedTimer.current);
      setCopied(true);
      setWarnings(next);

      copiedTimer.current = setTimeout(
        () => setCopied(false),
        next.unresolved > 0 || next.encrypted > 0
          ? COPY_WARNING_TIMEOUT_MS
          : COPY_FEEDBACK_TIMEOUT_MS,
      );
    });
  };

  return (
    <div className="command-preview" {...{ [DataAttr.DRAG_IMAGE]: "" }}>
      <span
        ref={previewRef}
        className={classNames(
          "command-preview-text",
          hasUnresolved && "has-unresolved",
          CssClass.NO_LIGATURES,
          clamp.clamped && CssClass.CLAMPED,
        )}
      >
        {text ? (
          segments.map((seg, i) =>
            isMaskedSegment(seg, secretKeys) ? (
              <SecretMask key={i} />
            ) : (
              <span key={i} className={`token-${seg.type}`}>
                <NestedText
                  segment={seg}
                  reference={references[i]}
                  secretKeys={secretKeys}
                  sourceProps={sourceProps}
                />
              </span>
            ),
          )
        ) : (
          <span className="command-preview-placeholder">
            {t.command.emptyPreview}
          </span>
        )}
      </span>

      <div className={`command-preview-actions ${CssClass.SELECT_KEY_HIDDEN}`}>
        {actions}

        {warnings.unresolved > 0 && (
          <UnresolvedCopyWarning
            count={warnings.unresolved}
            copied={copied}
            renderList={renderUnresolved}
          />
        )}
        {warnings.encrypted > 0 && (
          <EncryptedCopyWarning count={warnings.encrypted} copied={copied} />
        )}

        <IconButton
          look={IconButtonLook.TOOL}
          label={t.command.copy}
          tip={null}
          onClick={copy}
          disabled={!text}
        >
          {copied ? (
            <CheckIcon
              className={classNames("copy-check-icon", STANDARD_ICON_CLASS)}
            />
          ) : (
            <CopyIcon className={STANDARD_ICON_CLASS} />
          )}
        </IconButton>
      </div>

      {clamp.overflows && (
        <ClampToggle expanded={clamp.expanded} onToggle={clamp.toggle} />
      )}

      <StickyScrollbar target={previewScrollTarget} deps={[segments]} />

      {sourceTip.render((tip) => (
        <SpanSourceTooltip
          tip={tip}
          text={text}
          variableMap={variableMap}
          secretKeys={secretKeys}
          onFillBlank={onFillBlank}
        />
      ))}
    </div>
  );
});
