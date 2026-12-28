import { ReferenceChunk, ReferenceHighlight } from "@/common/enums";
import { ESCAPE_CHAR } from "@/common/regex";
import {
  CallSyntax,
  EscapedBraceOpenRegex,
  VariableSyntax,
} from "@/common/variableSyntax";
import { trimmedStart } from "@/utils/string";

import { chunkName, referenceChunks } from "./names";
import { operationCall } from "./operations";
import { paramChunkName, readBlank } from "./params";
import { isConstantVariableKey } from "./variables";

interface HighlightedRange {
  highlight: ReferenceHighlight;
  start: number;
  end: number;
}

/** What to color in the references of `text`, their brackets aside. */
export function referenceHighlights(
  text: string,
  defined: ReadonlySet<string>,
): HighlightedRange[] {
  const ranges: HighlightedRange[] = [];

  const add = (highlight: ReferenceHighlight, start: number, end: number) =>
    ranges.push({ highlight, start, end });

  const addPunctuation = (start: number, char: string) =>
    add(ReferenceHighlight.PUNCTUATION, start, start + char.length);

  for (const { index } of text.matchAll(EscapedBraceOpenRegex)) {
    addPunctuation(index, ESCAPE_CHAR);
  }

  for (const chunk of referenceChunks(text)) {
    const { separator, text: written, start } = chunk;
    const name = chunkName(chunk);

    if (separator === VariableSyntax.PARAM_SEPARATOR) {
      if (defined.has(chunk.key) || readBlank(chunk.raw)) {
        addPunctuation(start - separator.length, separator);

        const param = paramChunkName(written);
        if (param) {
          const at = start + trimmedStart(written);
          add(ReferenceHighlight.PARAM, at, at + param.length);
        }

        const assignment = written.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
        if (assignment !== -1) {
          addPunctuation(start + assignment, VariableSyntax.PARAM_ASSIGNMENT);
        }
      }
    } else if (name?.chunk === ReferenceChunk.OPERATION) {
      addPunctuation(start - separator.length, separator);
      add(
        ReferenceHighlight.OPERATION,
        start + trimmedStart(written),
        name.end,
      );

      const open = written.indexOf(CallSyntax.ARGUMENT_OPEN);
      const args = open === -1 ? undefined : operationCall(written)?.args;
      let at = start + open + CallSyntax.ARGUMENT_OPEN.length;

      args?.forEach((arg, i) => {
        if (i > 0) {
          addPunctuation(at, CallSyntax.ARGUMENT_SEPARATOR);
          at += CallSyntax.ARGUMENT_SEPARATOR.length;
        }

        if (arg) {
          add(ReferenceHighlight.ARGUMENT, at, at + arg.length);
          at += arg.length;
        }
      });
    } else if (name && defined.has(name.text)) {
      add(
        isConstantVariableKey(name.text)
          ? ReferenceHighlight.CONSTANT
          : ReferenceHighlight.VARIABLE,
        name.start,
        name.end,
      );
    }
  }

  return ranges;
}
