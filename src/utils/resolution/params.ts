import { ReferenceConfig } from "@/common/config";
import { ESCAPE_CHAR } from "@/common/regex";
import type { ResolvedSpan, SpanOrigin } from "@/common/types";
import { LayoutBreakRegex, VariableSyntax } from "@/common/variableSyntax";

import {
  applyOperations,
  type ChainRead,
  operationKeyword,
} from "./operations";
import type { OperationChunk, OperationContext } from "./operations/types";
import {
  chainVia,
  flatSpans,
  hasUnresolvedSpans,
  isTraced,
  mergeSpans,
  pathLinks,
  placeSpans,
  readsOtherKeys,
  sameOrigin,
  sliceSpans,
  sourceKey,
  spanAt,
  spansText,
  trimSpans,
  unresolvedSpans,
} from "./spans";
import type { ReferenceBodyChunk } from "./token";
import { scanBraces, splitReferenceBody } from "./token";
import type { ResolvedValue } from "./types";

interface ReferenceParam {
  name: string;
  value: ResolvedValue;
}

interface TemplateBlank {
  name: string;
  fallback?: string;
  fallbackAt?: number;
  operations: OperationChunk[];
  /** Where the operations start in the blank's body. */
  operationsAt: number;
}

interface FilledRange {
  start: number;
  end: number;
  /** The spans of what filled it. */
  spans: ResolvedSpan[];
}

export interface ResolvedTemplate {
  text: string;
  fullyResolved: boolean;
  /** The text each blank actually filled wrote, in order. */
  fills: FilledRange[];
  spans: ResolvedSpan[];
}

export function parseParam(chunk: ResolvedValue): ReferenceParam | null {
  const at = chunk.text.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
  if (at === -1) {
    return null;
  }

  const name = chunk.text.slice(0, at).trim();
  const spans = trimSpans(sliceSpans(chunk.spans, at + 1, chunk.text.length));
  const text = spansText(spans);

  return name && text ? { name, value: { text, spans } } : null;
}

function parseBlankName(
  chunk: string,
): Pick<TemplateBlank, "name" | "fallback" | "fallbackAt"> | null {
  const at = chunk.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
  if (at === -1) {
    const name = chunk.trim();
    return name ? { name } : null;
  }

  const name = chunk.slice(0, at).trim();
  const fallback = chunk.slice(at + 1).trimStart();
  return name
    ? {
        name,
        fallback: fallback.trimEnd(),
        fallbackAt: chunk.length - fallback.length,
      }
    : null;
}

function parseBlank(body: string): TemplateBlank | null {
  const [nameChunk, ...rest] = splitReferenceBody(body);
  const declaration = parseBlankName(nameChunk.text);
  if (!declaration) {
    return null;
  }

  const operations: OperationChunk[] = [];

  for (const chunk of rest) {
    if (chunk.separator !== VariableSyntax.OPERATION_SEPARATOR) {
      return null;
    }

    operations.push({ text: chunk.text });
  }

  return { ...declaration, operations, operationsAt: nameChunk.text.length };
}

/** The blank the text between two braces spells. */
export function readBlank(raw: string): TemplateBlank | null {
  return raw.startsWith(VariableSyntax.PARAM_SEPARATOR)
    ? parseBlank(raw.slice(VariableSyntax.PARAM_SEPARATOR.length))
    : null;
}

/** How a blank names itself, `key` being the variable whose value declares it. */
function blankSource(key: string, name: string): string | undefined {
  return key ? `${key}${VariableSyntax.PARAM_SEPARATOR}${name}` : undefined;
}

/** The blank a param chunk names. */
export function paramChunkName(chunk: string): string {
  const at = chunk.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
  return (at === -1 ? chunk : chunk.slice(0, at)).trim();
}

/** The blanks the param chunks among a reference's `chunks` name. */
export function namedParams(chunks: readonly ReferenceBodyChunk[]): string[] {
  return chunks.flatMap(({ separator, text }) => {
    const name =
      separator === VariableSyntax.PARAM_SEPARATOR && paramChunkName(text);

    return name ? [name] : [];
  });
}

/** The sources a span came through. */
export function sourcePath({
  source = "",
  via,
  operations,
}: Pick<ResolvedSpan, "source" | "via" | "operations">): string[] {
  const links = via ? pathLinks(via) : [];

  // Without a source, only its operations are worth a link of their own
  if (source || operations || links.length === 0) {
    links.push(source);
  }

  return links.filter((link, i) => {
    const next = links[i + 1];
    return next === undefined || (next !== link && sourceKey(next) !== link);
  });
}

/** How the text of another key reached `span`. */
function spanOrigin(span: ResolvedSpan): SpanOrigin {
  const origin: SpanOrigin = {
    path: sourcePath(span).join(ReferenceConfig.CHAIN_SEPARATOR),
  };

  if (span.operations) {
    origin.operations = span.operations;
  }

  if (span.derivedFrom) {
    origin.derivedFrom = span.derivedFrom;
  }

  return origin;
}

/**
 * What a chain read, `value` being the spans of the text it ran on, `owner` the
 * link its operations hang off and `args(at)` the spans of the operation at
 * `at` when the chain did not carry them.
 */
export function chainOrigins(
  read: readonly ChainRead[],
  value: readonly ResolvedSpan[] | undefined,
  owner: string,
  operations: readonly OperationChunk[],
  args?: (at: number) => readonly ResolvedSpan[],
): SpanOrigin[] {
  const origins: SpanOrigin[] = [];

  const add = (origin: SpanOrigin, link: string | undefined): void => {
    const headed = link
      ? {
          ...origin,
          path: link + ReferenceConfig.CHAIN_SEPARATOR + origin.path,
        }
      : origin;

    if (!origins.some((listed) => sameOrigin(listed, headed))) {
      origins.push(headed);
    }
  };

  for (const { at, spans } of read) {
    const link =
      at === undefined
        ? undefined
        : owner +
          VariableSyntax.OPERATION_SEPARATOR +
          operationKeyword(operations[at].text);

    const input = at === undefined ? value : (spans ?? args?.(at));

    for (const span of input ?? []) {
      if (span.unresolved) {
        continue;
      }

      // Text the operations made themselves names only what they read
      if (span.depth === 0) {
        span.derivedFrom?.forEach((origin) => add(origin, link));
      } else if (isTraced(span)) {
        add(spanOrigin(span), link);
      }
    }
  }

  return origins;
}

/** The operations a span's `operations` chain ran. */
export function chainOperations(chain: string): string[] {
  return splitReferenceBody(chain.replace(LayoutBreakRegex, ""))
    .slice(1)
    .map((chunk) => chunk.text);
}

/**
 * The span a blank's operations made of `value`. `chain` holds what the
 * template gives those operations, already resolved, so the chain is spelled
 * only when no other key wrote into it.
 */
function derivedBlankSpan(
  text: string,
  depth: number,
  source: string | undefined,
  via: string | undefined,
  blank: TemplateBlank,
  value: readonly ResolvedSpan[] | undefined,
  chain: readonly ResolvedSpan[],
  read: readonly ChainRead[],
): ResolvedSpan {
  const span: ResolvedSpan = { text, depth, source, via };

  if (!readsOtherKeys(chain)) {
    span.operations = blank.operations
      .map((op) => VariableSyntax.OPERATION_SEPARATOR + op.text.trim())
      .join("");
  }

  // Each operation's text in `chain`
  const starts: number[] = [];
  let at = 0;

  for (const operation of blank.operations) {
    at += VariableSyntax.OPERATION_SEPARATOR.length;
    starts.push(at);
    at += operation.text.length;
  }

  const origins = chainOrigins(
    read,
    value,
    source ?? "",
    blank.operations,
    (i) =>
      sliceSpans(chain, starts[i], starts[i] + blank.operations[i].text.length),
  );

  if (origins.length > 0) {
    span.derivedFrom = origins;
  }

  return span;
}

/**
 * The spans of `[start, end)` of a blank shown as written, `own` being the
 * level of the template text it sits in.
 */
function writtenBlankSpans(
  spans: readonly ResolvedSpan[],
  start: number,
  end: number,
  own: number,
  depth: number,
  source: string | undefined,
  via: string | undefined,
): ResolvedSpan[] {
  return sliceSpans(spans, start, end).flatMap((span) =>
    span.depth === own && (!span.unresolved || !span.source)
      ? unresolvedSpans(span.text, depth, source, via)
      : [span],
  );
}

/** Every blank opens with this. */
const BLANK_OPEN = `${VariableSyntax.BRACE_OPEN}${VariableSyntax.PARAM_SEPARATOR}`;

interface BlankMatch {
  blank: TemplateBlank;
  escaped: boolean;
  /** Where the blank's body starts in the template. */
  bodyStart: number;
  /** Whether another variable declared it. */
  foreign?: boolean;
  start: number;
  end: number;
}

interface BlankScope {
  params: Record<string, ResolvedValue>;
  defaults: Record<string, ResolvedValue>;
  context: OperationContext;
  /** Whether a blank reaches the end of the line. */
  final: boolean;
  /** Each name's resolved value. */
  cache: Map<string, ResolvedValue | undefined>;
  /** The names being resolved. */
  resolving: Set<string>;
}

/**
 * Collects the blanks in `text`, whose index 0 sits at `offset` in the template
 * the spans are reported against.
 */
function collectBlanks(
  text: string,
  offset: number,
  blanks: BlankMatch[],
): void {
  if (!text.includes(BLANK_OPEN)) {
    return;
  }

  for (const match of scanBraces(text, false)) {
    const blank = readBlank(match.raw);
    if (blank) {
      const escaped = text[match.start - 1] === ESCAPE_CHAR;
      blanks.push({
        blank,
        escaped,
        bodyStart: offset + match.start + BLANK_OPEN.length,
        start: offset + match.start - (escaped ? 1 : 0),
        end: offset + match.end,
      });

      continue;
    }

    collectBlanks(match.raw, offset + match.start + 1, blanks);
  }
}

/** Every blank a template declares, in ascending order. */
function readBlanks(template: string): BlankMatch[] {
  const blanks: BlankMatch[] = [];
  collectBlanks(template, 0, blanks);
  return blanks;
}

/** Each name's first default, its own defaults included, with the spans the template gives it. */
function collectBlankDefaults(
  blanks: BlankMatch[],
  spans: readonly ResolvedSpan[],
  defaults: Record<string, ResolvedValue> = {},
): Record<string, ResolvedValue> {
  for (const { blank, escaped, foreign, bodyStart } of blanks) {
    const { name, fallback, fallbackAt = 0 } = blank;
    if (escaped || foreign || fallback === undefined) {
      continue;
    }

    const start = bodyStart + fallbackAt;
    const value = {
      text: fallback,
      spans: sliceSpans(spans, start, start + fallback.length),
    };

    if (!(name in defaults)) {
      defaults[name] = value;
    }

    collectBlankDefaults(readBlanks(fallback), value.spans, defaults);
  }

  return defaults;
}

function addBlankNames(template: string, names: Set<string>): void {
  for (const { blank, escaped } of readBlanks(template)) {
    if (escaped) {
      continue;
    }

    names.add(blank.name);

    if (blank.fallback !== undefined) {
      addBlankNames(blank.fallback, names);
    }
  }
}

/** The blanks in `template` nothing filled. */
export function openBlanks(template: string): BlankMatch[] {
  return readBlanks(template).filter(({ escaped }) => !escaped);
}

/** Whether `template` still holds a blank nothing filled. */
export function holdsBlank(template: string): boolean {
  return openBlanks(template).length > 0;
}

/** `value` with each blank nothing filled marked unresolved, as a command shows it. */
export function openBlanksUnresolved(value: ResolvedValue): ResolvedValue {
  const blanks = openBlanks(value.text);
  if (blanks.length === 0) {
    return value;
  }

  const spans: ResolvedSpan[] = [];
  let lastEnd = 0;

  for (const { blank, start, end } of blanks) {
    spans.push(
      ...sliceSpans(value.spans, lastEnd, start),
      ...sliceSpans(value.spans, start, end).map((span) => ({
        ...span,
        source: span.source && blankSource(sourceKey(span.source), blank.name),
        unresolved: true,
      })),
    );

    lastEnd = end;
  }

  spans.push(...sliceSpans(value.spans, lastEnd, value.text.length));
  return { text: value.text, spans };
}

export function getTemplateParamNames(template: string): string[] {
  const names = new Set<string>();
  addBlankNames(template, names);
  return [...names];
}

/** A blank's value, resolved against `params` first and its declared default otherwise. */
function blankValue(
  name: string,
  scope: BlankScope,
): ResolvedValue | undefined {
  const { params, cache, resolving } = scope;

  if (cache.has(name)) {
    return cache.get(name);
  }

  if (name in params) {
    cache.set(name, params[name]);
    return params[name];
  }

  const fallback = scope.defaults[name];
  if (fallback === undefined || resolving.has(name)) {
    cache.set(name, undefined);
    return undefined;
  }

  resolving.add(name);
  const resolved = fillBlanks(
    fallback.text,
    fallback.spans,
    readBlanks(fallback.text),
    scope,
  );
  resolving.delete(name);

  const value = resolved.fullyResolved
    ? { text: resolved.text, spans: resolved.spans }
    : undefined;
  cache.set(name, value);
  return value;
}

function fillBlanks(
  template: string,
  spans: readonly ResolvedSpan[],
  blanks: BlankMatch[],
  scope: BlankScope,
): ResolvedTemplate {
  if (blanks.length === 0) {
    return {
      text: template,
      fullyResolved: true,
      fills: [],
      spans: [...spans],
    };
  }

  let fullyResolved = true;
  const fills: FilledRange[] = [];
  let text = "";
  let lastEnd = 0;
  const pieces: ResolvedSpan[] = [];

  for (const { blank, escaped, foreign, bodyStart, start, end } of blanks) {
    text += template.slice(lastEnd, start);
    pieces.push(...sliceSpans(spans, lastEnd, start));
    lastEnd = end;

    if (escaped) {
      const from = scope.final ? start + 1 : start;
      text += template.slice(from, end);
      pieces.push(...sliceSpans(spans, from, end));
      continue;
    }

    // How deep the blank sits, what it came through and which variable declares it
    const wrote = spanAt(spans, start);
    const source = blankSource(wrote?.source ?? scope.context.key, blank.name);
    const depth = (wrote?.depth ?? 0) + 1;
    const via = wrote?.depth ? chainVia(wrote.via, wrote.source) : undefined;

    const value = foreign ? undefined : blankValue(blank.name, scope);
    const chainStart = bodyStart + blank.operationsAt;
    const written = (from: number) =>
      writtenBlankSpans(
        spans,
        from,
        end,
        wrote?.depth ?? 0,
        depth,
        source,
        via,
      );

    // An operation never reads a fill that holds something unresolved, nor a
    // blank that passes through it unfilled
    if (
      value &&
      blank.operations.length > 0 &&
      (hasUnresolvedSpans(value.spans) ||
        (!scope.final && holdsBlank(value.text)))
    ) {
      fullyResolved = false;
      text += VariableSyntax.BRACE_OPEN + value.text;
      text += template.slice(chainStart, end);
      pieces.push(
        ...unresolvedSpans(VariableSyntax.BRACE_OPEN, depth, source, via),
        ...placeSpans(value.spans, depth, source, via),
        ...written(chainStart),
      );

      continue;
    }

    const applied =
      value === undefined
        ? null
        : applyOperations(value.text, blank.operations, scope.context);

    if (!applied?.ok) {
      fullyResolved = false;
      text += template.slice(start, end);
      pieces.push(
        ...(scope.final ? written(start) : sliceSpans(spans, start, end)),
      );

      continue;
    }

    // The filling text keeps its own nesting, unless an operation rewrote it
    const produced =
      applied.spans ?? (blank.operations.length > 0 ? undefined : value?.spans);

    const placed = produced
      ? placeSpans(produced, depth, source, via)
      : [
          derivedBlankSpan(
            applied.text,
            depth,
            source,
            via,
            blank,
            value?.spans,
            sliceSpans(
              spans,
              chainStart,
              end - VariableSyntax.BRACE_CLOSE.length,
            ),
            applied.read,
          ),
        ];

    fills.push({
      start: text.length,
      end: text.length + applied.text.length,
      spans:
        produced ??
        placed.map((span) => ({
          ...span,
          depth: 0,
          source: undefined,
          via: undefined,
        })),
    });

    text += applied.text;
    pieces.push(...placed);
  }

  pieces.push(...sliceSpans(spans, lastEnd, template.length));
  return {
    text: text + template.slice(lastEnd),
    fullyResolved,
    fills,
    spans: mergeSpans(pieces),
  };
}

interface TemplateOptions {
  params: Record<string, ResolvedValue>;
  context: OperationContext;
  final: boolean;
  spans?: readonly ResolvedSpan[];
}

export function applyTemplateParams(
  template: string,
  { params, context, final, spans = flatSpans(template) }: TemplateOptions,
): ResolvedTemplate {
  const blanks = readBlanks(template).map((match) => ({
    ...match,
    foreign:
      (spanAt(spans, match.start)?.source ?? context.key) !== context.key,
  }));

  return fillBlanks(template, spans, blanks, {
    params,
    defaults: collectBlankDefaults(blanks, spans),
    context,
    final,
    cache: new Map(),
    resolving: new Set(),
  });
}
