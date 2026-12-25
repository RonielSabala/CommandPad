import { CssClass, HEADER_ICON_CLASS } from "@/common/constants/css";
import { Theme } from "@/common/enums";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { MoonIcon, SunIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { getAppliedTheme, useStore, useStoreActions } from "@/store/store";

/** The header button that flips the theme being shown. */
export function ThemeToggle() {
  const t = useTranslation();
  const isLight = useStore((state) => getAppliedTheme(state) === Theme.LIGHT);
  const { toggleTheme } = useStoreActions();
  const label = isLight ? t.header.switchToDark : t.header.switchToLight;
  const Icon = isLight ? MoonIcon : SunIcon;

  return (
    <IconButton
      look={IconButtonLook.FLAT}
      className={CssClass.BTN_LG}
      label={label}
      onClick={toggleTheme}
    >
      <Icon className={HEADER_ICON_CLASS} />
    </IconButton>
  );
}
