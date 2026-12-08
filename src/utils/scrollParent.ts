import { CssClass } from "@/common/constants/css";

import { classSelector } from "./string";

const FIXED_POSITION = "fixed";
const UNCLIPPED_OVERFLOW = "visible";
const SCROLLABLE_OVERFLOW = ["auto", "scroll", "overlay"];

function findScroller(
  element: HTMLElement,
  accepts: (node: HTMLElement) => boolean,
): HTMLElement {
  for (let node = element.parentElement; node; node = node.parentElement) {
    if (
      SCROLLABLE_OVERFLOW.includes(getComputedStyle(node).overflowY) &&
      accepts(node)
    ) {
      return node;
    }
  }

  return document.scrollingElement as HTMLElement;
}

/** The nearest ancestor that actually scrolls the editor out of view. */
export function findScrollParent(element: HTMLElement): HTMLElement {
  return findScroller(element, (node) => node.scrollHeight > node.clientHeight);
}

/** The nearest ancestor that may scroll, whether or not it overflows yet. */
export function findScrollContainer(element: HTMLElement): HTMLElement {
  return findScroller(element, () => true);
}

interface VisibleBox {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** The band of the viewport that scroller actually shows, in client coordinates. */
export function scrollParentBox(scroller: HTMLElement): VisibleBox {
  if (scroller === document.scrollingElement) {
    const { innerWidth: right, innerHeight: bottom } = window;
    return { top: 0, bottom, left: 0, right };
  }

  const { top, bottom, left, right } = scroller.getBoundingClientRect();
  return { top, bottom, left, right };
}

/** The band `scroller` shows `element` in, below what is pinned over its row. */
export function visibleBoxFor(
  element: Element,
  scroller: HTMLElement,
): VisibleBox {
  const box = scrollParentBox(scroller);
  const row = element.closest(classSelector(CssClass.REORDER_ROW));

  if (row) {
    box.top += parseFloat(getComputedStyle(row).scrollMarginTop);
  }

  return box;
}

/** The part of `element`'s box its clipping ancestors leave on screen. */
export function visibleClientRect(element: Element): DOMRect {
  const box = element.getBoundingClientRect();
  let { left, top, right, bottom } = box;

  // Nothing above a fixed box clips it
  let fixed = getComputedStyle(element).position === FIXED_POSITION;

  // The root's and body's overflow clip the viewport
  for (
    let node = element.parentElement;
    !fixed &&
    node &&
    node !== document.body &&
    node !== document.documentElement;
    node = node.parentElement
  ) {
    const { overflowX, overflowY, position } = getComputedStyle(node);
    fixed = position === FIXED_POSITION;

    const clipsX = overflowX !== UNCLIPPED_OVERFLOW;
    const clipsY = overflowY !== UNCLIPPED_OVERFLOW;

    if (!clipsX && !clipsY) {
      continue;
    }

    // Content clips at the padding box, scrollbars excluded
    const outer = node.getBoundingClientRect();
    if (clipsX) {
      const start = outer.left + node.clientLeft;
      left = Math.max(left, start);
      right = Math.min(right, start + node.clientWidth);
    }
    if (clipsY) {
      const start = outer.top + node.clientTop;
      top = Math.max(top, start);
      bottom = Math.min(bottom, start + node.clientHeight);
    }
  }

  return right > left && bottom > top
    ? new DOMRect(left, top, right - left, bottom - top)
    : box;
}
