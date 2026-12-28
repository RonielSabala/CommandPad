import { MonacoSelector } from "@/common/constants/dom";
import { MonacoLayout } from "@/common/editorConfig";
import type { ScrollTarget } from "@/components/common/scrollTarget";
import { monaco } from "@/monaco/setup";
import type { editor } from "monaco-editor";

export function monacoScrollTarget(
  instance: editor.IStandaloneCodeEditor,
): ScrollTarget {
  const viewLines = instance
    .getDomNode()
    ?.querySelector<HTMLElement>(MonacoSelector.VIEW_LINES);

  return {
    getScrollLeft: () => instance.getScrollLeft(),
    setScrollLeft: (value) => instance.setScrollLeft(value),
    getScrollWidth: () => {
      const { contentWidth } = instance.getLayoutInfo();
      const { typicalHalfwidthCharacterWidth } = instance.getOption(
        monaco.editor.EditorOption.fontInfo,
      );

      const width = Math.max(
        instance.getScrollWidth(),
        viewLines?.scrollWidth ?? 0,
      );

      const textWidth =
        width - MonacoLayout.CARET_COLUMNS * typicalHalfwidthCharacterWidth;

      return textWidth > contentWidth ? width : contentWidth;
    },
    getClientWidth: () => instance.getLayoutInfo().contentWidth,

    onScroll: (listener) => {
      const subscription = instance.onDidScrollChange((event) => {
        if (event.scrollLeftChanged) {
          listener();
        }
      });
      return () => subscription.dispose();
    },

    onResize: (listener) => {
      const subscription = instance.onDidLayoutChange(listener);
      return () => subscription.dispose();
    },
  };
}
