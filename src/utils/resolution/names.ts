import { ReferenceChunk, ReferenceSurface } from "@/common/enums";
import {
  CallGroup,
  OperationKeywordRegex,
  VariableSyntax,
} from "@/common/variableSyntax";
import { trimmedStart } from "@/utils/string";

import { operationSignature, readNegation } from "./operations";
import { openReferenceAt, referenceEndAt, splitReferenceBody } from "./token";

interface ReferenceName {
  chunk: typeof ReferenceChunk.KEY | typeof ReferenceChunk.OPERATION;
  text: string;
  start: number;
  end: number;
}

type ChunkName = Pick<ReferenceName, "chunk" | "text" | "start">;

function operationName(text: string): ChunkName | null {
  const negation = readNegation(text)?.length ?? 0;
  const rest = text.slice(negation);
  const keyword = OperationKeywordRegex.exec(rest)?.groups?.[CallGroup.KEYWORD];

  return keyword && operationSignature(keyword)
    ? {
        chunk: ReferenceChunk.OPERATION,
        text: keyword,
        start: negation + trimmedStart(rest),
      }
    : null;
}

function chunkName(separator: string, text: string): ChunkName | null {
  if (separator === VariableSyntax.OPERATION_SEPARATOR) {
    return operationName(text);
  }

  return separator === ""
    ? {
        chunk: ReferenceChunk.KEY,
        text: text.trim(),
        start: trimmedStart(text),
      }
    : null;
}

/** The key or keyword the character at `index` belongs to. */
export function referenceNameAt(
  text: string,
  index: number,
): ReferenceName | null {
  const reference = openReferenceAt(text, index, ReferenceSurface.COMMAND);
  const referenceEnd = reference && referenceEndAt(text, reference.start);

  if (!reference || referenceEnd === null) {
    return null;
  }

  let at = reference.start + VariableSyntax.BRACE_OPEN.length;
  const body = text.slice(at, referenceEnd - VariableSyntax.BRACE_CLOSE.length);

  for (const { separator, text: written } of splitReferenceBody(body)) {
    at += separator.length;

    if (index < at + written.length) {
      const name = chunkName(separator, written);
      if (!name) {
        return null;
      }

      const start = at + name.start;
      const end = start + name.text.length;

      return start <= index && index < end ? { ...name, start, end } : null;
    }

    at += written.length;
  }

  return null;
}
