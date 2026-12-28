import { ReferenceChunk } from "@/common/enums";
import { referenceNameAt } from "@/utils/resolution";
import type { editor, IPosition, Range } from "monaco-editor";

import {
  modelCompletions,
  modelVariableLinks,
  readCompletions,
  textAround,
  type VariableCompletion,
} from "./completions";
import { monaco } from "./setup";

interface HoveredOperation {
  range: Range;
  keyword: string;
  variable?: undefined;
}

interface HoveredVariable {
  range: Range;
  variable: VariableCompletion;
  goToDefinition?: () => void;
  edit?: (anchor: HTMLElement) => void;
}

export type HoveredName = HoveredOperation | HoveredVariable;

/** The operation or defined variable written at `position`. */
export function hoveredNameAt(
  instance: editor.ICodeEditor,
  position: IPosition,
): HoveredName | null {
  const model = instance.getModel();
  const uri = model?.uri.toString() ?? "";
  const source = modelCompletions.get(uri);

  // A masked value never tells what it holds
  const { enabled } = instance.getOption(monaco.editor.EditorOption.hover);
  if (!model || !source || !enabled) {
    return null;
  }

  const { text, index, offset } = textAround(model, position);
  const name = referenceNameAt(text, index);
  if (!name) {
    return null;
  }

  const range = monaco.Range.fromPositions(
    model.getPositionAt(offset + name.start),
    model.getPositionAt(offset + name.end),
  );

  if (name.chunk === ReferenceChunk.OPERATION) {
    return { range, keyword: name.text };
  }

  const variable = readCompletions(source).find(({ key }) => key === name.text);
  if (!variable) {
    return null;
  }

  const { goToDefinition, edit } = modelVariableLinks.get(uri) ?? {};

  return {
    range,
    variable,
    goToDefinition: goToDefinition && (() => goToDefinition(variable)),
    edit:
      edit && !variable.origin?.embed
        ? (anchor) => edit(variable, anchor)
        : undefined,
  };
}
