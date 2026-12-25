import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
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
    <IconButton
      look={IconButtonLook.TOOL}
      className={classNames(
        "toggle-editor-btn",
        collapsed && "editor-collapsed",
      )}
      label={label}
      onClick={onToggle}
    >
      <EditorToggleChevronIcon
        className={classNames("toggle-editor-icon", STANDARD_ICON_CLASS)}
      />
    </IconButton>
  );
}
