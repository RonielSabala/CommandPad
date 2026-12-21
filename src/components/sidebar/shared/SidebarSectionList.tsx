import { CssClass } from "@/common/constants/css";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import React from "react";

import { SidebarScrollList } from "./SidebarScrollList";
import "./SidebarSectionList.css";

interface Props<T> {
  isEmpty: boolean;
  visibleItems: T[];
  emptyMessage: string;
  getKey: (item: T) => string | number;
  renderItem: (item: T) => React.ReactNode;
  listRef?: React.Ref<HTMLDivElement>;
  className?: string;
}

export function SidebarSectionList<T>({
  isEmpty,
  visibleItems,
  emptyMessage,
  getKey,
  renderItem,
  listRef,
  className,
}: Props<T>) {
  const t = useTranslation();

  return (
    <SidebarScrollList
      className={classNames(CssClass.REORDER_LIST, className)}
      listRef={listRef}
    >
      {isEmpty ? (
        <p className="sidebar-section-empty-msg">{emptyMessage}</p>
      ) : visibleItems.length === 0 ? (
        <p className="sidebar-section-empty-msg">{t.common.noMatches}</p>
      ) : (
        visibleItems.map((item) => (
          <React.Fragment key={getKey(item)}>{renderItem(item)}</React.Fragment>
        ))
      )}
    </SidebarScrollList>
  );
}
