import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { EditorToggleChevronIcon } from "@/components/icons";
import { classNames } from "@/utils/string";

import "./EditorToggle.css";

interface Props {
  collapsed: boolean;
  label: string;
  onToggle: () => void;
}

/** The chevron that folds a block's body away. */
export function EditorToggle({ collapsed, label, onToggle }: Props) {
  return (
    <button
      className={classNames(
        CssClass.BTN,
        CssClass.BTN_ICON,
        CssClass.BTN_SOFT_ICON,
        "toggle-editor-btn",
        collapsed && "editor-collapsed",
      )}
      onClick={onToggle}
      aria-label={label}
      {...tooltip(label)}
    >
      <EditorToggleChevronIcon
        className={classNames("toggle-editor-icon", STANDARD_ICON_CLASS)}
      />
    </button>
  );
}
