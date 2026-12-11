import { ScrollIntoView } from "@/common/constants/dom";
import { afterScrollRestore, scrollRowIntoView } from "@/utils/dom";
import { useEffect, type RefObject } from "react";

/** Scrolls a list to the newly added row `pendingId` names. */
export function useFocusedRowScroll(
  listRef: RefObject<HTMLElement | null>,
  idAttr: string,
  pendingId: string | null,
): void {
  useEffect(() => {
    if (!pendingId) {
      return;
    }

    afterScrollRestore(() =>
      scrollRowIntoView(
        listRef.current,
        idAttr,
        pendingId,
        ScrollIntoView.BLOCK_CENTER,
      ),
    );
  }, [listRef, idAttr, pendingId]);
}
