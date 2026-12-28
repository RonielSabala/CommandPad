export { modelChoices, registerChoiceCompletions } from "./choices";
export type { ChoiceSource, EditorChoice } from "./choices";
export { isWritingArgument, registerVariableCompletions } from "./provider";
export {
  completionModelKey,
  modelCompletions,
  modelVariableLinks,
  readCompletions
} from "./registry";
export type {
  CompletionSource,
  VariableCompletion,
  VariableLinks,
  VariableOrigin
} from "./registry";
export { textAround } from "./textAround";
export { buildVariableCompletions, withOrigin } from "./variables";
