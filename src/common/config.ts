import { version } from "../../package.json";
import {
  ExportFormat,
  PanelId,
  PanelSide,
  RunbookView,
  ThemeSetting,
} from "./enums";
import type { PanelState } from "./types";

// App

export const APP_VERSION_LABEL = `CommandPad v${version}`;

// Links

export const SiteLink = {
  ICON: "/favicon.svg",
  GITHUB: "https://github.com/RonielSabala",
  REPOSITORY: "https://github.com/RonielSabala/CommandPad",
  LINKEDIN: "https://www.linkedin.com/in/ronielsabala/",
} as const;

// Storage

export const StorageKey = {
  TABS: "commandpad_tabs",
  UI_STATE: "commandpad_ui_state",
  RUNBOOK_LIBRARY: "commandpad_runbook_library",
  SIDEBAR_SECTIONS: "commandpad_sidebar_sections",
  KEYBINDINGS: "commandpad_keybindings",
  VISITED_HOME: "commandpad_visited_home",
  DOCS_PAGE: "commandpad_docs_page",
  DOCS_COLLAPSED: "commandpad_docs_collapsed",
  GOOGLE_SESSION: "commandpad_google_session",
} as const;

export const RunbookDbConfig = {
  STORE_NAME: "runbooks",
  DB_NAME: "commandpad_runbooks_db",
  DB_VERSION: 1,
} as const;

export const IndexedDbTransactionMode = {
  READ_ONLY: "readonly",
  READ_WRITE: "readwrite",
} as const;

// Timeouts

export const DRAG_TIMEOUT_MS = 50;
export const DEBOUNCE_SAVE_MS = 150;
export const SCROLL_IDLE_MS = 150;
export const NOTICE_TIMEOUT_MS = 3000;
export const COPY_FEEDBACK_TIMEOUT_MS = 1000;
export const COPY_WARNING_TIMEOUT_MS = 2000;
export const EXPORT_SUCCESS_TIMEOUT_MS = 1000;
export const TAB_HOVER_SWITCH_MS = 300;
export const SECTION_ANIMATION_FALLBACK_MS = 250;
export const ROUTE_PREFETCH_TIMEOUT_MS = 2000;

// Text characters

export const LINE_BREAK = "\n";
export const LINE_FILLER = "\u200B​";
export const TAB_CHARACTER = "\t";
export const CARRIAGE_RETURN = "\r";
export const NON_BREAKING_SPACE = "\u00A0";
export const ELLIPSIS = "\u2026";
export const MIDDLE_DOT = "\u00b7";
export const PATH_SEPARATOR = "/";

export const SECRET_MASK = "•".repeat(8);
export const PREVIEW_SECRET_MASK = "*".repeat(6);

export const BracketPairs = {
  "(": ")",
  "[": "]",
  "{": "}",
} as const;

export const WrapPairs = {
  ...BracketPairs,
  '"': '"',
  "'": "'",
} as const;

export const StringCaseConfig = {
  SNAKE_SEPARATOR: "_",
  KEBAB_SEPARATOR: "-",
  // Kept inside a word so `don't` titles as `Don't` rather than `Don'T`
  APOSTROPHE: "'",
} as const;

export const StringTestConfig = {
  ASCII_MAX_CODE_POINT: 0x7f,
} as const;

export const Utf8Config = {
  ONE_BYTE_MAX: 0x7f,
  TWO_BYTE_MAX: 0x7ff,
  SURROGATE_MIN: 0xd800,
  SURROGATE_MAX: 0xdfff,
  SURROGATE_BYTES: 2,
  THREE_BYTES: 3,
} as const;

// Panels

const MIN_WIDTH_RATIO = 3 / 4;
const COLLAPSE_SNAP_RATIO = 1 / 3;

export interface PanelDefinition {
  defaultWidth: number;
  defaultSide: PanelSide;
  /** The narrowest its content still fits. */
  minWidth: number;
  maxScreenFraction: number;
  /** A drag narrower than this collapses the panel. */
  collapseSnap: number;
}

function panelDefinition(
  defaultWidth: number,
  defaultSide: PanelSide,
): PanelDefinition {
  return {
    defaultWidth,
    defaultSide,
    minWidth: Math.round(defaultWidth * MIN_WIDTH_RATIO),
    maxScreenFraction: 0.5,
    collapseSnap: Math.round(defaultWidth * COLLAPSE_SNAP_RATIO),
  };
}

export const PANEL_DEFINITIONS: Record<PanelId, PanelDefinition> = {
  [PanelId.SIDEBAR]: panelDefinition(320, PanelSide.LEFT),
  [PanelId.DOCS_TOC]: panelDefinition(320, PanelSide.LEFT),
};

export function createDefaultPanels(): Record<PanelId, PanelState> {
  const panels = {} as Record<PanelId, PanelState>;

  for (const panelId of Object.keys(PANEL_DEFINITIONS) as PanelId[]) {
    const definition = PANEL_DEFINITIONS[panelId];
    panels[panelId] = {
      collapsed: false,
      side: definition.defaultSide,
      width: definition.defaultWidth,
    };
  }

  return panels;
}

// Settings

export const SettingDefault = {
  THEME: ThemeSetting.SYSTEM,
  SPELLCHECK: true,
  COMMAND_PROMPT: true,
  MINIMAP: true,
  MINIMAP_POSITION: PanelSide.RIGHT,
  OPERATION_HINT_COLLAPSED: false,
} as const;

export const SettingRangeConfig = {
  /** How close to its default a dragged slider snaps onto it. */
  SNAP_FRACTION: 0.04,
} as const;

export const VariableSplit = {
  MIN: 0.15,
  MAX: 0.85,
  DEFAULT: 0.5,
  STEP: 0.01,
} as const;

export const QuickOpenRecents = {
  MIN: 0,
  MAX: 20,
  STEP: 1,
  DEFAULT: 5,
} as const;

export const PinnedHeadingCount = {
  MIN: 0,
  MAX: 2,
  STEP: 1,
  DEFAULT: 2,
} as const;

// Tabs, runbooks and the library

export const DEFAULT_TAB_LABEL = "Untitled";

export function createDefaultScrollTop(): Record<RunbookView, number> {
  const scrollTop = {} as Record<RunbookView, number>;

  for (const view of Object.values(RunbookView)) {
    scrollTop[view] = 0;
  }

  return scrollTop;
}

export const RunbookConfig = {
  LABEL_MAX_LENGTH: 60,
  DEFAULT_LABEL: "Untitled runbook",
} as const;

export const RunbookSourceConfig = {
  INDENT: 2,
} as const;

export const LibraryFolderConfig = {
  DEFAULT_NAME: "New folder",
  NAME_MAX_LENGTH: 60,
  ROOT_PATH: "~/",
  DEPTH_PROPERTY: "--library-depth",
  DRAG_EXPAND_DELAY_MS: 500,
  /** How far into a folder row a drop still lands beside it. */
  DROP_EDGE_FRACTION: 0.25,
  /** Where a drop on a runbook row turns from before it to after it. */
  DROP_MIDDLE_FRACTION: 0.5,
} as const;

export const QuickOpenConfig = {
  COMMAND_PREFIX: ">",
} as const;

export const LibrarySearchConfig = {
  DEBOUNCE_MS: 150,
  MAX_MATCHES: 2000,
  /** How much of a line a match shows before it. */
  SNIPPET_LEAD: 24,
  /** How much of a line a match shows at most. */
  SNIPPET_MAX: 240,
} as const;

/** What each matched character of a fuzzy search is worth. */
export const FuzzyScore = {
  MATCH: 1,
  SAME_CASE: 1,
  CONSECUTIVE: 5,
  START: 8,
  WORD_START: 5,
  CAMEL_CASE: 2,
  GAP: 1,
  WHOLE: 10,
} as const;

// Copies made by a "Duplicate" action

export const DuplicateNameConfig = {
  SUFFIX: (index: number) => ` (${index})`,
  SUFFIX_REGEX: / \(\d+\)$/,
  FIRST_INDEX: 1,
} as const;

// Blocks

export const OutlineLevel = {
  HEADING: 1,
  SUBHEADING: 2,
} as const;

export const PinnedSectionConfig = {
  UNBOUNDED_MARGIN: "1000000px",
  DEPTH_PROPERTY: "--section-depth",
  COUNT_PROPERTY: "--pinned-sections",
  SLOT_PROPERTY: "--pinned-slot",
} as const;

export const NoteListConfig = {
  /** How many digits an ordered list's widest number has. */
  DIGITS_PROPERTY: "--note-list-digits",
} as const;

export const ImageBlockConfig = {
  MAX_BYTES: 5 * 1024 * 1024,
  ACCEPT: "image/*",
  MIME_PREFIX: "image/",
  DEFAULT_DOWNLOAD_NAME: "image",

  DATA_PREFIX: "data:",
  DATA_IMAGE_PREFIX: "data:image/",

  HTTP_PROTOCOLS: ["http:", "https:"],
  CONTENT_TYPE_HEADER: "content-type",
  CONTENT_LENGTH_HEADER: "content-length",

  DATA_SEPARATOR: ",",
  PATH_SEPARATOR: "/",
  EXTENSION_SEPARATOR: ".",
  MIME_PARAM_SEPARATOR: ";",
  MIME_SUFFIX_SEPARATOR: "+",

  BASE64_MARKER: ";base64",
  BASE64_PADDING: "=",
  BASE64_GROUP_CHARS: 4,
  BASE64_GROUP_BYTES: 3,
} as const;

export const RunbookBlockConfig = {
  MAX_DEPTH: 4,
  LOCAL_SOURCE: "local",
  CLOUD_SOURCE: "cloud",
  KEY_SEPARATOR: ":",
  SCOPE_SEPARATOR: "/",
  PARENT_FOLDER_LABEL: "..",
} as const;

// Variables and references

export const ReferenceConfig = {
  MAX_TEMPLATE_DEPTH: 10,
  MAX_NESTING_DEPTH: 3,
  SHOWN_PATH_SEPARATOR: "->",
  SHOWN_KEY_SEPARATOR: ",",
  CHAIN_SEPARATOR: "",
} as const;

/** How an operation's signature is written out. */
export const SignatureText = {
  OPTIONAL: "?",
  TYPE: ": ",
  RETURNS: "->",
  ASSIGN: "=",
} as const;

export const BlankFillConfig = {
  /** Joins a key to a candidate's number. */
  ALIAS_MARK: "",
} as const;

export const ExtractedVariableConfig = {
  DEFAULT_KEY: "VARIABLE",
  MAX_KEY_WORDS: 3,
  MAX_KEY_LENGTH: 24,
} as const;

// UI components

export const DEFAULT_CONFIRM_LABEL = "Confirm";

export const SelectConfig = {
  MAX_VISIBLE_OPTIONS: 6,
  MAX_OPTION_CHARS: 40,
  VIEWPORT_MARGIN: 8,
} as const;

export const TooltipConfig = {
  SHOW_DELAY_MS: 500,
  WARM_DELAY_MS: 90,
  WARM_WINDOW_MS: 500,
  HIDE_DELAY_MS: 250,
  HANDOFF_DELAY_MS: 150,
  GAP: 8,
  VIEWPORT_MARGIN: 8,
  ARROW_INSET: 14,
  MAX_TITLE_NAME_CHARS: 32,
} as const;

export const InfoConfig = {
  EMPTY: "—",
  WORDS_PER_MINUTE: 200,
  LIST_SEPARATOR: ", ",
  PLUS: "+",
  MINUS: "−",
  DIMENSION_SEPARATOR: " × ",
  RATIO_SEPARATOR: ":",
  MAX_RATIO_TERM: 32,
  RATIO_DECIMALS: 2,
  READING_TIME_DECIMALS: 1,
} as const;

export const MessageListConfig = {
  MAX_ITEMS: 8,
} as const;

export const TabUnresolvedConfig = {
  MIN_KEY_LENGTH: 12,
  MAX_LABEL_LENGTH: 120,
} as const;

export const StickyScrollbarConfig = {
  /** Positions closer than this are the same. */
  EPSILON_PX: 1,
} as const;

export const MinimapConfig = {
  SCALE: 0.12,
  OVERSCROLL_PROPERTY: "--minimap-overscroll",
  /** How long the slider stays once scrolling stops. */
  SLIDER_LINGER_MS: 500,
} as const;

/** How many recently shown tabs keep their lists mounted. */
export const KeptTabsConfig = {
  MAX: 4,
} as const;

// Files

export const JSON_EXTENSION = `.${ExportFormat.JSON}`;

export const CONTENT_TYPE_HEADER = "Content-Type";

export const MimeType = {
  JSON: "application/json",
  MARKDOWN: "text/markdown",
  PLAIN_TEXT: "text/plain",
  ZIP: "application/zip",
} as const;
export type MimeType = (typeof MimeType)[keyof typeof MimeType];

export function contentTypeHeaders(mimeType: string): Record<string, string> {
  return { [CONTENT_TYPE_HEADER]: mimeType };
}

interface FilePickerType {
  description: string;
  accept: Record<string, string[]>;
}

interface FilePickerFormat {
  mimeType: string;
  types: FilePickerType[];
}

interface FilePickerInfo {
  mimeType: string;
  description: string;
}

const FILE_PICKER_INFO: Record<ExportFormat, FilePickerInfo> = {
  [ExportFormat.JSON]: {
    mimeType: MimeType.JSON,
    description: "CommandPad JSON",
  },
  [ExportFormat.MD]: { mimeType: MimeType.MARKDOWN, description: "Markdown" },
  [ExportFormat.TXT]: {
    mimeType: MimeType.PLAIN_TEXT,
    description: "Plain Text",
  },
};

export const FilePickerConfig: Record<ExportFormat, FilePickerFormat> =
  Object.fromEntries(
    Object.entries(FILE_PICKER_INFO).map(
      ([format, { mimeType, description }]) => [
        format,
        {
          mimeType,
          types: [{ description, accept: { [mimeType]: [`.${format}`] } }],
        },
      ],
    ),
  ) as Record<ExportFormat, FilePickerFormat>;

export const FileSizeConfig = {
  BASE: 1024,
  UNITS: ["B", "KB", "MB", "GB"],
  DECIMALS: 1,
} as const;

export const FileTimeFormat: Intl.DateTimeFormatOptions = {
  timeStyle: "short",
};

export const FileDateFormat: Intl.DateTimeFormatOptions = {
  dateStyle: "medium",
};

// Zip archives

export const ZIP_EXTENSION = ".zip";

export const ZipConfig = {
  FALLBACK_NAME: "untitled-zip",
  UNSAFE_CHAR_REPLACEMENT: "-",
} as const;

export const LibraryZipConfig = {
  LIBRARY_NAME: "commandpad-library",
  /** The folder macOS adds to a zip. */
  SYSTEM_FOLDER: "__MACOSX",
} as const;

// Cloud sync

export const CloudSyncConfig = {
  APP_FOLDER_NAME: "CommandPad",
  MAX_SEARCH_DEPTH: 10,
  NO_SIZE_PLACEHOLDER: "—",
} as const;

export const AuthResponseParam = {
  STATE: "state",
  CODE: "code",
  ERROR: "error",
} as const;

export const OneDriveConfig = {
  CLIENT_ID: import.meta.env.VITE_MSAL_CLIENT_ID ?? "",
  AUTHORITY: "https://login.microsoftonline.com/common",
  REDIRECT_URI: window.location.origin,
  SCOPES: ["User.Read", "Files.ReadWrite.AppFolder"],
  GRAPH_BASE_URL: "https://graph.microsoft.com/v1.0",
} as const;

export const GoogleDriveConfig = {
  CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? "",
  SCOPES: "https://www.googleapis.com/auth/drive.file",
  API_BASE_URL: "https://www.googleapis.com/drive/v3",
  UPLOAD_BASE_URL: "https://www.googleapis.com/upload/drive/v3",
} as const;
