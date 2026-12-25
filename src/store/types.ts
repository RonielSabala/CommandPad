import {
  AppMode,
  BlockType,
  ClampSurface,
  CloudExportStatus,
  CloudProvider,
  CloudSortColumn,
  CodeLanguage,
  CopiedContent,
  DialogTone,
  ExportFormat,
  HistoryDirection,
  InsertPosition,
  LibraryDropZone,
  LibraryView,
  MoveDirection,
  NoticeKind,
  PanelId,
  PanelSide,
  RevealTone,
  RunbookEmbedView,
  RunbookSyncStatus,
  RunbookView,
  SaveOutcome,
  SortDirection,
  SyncDestination,
  Theme,
  ThemeSetting,
  VariableEntryKind,
  VariableField,
  VariableKind,
  VaultError,
  VaultField,
  VaultPrompt,
  VaultStatus,
} from "@/common/enums";
import type { KeyBinding, KeybindingOverrides } from "@/common/keybindings";
import type {
  BlockInsertAnchor,
  BlockOfType,
  EmbeddedRunbook,
  ImageBlock,
  LibraryFolder,
  LibraryRunbook,
  PanelState,
  RunbookContent,
  RunbookLinks,
  RunbookStats,
  RunbookSync,
  Tab,
  VaultRecord,
} from "@/common/types";
import { Language } from "@/i18n/types";
import type {
  CloudEntry,
  CloudFolderRef,
  CloudSort,
  PlacedCloudEntry,
} from "@/services/cloud";
import type { EmbedSource } from "@/utils/embeddedRunbook";
import type {
  LibrarySearch,
  LibrarySearchOutcome,
  SearchPattern,
  SearchTarget,
} from "@/utils/librarySearch";
import type { StoreApi } from "zustand";

// --- Interaction state ---

interface VariableReveal {
  id: string;
  tone: RevealTone;
}

// --- Dialogs ---

interface Dialog<T> {
  message: string;
  resolve: (value: T) => void;
}

interface AlertOptions {
  title?: string;
  tone?: DialogTone;
}

interface AlertDialog extends Dialog<void> {
  title: string;
  tone: DialogTone;
}

interface ConfirmOptions extends AlertOptions {
  confirmLabel?: string;
}

interface ConfirmDialog extends Dialog<boolean> {
  title: string;
  confirmLabel: string;
  tone: DialogTone;
}

// --- Vault ---

export type VaultPassphrases = Record<VaultField, string>;

export interface VaultBatch {
  pending: number;
  skipAll: () => void;
}

interface VaultDialog {
  prompt: VaultPrompt;
  filename: string | null;
  batch: VaultBatch | null;
  error: VaultError | null;
  busy: boolean;
  verify: (passphrases: VaultPassphrases) => Promise<boolean>;
  resolve: (unlocked: boolean) => void;
}

// --- Cloud ---

export type NoticeContent =
  | {
      kind: typeof NoticeKind.SAVE;
      outcome: SaveOutcome;
      provider: CloudProvider | null;
    }
  | { kind: typeof NoticeKind.COPIED; copied: CopiedContent }
  | { kind: typeof NoticeKind.COPY_FAILED }
  | { kind: typeof NoticeKind.BLOCKS_COPIED; count: number; tabLabel: string };

/** A shown toast. */
export type Notice = NoticeContent & { id: number };

interface CloudFileEditor {
  file: CloudEntry;
  folderPath: CloudFolderRef[];
  folderId: string | null;
  original: string;
  text: string;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

export interface CloudConflict {
  runbookId: string;
  provider: CloudProvider;
  filename: string;
  cloudText: string;
  localText: string;
  local: RunbookContent;
  error: string | null;
  resolve: (kept: RunbookContent | null) => void;
}

// --- The store ---

export interface EmbeddedImageSlide extends ImageBlock {
  hiddenBy: string[];
}

export interface StoreState {
  // === State ===

  // Bootstrap
  initialized: boolean;

  // UI
  mode: AppMode;
  theme: ThemeSetting;
  systemTheme: Theme;
  language: Language;
  spellcheckEnabled: boolean;
  tabWidth: number;
  commandPromptEnabled: boolean;
  clampMaxLines: number;
  defaultCommandLanguage: CodeLanguage;
  defaultVariableLanguage: CodeLanguage;
  keybindingOverrides: KeybindingOverrides;
  panels: Record<PanelId, PanelState>;
  variableKeyRatio: number;
  minimapEnabled: boolean;
  minimapPosition: PanelSide;
  maxPinnedHeadings: number;
  quickOpenRecents: number;
  operationHintCollapsed: boolean;
  runbookSectionCollapsed: boolean;
  variablesSectionCollapsed: boolean;
  libraryView: LibraryView;

  // Search
  variableSearchQuery: string;
  librarySearch: LibrarySearch;
  pendingFocusLibrarySearch: boolean;

  // Data
  tabs: Tab[];
  activeTabId: string | null;
  libraryFolders: LibraryFolder[];
  libraryRunbooks: LibraryRunbook[];
  activeRunbookId: string | null;
  recentRunbookIds: string[];
  runbookSyncStatus: Record<string, RunbookSyncStatus>;
  embeddedRunbooks: Record<string, EmbeddedRunbook>;
  embeddedSectionFolds: Record<string, boolean>;

  // Interaction / selection
  focusedRunbookId: string | null;
  selectedBlockIds: Set<string>;
  flashBlockIds: Set<string>;
  selectedVariableIds: Set<string>;
  flashVariableIds: Set<string>;
  expandedClampSurfaces: Record<ClampSurface, Set<string>>;
  selectKeyHeld: boolean;
  linkKeyHeld: boolean;
  pendingFocusBlockId: string | null;
  pendingLibraryFolderRenameId: string | null;
  pendingRevealBlockId: string | null;
  revealedBlockId: string | null;
  blockRevealTone: RevealTone;
  pendingRevealVariable: VariableReveal | null;
  revealedVariable: VariableReveal | null;
  pendingFocusVariableId: string | null;
  pendingFocusSectionId: string | null;
  imageViewerBlockId: string | null;
  imageViewerSlides: EmbeddedImageSlide[] | null;

  // Modals / dialogs
  exportModalOpen: boolean;
  cloudExportStatus: CloudExportStatus;
  cloudExportProvider: CloudProvider | null;
  pasteRunbookModalOpen: boolean;
  settingsModalOpen: boolean;
  quickOpenQuery: string | null;
  confirmDialog: ConfirmDialog | null;
  alertDialog: AlertDialog | null;
  notice: Notice | null;

  // Secret encryption
  vaultStatus: Record<string, VaultStatus>;
  vaultDialog: VaultDialog | null;

  // Cloud sync
  destinationModalOpen: boolean;
  cloudImportModalOpen: boolean;
  cloudProvider: CloudProvider;
  cloudSignedIn: boolean;
  cloudAccountLabel: string | null;
  cloudEntries: CloudEntry[];
  cloudLoading: boolean;
  cloudError: string | null;
  cloudFileEditor: CloudFileEditor | null;
  cloudSelectedEntries: Map<string, PlacedCloudEntry>;
  cloudConflict: CloudConflict | null;

  // Cloud folder navigation
  cloudPath: CloudFolderRef[];
  cloudHistory: CloudFolderRef[][];
  cloudHistoryIndex: number;

  // Cloud search
  cloudSearchQuery: string;
  cloudSearchEntries: PlacedCloudEntry[];
  cloudSearchLoading: boolean;

  // Cloud list sorting
  cloudSort: CloudSort;

  // Remembered cloud-sync choices
  lastExportDestination: SyncDestination;
  lastExportFormat: ExportFormat;
  lastExportFilename: string;
  lastExportFilenameTabId: string | null;
  lastExportFolderPath: CloudFolderRef[];
  lastImportSource: SyncDestination;

  // === Actions ===

  // Lifecycle
  bootstrap: () => Promise<void>;
  saveState: () => void;
  clearRunbookLibrary: () => Promise<void>;
  clearAllData: () => Promise<boolean>;

  // UI
  setAppMode: (mode: AppMode) => void;
  toggleAppMode: () => void;
  showRunbookView: (view: RunbookView) => void;
  toggleRunbookView: (view: RunbookView) => void;
  applyRunbookSource: (text: string) => string | null;
  setTheme: (theme: ThemeSetting) => void;
  setSystemTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  toggleSpellcheck: () => void;
  setTabWidth: (width: number) => void;
  toggleCommandPrompt: () => void;
  setClampMaxLines: (lines: number) => void;
  setDefaultCommandLanguage: (language: CodeLanguage) => void;
  setDefaultVariableLanguage: (language: CodeLanguage) => void;
  setLanguage: (language: Language) => void;
  toggleMinimap: () => void;
  toggleOperationHint: () => void;
  setMinimapPosition: (side: PanelSide) => void;
  toggleMinimapPosition: () => void;
  setMaxPinnedHeadings: (count: number) => void;
  setQuickOpenRecents: (count: number) => void;
  togglePanel: (panelId: PanelId) => void;
  togglePanelSide: (panelId: PanelId) => void;
  setPanelWidth: (
    panelId: PanelId,
    width: number,
    restoreWidth: number,
  ) => void;
  resetPanelWidth: (panelId: PanelId) => void;
  setVariableKeyRatio: (ratio: number) => void;
  resetVariableKeyRatio: () => void;
  toggleRunbookSection: () => void;
  toggleVariablesSection: () => void;
  openSettingsModal: () => void;
  closeSettingsModal: () => void;

  // Keybindings
  setKeybinding: (id: KeyBinding, chord: string | null) => void;
  resetKeybinding: (id: KeyBinding) => void;
  resetAllKeybindings: () => void;

  // Search
  setVariableSearchQuery: (query: string) => void;
  setLibrarySearch: (patch: Partial<LibrarySearch>) => void;
  setLibraryView: (view: LibraryView) => void;
  focusLibrarySearch: () => void;
  consumeLibrarySearchFocus: () => void;
  searchLibrary: (pattern: SearchPattern) => Promise<LibrarySearchOutcome>;
  openSearchMatch: (runbookId: string, target: SearchTarget) => Promise<void>;

  // Tabs
  createNewTab: (folderId?: string) => Promise<void>;
  switchTab: (tabId: string) => void;
  closeTab: (tabId: string) => void;
  closeTabs: (tabIds: string[]) => void;
  reorderTabs: (
    sourceId: string,
    targetId: string,
    insertAfter: boolean,
  ) => void;

  // Library folders
  createLibraryFolder: (parentId: string | null) => void;
  removeLibraryFolder: (id: string) => Promise<void>;
  duplicateLibraryFolder: (id: string) => Promise<void>;
  renameLibraryFolder: (id: string, name: string) => void;
  toggleLibraryFolder: (id: string) => void;
  toggleLibrarySubtree: (id: string | null) => void;
  moveLibraryFolder: (
    id: string,
    targetId: string | null,
    zone: LibraryDropZone,
  ) => void;
  sortLibraryFolder: (id: string | null, direction: SortDirection) => void;
  consumeLibraryFolderRename: () => void;

  // Runbook library
  loadLibraryRunbook: (runbookId: string) => Promise<void>;
  removeLibraryRunbook: (id: string) => Promise<void>;
  duplicateLibraryRunbook: (id: string) => Promise<void>;
  renameLibraryRunbook: (id: string, name: string) => void;
  resetLibraryRunbookName: (id: string) => Promise<void>;
  addLibraryRunbook: (
    content: RunbookContent,
    filename: string,
    rawFilename: string,
    sync?: RunbookSync,
    openInTab?: boolean,
    vault?: { record: VaultRecord; passphrase: string | null },
  ) => Promise<boolean>;
  importRunbooks: (files: File[]) => Promise<void>;
  importRunbookFromText: (text: string) => Promise<boolean>;
  moveLibraryRunbook: (
    id: string,
    targetId: string | null,
    zone: LibraryDropZone,
  ) => void;
  setRunbookFocus: (id: string | null) => void;
  navigateRunbookList: (direction: MoveDirection) => void;
  openQuickOpenModal: (query?: string) => void;
  closeQuickOpenModal: () => void;

  // Variables
  addVariable: (kind?: VariableKind) => Promise<void>;
  extractVariable: (value: string) => { id: string; key: string } | null;
  defineVariable: (tabId: string, key: string) => string | null;
  removeVariable: (variableId: string) => void;
  duplicateVariable: (variableId: string) => void;
  updateVariable: (
    variableId: string,
    field: VariableField,
    value: string,
  ) => void;
  toggleVariableSecret: (variableId: string) => void;
  addVariableOption: (variableId: string, option: string) => void;
  removeVariableOption: (variableId: string, option: string) => void;
  duplicateVariableOption: (variableId: string, option: string) => void;
  renameVariableOption: (
    variableId: string,
    option: string,
    next: string,
  ) => void;
  reorderVariableOptions: (
    variableId: string,
    sourceOption: string,
    targetOption: string,
  ) => void;
  sortVariableOptions: (variableId: string, direction: SortDirection) => void;
  removeOtherVariableOptions: (variableId: string) => void;
  applyVariableKeyCase: (variableId: string, keyword: string) => void;
  clearVariableValues: (variableId: string) => void;
  inlineVariableReferences: (variableId: string) => Promise<void>;
  reorderVariables: (sourceId: string, targetId: string) => void;
  clearVariableFlash: (variableId: string) => void;
  consumeVariableFocus: () => void;

  // Variable sections
  addVariableSection: (variableId?: string) => Promise<void>;
  insertVariableRow: (
    targetId: string,
    kind: VariableEntryKind,
    position: InsertPosition,
    variableKind?: VariableKind,
  ) => void;
  renameVariableSection: (sectionId: string, name: string) => void;
  toggleVariableSection: (sectionId: string) => void;
  consumeSectionFocus: () => void;

  // Blocks
  addBlock: (blockType: BlockType, anchor?: BlockInsertAnchor) => Promise<void>;
  removeBlock: (blockId: string) => void;
  duplicateBlock: (blockId: string) => void;
  updateBlock: <T extends BlockType>(
    blockId: string,
    type: T,
    patch: Partial<Omit<BlockOfType<T>, "id" | "type">>,
  ) => void;
  setRunbookOverrides: (
    blockId: string,
    overrides: Record<string, string> | undefined,
  ) => void;
  toggleAllBlocksFolded: () => void;
  toggleHeadingFolded: (blockId: string) => void;
  toggleSubheadingsFolded: (blockId: string) => void;
  toggleAllSectionsFolded: () => void;
  toggleCollapseAll: () => void;
  reorderBlocks: (sourceId: string, targetId: string) => void;
  copyBlocksToTab: (
    sourceTabId: string,
    targetTabId: string,
    blockIds: string[],
    beforeBlockId?: string,
  ) => void;
  clearFlash: (blockId: string) => void;
  consumeBlockFocus: () => void;

  // Selection
  setBlockSelected: (blockId: string, selected: boolean) => void;
  toggleBlockSelection: (blockId: string) => void;
  clearBlockSelection: () => void;
  setVariableSelected: (variableId: string, selected: boolean) => void;
  toggleVariableSelection: (variableId: string) => void;
  clearVariableSelection: () => void;
  selectAllRows: () => void;
  invertRowSelection: () => void;

  // Interaction
  setSelectKeyHeld: (held: boolean) => void;
  setLinkKeyHeld: (held: boolean) => void;
  setScrollTop: (tabId: string, view: RunbookView, scrollTop: number) => void;
  clearUserInteraction: () => void;
  toggleClampSurfaceExpanded: (id: string, surface: ClampSurface) => void;
  openImageViewer: (
    blockId: string,
    slides?: EmbeddedImageSlide[] | null,
  ) => void;
  closeImageViewer: () => void;

  // Reveals
  revealBlock: (tabId: string, blockId: string, tone: RevealTone) => void;
  finishBlockReveal: () => void;
  clearBlockReveal: () => void;
  revealVariable: (variableId: string, tone: RevealTone) => void;
  revealEmbeddedVariable: (
    source: EmbedSource,
    key: string,
    tone: RevealTone,
  ) => Promise<void>;
  finishVariableReveal: () => void;
  clearVariableReveal: () => void;

  // Embedded runbooks
  readRunbookStats: (runbookId: string) => Promise<RunbookStats | null>;
  readRunbookLinks: (runbookId: string) => Promise<RunbookLinks>;
  loadEmbeddedRunbook: (source: EmbedSource) => Promise<void>;
  refreshEmbeddedRunbook: (source: EmbedSource) => Promise<void>;
  openEmbeddedRunbook: (source: EmbedSource) => Promise<void>;
  setRunbookEmbedView: (blockId: string, view: RunbookEmbedView) => void;
  setEmbeddedSectionFolded: (foldKey: string, folded: boolean) => void;
  unlockEmbeddedRunbook: (source: EmbedSource) => Promise<void>;
  signInForEmbeddedRunbooks: (provider: CloudProvider) => Promise<void>;
  listEmbeddableCloudFolder: (
    provider: CloudProvider,
    path: string,
  ) => Promise<CloudEntry[] | null>;

  // Dialogs
  confirm: (message: string, options?: ConfirmOptions) => Promise<boolean>;
  resolveConfirm: (result: boolean) => void;
  alert: (message: string, options?: AlertOptions) => Promise<void>;
  resolveAlert: () => void;

  // Notices
  copyToClipboard: (
    text: string,
    copied: CopiedContent | null,
  ) => Promise<boolean>;
  dismissNotice: (id: number) => void;

  // Vault
  requestVaultUnlock: (runbookId: string) => Promise<boolean>;
  changeVaultPassphrase: (runbookId: string) => Promise<boolean>;
  submitVaultPassphrase: (passphrases: VaultPassphrases) => Promise<void>;
  dismissVaultDialog: () => void;
  skipVaultBatch: () => void;

  // Import / export
  openExportModal: () => void;
  closeExportModal: () => void;
  resetCloudExportStatus: () => void;
  setExportDestination: (destination: SyncDestination) => void;
  setExportFormat: (format: ExportFormat) => void;
  setExportFilename: (filename: string) => void;
  setExportFolderPath: (path: CloudFolderRef[]) => void;
  openPasteRunbookModal: () => void;
  closePasteRunbookModal: () => void;
  exportRunbook: (
    destination: SyncDestination,
    format: ExportFormat,
    filename: string,
    folderId: string | null,
  ) => Promise<void>;
  exportLibraryFolder: (folderId: string | null) => Promise<void>;
  copyRunbookMarkdown: () => Promise<void>;
  beginImport: () => void;
  beginZipImport: () => void;
  openDestinationModal: () => void;
  closeDestinationModal: () => void;
  chooseDestination: (destination: SyncDestination) => void;

  // Cloud sync
  saveActiveRunbook: () => Promise<void>;
  saveRunbookToCloud: (id: string) => Promise<void>;
  resolveCloudConflict: (text: string | null) => void;
  unlinkRunbookSync: (id: string) => void;

  // Cloud session and browsing
  startCloudBrowse: (
    provider: CloudProvider,
    path?: CloudFolderRef[],
  ) => Promise<void>;
  startCloudImportBrowse: (provider: CloudProvider) => Promise<void>;
  returnToDestinationModal: () => void;
  closeCloudImportModal: () => void;
  signInToCloud: () => Promise<void>;
  signOutOfCloud: () => Promise<void>;
  refreshCloudEntries: () => Promise<void>;
  openCloudFolder: (folder: CloudEntry) => void;
  navigateCloudHistory: (direction: HistoryDirection) => void;
  navigateCloudToDepth: (depth: number) => void;
  navigateCloudToPath: (path: CloudFolderRef[]) => void;
  setCloudSearchQuery: (query: string) => void;
  toggleCloudSort: (column: CloudSortColumn) => void;
  refreshCloudSearchEntries: () => Promise<void>;

  // Cloud files
  createCloudFolder: (name: string) => Promise<void>;
  setCloudSelection: (entries: CloudEntry[]) => void;
  toggleCloudSelected: (entry: CloudEntry) => void;
  clearCloudSelection: () => void;
  importRunbooksFromCloud: (files: CloudEntry[]) => Promise<void>;
  renameCloudEntry: (entry: CloudEntry, basename: string) => Promise<void>;
  openCloudFileEditor: (file: CloudEntry) => Promise<void>;
  setCloudFileEditorText: (text: string) => void;
  saveCloudFileEditor: () => Promise<void>;
  closeCloudFileEditor: () => Promise<void>;
  duplicateCloudEntries: (entries: CloudEntry[]) => Promise<void>;
  downloadCloudEntries: (entries: CloudEntry[]) => Promise<void>;
  deleteCloudEntries: (entries: CloudEntry[]) => Promise<void>;
}

// --- Derived types ---

export type AppStoreApi = StoreApi<StoreState>;

/** The state fields, without the actions. */
export type StoreData = {
  [K in keyof StoreState as StoreState[K] extends (...args: never[]) => unknown
    ? never
    : K]: StoreState[K];
};

export type StoreActions = Omit<StoreState, keyof StoreData>;
