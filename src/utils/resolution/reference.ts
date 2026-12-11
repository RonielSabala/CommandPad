import { ReferenceConfig } from "@/common/config";
import { ReferenceSurface } from "@/common/enums";
import type { ResolvedSpan } from "@/common/types";
import { VariableSyntax } from "@/common/variableSyntax";

import type { ChainRead, OperationChunk } from "./operations";
import { applyOperations } from "./operations";
import type { ResolvedTemplate } from "./params";
import {
  applyTemplateParams,
  chainOrigins,
  holdsBlank,
  openBlanksUnresolved,
  parseParam,
} from "./params";
import {
  chainVia,
  flatSpans,
  hasUnresolvedSpans,
  isTraced,
  literalGroupSpans,
  mergeSpans,
  nestSpans,
  sliceSpans,
  spansText,
  unresolvedSpans,
} from "./spans";
import type { ReferenceBodyChunk } from "./token";
import {
  escapeLiteralBraceSpans,
  literalBraceSpans,
  scanBraces,
  splitReferenceBody,
  splitReferenceParts,
  unescapeBraceSpans,
  unescapeBraces,
} from "./token";
import type { ResolvedValue, VariableLookup } from "./types";

/** Whether a `{;name}` blank reaches the end of the line on this surface. */
const BLANKS_ARE_FINAL: Record<ReferenceSurface, boolean> = {
  [ReferenceSurface.COMMAND]: true,
  [ReferenceSurface.VALUE]: false,
};

export interface ReferenceContext {
  surface: ReferenceSurface;
  lookup: VariableLookup;
}

interface ResolvedReference {
  key: string;
  text: string;
  resolved: boolean;
  spans: ResolvedSpan[];
  /**
   * Whether the braces spell a reference at all. A template blank and a brace
   * group carrying no operation do not.
   */
  isReference: boolean;
}

interface ResolvedChunk {
  text: string;
  spans: ResolvedSpan[];
  fullyResolved: boolean;
}

/**
 * An unnamed reference names no variable. It has to carry at least one
 * operation, and it must not open with a template blank.
 */
function unnamedValue(chunks: ReferenceBodyChunk[]): ResolvedValue | undefined {
  if (chunks[0]?.separator === VariableSyntax.PARAM_SEPARATOR) {
    return undefined;
  }

  return chunks.some(
    (chunk) => chunk.separator === VariableSyntax.OPERATION_SEPARATOR,
  )
    ? { text: "", spans: [] }
    : undefined;
}

/** The part of `carried` covering `[start, end)`, when there is one. */
function sliceCarried(
  carried: readonly ResolvedSpan[] | undefined,
  start: number,
  end: number,
): ResolvedSpan[] | undefined {
  return carried && sliceSpans(carried, start, end);
}

/**
 * The spans of `[start, end)` of a filled template, as its fills from `first` on
 * and the template wrote it.
 */
function filledSpans(
  template: ResolvedTemplate,
  first: number,
  start: number,
  end: number,
): ResolvedSpan[] {
  const { text, fills } = template;
  const spans: ResolvedSpan[] = [];
  let at = start;

  for (
    let next = first;
    next < fills.length && fills[next].start < end;
    next++
  ) {
    const { start: from, end: to, spans: filled } = fills[next];
    const upTo = Math.min(to, end);

    spans.push(
      ...flatSpans(text.slice(at, from)),
      ...sliceSpans(filled, at - from, upTo - from),
    );

    at = Math.max(at, upTo);
  }

  spans.push(...flatSpans(text.slice(at, end)));
  return spans;
}

/**
 * The spans of `text`, which starts at `start` of what `carried` describes. What
 * a fill wrote keeps the keys it came from and whether it failed; `own` gives
 * the rest.
 */
function carriedSpans(
  text: string,
  start: number,
  carried: readonly ResolvedSpan[] | undefined,
  own: (text: string) => ResolvedSpan[],
): ResolvedSpan[] {
  if (!carried) {
    return own(text);
  }

  return mergeSpans(
    sliceSpans(carried, start, start + text.length).flatMap((span) => {
      if (span.depth > 0 && isTraced(span)) {
        return [span];
      }

      return span.derivedFrom
        ? own(span.text).map((mine) => ({ ...span, ...mine }))
        : own(span.text);
    }),
  );
}

/**
 * Resolves the references written inside a param value or an operation, before
 * either is parsed. It reports the spans of what it resolved too.
 */
function resolveChunk(
  text: string,
  context: ReferenceContext,
  key: string,
  refilling: readonly string[],
  consumesEscapes: boolean,
  carried?: readonly ResolvedSpan[],
): ResolvedChunk {
  let fullyResolved = true;
  const source = key || undefined;
  const own = (literal: string) => flatSpans(literal, source);

  if (!text.includes(VariableSyntax.BRACE_OPEN)) {
    return {
      text,
      spans: carriedSpans(text, 0, carried, own),
      fullyResolved,
    };
  }

  const spans: ResolvedSpan[] = [];
  let at = 0;

  for (const part of splitReferenceParts(text, context.surface)) {
    const start = at;
    at += part.text.length;

    if (!part.match) {
      const literal = consumesEscapes
        ? unescapeBraces(part.text, context.surface)
        : part.text;

      // Dropping a backslash moves what follows off the carried spans
      spans.push(
        ...carriedSpans(
          literal,
          start,
          literal === part.text ? carried : undefined,
          own,
        ),
      );

      continue;
    }

    const reference = resolveReferenceAt(
      part.match.token,
      part.match.raw,
      context,
      refilling,
      sliceCarried(carried, start + 1, at - 1),
    );

    if (!reference.resolved) {
      fullyResolved = false;
    }

    spans.push(...nestSpans(reference.spans, reference.key));
  }

  const merged = mergeSpans(spans);
  return { text: spansText(merged), spans: merged, fullyResolved };
}

/**
 * The span of what `operations` made of `value`, `chain` spelling those
 * operations as the reference wrote them.
 */
function derivedSpans(
  text: string,
  key: string,
  value: OperationChunk,
  operations: readonly OperationChunk[],
  chain: string,
  read: readonly ChainRead[],
): ResolvedSpan[] {
  if (!text) {
    return [];
  }

  const span: ResolvedSpan = {
    text,
    depth: 0,
    source: key || undefined,
    operations: chain,
  };

  const origins = chainOrigins(read, value.spans, key, operations);
  if (origins.length > 0) {
    span.derivedFrom = origins;
  }

  return [span];
}

/** The spans an operation handed on whole. */
function passedSpans(
  spans: readonly ResolvedSpan[],
  link: string,
): ResolvedSpan[] {
  return spans.map((span) =>
    span.depth > 0 ? { ...span, via: chainVia(link, span.via) } : span,
  );
}

/** Describes a reference that did not resolve. */
function failedSpans(
  token: string,
  raw: string,
  context: ReferenceContext,
  refilling: readonly string[],
  source: string | undefined,
  carried?: readonly ResolvedSpan[],
): ResolvedSpan[] {
  if (!carried && !raw.includes(VariableSyntax.BRACE_OPEN)) {
    return unresolvedSpans(token, 0, source);
  }

  const keyEnd = splitReferenceBody(raw)[0].text.length;
  return mergeSpans([
    ...unresolvedSpans(VariableSyntax.BRACE_OPEN, 0, source),
    ...failedBodySpans(raw, keyEnd, context, refilling, source, carried),
    ...unresolvedSpans(VariableSyntax.BRACE_CLOSE, 0, source),
  ]);
}

/** Describes a reference body that did not resolve. Each reference written
 * in it past `keyEnd` is shown resolved, one level deeper.
 */
function failedBodySpans(
  raw: string,
  keyEnd: number,
  context: ReferenceContext,
  refilling: readonly string[],
  source: string | undefined,
  carried?: readonly ResolvedSpan[],
): ResolvedSpan[] {
  const spans: ResolvedSpan[] = [];
  const failed = (from: string | undefined) => (text: string) =>
    unresolvedSpans(text, 0, from);

  let at = 0;

  for (const part of splitReferenceParts(raw, context.surface)) {
    const start = at;
    at += part.text.length;

    if (!part.match) {
      spans.push(...carriedSpans(part.text, start, carried, failed(source)));
      continue;
    }

    const nested = resolveReferenceAt(
      part.match.token,
      part.match.raw,
      context,
      refilling,
      sliceCarried(carried, start + 1, at - 1),
    );

    const shown =
      nested.isReference && (part.match.start >= keyEnd || !nested.resolved);

    spans.push(
      ...(shown
        ? nestSpans(nested.spans, nested.key)
        : carriedSpans(
            part.match.token,
            start,
            carried,
            failed(nested.isReference ? source : undefined),
          )),
    );
  }

  return spans;
}

/**
 * Resolves the references a filled template produced, so a value that is itself
 * a template resolves rather than being emitted as literal text. Only a brace
 * group a fill reached can spell a new reference; one that fails as it was
 * written keeps the spans it had, which name the path it came through.
 */
function resolveFilledTemplate(
  template: ResolvedTemplate,
  context: ReferenceContext,
  key: string,
  refilling: readonly string[],
): ResolvedValue {
  const source = key || undefined;

  if (refilling.length >= ReferenceConfig.MAX_TEMPLATE_DEPTH) {
    return {
      text: template.text,
      spans: unresolvedSpans(template.text, 0, source),
    };
  }

  const inner = [...refilling, key];
  const spans: ResolvedSpan[] = [];
  let fullyResolved = true;
  let lastEnd = 0;

  // Fills come in text order, like the groups, so one pass pairs them
  const { fills } = template;
  let fill = 0;

  // The text from `start` to `end` as it is
  const keep = (start: number, end: number): void => {
    if (end <= start) {
      return;
    }

    spans.push(
      ...literalBraceSpans({
        text: template.text.slice(start, end),
        spans: sliceSpans(template.spans, start, end),
      }).spans,
    );
  };

  for (const match of scanBraces(template.text, true)) {
    keep(lastEnd, match.start);
    lastEnd = match.end;

    while (fill < fills.length && fills[fill].end <= match.start) {
      fill += 1;
    }

    if (fill === fills.length || fills[fill].start >= match.end) {
      keep(match.start, match.end);
      continue;
    }

    const reference = resolveReferenceAt(
      match.token,
      match.raw,
      context,
      inner,
      filledSpans(template, fill, match.start + 1, match.end - 1),
    );

    const resolved =
      reference.isReference &&
      reference.resolved &&
      !hasUnresolvedSpans(reference.spans);

    if (!resolved && reference.text === match.token) {
      keep(match.start, match.end);
      continue;
    }

    // Braces that spell no reference are text the fill produced
    if (!reference.isReference) {
      spans.push(...literalGroupSpans(reference.spans, source));
      continue;
    }

    fullyResolved &&= resolved;
    spans.push(...nestSpans(reference.spans, reference.key));
  }

  keep(lastEnd, template.text.length);
  const merged = mergeSpans(spans);
  const text = spansText(merged);

  // A fill that rewrote nothing keeps the nesting its blanks gave it
  return fullyResolved && text === template.text
    ? template
    : { text, spans: merged };
}

/** Resolves one `{KEY;params|operations}` reference against `context.lookup`. */
export function resolveReference(
  token: string,
  raw: string,
  context: ReferenceContext,
): ResolvedReference {
  return resolveReferenceAt(token, raw, context, []);
}

/** `carried` describes `raw` when a fill wrote some of it. */
function resolveReferenceAt(
  token: string,
  raw: string,
  context: ReferenceContext,
  refilling: readonly string[],
  carried?: readonly ResolvedSpan[],
): ResolvedReference {
  const [keyChunk, ...rest] = splitReferenceBody(raw);
  const keyText = keyChunk.text;
  const key = keyText.trim();
  const source = key || undefined;

  const rawReference = (isReference: boolean): ResolvedReference => {
    const spans = failedSpans(token, raw, context, refilling, source, carried);
    return { key, text: spansText(spans), resolved: false, isReference, spans };
  };
  const unresolvedReference = (): ResolvedReference => rawReference(true);

  // Stop infinite nesting
  if (key && refilling.includes(key)) {
    return unresolvedReference();
  }

  const value = key ? context.lookup(key) : unnamedValue(rest);
  if (value === undefined) {
    // A key that resolved to nothing is a reference that failed; an empty key
    // reaching here is a blank or a brace group, which is not a reference.
    return rawReference(!!key);
  }

  const final = BLANKS_ARE_FINAL[context.surface];
  const params: Record<string, ResolvedValue> = {};
  const operations: OperationChunk[] = [];
  const writtenOperations: string[] = [];

  // Where each operation's separator sits
  const operationStarts: number[] = [];
  let chunkStart = keyText.length;

  for (const chunk of rest) {
    const isOperation = chunk.separator === VariableSyntax.OPERATION_SEPARATOR;
    const start = chunkStart;
    const textStart = start + chunk.separator.length;
    chunkStart = textStart + chunk.text.length;

    const resolved = resolveChunk(
      chunk.text,
      context,
      key,
      refilling,
      isOperation,
      sliceCarried(carried, textStart, chunkStart),
    );

    if (isOperation) {
      // A blank passing through stays open, so an operation reads it unresolved
      operations.push(
        literalBraceSpans(final ? resolved : openBlanksUnresolved(resolved)),
      );

      operationStarts.push(start);
      writtenOperations.push(chunk.separator + chunk.text.trim());
      continue;
    }

    if (!resolved.fullyResolved) {
      return unresolvedReference();
    }

    const param = parseParam(resolved);
    if (param) {
      params[param.name] = param.value;
    }
  }

  const template = applyTemplateParams(value.text, {
    params,
    context: { key },
    final,
    spans: value.spans,
  });

  // A refill drops the backslashes it carries on its way through
  const output =
    template.fills.length > 0
      ? resolveFilledTemplate(template, context, key, refilling)
      : unescapeBraceSpans(template, context.surface);

  // A chain that broke shows `shown` in place of what precedes `restStart
  const brokenChain = (
    shown: readonly ResolvedSpan[],
    restStart: number,
  ): ResolvedReference => {
    const spans = mergeSpans([
      ...unresolvedSpans(VariableSyntax.BRACE_OPEN, 0, source),
      ...shown,
      ...failedBodySpans(
        raw.slice(restStart),
        0,
        context,
        refilling,
        source,
        sliceCarried(carried, restStart, raw.length),
      ),
      ...unresolvedSpans(VariableSyntax.BRACE_CLOSE, 0, source),
    ]);

    return {
      key,
      text: spansText(spans),
      resolved: false,
      isReference: true,
      spans,
    };
  };

  // An operation never reads a value that holds something unresolved, nor a
  // blank that passes through it unfilled
  if (
    operations.length > 0 &&
    (hasUnresolvedSpans(output.spans) || (!final && holdsBlank(output.text)))
  ) {
    return brokenChain(output.spans, operationStarts[0]);
  }

  const applied = applyOperations(literalBraceSpans(output).text, operations, {
    key,
  });

  // What the operations before `end` produced
  const appliedSpans = (end: number): ResolvedSpan[] =>
    applied.spans && applied.passedAt !== undefined
      ? passedSpans(applied.spans, key + writtenOperations[applied.passedAt])
      : derivedSpans(
          applied.text,
          key,
          output,
          operations,
          writtenOperations.slice(0, end).join(""),
          applied.read,
        );

  if (!applied.ok) {
    if (applied.failedAt === 0) {
      return unresolvedReference();
    }

    const produced = escapeLiteralBraceSpans(
      { text: applied.text, spans: appliedSpans(applied.failedAt) },
      context.surface,
    );

    // A chain that produced nothing stays as written
    const keepsBody = !!key && !produced.text;
    const shown = !keepsBody
      ? produced.spans
      : value.text
        ? nestSpans(flatSpans(keyText, key), key)
        : unresolvedSpans(keyText, 1, key);

    return brokenChain(
      shown,
      keepsBody ? keyText.length : operationStarts[applied.failedAt],
    );
  }

  if (key && !value.text && !applied.text) {
    return unresolvedReference();
  }

  if (operations.length === 0) {
    return { key, ...output, resolved: true, isReference: true };
  }

  const result = escapeLiteralBraceSpans(
    { text: applied.text, spans: appliedSpans(operations.length) },
    context.surface,
  );

  return { key, ...result, resolved: true, isReference: true };
}
