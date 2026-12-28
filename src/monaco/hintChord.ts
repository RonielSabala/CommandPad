import { MonacoParameterHints } from "@/common/editorConfig";
import type { editor, IKeyboardEvent } from "monaco-editor";

import { isWritingArgument } from "./completions";
import { monaco } from "./setup";

function opensSuggestions(event: IKeyboardEvent): boolean {
  return (
    event.keyCode === monaco.KeyCode.Space &&
    event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    !event.metaKey
  );
}

/** Lets the key that opens the suggestions show the hint where there are none. */
export function bindHintChord(instance: editor.IStandaloneCodeEditor): void {
  instance.onKeyDown((event) => {
    if (!opensSuggestions(event)) {
      return;
    }

    const model = instance.getModel();
    const position = instance.getPosition();

    if (!model || !position || !isWritingArgument(model, position)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    instance.trigger(undefined, MonacoParameterHints.TRIGGER_ACTION_ID, {});
  });
}
