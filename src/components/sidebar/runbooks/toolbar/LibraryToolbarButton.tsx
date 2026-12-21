import { CssClass } from "@/common/constants/css";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import type { ReactNode } from "react";

export const LIBRARY_TOOLBAR_BUTTON_CLASS = classNames(
  CssClass.BTN,
  CssClass.BTN_ICON,
  CssClass.BTN_SOFT_ICON,
);

interface Props {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  shortcut?: string;
  pressed?: boolean;
}

export function LibraryToolbarButton({
  label,
  icon,
  onClick,
  shortcut,
  pressed,
}: Props) {
  const t = useTranslation();

  return (
    <button
      className={classNames(
        LIBRARY_TOOLBAR_BUTTON_CLASS,
        pressed !== undefined && CssClass.TOGGLE_BUTTON,
      )}
      aria-label={label}
      aria-pressed={pressed}
      {...tooltip(shortcut ? t.common.withShortcut(label, shortcut) : label)}
      onClick={onClick}
    >
      {icon}
    </button>
  );
}
