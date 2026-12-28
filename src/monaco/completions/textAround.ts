import { MonacoLayout, VariableCompletionConfig } from "@/common/editorConfig";
import type { editor, IPosition } from "monaco-editor";

import { monaco } from "../setup";

interface TextAround {
  text: string;
  index: number;
  lineStart: number;
  /** Where `text` starts in the model. */
  offset: number;
}

/** The text around `position`. */
export function textAround(
  model: editor.ITextModel,
  position: IPosition,
): TextAround {
  const firstLine = Math.max(
    MonacoLayout.FIRST_LINE,
    position.lineNumber - VariableCompletionConfig.MAX_REFERENCE_LINES,
  );
  const lastLine = Math.min(
    model.getLineCount(),
    position.lineNumber + VariableCompletionConfig.MAX_REFERENCE_LINES,
  );
  const text = model.getValueInRange(
    new monaco.Range(
      firstLine,
      MonacoLayout.FIRST_COLUMN,
      lastLine,
      model.getLineMaxColumn(lastLine),
    ),
  );

  const offset = model.getOffsetAt({
    lineNumber: firstLine,
    column: MonacoLayout.FIRST_COLUMN,
  });
  const index = model.getOffsetAt(position) - offset;

  return { text, index, lineStart: index - (position.column - 1), offset };
}
