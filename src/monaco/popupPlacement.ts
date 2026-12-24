import { EventType, PASSIVE_CAPTURE } from "@/common/constants/events";
import { MonacoParameterHints } from "@/common/editorConfig";
import { toPx } from "@/utils/dom";
import { clamp } from "@/utils/number";
import { findScrollContainer, visibleBoxFor } from "@/utils/scrollParent";
import type { editor, IDisposable } from "monaco-editor";
import { ParameterHintsWidget } from "monaco-editor/esm/vs/editor/contrib/parameterHints/browser/parameterHintsWidget.js";
import { SuggestContentWidget } from "monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestWidget.js";

import { monaco } from "./setup";
import { getOpenSuggestions } from "./suggest";

const { ABOVE, BELOW } = monaco.editor.ContentWidgetPositionPreference;

interface HintController extends editor.IEditorContribution {
  readonly widget: { readonly rawValue?: ParameterHintsWidget };
}

/** The part of the page that shows the editor. */
function editorView(node: HTMLElement) {
  return visibleBoxFor(node, findScrollContainer(node));
}

/** Where the caret's line shows. */
function visibleLine(instance: editor.ICodeEditor) {
  const node = instance.getDomNode();
  const position = instance.getPosition();
  const caret = position && instance.getScrolledVisiblePosition(position);

  if (!node || !caret) {
    return null;
  }

  const view = editorView(node);
  const box = node.getBoundingClientRect();

  const top = box.top + caret.top;
  const bottom = top + caret.height;
  const left = box.left + caret.left;
  const textLeft = box.left + instance.getLayoutInfo().contentLeft;

  return bottom > view.top &&
    top < view.bottom &&
    left >= Math.max(textLeft, view.left) &&
    left <= Math.min(box.right, view.right)
    ? { top, bottom, view }
    : null;
}

/** Moves a popup sideways into what scrolls its editor. */
function shiftIntoView(
  instance: editor.ICodeEditor,
  popup: HTMLElement,
  left: number,
): void {
  const node = instance.getDomNode();
  if (!node) {
    return;
  }

  const view = editorView(node);
  const last = view.right - popup.offsetWidth;
  const shift = last < view.left ? 0 : clamp(left, view.left, last) - left;

  popup.style.translate = toPx(shift);
}

// The argument hint

let hintHeight = 0;

const { getPosition: getHintPosition } = ParameterHintsWidget.prototype;

ParameterHintsWidget.prototype.getPosition = function () {
  const placed = getHintPosition.call(this);
  const line = placed && visibleLine(this.editor);

  if (!line) {
    return null;
  }

  // A hint that was out of view has no size yet
  hintHeight = this.getDomNode().offsetHeight || hintHeight;

  const { top, bottom, view } = line;
  const fitsAbove = top - hintHeight >= view.top;
  const fitsBelow = bottom + hintHeight <= view.bottom;

  return !fitsAbove && fitsBelow
    ? { ...placed, preference: [BELOW, ABOVE] }
    : placed;
};

ParameterHintsWidget.prototype.afterRender = function (_position, coordinate) {
  if (coordinate) {
    shiftIntoView(this.editor, this.getDomNode(), coordinate.left);
  }
};

// The suggestions

const { getPosition: getListPosition, afterRender: afterListRender } =
  SuggestContentWidget.prototype;

SuggestContentWidget.prototype.getPosition = function () {
  const placed = getListPosition.call(this);
  return placed && visibleLine(this._editor) ? placed : null;
};

SuggestContentWidget.prototype.afterRender = function (position, coordinate) {
  if (coordinate) {
    shiftIntoView(this._editor, this.getDomNode(), coordinate.left);
  }

  afterListRender.call(this, position, coordinate);
};

/** Keeps the open hint and suggestions at the caret while the page moves. */
export function bindPopupPlacement(
  instance: editor.IStandaloneCodeEditor,
): void {
  const follow = () => {
    const hint = instance.getContribution<HintController>(
      MonacoParameterHints.CONTROLLER_ID,
    )?.widget.rawValue;

    const suggestions = getOpenSuggestions(instance);

    if (hint?.visible) {
      instance.layoutContentWidget(hint);
    }

    suggestions?._layout(suggestions._persistedSize.restore());

    if (hint?.visible || suggestions) {
      instance.render();
    }
  };

  const observer = new ResizeObserver(follow);
  let ownScroll: IDisposable | undefined;

  const stop = () => {
    ownScroll?.dispose();
    document.removeEventListener(EventType.SCROLL, follow, PASSIVE_CAPTURE);
    observer.disconnect();
  };

  // Only the focused editor has a popup open
  instance.onDidFocusEditorWidget(() => {
    ownScroll = instance.onDidScrollChange(follow);
    document.addEventListener(EventType.SCROLL, follow, PASSIVE_CAPTURE);

    const node = instance.getDomNode();
    const end = node && findScrollContainer(node).parentElement;

    for (let box = node; box && box !== end; box = box.parentElement) {
      observer.observe(box);
    }
  });

  instance.onDidBlurEditorWidget(stop);
  instance.onDidDispose(stop);
}
