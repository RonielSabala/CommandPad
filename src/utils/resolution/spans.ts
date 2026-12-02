import { ReferenceConfig } from "@/common/config";
import type { ResolvedSpan } from "@/common/types";
import { trimmedStart } from "@/utils/string";

export function flatSpans(text: string, source?: string): ResolvedSpan[] {
  return text ? [{ text, depth: 0, source }] : [];
}

/** The spans of braces that spell no reference as literal text `source` wrote. */
export function literalGroupSpans(
  spans: readonly ResolvedSpan[],
  source?: string,
): ResolvedSpan[] {
  return spans.map((span) =>
    span.depth === 0 ? { text: span.text, depth: 0, source } : span,
  );
}

export function unresolvedSpans(
  text: string,
  depth = 0,
  source?: string,
  via?: string,
): ResolvedSpan[] {
  return text ? [{ text, depth, source, unresolved: true, via }] : [];
}

export function hasUnresolvedSpans(
  spans: readonly ResolvedSpan[] = [],
): boolean {
  return spans.some((span) => span.unresolved);
}

/** Whether an unresolved span falls outside `[start, end)` of the text `spans` describes. */
export function hasUnresolvedOutside(
  spans: readonly ResolvedSpan[],
  start: number,
  end: number,
): boolean {
  let at = 0;

  for (const span of spans) {
    const spanEnd = at + span.text.length;
    if (span.unresolved && (at < start || spanEnd > end)) {
      return true;
    }

    at = spanEnd;
  }

  return false;
}

/** `tail` with `head` in front, either one possibly missing. */
export function chainVia(
  head: string | undefined,
  tail: string | undefined,
): string | undefined {
  return head && tail
    ? `${head}${ReferenceConfig.CHAIN_SEPARATOR}${tail}`
    : head || tail;
}

/** The key that wrote the text a `derivedFrom` path ends at. */
export function pathWriter(path: string): string {
  const at = path.lastIndexOf(ReferenceConfig.CHAIN_SEPARATOR);
  return at === -1
    ? path
    : path.slice(at + ReferenceConfig.CHAIN_SEPARATOR.length);
}

/** Whether `via` is `chain` or runs on past it. */
export function viaRunsThrough(
  via: string | undefined,
  chain: string,
): boolean {
  return (
    !!via &&
    via.startsWith(chain) &&
    (via.length === chain.length ||
      via.startsWith(ReferenceConfig.CHAIN_SEPARATOR, chain.length))
  );
}

/** `span` one level down inside `key`'s. */
function nestedSpan(
  span: ResolvedSpan,
  key: string,
  depth: number,
): ResolvedSpan {
  // Only a span past its first level came through `key`
  return span.depth > 0
    ? { ...span, depth, via: chainVia(key, span.via) }
    : { ...span, depth };
}

/** The spans of the reference to `key`, one level down. */
export function nestSpans(
  spans: readonly ResolvedSpan[],
  key: string,
): ResolvedSpan[] {
  return spans.map((span) => nestedSpan(span, key, span.depth + 1));
}

export function spansText(spans: readonly ResolvedSpan[]): string {
  return spans.map((span) => span.text).join("");
}

function sameItems<T>(
  a: readonly T[],
  b: readonly T[],
  same: (x: T, y: T) => boolean,
): boolean {
  return a === b || (a.length === b.length && a.every((x, i) => same(x, b[i])));
}

const NO_KEYS: readonly string[] = [];

function sameSpan(a: ResolvedSpan, b: ResolvedSpan): boolean {
  return (
    a.text === b.text &&
    a.depth === b.depth &&
    a.source === b.source &&
    !a.unresolved === !b.unresolved &&
    a.operations === b.operations &&
    a.via === b.via &&
    sameItems(
      a.derivedFrom ?? NO_KEYS,
      b.derivedFrom ?? NO_KEYS,
      (x, y) => x === y,
    )
  );
}

export function sameSpans(
  a: readonly ResolvedSpan[],
  b: readonly ResolvedSpan[],
): boolean {
  return sameItems(a, b, sameSpan);
}

/** Whether `mergeSpans` joins `b` onto its neighbor `a`. */
export function spansJoin(a: ResolvedSpan, b: ResolvedSpan): boolean {
  return (
    a.depth === b.depth &&
    a.source === b.source &&
    a.unresolved === b.unresolved &&
    a.derivedFrom === b.derivedFrom &&
    a.operations === b.operations &&
    a.via === b.via
  );
}

/** Joins the neighbors sitting at one depth under one source and drops the empty ones. */
export function mergeSpans(spans: readonly ResolvedSpan[]): ResolvedSpan[] {
  const merged: ResolvedSpan[] = [];

  for (const span of spans) {
    if (!span.text) {
      continue;
    }

    const last = merged[merged.length - 1];
    if (last && spansJoin(last, span)) {
      last.text += span.text;
      continue;
    }

    merged.push({ ...span });
  }

  return merged;
}

/** The spans of a command's reference to `key`, as its preview shows them. */
export function previewSpans(
  spans: readonly ResolvedSpan[],
  key: string,
): ResolvedSpan[] {
  return mergeSpans(
    spans.map((span) =>
      nestedSpan(
        span,
        key,
        Math.min(span.depth + 1, ReferenceConfig.MAX_NESTING_DEPTH),
      ),
    ),
  );
}

/** The spans covering `[start, end)` of the text `spans` describes. */
export function sliceSpans(
  spans: readonly ResolvedSpan[],
  start: number,
  end: number,
): ResolvedSpan[] {
  const sliced: ResolvedSpan[] = [];
  let at = 0;

  for (const span of spans) {
    const spanEnd = at + span.text.length;
    const from = Math.max(start, at);
    const to = Math.min(end, spanEnd);

    if (to > from) {
      sliced.push({
        ...span,
        text: span.text.slice(from - at, to - at),
      });
    }

    at = spanEnd;
    if (at >= end) {
      break;
    }
  }

  return sliced;
}

/** The span covering the character at `index` in the text `spans` describes. */
export function spanAt(
  spans: readonly ResolvedSpan[],
  index: number,
): ResolvedSpan | undefined {
  let at = 0;

  for (const span of spans) {
    at += span.text.length;
    if (index < at) {
      return span;
    }
  }

  return undefined;
}

/** The spans of the trimmed text `spans` describes. */
export function trimSpans(spans: readonly ResolvedSpan[]): ResolvedSpan[] {
  const text = spansText(spans);
  const start = trimmedStart(text);
  const end = text.trimEnd().length;

  return end > start ? sliceSpans(spans, start, end) : [];
}

/**
 * Places `spans` under the blank `source` names, which sits `depth` levels in
 * and came through `via`.
 */
export function placeSpans(
  spans: readonly ResolvedSpan[],
  depth: number,
  source: string | undefined,
  via: string | undefined,
): ResolvedSpan[] {
  const below = chainVia(via, source);

  // Only a span past its first level came through the blank
  return spans.map((span) =>
    span.depth === 0
      ? { ...span, depth, source, via }
      : { ...span, depth: span.depth + depth, via: chainVia(below, span.via) },
  );
}
