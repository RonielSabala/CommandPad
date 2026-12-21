import { classNames } from "@/utils/string";
import type { ReactNode, Ref, UIEvent } from "react";

import "./SidebarScrollList.css";

function markScrolled({ currentTarget }: UIEvent<HTMLElement>) {
  currentTarget.classList.toggle("is-scrolled", currentTarget.scrollTop > 0);
}

interface Props {
  className?: string;
  listRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** A sidebar section's scrolling list. */
export function SidebarScrollList({ className, listRef, children }: Props) {
  return (
    <div className="sidebar-section-list-frame">
      <div
        ref={listRef}
        className={classNames("sidebar-section-list", className)}
        onScroll={markScrolled}
      >
        {children}
      </div>

      <div className="sidebar-section-list-shadow" />
    </div>
  );
}
