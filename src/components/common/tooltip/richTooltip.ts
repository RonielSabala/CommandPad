import { DataAttr } from "@/common/constants/dom";
import {
  useCallback,
  useId,
  useLayoutEffect,
  useReducer,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface RichTooltipControls {
  /** Kept open until dismissed. */
  pinned: boolean;
  anchor: HTMLElement;
  hide: () => void;
  pin: () => void;
}

interface RichTooltipSlot extends RichTooltipControls {
  id: string;
  element: HTMLElement;
}

let slot: RichTooltipSlot | null = null;
const listeners = new Set<() => void>();

/** Called whenever the bubble's content element changes hands. */
export function publishRichTooltipSlot(next: RichTooltipSlot | null): void {
  if (
    slot?.id === next?.id &&
    slot?.element === next?.element &&
    slot?.anchor === next?.anchor &&
    slot?.hide === next?.hide &&
    slot?.pinned === next?.pinned &&
    slot?.pin === next?.pin
  ) {
    return;
  }

  slot = next;
  for (const listener of listeners) {
    listener();
  }
}

type RichTooltipRequest = (anchor: HTMLElement, id: string) => void;

let requestListener: RichTooltipRequest | null = null;

/** Lets the layer open a bubble on request. */
export function subscribeRichTooltipRequests(
  listener: RichTooltipRequest,
): () => void {
  requestListener = listener;
  return () => {
    if (requestListener === listener) {
      requestListener = null;
    }
  };
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Renders the caller again whenever `anchor`'s attributes change. */
export function useLiveAnchor(anchor: HTMLElement): HTMLElement {
  const [, refresh] = useReducer((version: number) => version + 1, 0);

  useLayoutEffect(() => {
    const observer = new MutationObserver(refresh);
    observer.observe(anchor, { attributes: true });

    return () => observer.disconnect();
  }, [anchor]);

  return anchor;
}

/** A tooltip whose content is any React tree, and that the pointer can enter. */
export function useRichTooltip() {
  const id = useId();
  const shown = useSyncExternalStore(subscribe, () =>
    slot?.id === id ? slot : null,
  );

  const open = useCallback(
    (anchor: HTMLElement) => requestListener?.(anchor, id),
    [id],
  );

  return {
    props: { [DataAttr.TOOLTIP_RICH]: id },
    pinned: shown?.pinned ?? false,
    open,
    render: (content: (tip: RichTooltipControls) => ReactNode) =>
      shown ? createPortal(content(shown), shown.element) : null,
  };
}
