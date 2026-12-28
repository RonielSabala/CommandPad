import { SCROLL_IDLE_MS } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { useCallback, type RefObject } from "react";

import { useScrollActivity } from "./useScrollActivity";

/** Marks a view's scroller with `is-scrolling` while it moves. */
export function useScrollingClass(ref: RefObject<HTMLElement | null>): void {
  const mark = useCallback(
    (scrolling: boolean) => {
      ref.current?.classList.toggle(CssClass.IS_SCROLLING, scrolling);
    },
    [ref],
  );

  useScrollActivity(ref, mark, SCROLL_IDLE_MS);
}
