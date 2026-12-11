import { AppMode, VariableEntryKind } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { BlockTypeItems } from "@/components/blocks/BlockTypeItems";
import { ContextMenuSeparator } from "@/components/common/contextMenu/ContextMenu";
import { ContextMenuSubmenu } from "@/components/common/contextMenu/ContextMenuSubmenu";
import { VariableEntryItems } from "@/components/variables/VariableEntryItems";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";

import { MenuActionItem } from "./MenuActionItem";

export function EditMenu() {
  const t = useTranslation();
  const isRead = useStore((state) => state.mode === AppMode.READ);
  const spellcheckEnabled = useStore((state) => state.spellcheckEnabled);
  const { addBlock, addVariable, addVariableSection } = useStoreActions();

  return (
    <>
      <ContextMenuSubmenu
        label={t.menuBar.insertBlock}
        disabled={isRead}
        iconlessItems
      >
        <BlockTypeItems onSelect={(type) => void addBlock(type)} />
      </ContextMenuSubmenu>

      <ContextMenuSubmenu
        label={t.menuBar.insertVariable}
        disabled={isRead}
        iconlessItems
      >
        <VariableEntryItems
          onSelect={(kind, variableKind) =>
            void (kind === VariableEntryKind.SECTION
              ? addVariableSection()
              : addVariable(variableKind))
          }
        />
      </ContextMenuSubmenu>

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.DUPLICATE_BLOCK}>
        {t.menuBar.duplicateSelection}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.DELETE_BLOCK} danger>
        {t.menuBar.deleteSelection}
      </MenuActionItem>

      <ContextMenuSeparator />

      <MenuActionItem
        action={KeyBinding.TOGGLE_SPELLCHECK}
        checked={spellcheckEnabled}
      >
        {t.contextMenu.spellcheck}
      </MenuActionItem>
    </>
  );
}
