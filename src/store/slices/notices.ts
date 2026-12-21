import { NoticeKind } from "@/common/enums";

import type { StoreKit } from "@/store/kit";
import type { StoreServices } from "@/store/services";
import type { StoreState } from "@/store/types";

type NoticesActions = Pick<StoreState, "copyToClipboard" | "dismissNotice">;

export function createNoticesSlice(
  kit: StoreKit,
  services: StoreServices,
): NoticesActions {
  const { set, get } = kit;
  const { showNotice } = services;

  return {
    copyToClipboard: async (text, copied) => {
      try {
        await navigator.clipboard.writeText(text);
      } catch (error) {
        console.error("Clipboard write failed", error);
        showNotice({ kind: NoticeKind.COPY_FAILED });

        return false;
      }

      if (copied) {
        showNotice({ kind: NoticeKind.COPIED, copied });
      }

      return true;
    },

    dismissNotice: (id) => {
      if (get().notice?.id === id) {
        set({ notice: null });
      }
    },
  };
}
