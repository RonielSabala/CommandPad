import { EventType, PASSIVE } from "@/common/constants/events";
import { useViewScope } from "@/components/tabs/tabScope";
import { useStore } from "@/store/store";
import { trackScrollActivity } from "@/utils/scrollActivity";
import { useEffect, type RefObject } from "react";

/**
 * Reports a view's scroller starting to move and going idle to a stable
 * `onChange`.
 */
export function useScrollActivity(
  ref: RefObject<HTMLElement | null>,
  onChange: (scrolling: boolean) => void,
  idleMs: number,
): void {
  const initialized = useStore((state) => state.initialized);
  const { tabId } = useViewScope();

  useEffect(() => {
    const element = ref.current;
    if (!element) {
      return;
    }

    return trackScrollActivity(
      (onScroll) => {
        element.addEventListener(EventType.SCROLL, onScroll, PASSIVE);
        return () => element.removeEventListener(EventType.SCROLL, onScroll);
      },
      onChange,
      idleMs,
    );
  }, [ref, onChange, idleMs, initialized, tabId]);
}
