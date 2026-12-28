import { ReferenceChunk, ReferenceSurface } from "@/common/enums";
import {
  CallGroup,
  OperationKeywordRegex,
  VariableSyntax,
} from "@/common/variableSyntax";
import { trimmedStart } from "@/utils/string";

import { operationSignature, readNegation } from "./operations";
import {
  type ReferenceBodyChunk,
  scanReferences,
  splitReferenceBody,
} from "./token";

export interface ReferenceChunkMatch extends ReferenceBodyChunk {
  start: number;
  raw: string;
  key: string;
}

export interface ReferenceName {
  chunk: typeof ReferenceChunk.KEY | typeof ReferenceChunk.OPERATION;
  text: string;
  start: number;
  end: number;
}

/** The key or keyword a chunk writes. */
export function chunkName({
  separator,
  text,
  start,
}: ReferenceChunkMatch): ReferenceName | null {
  if (separator === "") {
    const key = text.trim();
    const at = start + trimmedStart(text);

    return key
      ? {
          chunk: ReferenceChunk.KEY,
          text: key,
          start: at,
          end: at + key.length,
        }
      : null;
  }

  if (separator !== VariableSyntax.OPERATION_SEPARATOR) {
    return null;
  }

  const negation = readNegation(text)?.length ?? 0;
  const rest = text.slice(negation);
  const keyword = OperationKeywordRegex.exec(rest)?.groups?.[CallGroup.KEYWORD];

  if (!keyword || !operationSignature(keyword)) {
    return null;
  }

  const at = start + negation + trimmedStart(rest);
  return {
    chunk: ReferenceChunk.OPERATION,
    text: keyword,
    start: at,
    end: at + keyword.length,
  };
}

/** Every chunk of the references in `text`. */
export function* referenceChunks(
  text: string,
  offset = 0,
): Generator<ReferenceChunkMatch> {
  for (const { raw, start } of scanReferences(text, ReferenceSurface.COMMAND)) {
    let at = offset + start + VariableSyntax.BRACE_OPEN.length;

    const chunks = splitReferenceBody(raw);
    const key = chunks[0].text.trim();

    for (const { separator, text: written } of chunks) {
      at += separator.length;

      yield* referenceChunks(written, at);
      yield { separator, text: written, start: at, raw, key };

      at += written.length;
    }
  }
}

/** Every key and keyword `text` writes in a reference. */
export function* referenceNames(text: string): Generator<ReferenceName> {
  for (const chunk of referenceChunks(text)) {
    const name = chunkName(chunk);
    if (name) {
      yield name;
    }
  }
}

/** The key or keyword the character at `index` belongs to. */
export function referenceNameAt(
  text: string,
  index: number,
): ReferenceName | null {
  for (const name of referenceNames(text)) {
    if (name.start <= index && index < name.end) {
      return name;
    }
  }

  return null;
}
