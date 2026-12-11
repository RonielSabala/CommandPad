import {
  AppMode,
  PaletteCommand,
  PanelId,
  PanelSide,
  RunbookView,
} from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { ContextMenuSubmenu } from "@/components/common/contextMenu/ContextMenuSubmenu";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useTranslation } from "@/i18n";
import {
  foldsAllSections,
  getActiveTab,
  getRunbookView,
  useStore,
  useStoreActions,
} from "@/store/store";

import { MenuActionItem } from "./MenuActionItem";

const VIEW_ORDER = [
  RunbookView.PREVIEW,
  RunbookView.VARIABLES,
  RunbookView.SOURCE,
] as const;

function RunbookViewItems() {
  const t = useTranslation();
  const shown = useStore((state) => getActiveTab(state)?.view);
  const { showRunbookView } = useStoreActions();

  const shortcuts: Partial<Record<RunbookView, string>> = {
    [RunbookView.VARIABLES]: useBindingLabel(KeyBinding.TOGGLE_VARIABLES_VIEW),
    [RunbookView.SOURCE]: useBindingLabel(KeyBinding.TOGGLE_SOURCE_VIEW),
  };

  return VIEW_ORDER.map((view) => (
    <ContextMenuItem
      key={view}
      checked={view === shown}
      disabled={!shown}
      shortcut={shortcuts[view]}
      onSelect={() => showRunbookView(view)}
    >
      {t.menuBar.views[view]}
    </ContextMenuItem>
  ));
}

function FoldItems() {
  const t = useTranslation();
  const folds = useStore((state) =>
    getRunbookView(state) === RunbookView.PREVIEW
      ? foldsAllSections(state)
      : null,
  );

  const { toggleAllSectionsFolded } = useStoreActions();

  return (
    <>
      <MenuActionItem action={KeyBinding.TOGGLE_EDITORS}>
        {t.menuBar.toggleFolding}
      </MenuActionItem>

      <ContextMenuItem
        disabled={folds === null}
        onSelect={toggleAllSectionsFolded}
      >
        {folds === false
          ? t.contextMenu.expandHeadings
          : t.contextMenu.collapseHeadings}
      </ContextMenuItem>
    </>
  );
}

interface DockedSubmenuProps {
  label: string;
  toggle: KeyBinding;
  move: KeyBinding;
  shown: boolean;
  side: PanelSide;
}

function DockedSubmenu({
  label,
  toggle,
  move,
  shown,
  side,
}: DockedSubmenuProps) {
  const t = useTranslation();

  return (
    <ContextMenuSubmenu label={label}>
      <MenuActionItem action={toggle} checked={shown}>
        {t.menuBar.show}
      </MenuActionItem>

      <MenuActionItem action={move}>
        {side === PanelSide.LEFT ? t.menuBar.moveRight : t.menuBar.moveLeft}
      </MenuActionItem>
    </ContextMenuSubmenu>
  );
}

export function ViewMenu() {
  const t = useTranslation();
  const isRead = useStore((state) => state.mode === AppMode.READ);
  const sidebar = useStore((state) => state.panels[PanelId.SIDEBAR]);
  const minimapEnabled = useStore((state) => state.minimapEnabled);
  const minimapPosition = useStore((state) => state.minimapPosition);

  return (
    <>
      <MenuActionItem action={KeyBinding.COMMAND_PALETTE}>
        {t.menuBar.commandPalette}
      </MenuActionItem>
      <ContextMenuSeparator />

      <RunbookViewItems />
      <ContextMenuSeparator />

      <FoldItems />
      <ContextMenuSeparator />

      <DockedSubmenu
        label={t.menuBar.sidebar}
        toggle={KeyBinding.TOGGLE_SIDEBAR}
        move={KeyBinding.MOVE_SIDEBAR}
        shown={!sidebar.collapsed}
        side={sidebar.side}
      />

      <DockedSubmenu
        label={t.contextMenu.minimap}
        toggle={KeyBinding.TOGGLE_MINIMAP}
        move={KeyBinding.MOVE_MINIMAP}
        shown={minimapEnabled}
        side={minimapPosition}
      />
      <ContextMenuSeparator />

      <MenuActionItem action={KeyBinding.TOGGLE_THEME}>
        {t.quickOpen.commands[PaletteCommand.TOGGLE_THEME]}
      </MenuActionItem>

      <MenuActionItem action={KeyBinding.TOGGLE_MODE} checked={isRead}>
        {t.menuBar.readMode}
      </MenuActionItem>
    </>
  );
}
