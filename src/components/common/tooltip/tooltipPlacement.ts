import { TooltipConfig } from "@/common/config";
import { TooltipSide } from "@/common/enums";
import { clamp } from "@/utils/number";

export interface TooltipPlacement {
  x: number;
  y: number;
  side: TooltipSide;
  arrowX: number;
}

/** Below the anchor when it fits, else above. */
export function placeTooltip(
  anchor: DOMRect,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  keptSide?: TooltipSide,
): TooltipPlacement {
  const { GAP, VIEWPORT_MARGIN, ARROW_INSET } = TooltipConfig;

  const below = anchor.bottom + GAP;
  const bottomEdge = viewport.height - VIEWPORT_MARGIN;
  const fitsBelow = below + size.height <= bottomEdge;
  const side = keptSide ?? (fitsBelow ? TooltipSide.BOTTOM : TooltipSide.TOP);
  const sideY =
    side === TooltipSide.BOTTOM ? below : anchor.top - GAP - size.height;
  const y = Math.min(sideY, bottomEdge - size.height);

  const centered = anchor.left + anchor.width / 2 - size.width / 2;
  const maxX = viewport.width - VIEWPORT_MARGIN - size.width;
  const x = clamp(centered, VIEWPORT_MARGIN, maxX);

  const arrowX = clamp(
    anchor.left + anchor.width / 2 - x,
    ARROW_INSET,
    size.width - ARROW_INSET,
  );

  return {
    x: Math.round(x),
    y: Math.round(Math.max(VIEWPORT_MARGIN, y)),
    side,
    arrowX: Math.round(arrowX),
  };
}
