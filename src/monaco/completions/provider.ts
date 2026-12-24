import {
  CODE_LANGUAGE_ORDER,
  MonacoLayout,
  VariableCompletionConfig,
} from "@/common/editorConfig";
import { CallSyntax, VariableSyntax } from "@/common/variableSyntax";
import { parameterRanges, signatureLine } from "@/utils/operationSignature";
import { openCallAt, operationSignature } from "@/utils/resolution";
import type { editor, languages, Position } from "monaco-editor";

import { getMonacoMessages } from "../messages";
import { monaco } from "../setup";
import { writeSignature } from "../signatureColors";

import { readCompletionContext } from "./context";
import { modelCompletions, readCompletions } from "./registry";
import { buildSuggestions } from "./suggestions";

const UNUSED_TAGS = [monaco.languages.CompletionItemTag.Deprecated];

interface CaretText {
  text: string;
  index: number;
  lineStart: number;
}

/** The text around `position`. */
function textAround(model: editor.ITextModel, position: Position): CaretText {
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

  return { text, index, lineStart: index - (position.column - 1) };
}

function provideCompletionItems(
  model: editor.ITextModel,
  position: Position,
): languages.CompletionList {
  const source = modelCompletions.get(model.uri.toString());
  if (!source) {
    return { suggestions: [] };
  }

  const { text, index, lineStart } = textAround(model, position);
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
                detail: suggestion.aside,
                description: suggestion.detail,
              },
        detail: suggestion.detail,
        kind: suggestion.kind,
        tags: suggestion.unused ? UNUSED_TAGS : undefined,
        insertText: suggestion.insertText,
        insertTextRules: suggestion.snippet
          ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
          : undefined,
        command: suggestion.command,
        filterText: suggestion.label,
        sortText: `${suggestion.group ?? VariableCompletionConfig.HOST_GROUP}${suggestion.label}`,
        range,
      }),
    ),
  };
}

/** Whether `position` is in a call's arguments, with no name to complete. */
export function isWritingArgument(
  model: editor.ITextModel,
  position: Position,
): boolean {
  if (!modelCompletions.has(model.uri.toString())) {
    return false;
  }

  const { text, index, lineStart } = textAround(model, position);
  return (
    !readCompletionContext(text, index, lineStart) &&
    openCallAt(text, index) !== null
  );
}

/** The call being written at the caret, on the argument it has reached. */
function provideSignatureHelp(
  model: editor.ITextModel,
  position: Position,
): languages.SignatureHelpResult | null {
  if (!modelCompletions.has(model.uri.toString())) {
    return null;
  }

  const { text, index } = textAround(model, position);
  const call = openCallAt(text, index);
  const signature = call && operationSignature(call.keyword);

  if (!signature) {
    return null;
  }

  const line = signatureLine(call.keyword, signature, getMonacoMessages());
  const parameters = parameterRanges(line);

  return {
    value: {
      signatures: [
        {
          label: writeSignature(line),
          parameters: parameters.map((label) => ({ label })),
        },
      ],
      activeSignature: 0,
      // The last one stands for every argument that repeats it
      activeParameter: Math.min(call.argument, parameters.length - 1),
    },
    dispose: () => {},
  };
}

export function registerVariableCompletions(): void {
  CODE_LANGUAGE_ORDER.forEach((language) => {
    monaco.languages.registerCompletionItemProvider(language, {
      triggerCharacters: [
        VariableSyntax.BRACE_OPEN,
        VariableSyntax.PARAM_SEPARATOR,
        VariableSyntax.OPERATION_SEPARATOR,
      ],
      provideCompletionItems,
    });

    monaco.languages.registerSignatureHelpProvider(language, {
      signatureHelpTriggerCharacters: [
        CallSyntax.ARGUMENT_OPEN,
        CallSyntax.ARGUMENT_SEPARATOR,
      ],
      provideSignatureHelp,
    });
  });
}
