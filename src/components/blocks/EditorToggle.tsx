import {
  STANDARD_ICON_CLASS,
  TOOL_ICON_BUTTON_CLASS,
} from "@/common/constants/css";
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
        "toggle-editor-btn",
        collapsed && "editor-collapsed",
        TOOL_ICON_BUTTON_CLASS,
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
