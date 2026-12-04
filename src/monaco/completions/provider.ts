import {
  CODE_LANGUAGE_ORDER,
  MonacoLayout,
  VariableCompletionConfig,
} from "@/common/editorConfig";
import { VariableSyntax } from "@/common/variableSyntax";
import type { editor, languages, Position } from "monaco-editor";
import { monaco } from "../setup";
import { readCompletionContext } from "./context";
import { modelCompletions, readCompletions } from "./registry";
import { buildSuggestions } from "./suggestions";

const UNUSED_TAGS = [monaco.languages.CompletionItemTag.Deprecated];

function provideCompletionItems(
  model: editor.ITextModel,
  position: Position,
): languages.CompletionList {
  const source = modelCompletions.get(model.uri.toString());
  if (!source) {
    return { suggestions: [] };
  }

  // A reference may be laid out over several lines, on both sides of the caret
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

  const index =
    model.getOffsetAt(position) -
    model.getOffsetAt({
      lineNumber: firstLine,
      column: MonacoLayout.FIRST_COLUMN,
    });
  const lineStart = index - (position.column - 1);
  const context = readCompletionContext(text, index, lineStart);

  if (!context) {
    return { suggestions: [] };
  }

  const range = new monaco.Range(
    position.lineNumber,
    context.start - lineStart + 1,
    position.lineNumber,
    position.column,
  );

  return {
    suggestions: buildSuggestions(context, readCompletions(source)).map(
      (suggestion) => ({
        label:
          suggestion.detail === undefined
            ? suggestion.label
            : {
                label: suggestion.label,
                detail: suggestion.origin,
                description: suggestion.detail,
              },
        detail: suggestion.detail,
        kind: suggestion.kind,
        tags: suggestion.unused ? UNUSED_TAGS : undefined,
        insertText: suggestion.insertText,
        insertTextRules: suggestion.snippet
          ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
          : undefined,
        filterText: suggestion.label,
        sortText: `${suggestion.group ?? VariableCompletionConfig.HOST_GROUP}${suggestion.label}`,
        range,
      }),
    ),
  };
}

export function registerVariableCompletions(): void {
  CODE_LANGUAGE_ORDER.forEach((language) =>
    monaco.languages.registerCompletionItemProvider(language, {
      triggerCharacters: [
        VariableSyntax.BRACE_OPEN,
        VariableSyntax.PARAM_SEPARATOR,
        VariableSyntax.OPERATION_SEPARATOR,
      ],
      provideCompletionItems,
    }),
  );
}
