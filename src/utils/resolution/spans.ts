import { ReferenceConfig } from "@/common/config";
import type { ResolvedSpan, SpanOrigin } from "@/common/types";
import { VariableSyntax } from "@/common/variableSyntax";
import { trimmedStart } from "@/utils/string";

const NO_ORIGINS: readonly SpanOrigin[] = [];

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

export interface SourceLink {
  source: string;
  operations?: string;
}

/** Where a link's source ends and the operations it went through begin. */
function sourceEnd(link: string): number {
  const at = link.indexOf(VariableSyntax.OPERATION_SEPARATOR);
  return at === -1 ? link.length : at;
}

export function parseLink(link: string): SourceLink {
  const end = sourceEnd(link);
  return end === link.length
    ? { source: link }
    : { source: link.slice(0, end), operations: link.slice(end) };
}

/** Where the blank in a link's source is named. */
function paramAt(link: string, end: number): number {
  const at = link.indexOf(VariableSyntax.PARAM_SEPARATOR);
  return at < end ? at : -1;
}

/** The variable a span's `source`, or any link, names. */
export function sourceKey(source: string): string {
  const end = sourceEnd(source);
  const param = paramAt(source, end);
  const keyEnd = param === -1 ? end : param;

  return keyEnd === source.length ? source : source.slice(0, keyEnd);
}

/** The blank a span's `source`, or any link, names. */
export function sourceParam(source: string): string | undefined {
  const end = sourceEnd(source);
  const param = paramAt(source, end);

  return param === -1
    ? undefined
    : source.slice(param + VariableSyntax.PARAM_SEPARATOR.length, end);
}

export function pathLinks(path: string): string[] {
  return path.split(ReferenceConfig.CHAIN_SEPARATOR);
}

/** The key that wrote what `path` leads to, the last one it names. */
function pathWriter(path: string): string {
  const at = path.lastIndexOf(ReferenceConfig.CHAIN_SEPARATOR);
  if (at === -1) {
    return sourceKey(path);
  }

  return (
    sourceKey(path.slice(at + ReferenceConfig.CHAIN_SEPARATOR.length)) ||
    pathWriter(path.slice(0, at))
  );
}

/** The key that wrote `span`, empty when the command did. */
export function spanWriter({
  source,
  via,
}: Pick<ResolvedSpan, "source" | "via">): string {
  return source ? sourceKey(source) : via ? pathWriter(via) : "";
}

/** Whether `span` says anything about where its text came from. */
export function isTraced({ source, via, operations }: ResolvedSpan): boolean {
  return !!(source || via || operations);
}

/** Every key whose text `origins` say an operation read, added to `keys`. */
export function originWriters(
  origins: readonly SpanOrigin[],
  keys: string[] = [],
): string[] {
  for (const { path, derivedFrom } of origins) {
    const writer = pathWriter(path);
    if (writer) {
      keys.push(writer);
    }

    if (derivedFrom) {
      originWriters(derivedFrom, keys);
    }
  }

  return keys;
}

/** Whether an operation that read `spans` read any other key's text. */
export function readsOtherKeys(spans: readonly ResolvedSpan[]): boolean {
  return spans.some(
    (span) => !span.unresolved && (span.depth > 0 || !!span.derivedFrom),
  );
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

export function sameOrigin(a: SpanOrigin, b: SpanOrigin): boolean {
  return (
    a.path === b.path &&
    a.operations === b.operations &&
    sameOrigins(a.derivedFrom, b.derivedFrom)
  );
}

function sameOrigins(
  a: readonly SpanOrigin[] = NO_ORIGINS,
  b: readonly SpanOrigin[] = NO_ORIGINS,
): boolean {
  return sameItems(a, b, sameOrigin);
}

function sameSpan(a: ResolvedSpan, b: ResolvedSpan): boolean {
  return (
    a.text === b.text &&
    a.depth === b.depth &&
    a.source === b.source &&
    !a.unresolved === !b.unresolved &&
    a.operations === b.operations &&
    a.via === b.via &&
    sameOrigins(a.derivedFrom, b.derivedFrom)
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
