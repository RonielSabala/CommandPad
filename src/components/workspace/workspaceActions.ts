import { QuickOpenConfig } from "@/common/config";
import { AppMode, PanelId, RunbookView } from "@/common/enums";
import { KeyBinding, mapTabKeybindings } from "@/common/keybindings";
import {
  foldsAllBlocks,
  foldsAllSections,
  getRunbookView,
  getSelectableRowIds,
  hasBlocks,
  type StoreState,
} from "@/store/store";

export interface WorkspaceAction {
  /** Whether read mode rules it out. */
  edits?: boolean;
  /** Whether it picks rows. */
  selectsRows?: boolean;
  isAvailable?: (state: StoreState) => boolean;
  run: (state: StoreState) => void;
}

type TargetAction = (state: StoreState, id: string) => void;

/** Acts on what `findTarget` finds. */
function onTarget(
  findTarget: (state: StoreState) => string | null | undefined,
  act: TargetAction,
  edits = false,
): WorkspaceAction {
  return {
    edits,
    isAvailable: (state) => !!findTarget(state),
    run: (state) => {
      const id = findTarget(state);
      if (id) {
        act(state, id);
      }
    },
  };
}

/** Acts on the first selected block, else the first selected variable. */
function onFirstSelected(
  onBlock: TargetAction,
  onVariable: TargetAction,
): WorkspaceAction {
  return {
    edits: true,
    isAvailable: hasSelectedRows,
    run: (state) => {
      const [blockId] = state.selectedBlockIds;
      const [variableId] = state.selectedVariableIds;

      if (blockId !== undefined) {
        onBlock(state, blockId);
      } else if (variableId !== undefined) {
        onVariable(state, variableId);
      }
    },
  };
}

export function hasSelectedRows(state: StoreState): boolean {
  return state.selectedBlockIds.size > 0 || state.selectedVariableIds.size > 0;
}

const hasSelectableRows = (state: StoreState) =>
  getSelectableRowIds(state).length > 0;

const hasTab = (state: StoreState) => state.tabs.length > 0;

/** Whether the view showing has anything `toggleCollapseAll` folds. */
function canFoldAll(state: StoreState): boolean {
  const folds =
    getRunbookView(state) === RunbookView.VARIABLES
      ? foldsAllSections(state)
      : foldsAllBlocks(state);

  return folds !== null;
}

const WORKSPACE_ACTIONS: Partial<Record<KeyBinding, WorkspaceAction>> = {
  // Runbooks

  [KeyBinding.NEW_TAB]: {
    edits: true,
    run: (state) => void state.createNewTab(),
  },
  [KeyBinding.NEW_FOLDER]: {
    edits: true,
    run: (state) => state.createLibraryFolder(null),
  },
  [KeyBinding.IMPORT_RUNBOOK]: {
    edits: true,
    run: (state) => state.beginImport(),
  },
  [KeyBinding.PASTE_RUNBOOK]: {
    edits: true,
    run: (state) => state.openPasteRunbookModal(),
  },
  [KeyBinding.SAVE_RUNBOOK]: {
    run: (state) => void state.saveActiveRunbook(),
  },
  [KeyBinding.EXPORT]: {
    isAvailable: hasBlocks,
    run: (state) => state.openExportModal(),
  },
  [KeyBinding.DELETE_ACTIVE_RUNBOOK]: onTarget(
    (state) => state.activeRunbookId,
    (state, id) => void state.removeLibraryRunbook(id),
    true,
  ),
  [KeyBinding.DELETE_RUNBOOK]: onTarget(
    (state) => state.focusedRunbookId ?? state.activeRunbookId,
    (state, id) => void state.removeLibraryRunbook(id),
    true,
  ),
  [KeyBinding.FOCUS_RUNBOOK]: onTarget(
    (state) => state.activeRunbookId ?? state.libraryRunbooks[0]?.id,
    (state, id) => {
      state.setRunbookFocus(id);
      void state.loadLibraryRunbook(id);
    },
  ),

  // Tabs

  [KeyBinding.CLOSE_TAB]: onTarget(
    (state) => state.activeTabId,
    (state, id) => state.closeTab(id),
  ),
  ...mapTabKeybindings((position) =>
    onTarget(
      (state) => state.tabs[position - 1]?.id,
      (state, id) => state.switchTab(id),
    ),
  ),

  // Rows

  [KeyBinding.SELECT_ALL]: {
    edits: true,
    selectsRows: true,
    isAvailable: hasSelectableRows,
    run: (state) => state.selectAllRows(),
  },
  [KeyBinding.INVERT_SELECTION]: {
    edits: true,
    selectsRows: true,
    isAvailable: hasSelectableRows,
    run: (state) => state.invertRowSelection(),
  },
  [KeyBinding.DUPLICATE_BLOCK]: onFirstSelected(
    (state, id) => state.duplicateBlock(id),
    (state, id) => state.duplicateVariable(id),
  ),
  [KeyBinding.DELETE_BLOCK]: onFirstSelected(
    (state, id) => state.removeBlock(id),
    (state, id) => state.removeVariable(id),
  ),
  [KeyBinding.TOGGLE_EDITORS]: {
    isAvailable: canFoldAll,
    run: (state) => state.toggleCollapseAll(),
  },

  // Views

  [KeyBinding.TOGGLE_MODE]: {
    run: (state) => state.toggleAppMode(),
  },
  [KeyBinding.TOGGLE_VARIABLES_VIEW]: {
    isAvailable: hasTab,
    run: (state) => state.toggleRunbookView(RunbookView.VARIABLES),
  },
  [KeyBinding.TOGGLE_SOURCE_VIEW]: {
    isAvailable: hasTab,
    run: (state) => state.toggleRunbookView(RunbookView.SOURCE),
  },
  [KeyBinding.TOGGLE_SIDEBAR]: {
    run: (state) => state.togglePanel(PanelId.SIDEBAR),
  },
  [KeyBinding.MOVE_SIDEBAR]: {
    run: (state) => state.togglePanelSide(PanelId.SIDEBAR),
  },
  [KeyBinding.TOGGLE_MINIMAP]: {
    run: (state) => state.toggleMinimap(),
  },
  [KeyBinding.MOVE_MINIMAP]: {
    isAvailable: (state) => state.minimapEnabled,
    run: (state) => state.toggleMinimapPosition(),
  },
  [KeyBinding.TOGGLE_THEME]: {
    run: (state) => state.toggleTheme(),
  },
  [KeyBinding.TOGGLE_SPELLCHECK]: {
    run: (state) => state.toggleSpellcheck(),
  },

  // Modals

  [KeyBinding.QUICK_OPEN]: {
    run: (state) => state.openQuickOpenModal(),
  },
  [KeyBinding.COMMAND_PALETTE]: {
    run: (state) => state.openQuickOpenModal(QuickOpenConfig.COMMAND_PREFIX),
  },
  [KeyBinding.SEARCH_LIBRARY]: {
    run: (state) => state.focusLibrarySearch(),
  },
  [KeyBinding.OPEN_SETTINGS]: {
    run: (state) => state.openSettingsModal(),
  },
};

export function getWorkspaceAction(
  id: KeyBinding,
): WorkspaceAction | undefined {
  return WORKSPACE_ACTIONS[id];
}

/** Whether `action` can run in `state`. */
export function isActionAvailable(
  state: StoreState,
  { edits, isAvailable }: WorkspaceAction,
): boolean {
  return (
    !(edits && state.mode === AppMode.READ) && (isAvailable?.(state) ?? true)
  );
}

export function canRunWorkspaceAction(
  state: StoreState,
  id: KeyBinding,
): boolean {
  const action = getWorkspaceAction(id);
  return !!action && isActionAvailable(state, action);
}

export function runWorkspaceAction(state: StoreState, id: KeyBinding): void {
  if (canRunWorkspaceAction(state, id)) {
    getWorkspaceAction(id)?.run(state);
  }
}
