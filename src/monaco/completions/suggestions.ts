import {
  MonacoParameterHints,
  VariableCompletionConfig,
} from "@/common/editorConfig";
import { ReferenceChunk } from "@/common/enums";
import { CallSyntax, VariableSyntax } from "@/common/variableSyntax";
import { summarizeOperation } from "@/utils/operationHelp";
import {
  signatureArguments,
  signatureFlow,
  signatureLine,
} from "@/utils/operationSignature";
import { getOperationKeywords } from "@/utils/resolution";
import type { languages } from "monaco-editor";
import { getMonacoMessages } from "../messages";
import { monaco } from "../setup";
import { writeSignature } from "../signatureColors";
import type { CompletionContext } from "./context";
import type { VariableCompletion } from "./registry";

export interface Suggestion {
  label: string;
  detail?: string;
  signature?: string;
  documentation?: string;
  /** Shown beside the label while the row is focused. */
  aside?: string;
  /** Rows sort by group first. */
  group?: number;
  unused?: boolean;
  insertText: string;
  kind: languages.CompletionItemKind;
  snippet?: boolean;
  /** Runs once it is inserted. */
  command?: languages.Command;
}

/** The caret lands inside the call. */
const SHOW_SIGNATURE: languages.Command = {
  id: MonacoParameterHints.TRIGGER_ACTION_ID,
  title: "",
};

type SuggestionBuilder = (
  context: CompletionContext,
  completions: VariableCompletion[],
) => Suggestion[];

const BUILDERS: Record<ReferenceChunk, SuggestionBuilder> = {
  [ReferenceChunk.KEY]: (_context, completions) =>
    completions.map(({ key, detail, origin, unused }) => ({
      label: key,
      detail,
      unused,
      aside: origin?.name,
      group: origin?.embedded
        ? VariableCompletionConfig.EMBEDDED_GROUP
        : VariableCompletionConfig.HOST_GROUP,
      kind: origin?.embedded
        ? monaco.languages.CompletionItemKind.Module
        : monaco.languages.CompletionItemKind.Variable,
      insertText: key,
    })),

  [ReferenceChunk.PARAM]: (context, completions) => {
    const variable = completions.find(({ key }) => key === context.key);

    return (variable?.params ?? [])
      .filter((name) => !context.named.includes(name))
      .map((name) => ({
        label: name,
        kind: monaco.languages.CompletionItemKind.Property,
        insertText: `${name}${VariableSyntax.PARAM_ASSIGNMENT}`,
      }));
  },

  [ReferenceChunk.OPERATION]: () => {
    const t = getMonacoMessages();

    return getOperationKeywords().map(({ keyword, arity, definition }) => ({
      label: keyword,
      aside: writeSignature(signatureArguments(definition.signature, t)),
      detail: writeSignature(signatureFlow(definition.signature, t)),
      signature: writeSignature(
        signatureLine(keyword, definition.signature, t),
      ),
      documentation: summarizeOperation(keyword, t),
      kind: monaco.languages.CompletionItemKind.Function,
      insertText: arity
        ? `${keyword}${CallSyntax.ARGUMENT_OPEN}${VariableCompletionConfig.SNIPPET_CARET}${CallSyntax.ARGUMENT_CLOSE}`
        : keyword,
      snippet: arity > 0,
      command: arity ? SHOW_SIGNATURE : undefined,
    }));
  },
};

export function buildSuggestions(
  context: CompletionContext,
  completions: VariableCompletion[],
): Suggestion[] {
  return BUILDERS[context.chunk](context, completions);
}
