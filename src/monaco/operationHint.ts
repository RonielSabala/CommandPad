import { HtmlTag } from "@/common/constants/dom";
import type { OpenCall } from "@/utils/resolution";
import type { editor, languages } from "monaco-editor";
import { ParameterHintsWidget } from "monaco-editor/esm/vs/editor/contrib/parameterHints/browser/parameterHintsWidget.js";

import { createPopupStore } from "./popupStore";
import { getOpenSuggestions } from "./suggest";

/** What the signature provider hands its widget. */
export interface OperationSignatureHelp extends languages.SignatureHelp {
  call: OpenCall;
}

export interface OperationHint extends OpenCall {
  editor: editor.ICodeEditor;
  container: HTMLElement;
  compact: boolean;
  layout: () => void;
  close: () => void;
}

export const operationHint = createPopupStore<OperationHint>();

/** Shrinks the hint of `instance` while its suggestions are open. */
export function fitHintToSuggestions(instance: editor.ICodeEditor): void {
  const compact = getOpenSuggestions(instance) !== null;
  const shown = operationHint.get();

  if (shown?.editor === instance && shown.compact !== compact) {
    operationHint.show({ ...shown, compact });
  }
}

const containers = new WeakMap<ParameterHintsWidget, HTMLElement>();

/** The node of `widget` that takes the place of Monaco's own content. */
function hintContainer(widget: ParameterHintsWidget): HTMLElement {
  let container = containers.get(widget);

  if (!container) {
    container = document.createElement(HtmlTag.DIV);
    widget.getDomNode().append(container);

    containers.set(widget, container);
  }

  return container;
}

const { render, hide } = ParameterHintsWidget.prototype;

ParameterHintsWidget.prototype.render = function (hints) {
  render.call(this, hints);

  operationHint.show({
    ...(hints as OperationSignatureHelp).call,
    editor: this.editor,
    container: hintContainer(this),
    compact: getOpenSuggestions(this.editor) !== null,
    layout: () => this.editor.layoutContentWidget(this),
    close: () => this.model.cancel(),
  });
};

ParameterHintsWidget.prototype.hide = function () {
  hide.call(this);

  if (operationHint.get()?.editor === this.editor) {
    operationHint.show(null);
  }
};
