import { CssClass } from "@/common/constants/css";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import type { ReactNode } from "react";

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
    <IconButton
      look={IconButtonLook.TOOL}
      className={classNames(pressed !== undefined && CssClass.TOGGLE_BUTTON)}
      label={label}
      tip={shortcut ? t.common.withShortcut(label, shortcut) : label}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {icon}
    </IconButton>
  );
}
