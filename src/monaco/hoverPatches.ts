/** Corrects how Monaco sizes and closes any of its hovers. */

import { ContentHoverController } from "monaco-editor/esm/vs/editor/contrib/hover/browser/contentHoverController.js";
import { ContentHoverWidget } from "monaco-editor/esm/vs/editor/contrib/hover/browser/contentHoverWidget.js";

const {
  _updateMaxDimensions: limitSize,
  _removeConstraintsRenderNormally: resetSize,
} = ContentHoverWidget.prototype;

// Monaco stops a hover at a quarter of the editor, however much room there is
ContentHoverWidget.prototype._updateMaxDimensions = function () {
  limitSize.call(this);

  const position = this._renderedHover?.showAtPosition;
  if (!position) {
    return;
  }

  const { width } = this._resizableNode.maxSize;
  const height = Math.max(
    this._availableVerticalSpaceAbove(position) ?? 0,
    this._availableVerticalSpaceBelow(position) ?? 0,
  );

  this._resizableNode.maxSize = { width, height };
  this._setHoverWidgetMaxDimensions(width, height);
};

// Nor wraps in a narrow editor what fits in the window
ContentHoverWidget.prototype._removeConstraintsRenderNormally = function () {
  resetSize.call(this);

  const { width, height } = this._resizableNode.maxSize;
  this._resizableNode.layout(height, width);
};

const { _onEditorMouseLeave: leaveEditor } = ContentHoverController.prototype;

// Monaco may close a hover the pointer has just reached
ContentHoverController.prototype._onEditorMouseLeave = function (mouseEvent) {
  const { relatedTarget, target } = mouseEvent.event.browserEvent;
  const widget = this._contentWidget;

  if (widget?.containsNode(relatedTarget ?? target)) {
    this._cancelScheduler();
    widget._hoverOperation.cancel();
    return;
  }

  leaveEditor.call(this, mouseEvent);
};
