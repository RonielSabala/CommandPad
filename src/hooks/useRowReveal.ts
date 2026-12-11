import { ScrollIntoView } from "@/common/constants/dom";
import { afterScrollRestore, whenElementSettles } from "@/utils/dom";
import { useEffect, type RefObject } from "react";

/** Scrolls a list to the row `pendingId` names, then calls `finish` once it stops moving. */
export function useRowReveal(
  listRef: RefObject<HTMLElement | null>,
  idAttr: string,
  pendingId: string | null,
  finish: () => void,
): void {
  useEffect(() => {
    if (!pendingId) {
      return;
    }

    let cancelSettle = () => {};

    const cancelScroll = afterScrollRestore(() => {
      const row = listRef.current?.querySelector<HTMLElement>(
        `[${idAttr}="${pendingId}"]`,
      );

      if (!row) {
        finish();
        return;
      }

      row.scrollIntoView({
        block: ScrollIntoView.BLOCK_CENTER,
        behavior: ScrollIntoView.BEHAVIOR_SMOOTH,
      });

      cancelSettle = whenElementSettles(row, finish);
    });

    return () => {
      cancelScroll();
      cancelSettle();
    };
  }, [listRef, idAttr, pendingId, finish]);
}
