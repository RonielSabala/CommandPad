import {
  CodeLanguage,
  RunbookEmbedView,
  SectionState,
  VariableEntryKind,
  VariableField,
} from "./enums";

// Languages

export const CODE_LANGUAGE_ORDER = [
  CodeLanguage.PLAIN,
  CodeLanguage.COMMANDPAD,
  CodeLanguage.BASH,
  CodeLanguage.POWERSHELL,
  CodeLanguage.JSON,
  CodeLanguage.SQL,
  CodeLanguage.XML,
  CodeLanguage.YAML,
] as const;

export const CODE_LANGUAGE_LABEL: Record<CodeLanguage, string> = {
  [CodeLanguage.PLAIN]: "Plain text",
  [CodeLanguage.COMMANDPAD]: "CommandPad",
  [CodeLanguage.BASH]: "Bash",
  [CodeLanguage.POWERSHELL]: "PowerShell",
  [CodeLanguage.JSON]: "JSON",
  [CodeLanguage.SQL]: "SQL",
  [CodeLanguage.XML]: "XML",
  [CodeLanguage.YAML]: "YAML",
};

export const isCodeLanguage = (value: unknown): value is CodeLanguage =>
  CODE_LANGUAGE_ORDER.includes(value as CodeLanguage);

export const DEFAULT_COMMAND_LANGUAGE = CodeLanguage.COMMANDPAD;

export const DEFAULT_VARIABLE_LANGUAGE = CodeLanguage.COMMANDPAD;

export const EditorLanguage = {
  CHOICE: "commandpad-choice",
} as const;
export type EditorLanguage =
  (typeof EditorLanguage)[keyof typeof EditorLanguage];

export const MonacoWorkerLabel = {
  JSON: "json",
} as const;

// Settings

export const ClampConfig = {
  MAX_LINES_PROPERTY: "--clamp-max-lines",
} as const;

export const ClampLines = {
  MIN: 2,
  MAX: 40,
  STEP: 1,
  DEFAULT: 8,
} as const;

/** The columns a tab character spans. */
export const TabWidth = {
  MIN: 1,
  MAX: 8,
  STEP: 1,
  DEFAULT: 4,
} as const;

// CSS tokens and properties

export const CodeToken = {
  TEXT_SM: "--text-sm",
  TEXT_MD: "--text-md",
  TEXT_BASE: "--text-base",
  FONT_MONO: "--font-mono",
  LINE_HEIGHT_RATIO: "--code-line-height-ratio",
  GUTTER_PAD_START: "--space-5",
  GUTTER_GAP_BEFORE: "--space-5",
  GUTTER_GAP_AFTER: "--space-6",
} as const;

export const ColorToken = {
  TEXT_PRIMARY: "--color-text-primary",
  TEXT_SECONDARY: "--color-text-secondary",
  TEXT_MUTED: "--color-text-muted",
  SUCCESS: "--success",
  DANGER: "--danger",
  WARNING: "--warning",
  ACCENT: "--accent",
  ACCENT_DIM: "--accent-dim",
  ACCENT_TEXT: "--accent-text",
  CONSTANT_TEXT: "--constant-text",
  FLAG_TEXT: "--flag-text",
  SURFACE: "--color-surface",
  SURFACE_ALT: "--color-surface-alt",
  BORDER: "--color-border",
  BORDER_FOCUS: "--color-border-focus",
  SELECTION: "--selection-color",
  SCROLLBAR_THUMB: "--scrollbar-thumb",
  MINIMAP_SLIDER: "--minimap-slider",
  SCROLLBAR_THUMB_HOVER: "--scrollbar-thumb-hover",
} as const;

export const CodeMetricProperty = {
  TAB_SIZE: "--tab-size",
  LINE_HEIGHT_BASE: "--code-line-height-base",
  LINE_HEIGHT_MEDIUM: "--code-line-height-medium",
  LINE_HEIGHT_SMALL: "--code-line-height-small",
  LINE_NUMBER_CHARS: "--code-line-number-chars",
  GUTTER_PAD_START: "--code-gutter-pad-start",
  GUTTER_GAP_BEFORE: "--code-gutter-gap-before",
} as const;

export const CodeEditorProperty = {
  GUTTER_WIDTH: "--code-editor-gutter-width",
  WIDGET_OFFSET: "--code-editor-widget-offset",
} as const;

// Models

export const CodeModelConfig = {
  SCHEME: "commandpad",
  PLAIN_SUFFIX: ".txt",
  RUNBOOK_SUFFIX: ".runbook.json",
} as const;

export const CodeModelScope = {
  COMMAND: "command",
  VARIABLE: "variable",
  VARIABLE_TOOLTIP: "variable-tooltip",
  RUNBOOK_LABEL: "runbook-label",
  RUNBOOK_OVERRIDE: "runbook-override",
  PASTE_RUNBOOK: "runbook/paste",
  RUNBOOK_SOURCE: "runbook/source",
  CLOUD_FILE: "runbook/cloud",
  CLOUD_CONFLICT: "runbook/conflict",
} as const;
export type CodeModelScope =
  (typeof CodeModelScope)[keyof typeof CodeModelScope];

export const RUNBOOK_JSON_SCOPES: readonly string[] = [
  CodeModelScope.PASTE_RUNBOOK,
  CodeModelScope.RUNBOOK_SOURCE,
  CodeModelScope.CLOUD_FILE,
  CodeModelScope.CLOUD_CONFLICT,
];

export const ConflictSide = {
  LOCAL: "local",
  CLOUD: "cloud",
} as const;
export type ConflictSide = (typeof ConflictSide)[keyof typeof ConflictSide];

// Theme

export const MonacoTheme = {
  DARK: "commandpad-dark",
  LIGHT: "commandpad-light",
  BASE_DARK: "vs-dark",
  BASE_LIGHT: "vs",
  ITALIC: "italic",
  TRANSPARENT: "#00000000",
  GUIDE_DIM_OPACITY: 0.35,
  SLIDER_OPACITY: 0.1,
  SLIDER_HOVER_OPACITY: 0.15,
  SLIDER_ACTIVE_OPACITY: 0.22,
  DIFF_LINE_OPACITY: 0.12,
  DIFF_TEXT_OPACITY: 0.28,
  BASE_STRING_DARK: "#ce9178",
  BASE_STRING_LIGHT: "#a31515",
} as const;

export const MonacoTokenScope = {
  NUMBER: "number",
  CONSTANT: "constant",
  VARIABLE: "variable",
  KEYWORD: "keyword",
  COMMENT: "comment",
  REGEXP: "regexp",
  DELIMITER: "delimiter",
  ATTRIBUTE_NAME: "attribute.name",
  TAG: "tag",
  TYPE: "type",
  JSON_KEY: "string.key.json",
  JSON_NUMBER: "number.json",
  JSON_KEYWORD: "keyword.json",
  SQL_STRING: "string.sql",
  SQL_PREDEFINED: "predefined.sql",
  SQL_OPERATOR: "operator.sql",
} as const;

// Layout

export const COMMAND_PROMPT_PREFIX = "$";

export const MonacoLayout = {
  FIRST_LINE: 1,
  FIRST_COLUMN: 1,
  LINE_NUMBER_MIN_CHARS: 1,
  CARET_COLUMNS: 1,
  FULL_HEIGHT: "100%",
  UNMEASURED: { width: 0, height: 0 },
} as const;

/** Flowing editors not yet on screen mount this many per frame. */
export const LAZY_MOUNTS_PER_FRAME = 3;

export const MonacoMinimap = {
  showSlider: "always",
  renderCharacters: true,
} as const;

/** The body-level nodes Monaco renders out of the editor into. */
export const MonacoLayer = {
  EDITOR_CLASS: "monaco-editor",
  OVERFLOW_ROOT_CLASS: "monaco-overflow-widgets",
  HOVER_ROOT_CLASS: "monaco-hover-layer",
} as const;

// Scrolling

export const MonacoCursorSource = {
  API: "api",
  MOUSE: "mouse",
} as const;

export const MonacoEditSource = {
  INSERT: "commandpad.insert",
} as const;

export const DragScrollConfig = {
  EDGE_PX: 56,
  RAMP_PX: 56,
  MIN_SPEED: 4,
  MAX_SPEED: 16,
} as const;

/** How much of the window a revealed caret keeps clear of its edges. */
export const RevealScrollConfig = {
  MARGIN_PX: 64,
  MAX_MARGIN_FRACTION: 4,
} as const;

// Validation

export const MonacoMarker = {
  OWNER: "commandpad",
} as const;

export const XmlValidation = {
  MIME_TYPE: "application/xml",
  ERROR_TAG: "parsererror",
  CHROMIUM_LINE: "error on line ",
  CHROMIUM_COLUMN: " at column ",
  CHROMIUM_MESSAGE: ": ",
  FIREFOX_LINE: "Line Number ",
  FIREFOX_COLUMN: ", Column ",
} as const;

// Completions and choices

export const MonacoSuggest = {
  HIDDEN_STATE: 0,
  PROFILE_SCOPE: 0,
  CONTROLLER_ID: "editor.contrib.suggestController",
  TRIGGER_ACTION_ID: "editor.action.triggerSuggest",
  DETAILS_KEY: "expandSuggestionDocs",
} as const;

export const MonacoParameterHints = {
  CONTROLLER_ID: "editor.controller.parameterHints",
  TRIGGER_ACTION_ID: "editor.action.triggerParameterHints",
} as const;

export const MonacoHover = {
  SELECTOR: ".monaco-resizable-hover",
  LINK_CLASS: "goto-definition-link",
  /** After a language error's message. */
  ORDINAL: 2,
} as const;

export const VariableHoverConfig = {
  MAX_CHARS: 2000,
} as const;

export const OperationHintConfig = {
  MIN_HEIGHT: 160,
  MAX_WIDTH_PROPERTY: "--operation-hint-max-width",
  MAX_HEIGHT_PROPERTY: "--operation-hint-max-height",
  LENGTH_PROPERTY: "--signature-length",
} as const;

export const VariableCompletionConfig = {
  /** The snippet parks the caret inside a call's parentheses. */
  SNIPPET_CARET: "$0",
  /** How far a reference laid out over several lines is read on each side of the caret. */
  MAX_REFERENCE_LINES: 20,
  /** How much of a runbook's name a suggestion shows. */
  MAX_ORIGIN_LENGTH: 16,
  /** Sort groups. */
  HOST_GROUP: 0,
  EMBEDDED_GROUP: 1,
} as const;

export const ChoiceConfig = {
  PICK_COMMAND_ID: "commandpad.pickChoice",
  PINNED_RANK: "0",
  FOLDER_RANK: "1",
  ITEM_RANK: "2",
} as const;

// Commands and actions

/** Monaco's own commands. */
export const MonacoCommand = {
  REMOVE_EXPAND_LINE_SELECTION: "-expandLineSelection",
} as const;

/** Editor contributions dropped from every editor. */
export const MonacoDroppedContribution = {
  // Adds a <style> per editor
  INLINE_COMPLETIONS: "editor.contrib.inlineCompletionsController",
  // Off in the options
  STICKY_SCROLL: "store.contrib.stickyScrollController",
  LINKS: "editor.linkDetector",
  COLOR_DETECTOR: "editor.contrib.colorDetector",
  UNICODE_HIGHLIGHTER: "editor.contrib.unicodeHighlighter",
  MIDDLE_SCROLL: "editor.contrib.middleScroll",
  // No provider or menu feeds them
  CODE_ACTIONS: "editor.contrib.codeActionController",
  COLOR_PICKER: "editor.contrib.standaloneColorPickerController",
  FLOATING_TOOLBAR: "editor.contrib.floatingToolbar",
  GOTO_DEFINITION: "editor.contrib.gotodefinitionatposition",
  INLAY_HINTS: "editor.contrib.InlayHints",
  LINKED_EDITING: "editor.contrib.linkedEditing",
  SEMANTIC_TOKENS: "editor.contrib.viewportSemanticTokens",
} as const;

export const MonacoFind = {
  CONTROLLER_ID: "editor.contrib.findController",
} as const;

export const MonacoContextMenu = {
  GROUP: "1_commandpad",
  CONTROLLER_ID: "editor.contrib.contextmenu",
  AVAILABLE_KEY_SUFFIX: ".available",
  OPEN_WAIT_FRAMES: 10,
  SHOW_ACTION: "editor.action.showContextMenu",
  TRIGGER_SOURCE: "commandpad",
} as const;

export const EditorActionId = {
  INLINE_VARIABLE: "commandpad.inlineVariable",
  EXTRACT_VARIABLE: "commandpad.extractVariable",
  ESCAPE_VARIABLE: "commandpad.escapeVariable",
  UNESCAPE_VARIABLE: "commandpad.unescapeVariable",
} as const;

export const EditorActionOrder = {
  INLINE_VARIABLE: 1,
  EXTRACT_VARIABLE: 2,
  ESCAPE_VARIABLE: 3,
  UNESCAPE_VARIABLE: 4,
} as const;

// Runbook JSON schema

export const RunbookSchemaConfig = {
  SCHEMA_URI: "commandpad://schemas/runbook.json",
  FILE_MATCH: `*${CodeModelConfig.RUNBOOK_SUFFIX}`,
} as const;

export const JsonSchemaType = {
  OBJECT: "object",
  ARRAY: "array",
  STRING: "string",
  BOOLEAN: "boolean",
} as const;

export const RunbookJsonField = {
  VARIABLES: RunbookEmbedView.VARIABLES,
  BLOCKS: RunbookEmbedView.BLOCKS,
} as const;

export const VariableJsonField = {
  ...VariableField,
  OPTIONS: "options",
} as const;

export const VariableSectionJsonField = {
  SECTION: VariableEntryKind.SECTION,
  COLLAPSED: SectionState.COLLAPSED,
} as const;

export const BlockJsonField = {
  TYPE: "type",
  RUNBOOK_ID: "runbookId",
  TEXT: "text",
  LABEL: "label",
  SRC: "src",
  PATH: "path",
  ALT: "alt",
  STYLE: "style",
  CLOUD: "cloud",
  PROVIDER: "provider",
  OVERRIDES: "overrides",
  LANGUAGE: VariableField.LANGUAGE,
  COLLAPSED: SectionState.COLLAPSED,
  EDITOR_COLLAPSED: "editorCollapsed",
} as const;

export const RUNBOOK_JSON_PLACEHOLDER =
  '{\n  "variables": [],\n  "blocks": []\n}';
