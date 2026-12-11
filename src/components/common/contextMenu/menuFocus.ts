import { MenuSelector } from "@/common/constants/dom";
import { Key } from "@/common/constants/events";
import type { KeyboardEvent } from "react";

const FOCUS_STEPS: Partial<Record<string, number>> = {
  [Key.ARROW_DOWN]: 1,
  [Key.ARROW_UP]: -1,
};

/** The items of `panel` itself. */
function panelItems(panel: Element): HTMLElement[] {
  return [
    ...panel.querySelectorAll<HTMLElement>(MenuSelector.ENABLED_ITEM),
  ].filter((item) => item.closest(MenuSelector.PANEL) === panel);
}

export function focusFirstItem(panel: Element | null): void {
  if (panel) {
    panelItems(panel)[0]?.focus({ preventScroll: true });
  }
}

/** Moves the focus through the items of the panel that has it. */
export function moveMenuFocus(event: KeyboardEvent): void {
  const step = FOCUS_STEPS[event.key];
  const target = event.target as HTMLElement;
  const panel = target.closest(MenuSelector.PANEL);

  if (step === undefined || !panel || event.defaultPrevented) {
    return;
  }

  event.preventDefault();

  const items = panelItems(panel);
  const index = items.indexOf(target) + step;

  items.at(index % items.length)?.focus({ preventScroll: true });
}
