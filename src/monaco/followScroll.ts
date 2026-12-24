import { MonacoSelector } from "@/common/constants/dom";
import { EventType, PASSIVE_CAPTURE } from "@/common/constants/events";
import type { editor } from "monaco-editor";

import { getOverflowWidgetsRoot } from "./layers";

/** Keeps an open argument hint at its caret while the page scrolls. */
export function bindHintScrolling(
  instance: editor.IStandaloneCodeEditor,
): void {
  const follow = () => {
    if (getOverflowWidgetsRoot().querySelector(MonacoSelector.VISIBLE_HINT)) {
      instance.render(true);
    }
  };

  const stop = () =>
    document.removeEventListener(EventType.SCROLL, follow, PASSIVE_CAPTURE);

  instance.onDidFocusEditorWidget(() =>
    document.addEventListener(EventType.SCROLL, follow, PASSIVE_CAPTURE),
  );
  instance.onDidBlurEditorWidget(stop);
  instance.onDidDispose(stop);
}
