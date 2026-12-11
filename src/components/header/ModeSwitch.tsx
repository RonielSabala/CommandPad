import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { AppMode } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { PadlockIcon, PencilIcon } from "@/components/icons";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { classNames } from "@/utils/string";
import type { ComponentType, SVGProps } from "react";

import "./ModeSwitch.css";

const MODE_ICONS: Record<AppMode, ComponentType<SVGProps<SVGSVGElement>>> = {
  [AppMode.EDIT]: PencilIcon,
  [AppMode.READ]: PadlockIcon,
};

const MODE_ORDER = Object.values(AppMode);

export function ModeSwitch() {
  const t = useTranslation();
  const current = useStore((state) => state.mode);
  const shortcut = useBindingLabel(KeyBinding.TOGGLE_MODE);
  const { setAppMode } = useStoreActions();

  return (
    <div
      className={classNames("mode-switch", CssClass.NO_USER_SELECT)}
      role={AriaRole.GROUP}
      aria-label={t.header.mode}
    >
      {MODE_ORDER.map((mode) => {
        const Icon = MODE_ICONS[mode];
        const active = mode === current;
        const label = t.header.switchMode[mode];
        const hint = shortcut ? t.common.withShortcut(label, shortcut) : label;

        return (
          <button
            key={mode}
            className="mode-switch-option"
            aria-pressed={active}
            onClick={() => setAppMode(mode)}
            {...tooltip(active ? "" : hint)}
          >
            <Icon className={STANDARD_ICON_CLASS} />

            {t.header.modes[mode]}
          </button>
        );
      })}
    </div>
  );
}
