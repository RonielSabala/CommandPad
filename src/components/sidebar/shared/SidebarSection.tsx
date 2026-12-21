import { SECTION_ANIMATION_FALLBACK_MS } from "@/common/config";
import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { asButton } from "@/components/common/asButton";
import { SidebarSectionChevronIcon } from "@/components/icons";
import type { FileDrop } from "@/hooks/useFileDrop";
import { classNames } from "@/utils/string";
import {
  useEffect,
  useState,
  type MouseEventHandler,
  type ReactNode,
} from "react";

import "./SidebarSection.css";

interface DropZone extends FileDrop {
  hint: string;
}

interface Props {
  id: string;
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  /** Takes the section's whole share of the sidebar. */
  fills?: boolean;
  dropZone?: DropZone;
  onContextMenu?: MouseEventHandler;
  children: ReactNode;
}

export function SidebarSection({
  id,
  title,
  collapsed,
  onToggle,
  fills = false,
  dropZone,
  onContextMenu,
  children,
}: Props) {
  const [animating, setAnimating] = useState(false);
  const [prevCollapsed, setPrevCollapsed] = useState(collapsed);
  if (prevCollapsed !== collapsed) {
    setPrevCollapsed(collapsed);
    setAnimating(true);
  }

  useEffect(() => {
    if (!animating) {
      return;
    }

    const timer = window.setTimeout(
      () => setAnimating(false),
      SECTION_ANIMATION_FALLBACK_MS,
    );
    return () => window.clearTimeout(timer);
  }, [animating]);

  return (
    <div
      id={id}
      className={classNames(
        "sidebar-section",
        fills && "sidebar-section-fills",
        CssClass.PANEL_CARD,
        collapsed && CssClass.COLLAPSED,
        animating && CssClass.ANIMATING,
        dropZone?.isDropActive && CssClass.DROP_TARGET,
      )}
      {...dropZone?.dropProps}
      onContextMenu={onContextMenu}
    >
      {dropZone?.isDropActive && (
        <div
          className={classNames(
            "sidebar-section-drop-overlay",
            CssClass.NO_USER_SELECT,
          )}
        >
          {dropZone.hint}
        </div>
      )}
      <div
        className={classNames(
          "sidebar-section-header",
          CssClass.NO_USER_SELECT,
        )}
        aria-expanded={!collapsed}
        {...asButton(onToggle)}
      >
        <p className={CssClass.SECTION_TITLE}>{title}</p>
        <SidebarSectionChevronIcon
          className={classNames("sidebar-section-chevron", STANDARD_ICON_CLASS)}
        />
      </div>
      <div
        className="sidebar-section-body-wrapper"
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget) {
            setAnimating(false);
          }
        }}
      >
        <div className="sidebar-section-body">
          <div className="sidebar-section-scroll">{children}</div>
        </div>
      </div>
    </div>
  );
}
