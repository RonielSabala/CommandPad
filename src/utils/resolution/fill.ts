import { BlankFillConfig, ReferenceConfig } from "@/common/config";
import { ReferenceSurface } from "@/common/enums";
import type { ResolvedSpan } from "@/common/types";
import { VariableSyntax } from "@/common/variableSyntax";

import { resolveCommandText } from "./command";
import { sourceKey, sourceParam } from "./params";
import { maskSpans } from "./segments";
import { spansJoin } from "./spans";
import {
  scanReferences,
  splitReferenceBody,
  type ReferenceMatch,
} from "./token";
import type { VariableScope } from "./types";

/** Text to insert into a command, and where the caret goes after it. */
export interface BlankFill {
  at: number;
  insert: string;
  caret: number;
}

/** Which of its reference's shown unresolved spans named by one source a span is. */
export interface BlankOccurrence extends VariableScope {
  index: number;
}

/** A reference that reads the blank's variable and leaves the blank unfilled. */
interface Candidate {
  fill: BlankFill;
  keyAt: number;
}

/**
 * How the `index`-th reference in `rawText` fills the blank `source` names:
 * through that reference, or through a reference nested in it that reads the
 * blank's variable and leaves the blank unfilled. With several of them,
 * `occurrence` tells which one the span came through.
 */
export function blankFill(
  rawText: string,
  index: number,
  source: string,
  occurrence?: BlankOccurrence,
): BlankFill | null {
  const name = sourceParam(source);
  if (name === undefined) {
    return null;
  }

  const match = scanReferences(rawText, ReferenceSurface.COMMAND)[index];
  if (!match) {
    return null;
  }

  const key = sourceKey(source);
  const candidates = referenceFills(match, key, name);
  if (candidates.length === 0) {
    return null;
  }

  if (!occurrence) {
    return candidates.length === 1 ? candidates[0].fill : null;
  }

  return (
    hoveredCandidate(match, candidates, key, source, occurrence)?.fill ?? null
  );
}

/**
 * The candidates of `match` (start absolute) and of every reference inside
 * it, in the order their keys are written.
 */
function referenceFills(
  match: ReferenceMatch,
  key: string,
  name: string,
): Candidate[] {
  const [keyChunk, ...rest] = splitReferenceBody(match.raw);
  const candidates: Candidate[] = [];
  const keyChunkText = keyChunk.text;

  let at = match.start + VariableSyntax.BRACE_OPEN.length + keyChunkText.length;
  let paramsEnd: number | null = null;
  let own: BlankFill | null | undefined;

  for (const { text: chunkText, separator } of rest) {
    const start = at + separator.length;
    at = start + chunkText.length;

    // The key is never resolved, but every other chunk is
    for (const nested of scanReferences(chunkText, ReferenceSurface.COMMAND)) {
      candidates.push(
        ...referenceFills(
          { ...nested, start: start + nested.start },
          key,
          name,
        ),
      );
    }

    if (paramsEnd !== null || separator !== VariableSyntax.PARAM_SEPARATOR) {
      paramsEnd ??= start - separator.length;
      continue;
    }

    const assignment = chunkText.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
    const written =
      assignment === -1 ? chunkText : chunkText.slice(0, assignment);

    if (own !== undefined || written.trim() !== name) {
      continue;
    }

    const value =
      assignment === -1
        ? ""
        : chunkText.slice(assignment + VariableSyntax.PARAM_ASSIGNMENT.length);

    if (value.trim() !== "") {
      // Filled, so the blank isn't this reference's
      own = null;
      continue;
    }

    // Already named, it only needs its value
    const end = start + chunkText.trimEnd().length;
    const insert = assignment === -1 ? VariableSyntax.PARAM_ASSIGNMENT : "";
    own = { at: end, insert, caret: end + insert.length };
  }

  if (keyChunkText.trim() !== key || own === null) {
    return candidates;
  }

  if (own === undefined) {
    const point = paramsEnd ?? at;
    const insert = `${VariableSyntax.PARAM_SEPARATOR}${name}${VariableSyntax.PARAM_ASSIGNMENT}`;
    own = { at: point, insert, caret: point + insert.length };
  }

  const keyAt =
    match.start +
    VariableSyntax.BRACE_OPEN.length +
    keyChunkText.length -
    keyChunkText.trimStart().length;

  return [{ fill: own, keyAt }, ...candidates];
}

/** The candidate the `occurrence`-th span named by `source` came through. */
function hoveredCandidate(
  match: ReferenceMatch,
  candidates: readonly Candidate[],
  key: string,
  source: string,
  { index, variableMap, secretKeys }: BlankOccurrence,
): Candidate | null {
  const value = variableMap[key];
  if (!value) {
    return null;
  }

  const param = source.slice(key.length);
  const isSecret = secretKeys.has(key);

  const aliasedMap = { ...variableMap };
  const aliasedSecrets = new Set(secretKeys);
  const bySource = new Map<string, number>();

  // Keys are in text order, so the token is rebuilt in one pass

  let token = "";
  let copied = 0;
  const aliasStart = `${key}${BlankFillConfig.ALIAS_MARK}`;

  candidates.forEach(({ keyAt }, i) => {
    const alias = `${aliasStart}${i}`;

    aliasedMap[alias] = {
      text: value.text,
      spans: value.spans.map((span) =>
        span.source === key ? { ...span, source: alias } : span,
      ),
    };

    if (isSecret) {
      aliasedSecrets.add(alias);
    }

    bySource.set(alias + param, i);

    const at = keyAt - match.start;
    token += match.token.slice(copied, at) + alias;
    copied = at + key.length;
  });

  token += match.token.slice(copied);

  /** The candidate that left `span`'s blank, -1 for one written inside a value. */
  const writer = (span: ResolvedSpan | null): number | undefined => {
    if (!span?.unresolved || span.source === undefined) {
      return undefined;
    }

    return span.source === source ? -1 : bySource.get(span.source);
  };

  /** `fill` as the preview spells it, every candidate's blank under `key`. */
  const unaliasFill = (fill: string | undefined): string | undefined =>
    fill?.includes(aliasStart)
      ? fill
          .split(ReferenceConfig.FILL_SEPARATOR)
          .map((blank) =>
            blank.startsWith(aliasStart)
              ? key + blank.slice(sourceKey(blank).length)
              : blank,
          )
          .join(ReferenceConfig.FILL_SEPARATOR)
      : fill;

  // Neighbors that differed only by alias are one shown span
  const shown: Set<number>[] = [];
  let last: ResolvedSpan | null = null;

  const [segment] = resolveCommandText(token, aliasedMap);

  for (const span of maskSpans(segment?.spans ?? [], aliasedSecrets)) {
    const i = writer(span);

    if (!span || i === undefined) {
      last = null;
      continue;
    }

    const unaliased = { ...span, source, fill: unaliasFill(span.fill) };

    if (last && spansJoin(last, unaliased)) {
      shown[shown.length - 1].add(i);
    } else {
      shown.push(new Set([i]));
    }

    last = unaliased;
  }

  const hovered = shown[index];
  if (hovered?.size !== 1) {
    return null;
  }

  const [i] = hovered;
  return candidates[i] ?? null;
}
