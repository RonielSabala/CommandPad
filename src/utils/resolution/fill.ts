import { ReferenceSurface } from "@/common/enums";
import { VariableSyntax } from "@/common/variableSyntax";

import { sourceKey, sourceParam } from "./params";
import { scanReferences, splitReferenceBody } from "./token";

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

  const [keyChunk, ...rest] = splitReferenceBody(match.raw);
  if (keyChunk.text.trim() !== sourceKey(source)) {
    return null;
  }

  let at =
    match.start + VariableSyntax.BRACE_OPEN.length + keyChunk.text.length;

  for (const { text: chunkText, separator: chunkSeparator } of rest) {
    if (chunkSeparator !== VariableSyntax.PARAM_SEPARATOR) {
      break;
    }

    const start = at + chunkSeparator.length;
    at = start + chunkText.length;

    const assignment = chunkText.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
    const written =
      assignment === -1 ? chunkText : chunkText.slice(0, assignment);

    if (written.trim() !== name) {
      continue;
    }

    // Already named
    const end = start + chunkText.trimEnd().length;
    const insert = assignment === -1 ? VariableSyntax.PARAM_ASSIGNMENT : "";

    return { at: end, insert, caret: end + insert.length };
  }

  const insert = `${VariableSyntax.PARAM_SEPARATOR}${name}${VariableSyntax.PARAM_ASSIGNMENT}`;
  return { at, insert, caret: at + insert.length };
}
