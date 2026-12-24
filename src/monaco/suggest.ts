import { MonacoSuggest } from "@/common/editorConfig";
import type { editor } from "monaco-editor";
import type { SuggestWidget } from "monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestWidget.js";

interface SuggestController extends editor.IEditorContribution {
  readonly widget: {
    readonly isInitialized: boolean;
    readonly value: SuggestWidget;
  };
}

/** The suggestion list, while it is open. */
export function getOpenSuggestions(
  instance: editor.ICodeEditor,
): SuggestWidget | null {
  const widget = instance.getContribution<SuggestController>(
    MonacoSuggest.CONTROLLER_ID,
  )?.widget;

  return widget?.isInitialized &&
    widget.value._state !== MonacoSuggest.HIDDEN_STATE
    ? widget.value
    : null;
}

/** Whether Enter would accept a suggestion. */
export function hasFocusedSuggestion(instance: editor.ICodeEditor): boolean {
  return !!getOpenSuggestions(instance)?.getFocusedItem();
}

export function triggerSuggest(instance: editor.ICodeEditor): void {
  instance.trigger(undefined, MonacoSuggest.TRIGGER_ACTION_ID, {});
}
