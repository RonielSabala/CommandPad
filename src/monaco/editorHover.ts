import { CssClass } from "@/common/constants/css";
import { HtmlTag } from "@/common/constants/dom";
import { EventType, PASSIVE_CAPTURE } from "@/common/constants/events";
import { MonacoHover } from "@/common/editorConfig";
import { toPx } from "@/utils/dom";
import type { editor, Range } from "monaco-editor";
import {
  HoverParticipantRegistry,
  type HoverAnchor,
  type HoverPart,
  type HoverParticipant,
  type HoverRenderContext,
} from "monaco-editor/esm/vs/editor/contrib/hover/browser/hoverTypes.js";

import { hoveredNameAt, type HoveredName } from "./hoveredName";
import { createPopupStore } from "./popupStore";

export interface EditorHover {
  name: HoveredName;
  container: HTMLElement;
  layout: () => void;
  close: () => void;
  anchor: () => HTMLElement;
}

export const editorHover = createPopupStore<EditorHover>();

function hideOnScroll({ target }: Event): void {
  const inside =
    target instanceof Element && target.closest(MonacoHover.SELECTOR);

  if (!inside) {
    editorHover.get()?.close();
  }
}

interface NamePart extends HoverPart {
  name: HoveredName;
}

/** Puts our card in Monaco's hover. */
class NameHoverParticipant implements HoverParticipant<NamePart> {
  readonly hoverOrdinal = MonacoHover.ORDINAL;
  private readonly editor: editor.ICodeEditor;

  private readonly container = document.createElement(HtmlTag.DIV);
  private readonly anchor = document.createElement(HtmlTag.DIV);

  constructor(instance: editor.ICodeEditor) {
    this.editor = instance;
    this.container.className = CssClass.EDITOR_HOVER;
    this.anchor.className = CssClass.EDITOR_HOVER_ANCHOR;
    instance.onDidDispose(() => this.handleHide());
  }

  computeSync({ range }: HoverAnchor): NamePart[] {
    const name = hoveredNameAt(this.editor, range.getStartPosition());

    return name
      ? [
          {
            owner: this,
            name,
            range: name.range,
            isValidForHoverAnchor: (anchor) =>
              name.range.containsRange(anchor.range),
          },
        ]
      : [];
  }

  renderHoverParts(context: HoverRenderContext, parts: NamePart[]) {
    const [part] = parts;
    const { container } = this;

    context.fragment.append(container);
    document.addEventListener(EventType.SCROLL, hideOnScroll, PASSIVE_CAPTURE);

    editorHover.show({
      name: part.name,
      container,
      layout: context.onContentsChanged,
      close: context.hide,
      anchor: () => this.anchorOver(part.range),
    });

    return {
      renderedHoverParts: [
        { hoverPart: part, hoverElement: container, dispose: () => {} },
      ],
      dispose: () => {},
    };
  }

  private anchorOver(range: Range): HTMLElement {
    const { anchor, editor } = this;
    const start = editor.getScrolledVisiblePosition(range.getStartPosition());
    const end = editor.getScrolledVisiblePosition(range.getEndPosition());

    if (start && end) {
      anchor.style.left = toPx(start.left);
      anchor.style.top = toPx(start.top);
      anchor.style.width = toPx(end.left - start.left);
      anchor.style.height = toPx(start.height);
    }

    editor.getDomNode()?.append(anchor);
    return anchor;
  }

  handleHide(): void {
    if (editorHover.get()?.container === this.container) {
      document.removeEventListener(
        EventType.SCROLL,
        hideOnScroll,
        PASSIVE_CAPTURE,
      );

      editorHover.show(null);
    }
  }
}

HoverParticipantRegistry.register(NameHoverParticipant);
