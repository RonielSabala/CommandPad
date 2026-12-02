import {
  CARRIAGE_RETURN,
  COPY_FEEDBACK_TIMEOUT_MS,
  COPY_WARNING_TIMEOUT_MS,
  LINE_BREAK,
  NON_BREAKING_SPACE,
  PREVIEW_SECRET_MASK,
  ReferenceConfig,
} from "@/common/config";
import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AriaRole, DataAttr } from "@/common/constants/dom";
import {
  ClampSurface,
  CommandSegmentType,
  TooltipVariant,
} from "@/common/enums";
import type { CommandSegment, ResolvedSpan } from "@/common/types";
import { ClampToggle } from "@/components/common/codeEditor/ClampToggle";
import { useDomScrollTarget } from "@/components/common/scrollTarget";
import { StickyScrollbar } from "@/components/common/StickyScrollbar";
import {
  useLiveAnchor,
  useRichTooltip,
  type RichTooltipControls,
} from "@/components/common/tooltip/richTooltip";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { useClampSurface } from "@/hooks/useClampSurface";
import { useTranslation } from "@/i18n";
import { isEncryptedValue } from "@/services/vault";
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
  unresolvedSegmentParts,
  type BlankFill,
  type VariableMap,
} from "@/utils/resolution";
import { classNames, splitLines, stripEnd } from "@/utils/string";
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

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

    const source = span.source ?? segment.key;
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

  const path = useMemo(() => sourcePath(source, via), [source, via]);
  const resolved = !anchor.classList.contains(UNRESOLVED_SPAN_CLASS);
  const derivedFrom = useMemo(
    () => derived?.split(ReferenceConfig.DERIVED_SEPARATOR),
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

interface CopyWarnings {
  unresolved: number;
  encrypted: number;
}

interface Props {
  clampId: string;
  text: string;
  variableMap: VariableMap;
  secretKeys: ReadonlySet<string>;
  surfaceRef: RefObject<HTMLElement | null>;
  actions?: ReactNode;
  /** Offer to fill an unfilled blank in the command's own text. */
  onFillBlank?: (fill: BlankFill) => void;
}

export const CommandPreview = memo(function CommandPreview({
  clampId,
  text,
  variableMap,
  secretKeys,
  surfaceRef,
  actions,
  onFillBlank,
}: Props) {
  const t = useTranslation();
  const [copied, setCopied] = useState<CopyWarnings | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const previewRef = useRef<HTMLSpanElement>(null);
  const previewScrollTarget = useDomScrollTarget(previewRef);

  const sourceTip = useRichTooltip();
  const sourceTipProps = sourceTip.props;
  const sourceProps = useCallback<SourceProps>(
    (source, { operations, via, derivedFrom }, reference, occurrence) =>
      source
        ? {
            ...tooltip(source, TooltipVariant.CODE),
            ...sourceTipProps,
            [DataAttr.REFERENCE_INDEX]: reference,
            [DataAttr.OPERATIONS]: operations,
            [DataAttr.SOURCE_VIA]: via,
            [DataAttr.DERIVED_FROM]: derivedFrom?.join(
              ReferenceConfig.DERIVED_SEPARATOR,
            ),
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
    const warnings = {
      unresolved: hasUnresolved
        ? unresolvedSegmentParts(segments, variableMap, secretKeys).length
        : 0,
      encrypted: countEncryptedValues(segments, variableMap),
    };

    void navigator.clipboard.writeText(resolved).then(() => {
      clearTimeout(copiedTimer.current);
      setCopied(warnings);

      copiedTimer.current = setTimeout(
        () => setCopied(null),
        warnings.unresolved > 0 || warnings.encrypted > 0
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

        {!!copied?.unresolved && (
          <span className="copy-warning" role={AriaRole.STATUS}>
            {t.command.copiedUnresolved(copied.unresolved)}
          </span>
        )}

        {!!copied?.encrypted && (
          <span
            className="copy-warning copy-warning-encrypted"
            role={AriaRole.STATUS}
          >
            {t.command.copiedEncrypted(copied.encrypted)}
          </span>
        )}

        <button
          className={CssClass.BTN}
          onClick={copy}
          disabled={!text}
          aria-label={t.command.copy}
          {...tooltip(t.command.copy)}
        >
          {copied !== null ? (
            <CheckIcon
              className={classNames("copy-check-icon", STANDARD_ICON_CLASS)}
            />
          ) : (
            <CopyIcon className={STANDARD_ICON_CLASS} />
          )}
        </button>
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
