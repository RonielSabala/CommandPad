import {
  CODE_LANGUAGE_ORDER,
  MonacoLayout,
  VariableCompletionConfig,
} from "@/common/editorConfig";
import { CallSyntax, VariableSyntax } from "@/common/variableSyntax";
import { operationDetails } from "@/utils/operationHelp";
import {
  activeParameter,
  parameterRanges,
  signatureLine,
  signatureText,
} from "@/utils/operationSignature";
import { openCallAt } from "@/utils/resolution";
import type { editor, languages, Position } from "monaco-editor";

import { getMonacoMessages } from "../messages";
import type { OperationSignatureHelp } from "../operationHint";
import { monaco } from "../setup";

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
        detail: suggestion.signature ?? suggestion.detail,
        documentation: suggestion.documentation,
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
  const t = getMonacoMessages();
  const details = call && operationDetails(call.keyword, t);

  if (!details) {
    return null;
  }

  const line = signatureLine(call.keyword, details.signature, t);
  const value: OperationSignatureHelp = {
    call,
    signatures: [
      {
        label: signatureText(line),
        parameters: parameterRanges(line).map((label, index) => ({
          label,
          documentation: details.arguments[index],
        })),
      },
    ],
    activeSignature: 0,
    activeParameter: activeParameter(details.signature, call.argument),
  };

  return { value, dispose: () => {} };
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
