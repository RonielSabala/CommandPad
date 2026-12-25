import {
  createDefaultPanels,
  createDefaultScrollTop,
  PANEL_DEFINITIONS,
  StorageKey,
  VariableSplit,
} from "@/common/config";
import { isCodeLanguage } from "@/common/editorConfig";
import {
  AppMode,
  CloudProvider,
  CodeLanguage,
  ExportFormat,
  LibraryView,
  PanelId,
  PanelSide,
  RunbookEmbedView,
  RunbookView,
  SectionState,
  SyncDestination,
  ThemeSetting,
} from "@/common/enums";
import {
  REBINDABLE_KEYBINDINGS,
  withKeybinding,
  type KeybindingOverrides,
} from "@/common/keybindings";
import type {
  LibraryFolder,
  LibraryRunbook,
  PanelState,
  RunbookSync,
  Tab,
  VaultRecord,
} from "@/common/types";
import { isLanguage } from "@/i18n/messages";
import type { Language, Messages } from "@/i18n/types";
import type { CloudFolderRef } from "@/services/cloud";
import { repairLibrary } from "@/utils/libraryTree";
import { clamp } from "@/utils/number";
import {
  isBoolean,
  isEnumValue,
  isNumber,
  isObject,
  isString,
} from "@/utils/typeGuards";

import {
  toClampMaxLines,
  toMaxPinnedHeadings,
  toQuickOpenRecents,
  toTabWidth,
} from "./uiState";

const PANEL_IDS = Object.keys(PANEL_DEFINITIONS) as PanelId[];

function getSavedItemByKey(key: string) {
  return JSON.parse(localStorage.getItem(key) ?? "null");
}

const toPanelSide = (value: unknown, fallback: PanelSide): PanelSide => {
  if (value === PanelSide.LEFT || value === PanelSide.RIGHT) {
    return value;
  }

  return fallback;
};

function serializePanels(panels: Record<PanelId, PanelState>) {
  const saved: Record<string, unknown> = {};

  for (const panelId of PANEL_IDS) {
    const panel = panels[panelId];
    saved[panelId] = {
      state: panel.collapsed ? SectionState.COLLAPSED : SectionState.EXPANDED,
      side: panel.side,
      width: panel.width,
    };
  }

  return saved;
}

function restorePanels(saved: unknown): Record<PanelId, PanelState> {
  const panels = createDefaultPanels();
  if (!isObject(saved)) {
    return panels;
  }

  for (const panelId of PANEL_IDS) {
    const entry = saved[panelId];
    if (!isObject(entry)) {
      continue;
    }

    const fallback = panels[panelId];
    panels[panelId] = {
      collapsed: entry.state === SectionState.COLLAPSED,
      side: toPanelSide(entry.side, fallback.side),
      width: isNumber(entry.width)
        ? Math.max(PANEL_DEFINITIONS[panelId].collapseSnap, entry.width)
        : fallback.width,
    };
  }

  return panels;
}

const isCloudFolderPath = (value: unknown): value is CloudFolderRef[] =>
  Array.isArray(value) &&
  value.every(
    (step) => isObject(step) && isString(step.id) && isString(step.name),
  );

// UI state

interface PersistedUiState {
  mode: AppMode;
  theme: ThemeSetting;
  language: Language;
  spellcheckEnabled: boolean;
  tabWidth: number;
  commandPromptEnabled: boolean;
  clampMaxLines: number;
  defaultCommandLanguage: CodeLanguage;
  defaultVariableLanguage: CodeLanguage;
  panels: Record<PanelId, PanelState>;
  variableKeyRatio: number;
  minimapEnabled: boolean;
  minimapPosition: PanelSide;
  maxPinnedHeadings: number;
  quickOpenRecents: number;
  operationHintCollapsed: boolean;
  lastExportDestination: SyncDestination;
  lastExportFormat: ExportFormat;
  lastExportFilename: string;
  lastExportFilenameTabId: string | null;
  lastExportFolderPath: CloudFolderRef[];
  lastImportSource: SyncDestination;
}

export function saveUiState(ui: PersistedUiState): void {
  try {
    localStorage.setItem(
      StorageKey.UI_STATE,
      JSON.stringify({
        mode: ui.mode,
        theme: ui.theme,
        language: ui.language,
        spellcheckEnabled: ui.spellcheckEnabled,
        tabWidth: ui.tabWidth,
        commandPromptEnabled: ui.commandPromptEnabled,
        clampMaxLines: ui.clampMaxLines,
        defaultCommandLanguage: ui.defaultCommandLanguage,
        defaultVariableLanguage: ui.defaultVariableLanguage,
        panels: serializePanels(ui.panels),
        variableKeyRatio: ui.variableKeyRatio,
        minimapEnabled: ui.minimapEnabled,
        minimapPosition: ui.minimapPosition,
        maxPinnedHeadings: ui.maxPinnedHeadings,
        quickOpenRecents: ui.quickOpenRecents,
        operationHintCollapsed: ui.operationHintCollapsed,
        lastExportDestination: ui.lastExportDestination,
        lastExportFormat: ui.lastExportFormat,
        lastExportFilename: ui.lastExportFilename,
        lastExportFilenameTabId: ui.lastExportFilenameTabId,
        lastExportFolderPath: ui.lastExportFolderPath,
        lastImportSource: ui.lastImportSource,
      }),
    );
  } catch (error) {
    console.warn("Failed to save UI state:", error);
  }
}

export function loadUiState(): Partial<PersistedUiState> | null {
  try {
    const saved = getSavedItemByKey(StorageKey.UI_STATE);
    if (!saved) {
      return null;
    }

    return {
      mode: saved.mode === AppMode.READ ? AppMode.READ : AppMode.EDIT,
      ...(isEnumValue(ThemeSetting, saved.theme) ? { theme: saved.theme } : {}),
      ...(isLanguage(saved.language) ? { language: saved.language } : {}),
      ...(isBoolean(saved.spellcheckEnabled)
        ? { spellcheckEnabled: saved.spellcheckEnabled }
        : {}),
      ...(isNumber(saved.tabWidth)
        ? { tabWidth: toTabWidth(saved.tabWidth) }
        : {}),
      ...(isBoolean(saved.commandPromptEnabled)
        ? { commandPromptEnabled: saved.commandPromptEnabled }
        : {}),
      ...(isNumber(saved.clampMaxLines)
        ? { clampMaxLines: toClampMaxLines(saved.clampMaxLines) }
        : {}),
      ...(isCodeLanguage(saved.defaultCommandLanguage)
        ? { defaultCommandLanguage: saved.defaultCommandLanguage }
        : {}),
      ...(isCodeLanguage(saved.defaultVariableLanguage)
        ? { defaultVariableLanguage: saved.defaultVariableLanguage }
        : {}),
      panels: restorePanels(saved.panels),
      ...(isNumber(saved.variableKeyRatio)
        ? {
            variableKeyRatio: clamp(
              saved.variableKeyRatio,
              VariableSplit.MIN,
              VariableSplit.MAX,
            ),
          }
        : {}),
      ...(isBoolean(saved.minimapEnabled)
        ? { minimapEnabled: saved.minimapEnabled }
        : {}),
      ...(isEnumValue(PanelSide, saved.minimapPosition)
        ? { minimapPosition: saved.minimapPosition }
        : {}),
      ...(isNumber(saved.maxPinnedHeadings)
        ? { maxPinnedHeadings: toMaxPinnedHeadings(saved.maxPinnedHeadings) }
        : {}),
      ...(isNumber(saved.quickOpenRecents)
        ? { quickOpenRecents: toQuickOpenRecents(saved.quickOpenRecents) }
        : {}),
      ...(isBoolean(saved.operationHintCollapsed)
        ? { operationHintCollapsed: saved.operationHintCollapsed }
        : {}),
      ...(isEnumValue(SyncDestination, saved.lastExportDestination)
        ? { lastExportDestination: saved.lastExportDestination }
        : {}),
      ...(isEnumValue(ExportFormat, saved.lastExportFormat)
        ? { lastExportFormat: saved.lastExportFormat }
        : {}),
      ...(isString(saved.lastExportFilename)
        ? { lastExportFilename: saved.lastExportFilename }
        : {}),
      ...(isString(saved.lastExportFilenameTabId)
        ? { lastExportFilenameTabId: saved.lastExportFilenameTabId }
        : {}),
      ...(isCloudFolderPath(saved.lastExportFolderPath)
        ? { lastExportFolderPath: saved.lastExportFolderPath }
        : {}),
      ...(isEnumValue(SyncDestination, saved.lastImportSource)
        ? { lastImportSource: saved.lastImportSource }
        : {}),
    };
  } catch (error) {
    console.warn("Failed to load UI state:", error);
    return null;
  }
}

// Tabs

interface PersistedTabs {
  activeTabId: string | null;
  tabOrder: {
    tabId: string;
    runbookId: string | null;
    view?: unknown;
    scrollTop?: unknown;
    embedViews?: unknown;
  }[];
}

export function restoreRunbookView(value: unknown): RunbookView {
  return isEnumValue(RunbookView, value) ? value : RunbookView.PREVIEW;
}

export function restoreEmbedViews(
  value: unknown,
): Record<string, RunbookEmbedView> {
  const embedViews: Record<string, RunbookEmbedView> = {};

  if (isObject(value)) {
    for (const [blockId, view] of Object.entries(value)) {
      if (isEnumValue(RunbookEmbedView, view)) {
        embedViews[blockId] = view;
      }
    }
  }

  return embedViews;
}

export function restoreScrollTop(value: unknown): Record<RunbookView, number> {
  const scrollTop = createDefaultScrollTop();

  if (isObject(value)) {
    for (const view of Object.values(RunbookView)) {
      const saved = value[view];
      if (isNumber(saved)) {
        scrollTop[view] = saved;
      }
    }
  }

  return scrollTop;
}

export function saveTabsMeta(tabs: Tab[], activeTabId: string | null): void {
  try {
    localStorage.setItem(
      StorageKey.TABS,
      JSON.stringify({
        activeTabId,
        tabOrder: tabs.map((tab) => ({
          tabId: tab.id,
          runbookId: tab.runbookId,
          view: tab.view,
          scrollTop: tab.scrollTop,
          embedViews: tab.embedViews,
        })),
      }),
    );
  } catch (error) {
    console.warn("Failed to save tabs:", error);
  }
}

export function loadTabsMeta(): PersistedTabs | null {
  try {
    const saved = getSavedItemByKey(StorageKey.TABS);
    if (!saved?.tabOrder?.length) {
      return null;
    }

    return saved;
  } catch (error) {
    console.warn("Failed to load tabs:", error);
    return null;
  }
}

// Runbooks

interface PersistedRunbooks {
  folders: LibraryFolder[];
  runbooks: LibraryRunbook[];
  activeId: string | null;
  recent: string[];
}

const isRunbookSync = (value: unknown): value is RunbookSync =>
  isObject(value) &&
  isEnumValue(CloudProvider, value.provider) &&
  isString(value.filename) &&
  (isString(value.folderId) || value.folderId === null);

function restoreRunbookSync(value: unknown): RunbookSync | undefined {
  if (!isRunbookSync(value)) {
    return undefined;
  }

  const { provider, filename, folderId, revision, pending } = value;
  return {
    provider,
    filename,
    folderId,
    ...(isString(revision) ? { revision } : {}),
    ...(pending === true ? { pending } : {}),
  };
}

const isVaultRecord = (value: unknown): value is VaultRecord =>
  isObject(value) && isString(value.salt) && isString(value.verifier);

function restoreLibraryFolders(value: unknown): LibraryFolder[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((folder) =>
    isObject(folder) && isString(folder.id) && isString(folder.name)
      ? [
          {
            id: folder.id,
            name: folder.name,
            parentId: isString(folder.parentId) ? folder.parentId : null,
            ...(folder.collapsed === true ? { collapsed: true } : {}),
          },
        ]
      : [],
  );
}

function restoreLibraryRunbook(runbook: LibraryRunbook): LibraryRunbook {
  return {
    ...runbook,
    named: runbook.named === true || undefined,
    folderId: isString(runbook.folderId) ? runbook.folderId : undefined,
    sync: restoreRunbookSync(runbook.sync),
    secured: runbook.secured === true,
    vault: isVaultRecord(runbook.vault) ? runbook.vault : undefined,
  };
}

export function saveRunbookLibrary(
  folders: LibraryFolder[],
  runbooks: LibraryRunbook[],
  activeId: string | null,
  recent: string[],
): void {
  try {
    localStorage.setItem(
      StorageKey.RUNBOOK_LIBRARY,
      // Saved libraries store the runbooks under `items`
      JSON.stringify({ folders, items: runbooks, activeId, recent }),
    );
  } catch (error) {
    console.warn("Failed to save runbook library:", error);
  }
}

export function loadRunbookLibrary(t: Messages): PersistedRunbooks | null {
  try {
    const saved = getSavedItemByKey(StorageKey.RUNBOOK_LIBRARY);
    if (!saved) {
      return null;
    }

    const { folders, runbooks } = repairLibrary(
      restoreLibraryFolders(saved.folders),
      (saved.items ?? []).map(restoreLibraryRunbook),
      t,
    );

    const ids = new Set(runbooks.map((r) => r.id));
    const recent = Array.isArray(saved.recent)
      ? saved.recent.filter((id: unknown) => isString(id) && ids.has(id))
      : [];

    return { folders, runbooks, activeId: saved.activeId ?? null, recent };
  } catch (error) {
    console.warn("Failed to load runbook library:", error);
    return null;
  }
}

export function clearStoredRunbooks(): void {
  try {
    localStorage.removeItem(StorageKey.TABS);
    localStorage.removeItem(StorageKey.RUNBOOK_LIBRARY);
  } catch (error) {
    console.warn("Failed to clear stored runbooks:", error);
  }
}

// Sidebar sections

export interface PersistedSections {
  runbookSectionCollapsed: boolean;
  variablesSectionCollapsed: boolean;
  libraryView: LibraryView;
}

export function saveSidebarSections(sections: PersistedSections): void {
  try {
    localStorage.setItem(
      StorageKey.SIDEBAR_SECTIONS,
      JSON.stringify({
        runbooks: sections.runbookSectionCollapsed
          ? SectionState.COLLAPSED
          : SectionState.EXPANDED,
        variables: sections.variablesSectionCollapsed
          ? SectionState.COLLAPSED
          : SectionState.EXPANDED,
        library: sections.libraryView,
      }),
    );
  } catch (error) {
    console.warn("Failed to save sidebar section state:", error);
  }
}

export function loadSidebarSections(): PersistedSections | null {
  try {
    const saved = getSavedItemByKey(StorageKey.SIDEBAR_SECTIONS);
    if (!saved) {
      return null;
    }

    return {
      runbookSectionCollapsed: saved.runbooks === SectionState.COLLAPSED,
      variablesSectionCollapsed: saved.variables === SectionState.COLLAPSED,
      libraryView: isEnumValue(LibraryView, saved.library)
        ? saved.library
        : LibraryView.RUNBOOKS,
    };
  } catch (error) {
    console.warn("Failed to load sidebar section state:", error);
    return null;
  }
}

// Keybindings

export function saveKeybindings(overrides: KeybindingOverrides): void {
  try {
    localStorage.setItem(StorageKey.KEYBINDINGS, JSON.stringify(overrides));
  } catch (error) {
    console.warn("Failed to save keybindings:", error);
  }
}

export function loadKeybindings(): KeybindingOverrides {
  let overrides: KeybindingOverrides = {};

  try {
    const saved = getSavedItemByKey(StorageKey.KEYBINDINGS);
    if (!isObject(saved)) {
      return overrides;
    }

    for (const id of REBINDABLE_KEYBINDINGS) {
      const binding = saved[id];
      if (binding === null || (isString(binding) && binding !== "")) {
        overrides = withKeybinding(overrides, id, binding);
      }
    }
  } catch (error) {
    console.warn("Failed to load keybindings:", error);
  }

  return overrides;
}
