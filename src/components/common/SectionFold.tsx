import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { SidebarSectionChevronIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";

import "./SectionFold.css";

interface ToggleProps {
  collapsed: boolean;
  onToggle: () => void;
  className?: string;
  tabIndex?: number;
}

/** The chevron that folds a section away. */
export function SectionFoldToggle({
  collapsed,
  onToggle,
  className,
  tabIndex,
}: ToggleProps) {
  const t = useTranslation();
  const label = collapsed ? t.common.expandSection : t.common.collapseSection;

  return (
    <IconButton
      look={IconButtonLook.SOFT}
      className={classNames(
        "section-fold-toggle",
        collapsed && CssClass.COLLAPSED,
        CssClass.SELECT_KEY_INERT,
        className,
      )}
      label={label}
      onClick={onToggle}
      tabIndex={tabIndex}
      aria-expanded={!collapsed}
    >
      <SidebarSectionChevronIcon
        className={classNames("section-fold-chevron", STANDARD_ICON_CLASS)}
      />
    </IconButton>
  );
}

interface CountProps {
  children: string;
  onToggle: () => void;
  className?: string;
}

/** How much a section holds. */
export function SectionFoldCount({
  children,
  onToggle,
  className,
}: CountProps) {
  return (
    <button
      className={classNames(
        "section-fold-count",
        CssClass.NO_USER_SELECT,
        CssClass.SELECT_KEY_INERT,
        className,
      )}
      onClick={onToggle}
      tabIndex={-1}
    >
      {children}
    </button>
  );
}
