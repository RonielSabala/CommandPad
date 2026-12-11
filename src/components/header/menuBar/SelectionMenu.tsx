import { KeyBinding } from "@/common/keybindings";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import { hasSelectedRows } from "@/components/workspace/workspaceActions";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";

import { MenuActionItem } from "./MenuActionItem";

export function SelectionMenu() {
  const t = useTranslation();
  const hasSelection = useStore(hasSelectedRows);
  const clearShortcut = useBindingLabel(KeyBinding.ESCAPE);
  const { clearUserInteraction } = useStoreActions();

  return (
    <>
      <MenuActionItem action={KeyBinding.SELECT_ALL}>
        {t.menuBar.selectAll}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.INVERT_SELECTION}>
        {t.menuBar.invertSelection}
      </MenuActionItem>

      <ContextMenuItem
        shortcut={clearShortcut}
        disabled={!hasSelection}
        onSelect={clearUserInteraction}
      >
        {t.menuBar.clearSelection}
      </ContextMenuItem>
    </>
  );
}
