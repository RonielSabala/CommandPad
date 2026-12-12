import { TooltipConfig } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { DataAttr, Overflow } from "@/common/constants/dom";
import { TooltipVariant } from "@/common/enums";
import { abbreviate, classNames } from "@/utils/string";

const TOOLTIP_SELECTOR = `[${DataAttr.TOOLTIP}], [${DataAttr.TOOLTIP_RICH}]`;

export const NO_TOOLTIP = { [DataAttr.TOOLTIP]: "" };

export const PLAIN_TOOLTIP_LINK = classNames(
  CssClass.TOOLTIP_LINK,
  "tooltip-link-plain",
);

/** A name as a rich tooltip button's native title spells it. */
export function titleName(name: string): string {
  return abbreviate(name, TooltipConfig.MAX_TITLE_NAME_CHARS);
}

/** The props that give an element a tooltip. */
export function tooltip(
  text: string | undefined | null,
  variant: TooltipVariant = TooltipVariant.TEXT,
) {
  if (!text?.trim()) {
    return {};
  }

  return {
    [DataAttr.TOOLTIP]: text,
    [DataAttr.TOOLTIP_VARIANT]: variant,
  };
}

/** The props of a tooltip that only shows while its text is cut off. */
export function clippedTooltip(
  text: string | undefined | null,
  variant: TooltipVariant = TooltipVariant.TEXT,
) {
  const props = tooltip(text, variant);
  return DataAttr.TOOLTIP in props
    ? { ...props, [DataAttr.TOOLTIP_IF_CLIPPED]: "" }
    : props;
}

const TEXT_BOXES = ":not(svg, svg *)";

/** Whether a box hides part of its text. */
function clipsText(element: Element): boolean {
  return (
    element.scrollWidth > element.clientWidth &&
    (element instanceof HTMLInputElement ||
      getComputedStyle(element).overflowX !== Overflow.VISIBLE)
  );
}

/** Whether a trigger's tooltip says something the trigger doesn't show. */
export function tooltipAddsText(element: HTMLElement): boolean {
  if (!element.hasAttribute(DataAttr.TOOLTIP_IF_CLIPPED)) {
    return true;
  }

  return (
    clipsText(element) ||
    Array.from(element.querySelectorAll(TEXT_BOXES)).some(clipsText)
  );
}

export function tooltipTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) {
    return null;
  }

  const element = target.closest<HTMLElement>(TOOLTIP_SELECTOR);
  if (!element) {
    return null;
  }

  return element.hasAttribute(DataAttr.TOOLTIP_RICH) ||
    element.getAttribute(DataAttr.TOOLTIP)?.trim()
    ? element
    : null;
}
