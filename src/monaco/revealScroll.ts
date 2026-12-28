import { MonacoCursorSource, RevealScrollConfig } from "@/common/editorConfig";
import type { editor, IPosition } from "monaco-editor";

import { findScrollParent, visibleBoxFor } from "@/utils/scrollParent";

/** Scrolls the page so `position` shows. */
function scrollToPosition(
  instance: editor.IStandaloneCodeEditor,
  position: IPosition,
  center: boolean,
): void {
  const node = instance.getDomNode();
  if (!node?.contains(document.activeElement)) {
    return;
  }

  const visible = instance.getScrolledVisiblePosition(position);
  if (!visible) {
    return;
  }

  const scroller = findScrollParent(node);
  const { top, bottom } = visibleBoxFor(node, scroller);

  const margin = Math.min(
    RevealScrollConfig.MARGIN_PX,
    (bottom - top) / RevealScrollConfig.MAX_MARGIN_FRACTION,
  );

  const caretTop = node.getBoundingClientRect().top + visible.top;
  const below = caretTop + visible.height - (bottom - margin);
  const above = top + margin - caretTop;

  if (below <= 0 && above <= 0) {
    return;
  }

  if (center) {
    scroller.scrollTop += caretTop - top - (bottom - top - visible.height) / 2;
  } else if (below > 0) {
    scroller.scrollTop += below;
  } else {
    scroller.scrollTop -= above;
  }
}

/** Brings the caret into view, for a move that fired no cursor event. */
export function revealCaret(instance: editor.IStandaloneCodeEditor): void {
  requestAnimationFrame(() => {
    const position = instance.getPosition();
    if (position) {
      // A flowing editor scrolls only sideways, so this reveals the column
      instance.revealPosition(position);
      scrollToPosition(instance, position, true);
    }
  });
}

export function bindRevealScrolling(
  instance: editor.IStandaloneCodeEditor,
): void {
  let frame = 0;

  instance.onDidChangeCursorPosition(({ position, source }) => {
    if (source === MonacoCursorSource.MOUSE) {
      return;
    }

    const reveal = () =>
      scrollToPosition(instance, position, source === MonacoCursorSource.API);

    reveal();

    // A new line is out of reach until the editor grows to it
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(reveal);
  });
}
