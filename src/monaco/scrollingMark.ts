import { MinimapConfig } from "@/common/config";
import { DataAttr } from "@/common/constants/dom";
import { trackScrollActivity } from "@/utils/scrollActivity";
import type { editor } from "monaco-editor";

/**
 * Marks an editor while it scrolls vertically, so its minimap can show the
 * slider.
 */
export function bindScrollingMark(
  instance: editor.IStandaloneCodeEditor,
): void {
  const container = instance.getContainerDomNode();

  const track = () =>
    trackScrollActivity(
      (onScroll) => {
        const subscription = instance.onDidScrollChange((event) => {
          if (event.scrollTopChanged) {
            onScroll();
          }
        });

        return () => subscription.dispose();
      },
      (scrolling) => container.toggleAttribute(DataAttr.SCROLLING, scrolling),
      MinimapConfig.SLIDER_LINGER_MS,
    );

  let stop = track();

  // Another tab's model restores its own position
  instance.onDidChangeModel(() => {
    stop();
    stop = track();
  });

  instance.onDidDispose(() => stop());
}
