import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { KeyBinding } from "@/common/keybindings";
import { SearchIcon } from "@/components/icons";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import { classNames } from "@/utils/string";

import "./QuickOpenButton.css";

export function QuickOpenButton() {
  const t = useTranslation();
  const shortcut = useBindingLabel(KeyBinding.QUICK_OPEN);
  const { openQuickOpenModal } = useStoreActions();

  return (
    <button
      className={classNames("quick-open-button", CssClass.NO_USER_SELECT)}
      aria-label={t.runbooks.searchPlaceholder}
      onClick={() => openQuickOpenModal()}
    >
      <SearchIcon className={STANDARD_ICON_CLASS} />

      <span className="quick-open-button-label">
        {t.runbooks.searchPlaceholder}
      </span>

      {shortcut && (
        <span className="quick-open-button-shortcut">{shortcut}</span>
      )}
    </button>
  );
}
