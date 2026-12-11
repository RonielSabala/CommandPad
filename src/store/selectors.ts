import { isBlockFoldable, isBlockFolded } from "@/blocks";
import {
  AppMode,
  PanelId,
  RunbookEmbedView,
  RunbookView,
  SortDirection,
  Theme,
  ThemeSetting,
  VariableEntryKind,
} from "@/common/enums";
import type {
  Block,
  LibraryRunbook,
  Tab,
  Variable,
  VariableSection,
} from "@/common/types";
import { getMessages } from "@/i18n/messages";
import {
  foldsHeadings,
  getBlockOutline,
  visibleBlocks,
} from "@/utils/blockOutline";
import { isLibraryLevelOutOfOrder } from "@/utils/libraryTree";
import { isOutOfOrder, sortedByName } from "@/utils/sort";
import { findTabById, findTabByRunbookId } from "@/utils/tabs";
import {
  foldsVariableSections,
  hiddenVariableIds,
} from "@/utils/variableSections";

import type { StoreState } from "./types";

export const EMPTY_BLOCKS: Block[] = [];
export const EMPTY_VARIABLES: Variable[] = [];
export const EMPTY_SECTIONS: VariableSection[] = [];

export function getActiveTab(state: StoreState): Tab | null {
  return findTabById(state.tabs, state.activeTabId) ?? state.tabs[0] ?? null;
}

export function getActiveBlocks(state: StoreState): Block[] {
  return getActiveTab(state)?.blocks ?? EMPTY_BLOCKS;
}

export function getActiveVariables(state: StoreState): Variable[] {
  return getActiveTab(state)?.variables ?? EMPTY_VARIABLES;
}

export function getActiveRunbookId(state: StoreState): string | null {
  return getActiveTab(state)?.runbookId ?? null;
}

export function getTabById(
  state: StoreState,
  tabId: string | null,
): Tab | undefined {
  return findTabById(state.tabs, tabId);
}

export function getTabByRunbookId(
  state: StoreState,
  runbookId: string,
): Tab | undefined {
  return findTabByRunbookId(state.tabs, runbookId);
}

const openRunbookIds = new WeakMap<
  readonly Tab[],
  ReadonlySet<string | null>
>();

/** Whether a tab shows `runbookId`. */
export function isRunbookOpen(state: StoreState, runbookId: string): boolean {
  const tabs = state.tabs;
  let ids = openRunbookIds.get(tabs);
  if (!ids) {
    ids = new Set(tabs.map((tab) => tab.runbookId));
    openRunbookIds.set(tabs, ids);
  }

  return ids.has(runbookId);
}

export function getLibraryRunbook(
  state: StoreState,
  runbookId: string,
): LibraryRunbook | undefined {
  return state.libraryRunbooks.find((r) => r.id === runbookId);
}

/** The theme the app paints with. */
export function getAppliedTheme(state: StoreState): Theme {
  return state.theme === ThemeSetting.SYSTEM ? state.systemTheme : state.theme;
}

export function getRunbookView(state: StoreState): RunbookView {
  return getActiveTab(state)?.view ?? RunbookView.PREVIEW;
}

export function hasBlocks(state: StoreState): boolean {
  return !!getActiveTab(state)?.blocks.length;
}

/** Whether the sidebar is showing the variables. */
export function sidebarShowsVariables(state: StoreState): boolean {
  return (
    !state.panels[PanelId.SIDEBAR].collapsed && !state.variablesSectionCollapsed
  );
}

/** The rows of the view showing that no folded section hides. */
export function getSelectableRowIds(state: StoreState): string[] {
  const tab = getActiveTab(state);

  switch (tab?.view) {
    case RunbookView.PREVIEW:
      return visibleBlocks(tab.blocks, getBlockOutline(tab.blocks)).map(
        ({ id }) => id,
      );

    case RunbookView.VARIABLES: {
      const hidden = hiddenVariableIds(tab);
      return [...tab.variableSections, ...tab.variables]
        .map(({ id }) => id)
        .filter((id) => !hidden.has(id));
    }

    default:
      return [];
  }
}

/** Whether toggling every block folds them. */
export function foldsAllBlocks(state: StoreState): boolean | null {
  const foldable = getActiveTab(state)?.blocks.filter(isBlockFoldable);

  return state.mode !== AppMode.READ && foldable?.length
    ? !foldable.every(isBlockFolded)
    : null;
}

/** Whether toggling the sections of the view showing folds them. */
export function foldsAllSections(state: StoreState): boolean | null {
  const tab = getActiveTab(state);
  if (!tab) {
    return null;
  }

  return tab.view === RunbookView.VARIABLES
    ? foldsVariableSections(tab)
    : foldsHeadings(tab.blocks);
}

export function getRunbookEmbedView(
  tab: Tab | null,
  blockId: string,
): RunbookEmbedView {
  return tab?.embedViews?.[blockId] ?? RunbookEmbedView.BLOCKS;
}

/** Whether a block action acts on the whole block selection. */
export function actsOnBlockSelection(
  state: StoreState,
  blockId: string,
): boolean {
  return state.selectedBlockIds.has(blockId);
}

/** What a variable action acts on. */
export function targetVariableIds(
  state: StoreState,
  variableId: string,
): ReadonlySet<string> {
  return state.selectedVariableIds.has(variableId)
    ? state.selectedVariableIds
    : new Set([variableId]);
}

/** How many of `ids` are sections. */
function countSections(state: StoreState, ids: ReadonlySet<string>): number {
  let count = 0;
  for (const section of getActiveTab(state)?.variableSections ?? []) {
    if (ids.has(section.id)) {
      count++;
    }
  }

  return count;
}

/** How many of each kind `variableId`'s actions reach. */
export function countVariableTargets(
  state: StoreState,
  variableId: string,
): Record<VariableEntryKind, number> {
  const selected = state.selectedVariableIds;
  if (!selected.has(variableId)) {
    const isSection = !!getActiveTab(state)?.variableSections.some(
      (section) => section.id === variableId,
    );

    return {
      [VariableEntryKind.SECTION]: isSection ? 1 : 0,
      [VariableEntryKind.VARIABLE]: isSection ? 0 : 1,
    };
  }

  const sections = countSections(state, selected);
  return {
    [VariableEntryKind.SECTION]: sections,
    [VariableEntryKind.VARIABLE]: selected.size - sections,
  };
}

/** Whether any variable a row action on `variableId` targets passes `test`. */
function someTargetVariable(
  state: StoreState,
  variableId: string,
  test: (variable: Variable) => unknown,
): boolean {
  const targets = targetVariableIds(state, variableId);
  return !!getActiveTab(state)?.variables.some(
    (variable) => targets.has(variable.id) && test(variable),
  );
}

export function hasValuesToClear(
  state: StoreState,
  variableId: string,
): boolean {
  return someTargetVariable(state, variableId, (variable) => variable.value);
}

const optionName = (option: string) => option;

export function sortedOptions(
  variable: Variable,
  direction: SortDirection,
): string[] | null {
  return variable.options
    ? sortedByName(variable.options, optionName, direction)
    : null;
}

/** Only an enum's selected option. */
export function selectedOptionOnly(variable: Variable): string[] | null {
  const { options, value } = variable;
  return options && options.length > 1 && options.includes(value)
    ? [value]
    : null;
}

export function hasOptionsToSort(
  state: StoreState,
  variableId: string,
  direction: SortDirection,
): boolean {
  return someTargetVariable(
    state,
    variableId,
    (variable) =>
      variable.options && isOutOfOrder(variable.options, optionName, direction),
  );
}

export function hasLibraryFolderToSort(
  state: StoreState,
  id: string | null,
  direction: SortDirection,
): boolean {
  return isLibraryLevelOutOfOrder(
    state.libraryFolders,
    state.libraryRunbooks,
    id,
    direction,
    getMessages(state.language),
  );
}

export function hasOtherOptions(
  state: StoreState,
  variableId: string,
): boolean {
  return someTargetVariable(state, variableId, selectedOptionOnly);
}

export function countSelectedSections(state: StoreState): number {
  return countSections(state, state.selectedVariableIds);
}
