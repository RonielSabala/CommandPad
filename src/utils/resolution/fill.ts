import { ReferenceSurface } from "@/common/enums";
import { VariableSyntax } from "@/common/variableSyntax";

import { sourceKey, sourceParam } from "./params";
import {
  scanReferences,
  splitReferenceBody,
  type ReferenceMatch,
} from "./token";

/** Text to insert into a command, and where the caret goes after it. */
export interface BlankFill {
  at: number;
  insert: string;
  caret: number;
}

/** How the `index`-th reference in `rawText` fills the blank `source` names. */
export function blankFill(
  rawText: string,
  index: number,
  source: string,
): BlankFill | null {
  const name = sourceParam(source);
  if (name === undefined) {
    return null;
  }

  const match = scanReferences(rawText, ReferenceSurface.COMMAND)[index];
  if (!match) {
    return null;
  }

  // Several candidates can't tell which one the hovered blank came through
  const fills = referenceFills(match, sourceKey(source), name);
  return fills.length === 1 ? fills[0] : null;
}

/** The fills of `match` (start absolute) and of every reference inside it. */
function referenceFills(
  match: ReferenceMatch,
  key: string,
  name: string,
): BlankFill[] {
  const [keyChunk, ...rest] = splitReferenceBody(match.raw);
  const fills: BlankFill[] = [];

  let at =
    match.start + VariableSyntax.BRACE_OPEN.length + keyChunk.text.length;
  let paramsEnd: number | null = null;
  let own: BlankFill | null | undefined;

  for (const { text: chunkText, separator } of rest) {
    const start = at + separator.length;
    at = start + chunkText.length;

    // The key is never resolved, but every other chunk is
    for (const nested of scanReferences(chunkText, ReferenceSurface.COMMAND)) {
      fills.push(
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

    // Filled, so the blank isn't this reference's
    if (value.trim() !== "") {
      own = null;
      continue;
    }

    // Already named, it only needs its value
    const end = start + chunkText.trimEnd().length;
    const insert = assignment === -1 ? VariableSyntax.PARAM_ASSIGNMENT : "";
    own = { at: end, insert, caret: end + insert.length };
  }

  if (keyChunk.text.trim() !== key || own === null) {
    return fills;
  }

  if (own === undefined) {
    const point = paramsEnd ?? at;
    const insert = `${VariableSyntax.PARAM_SEPARATOR}${name}${VariableSyntax.PARAM_ASSIGNMENT}`;
    own = { at: point, insert, caret: point + insert.length };
  }

  return [own, ...fills];
}
