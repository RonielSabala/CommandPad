import { KeyBinding } from "@/common/keybindings";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { ContextMenuSubmenu } from "@/components/common/contextMenu/ContextMenuSubmenu";
import { useTranslation } from "@/i18n";
import { hasBlocks, useStore, useStoreActions } from "@/store/store";
import { displayLabel } from "@/utils/runbook";

import { MenuActionItem } from "./MenuActionItem";

function RecentRunbooksSubmenu() {
  const t = useTranslation();
  const recentIds = useStore((state) => state.recentRunbookIds);
  const runbooks = useStore((state) => state.libraryRunbooks);
  const activeId = useStore((state) => state.activeRunbookId);
  const { loadLibraryRunbook, setRunbookFocus } = useStoreActions();

  const recents = recentIds.flatMap(
    (id) =>
      runbooks.find((runbook) => runbook.id === id && id !== activeId) ?? [],
  );

  return (
    <ContextMenuSubmenu
      label={t.menuBar.openRecent}
      disabled={recents.length === 0}
      iconlessItems
    >
      {recents.map(({ id, label }) => (
        <ContextMenuItem
          key={id}
          onSelect={() => {
            setRunbookFocus(null);
            void loadLibraryRunbook(id);
          }}
        >
          <span className="menu-bar-runbook">{displayLabel(label, t)}</span>
        </ContextMenuItem>
      ))}
    </ContextMenuSubmenu>
  );
}

export function FileMenu() {
  const t = useTranslation();
  const isEmpty = !useStore(hasBlocks);
  const { copyRunbookMarkdown } = useStoreActions();

  return (
    <>
      <MenuActionItem action={KeyBinding.NEW_TAB}>
        {t.runbooks.newRunbook}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.NEW_FOLDER}>
        {t.runbooks.newFolder}
      </MenuActionItem>

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.QUICK_OPEN}>
        {t.menuBar.openRunbook}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.SEARCH_LIBRARY}>
        {t.menuBar.searchRunbooks}
      </MenuActionItem>

      <RecentRunbooksSubmenu />

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.IMPORT_RUNBOOK}>
        {t.menuBar.import}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.PASTE_RUNBOOK}>
        {t.menuBar.pasteRunbook}
      </MenuActionItem>

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.SAVE_RUNBOOK}>
        {t.common.save}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.EXPORT}>
        {t.menuBar.export}
      </MenuActionItem>

      <ContextMenuItem
        disabled={isEmpty}
        onSelect={() => void copyRunbookMarkdown()}
      >
        {t.contextMenu.copyMarkdown}
      </ContextMenuItem>

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.OPEN_SETTINGS}>
        {t.settings.title}
      </MenuActionItem>

      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.CLOSE_TAB}>
        {t.tabs.closeTab}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.DELETE_ACTIVE_RUNBOOK} danger>
        {t.runbooks.deleteRunbook}
      </MenuActionItem>
    </>
  );
}
