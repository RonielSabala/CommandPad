import type { StoreKit } from "@/store/kit";
import type { NoticeContent } from "@/store/types";

export function createNoticeService(kit: StoreKit) {
  const { set } = kit;
  let noticeId = 0;

  const showNotice = (content: NoticeContent) =>
    set({ notice: { ...content, id: ++noticeId } });

  return { showNotice };
}

export type NoticeService = ReturnType<typeof createNoticeService>;
