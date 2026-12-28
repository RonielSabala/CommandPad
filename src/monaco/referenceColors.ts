import { REFERENCE_CLASS } from "@/common/constants/css";
import { VariableSyntax } from "@/common/variableSyntax";
import { referenceHighlights } from "@/utils/resolution";
import type { editor } from "monaco-editor";

import { readCompletions, type CompletionSource } from "./completions";
import { monaco } from "./setup";

type Decoration = editor.IModelDeltaDecoration;

const recolors = new Set<() => void>();

/** Colors every CommandPad editor again. */
export function recolorReferences(): void {
  recolors.forEach((recolor) => recolor());
}

function referenceDecorations(
  model: editor.ITextModel,
  completions: CompletionSource,
): Decoration[] {
  const text = model.getValue();
  if (!text.includes(VariableSyntax.BRACE_OPEN)) {
    return [];
  }

  const defined = new Set(readCompletions(completions).map(({ key }) => key));

  return referenceHighlights(text, defined).map(
    ({ highlight, start, end }) => ({
      range: monaco.Range.fromPositions(
        model.getPositionAt(start),
        model.getPositionAt(end),
      ),
      options: { inlineClassName: REFERENCE_CLASS[highlight] },
    }),
  );
}

/** Colors what an editor's references write. */
export function bindReferenceColors(
  instance: editor.IStandaloneCodeEditor,
  completions: CompletionSource,
): () => void {
  const collection = instance.createDecorationsCollection();
  let drawn: Decoration[] = [];
  let pending = false;

  const isDrawn = (decorations: Decoration[]) =>
    decorations.length === drawn.length &&
    decorations.every(
      ({ range, options }, i) =>
        options.inlineClassName === drawn[i].options.inlineClassName &&
        collection.getRange(i)?.equalsRange(range),
    );

  const color = () => {
    pending = false;

    const model = instance.getModel();
    if (!model || !recolors.has(recolor)) {
      return;
    }

    const decorations = referenceDecorations(model, completions);
    if (!isDrawn(decorations)) {
      collection.set(decorations);
      drawn = decorations;
    }
  };

  const recolor = () => {
    if (!pending) {
      pending = true;
      queueMicrotask(color);
    }
  };

  recolors.add(recolor);
  recolor();
  const edits = instance.onDidChangeModelContent(recolor);

  return () => {
    recolors.delete(recolor);
    edits.dispose();
    collection.clear();
  };
}
