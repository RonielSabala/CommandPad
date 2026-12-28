// App

export const Theme = {
  DARK: "dark",
  LIGHT: "light",
} as const;
export type Theme = (typeof Theme)[keyof typeof Theme];

export const ThemeSetting = {
  ...Theme,
  SYSTEM: "system",
} as const;
export type ThemeSetting = (typeof ThemeSetting)[keyof typeof ThemeSetting];

export const AppMode = {
  EDIT: "edit",
  READ: "read",
} as const;
export type AppMode = (typeof AppMode)[keyof typeof AppMode];

export const AppMenu = {
  FILE: "file",
  EDIT: "edit",
  SELECTION: "selection",
  VIEW: "view",
  HELP: "help",
} as const;
export type AppMenu = (typeof AppMenu)[keyof typeof AppMenu];

export const SettingsCategory = {
  APPEARANCE: "appearance",
  EDITOR: "editor",
  KEYBOARD: "keyboard",
  WORKSPACE: "workspace",
} as const;
export type SettingsCategory =
  (typeof SettingsCategory)[keyof typeof SettingsCategory];

export const PaletteCommand = {
  NEW_RUNBOOK: "newRunbook",
  NEW_FOLDER: "newFolder",
  IMPORT_RUNBOOKS: "importRunbooks",
  PASTE_RUNBOOK: "pasteRunbook",
  SEARCH_LIBRARY: "searchLibrary",
  TOGGLE_MODE: "toggleMode",
  TOGGLE_FOLDING: "toggleFolding",
  TOGGLE_VARIABLES_VIEW: "toggleVariablesView",
  TOGGLE_SOURCE_VIEW: "toggleSourceView",
  TOGGLE_SIDEBAR: "toggleSidebar",
  MOVE_SIDEBAR: "moveSidebar",
  TOGGLE_THEME: "toggleTheme",
  TOGGLE_MINIMAP: "toggleMinimap",
  MOVE_MINIMAP: "moveMinimap",
  TOGGLE_SPELLCHECK: "toggleSpellcheck",
  OPEN_SETTINGS: "openSettings",
} as const;
export type PaletteCommand =
  (typeof PaletteCommand)[keyof typeof PaletteCommand];

/** Where a fuzzy search found a runbook. */
export const FuzzyTier = {
  NAME: 0,
  PATH: 1,
  FILENAME: 2,
} as const;
export type FuzzyTier = (typeof FuzzyTier)[keyof typeof FuzzyTier];

// Directions and order

export const MoveDirection = {
  UP: "up",
  DOWN: "down",
} as const;
export type MoveDirection = (typeof MoveDirection)[keyof typeof MoveDirection];

export const InsertPosition = {
  ABOVE: "above",
  BELOW: "below",
} as const;
export type InsertPosition =
  (typeof InsertPosition)[keyof typeof InsertPosition];

export const HistoryDirection = {
  BACK: "back",
  FORWARD: "forward",
} as const;
export type HistoryDirection =
  (typeof HistoryDirection)[keyof typeof HistoryDirection];

export const SortDirection = {
  ASC: "asc",
  DESC: "desc",
} as const;
export type SortDirection = (typeof SortDirection)[keyof typeof SortDirection];

// UI components

export const SectionState = {
  EXPANDED: "expanded",
  COLLAPSED: "collapsed",
} as const;
export type SectionState = (typeof SectionState)[keyof typeof SectionState];

export const LibraryView = {
  RUNBOOKS: "runbooks",
  SEARCH: "search",
} as const;
export type LibraryView = (typeof LibraryView)[keyof typeof LibraryView];

export const TooltipVariant = {
  TEXT: "text",
  CODE: "code",
} as const;
export type TooltipVariant =
  (typeof TooltipVariant)[keyof typeof TooltipVariant];

export const TooltipSide = {
  TOP: "top",
  BOTTOM: "bottom",
} as const;
export type TooltipSide = (typeof TooltipSide)[keyof typeof TooltipSide];

export const DialogTone = {
  INFO: "info",
  WARNING: "warning",
  DANGER: "danger",
} as const;
export type DialogTone = (typeof DialogTone)[keyof typeof DialogTone];

export const RevealTone = {
  NEUTRAL: "neutral",
  RESOLVED: "resolved",
  UNRESOLVED: "unresolved",
} as const;
export type RevealTone = (typeof RevealTone)[keyof typeof RevealTone];

// Panels and tabs

export const PanelSide = {
  LEFT: "left",
  RIGHT: "right",
} as const;
export type PanelSide = (typeof PanelSide)[keyof typeof PanelSide];

export const PanelId = {
  SIDEBAR: "sidebar",
  DOCS_TOC: "docsToc",
} as const;
export type PanelId = (typeof PanelId)[keyof typeof PanelId];

export const TabDropSide = {
  LEFT: "left",
  RIGHT: "right",
} as const;
export type TabDropSide = (typeof TabDropSide)[keyof typeof TabDropSide];

export const RunbookView = {
  SOURCE: "source",
  PREVIEW: "preview",
  VARIABLES: "variables",
} as const;
export type RunbookView = (typeof RunbookView)[keyof typeof RunbookView];

// Selection and dragging

export const SelectionGroup = {
  BLOCK: "block",
  VARIABLE: "variable",
} as const;
export type SelectionGroup =
  (typeof SelectionGroup)[keyof typeof SelectionGroup];

export const LassoMode = {
  SELECT: "select",
  DESELECT: "deselect",
} as const;
export type LassoMode = (typeof LassoMode)[keyof typeof LassoMode];

export const DragGroup = {
  LIBRARY: "library",
  VARIABLE: "variable",
  VARIABLE_OPTION: "variable-option",
} as const;
export type DragGroup = (typeof DragGroup)[keyof typeof DragGroup];

// Library

export const LibraryItemKind = {
  FOLDER: "folder",
  RUNBOOK: "runbook",
} as const;
export type LibraryItemKind =
  (typeof LibraryItemKind)[keyof typeof LibraryItemKind];

/** What a library search found text in. */
export const SearchTargetKind = {
  BLOCK: "block",
  VARIABLE: "variable",
  SECTION: "section",
} as const;
export type SearchTargetKind =
  (typeof SearchTargetKind)[keyof typeof SearchTargetKind];

export const LibraryDropZone = {
  BEFORE: "before",
  AFTER: "after",
  INTO: "into",
} as const;
export type LibraryDropZone =
  (typeof LibraryDropZone)[keyof typeof LibraryDropZone];

export const ExportFormat = {
  JSON: "json",
  MD: "md",
  TXT: "txt",
} as const;
export type ExportFormat = (typeof ExportFormat)[keyof typeof ExportFormat];

// Blocks

export const BlockType = {
  COMMAND: "command",
  NOTE: "note",
  IMAGE: "image",
  RUNBOOK: "runbook",
  DIVIDER: "divider",
} as const;
export type BlockType = (typeof BlockType)[keyof typeof BlockType];

/** Every surface that clips itself behind a show-more toggle. */
export const ClampSurface = {
  PREVIEW: "preview",
  EDITOR: "editor",
  VALUE: "value",
} as const;
export type ClampSurface = (typeof ClampSurface)[keyof typeof ClampSurface];

export const EmbeddedRunbookStatus = {
  ERROR: "error",
  MISSING: "missing",
  SIGNED_OUT: "signed-out",
  LOADING: "loading",
  READY: "ready",
} as const;
export type EmbeddedRunbookStatus =
  (typeof EmbeddedRunbookStatus)[keyof typeof EmbeddedRunbookStatus];

export const RunbookEmbedView = {
  BLOCKS: "blocks",
  VARIABLES: "variables",
} as const;
export type RunbookEmbedView =
  (typeof RunbookEmbedView)[keyof typeof RunbookEmbedView];

// Code

export const CodeLanguage = {
  PLAIN: "plaintext",
  COMMANDPAD: "commandpad",
  BASH: "shell",
  POWERSHELL: "powershell",
  JSON: "json",
  SQL: "sql",
  XML: "xml",
  YAML: "yaml",
} as const;
export type CodeLanguage = (typeof CodeLanguage)[keyof typeof CodeLanguage];

export const CodeRendering = {
  LIVE: "live",
  STATIC: "static",
} as const;
export type CodeRendering = (typeof CodeRendering)[keyof typeof CodeRendering];

// Notes

export const NoteStyle = {
  BODY: "body",
  SUBHEADING: "subheading",
  HEADING: "heading",
} as const;
export type NoteStyle = (typeof NoteStyle)[keyof typeof NoteStyle];

export const NoteNodeType = {
  TEXT: "text",
  TABLE: "table",
  LIST: "list",
} as const;
export type NoteNodeType = (typeof NoteNodeType)[keyof typeof NoteNodeType];

export const NoteSegmentType = {
  TEXT: "text",
  BOLD: "bold",
  ITALIC: "italic",
  STRIKETHROUGH: "strikethrough",
  CODE: "code",
  LINK: "link",
} as const;
export type NoteSegmentType =
  (typeof NoteSegmentType)[keyof typeof NoteSegmentType];

export const NoteTableAlign = {
  LEFT: "left",
  CENTER: "center",
  RIGHT: "right",
} as const;
export type NoteTableAlign =
  (typeof NoteTableAlign)[keyof typeof NoteTableAlign];

export const NoteFormat = {
  BOLD: "bold",
  ITALIC: "italic",
  STRIKETHROUGH: "strikethrough",
  CODE: "code",
  NUMBERED_LIST: "numberedList",
  BULLETED_LIST: "bulletedList",
  CLEAR: "clear",
} as const;
export type NoteFormat = (typeof NoteFormat)[keyof typeof NoteFormat];

export const NoteFormatState = {
  ON: "on",
  OFF: "off",
  DISABLED: "disabled",
} as const;
export type NoteFormatState =
  (typeof NoteFormatState)[keyof typeof NoteFormatState];

// Variables

export const VariableKind = {
  TEXT: "text",
  ENUM: "enum",
} as const;
export type VariableKind = (typeof VariableKind)[keyof typeof VariableKind];

export const VariableField = {
  KEY: "key",
  VALUE: "value",
  SECRET: "secret",
  LANGUAGE: "language",
} as const;
export type VariableField = (typeof VariableField)[keyof typeof VariableField];

export const VariableEntryKind = {
  VARIABLE: "variable",
  SECTION: "section",
} as const;
export type VariableEntryKind =
  (typeof VariableEntryKind)[keyof typeof VariableEntryKind];

// References

export const ReferenceSurface = {
  COMMAND: "command",
  VALUE: "value",
} as const;
export type ReferenceSurface =
  (typeof ReferenceSurface)[keyof typeof ReferenceSurface];

export const ReferenceChunk = {
  KEY: "key",
  PARAM: "param",
  OPERATION: "operation",
} as const;
export type ReferenceChunk =
  (typeof ReferenceChunk)[keyof typeof ReferenceChunk];

/** What the editor colors in a reference. */
export const ReferenceHighlight = {
  VARIABLE: "variable",
  CONSTANT: "constant",
  PARAM: "param",
  OPERATION: "operation",
  ARGUMENT: "argument",
  PUNCTUATION: "punctuation",
} as const;
export type ReferenceHighlight =
  (typeof ReferenceHighlight)[keyof typeof ReferenceHighlight];

/** What a value given to an operation holds. */
export const OperationValue = {
  TEXT: "text",
  NUMBER: "number",
  BOOLEAN: "boolean",
} as const;
export type OperationValue =
  (typeof OperationValue)[keyof typeof OperationValue];

export const SignatureToken = {
  OPERATION: "signature-operation",
  PARAMETER: "signature-parameter",
  OPTIONAL: "signature-optional",
  TYPE: "signature-type",
  PUNCTUATION: "signature-punctuation",
} as const;
export type SignatureToken =
  (typeof SignatureToken)[keyof typeof SignatureToken];

export const OperationArgument = {
  START: "start",
  STOP: "stop",
  STEP: "step",
  TIMES: "times",
  WIDTH: "width",
  POSITION: "position",
  OLD: "old",
  NEW: "new",
  FORMAT: "format",
  EXPRESSION: "expression",
  DECIMALS: "decimals",
  CONDITION: "condition",
  THEN: "then",
  ELSE: "else",
} as const;
export type OperationArgument =
  (typeof OperationArgument)[keyof typeof OperationArgument];

export const CommandSegmentType = {
  LITERAL: "literal",
  RESOLVED: "resolved",
  UNRESOLVED: "unresolved",
  SECRET: "secret",
} as const;
export type CommandSegmentType =
  (typeof CommandSegmentType)[keyof typeof CommandSegmentType];

export const UnresolvedCause = {
  UNDEFINED: "undefined",
  EMPTY: "empty",
  BLANK: "blank",
  FAILED: "failed",
  MISSING_RUNBOOK: "missingRunbook",
} as const;
export type UnresolvedCause =
  (typeof UnresolvedCause)[keyof typeof UnresolvedCause];

// Vault

export const VaultStatus = {
  ABSENT: "absent",
  LOCKED: "locked",
  UNLOCKED: "unlocked",
  UNSUPPORTED: "unsupported",
} as const;
export type VaultStatus = (typeof VaultStatus)[keyof typeof VaultStatus];

export const VaultPrompt = {
  CREATE: "create",
  UNLOCK: "unlock",
  CHANGE: "change",
} as const;
export type VaultPrompt = (typeof VaultPrompt)[keyof typeof VaultPrompt];

export const VaultField = {
  CURRENT: "current",
  NEXT: "next",
  CONFIRM: "confirm",
} as const;
export type VaultField = (typeof VaultField)[keyof typeof VaultField];

export const VaultError = {
  TOO_SHORT: "too-short",
  MISMATCH: "mismatch",
  UNCHANGED: "unchanged",
  WRONG_PASSPHRASE: "wrong-passphrase",
} as const;
export type VaultError = (typeof VaultError)[keyof typeof VaultError];

// HTTP

export const HttpMethod = {
  GET: "GET",
  HEAD: "HEAD",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
} as const;
export type HttpMethod = (typeof HttpMethod)[keyof typeof HttpMethod];

export const HttpStatus = {
  NOT_FOUND: 404,
} as const;
export type HttpStatus = (typeof HttpStatus)[keyof typeof HttpStatus];

// Cloud sync

export const CloudProvider = {
  ONEDRIVE: "onedrive",
  GOOGLE_DRIVE: "google-drive",
} as const;
export type CloudProvider = (typeof CloudProvider)[keyof typeof CloudProvider];

export const SyncDestination = {
  LOCAL: "local",
  ONEDRIVE: CloudProvider.ONEDRIVE,
  GOOGLE_DRIVE: CloudProvider.GOOGLE_DRIVE,
} as const;
export type SyncDestination =
  (typeof SyncDestination)[keyof typeof SyncDestination];

export const CloudSortColumn = {
  NAME: "name",
  MODIFIED: "modified",
  SIZE: "size",
} as const;
export type CloudSortColumn =
  (typeof CloudSortColumn)[keyof typeof CloudSortColumn];

export const CloudExportStatus = {
  IDLE: "idle",
  UPLOADING: "uploading",
  SUCCESS: "success",
  ERROR: "error",
} as const;
export type CloudExportStatus =
  (typeof CloudExportStatus)[keyof typeof CloudExportStatus];

export const RunbookSyncStatus = {
  SYNCED: "synced",
  UNSAVED: "unsaved",
  SYNCING: "syncing",
  SIGNED_OUT: "signed-out",
  ERROR: "error",
} as const;
export type RunbookSyncStatus =
  (typeof RunbookSyncStatus)[keyof typeof RunbookSyncStatus];

export const SaveOutcome = {
  LOCAL: "local",
  SAVING: "saving",
  SAVED: "saved",
  UP_TO_DATE: "up-to-date",
  UPDATED: "updated",
  SIGNED_OUT: "signed-out",
  FAILED: "failed",
} as const;
export type SaveOutcome = (typeof SaveOutcome)[keyof typeof SaveOutcome];

/** What the workspace toast reports. */
export const NoticeKind = {
  SAVE: "save",
  COPIED: "copied",
  COPY_FAILED: "copy-failed",
  BLOCKS_COPIED: "blocks-copied",
} as const;
export type NoticeKind = (typeof NoticeKind)[keyof typeof NoticeKind];

/** What a copy put on the clipboard. */
export const CopiedContent = {
  PATH: "path",
  MARKDOWN: "markdown",
  NOTE: "note",
  OPTION: "option",
} as const;
export type CopiedContent = (typeof CopiedContent)[keyof typeof CopiedContent];
