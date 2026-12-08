import type {
  BlockType,
  CloudProvider,
  CodeLanguage,
  CommandSegmentType,
  EmbeddedRunbookStatus,
  InsertPosition,
  NoteNodeType,
  NoteSegmentType,
  NoteStyle,
  NoteTableAlign,
  PanelSide,
  RunbookEmbedView,
  RunbookView,
} from "./enums";

// Panels

export interface PanelState {
  collapsed: boolean;
  side: PanelSide;
  width: number;
}

// Blocks

export interface CommandBlock {
  id: string;
  type: typeof BlockType.COMMAND;
  text: string;
  language?: CodeLanguage;
  editorCollapsed?: boolean;
}

export interface NoteBlock {
  id: string;
  type: typeof BlockType.NOTE;
  text: string;
  style?: NoteStyle;
  collapsed?: boolean;
}

export interface ImageBlock {
  id: string;
  type: typeof BlockType.IMAGE;
  src: string;
  alt?: string;
}

export interface CloudRunbookRef {
  provider: CloudProvider;
  path: string;
}

export interface RunbookBlock {
  id: string;
  type: typeof BlockType.RUNBOOK;
  label: string;
  runbookId?: string;
  cloud?: CloudRunbookRef;
  overrides?: Record<string, string>;
  collapsed?: boolean;
}

export interface DividerBlock {
  id: string;
  type: typeof BlockType.DIVIDER;
}

export type Block =
  | CommandBlock
  | NoteBlock
  | ImageBlock
  | RunbookBlock
  | DividerBlock;

export type BlockOfType<T extends BlockType> = Extract<Block, { type: T }>;

export interface BlockInsertAnchor {
  blockId: string;
  position: InsertPosition;
}

// Variables

export interface Variable {
  id: string;
  key: string;
  value: string;
  secret?: boolean;
  language?: CodeLanguage;
  options?: string[];
}

export interface VariableSection {
  id: string;
  name: string;
  start: number;
  collapsed?: boolean;
}

/** Where a section's name pins over its rows. */
export interface PinnedPlace {
  /** How many names are pinned above it. */
  slot: number;
  start: number;
  end: number;
  /** The section at `start`. */
  startId: string;
  /** Whether a section comes right after it. */
  meetsSection: boolean;
}

// Runbook content

export interface RunbookContent {
  blocks: Block[];
  variables: Variable[];
  variableSections: VariableSection[];
}

export interface EmbeddedRunbook {
  status: EmbeddedRunbookStatus;
  content: RunbookContent | null;
  /** Due a reload. */
  stale?: boolean;
  /** The library runbook kept in this cloud file. */
  runbookId?: string;
}

// Tabs

export interface Tab {
  id: string;
  label: string;
  runbookId: string | null;
  blocks: Block[];
  variables: Variable[];
  variableSections: VariableSection[];
  view: RunbookView;
  scrollTop: Record<RunbookView, number>;
  /** What each runbook block's body shows. */
  embedViews?: Record<string, RunbookEmbedView>;
}

// Library

export interface RunbookSync {
  provider: CloudProvider;
  filename: string;
  folderId: string | null;
  /** SHA-256 of the file text last read from or written to the cloud. */
  revision?: string;
  /** Local edits the cloud file doesn't have yet. */
  pending?: boolean;
}

export interface VaultRecord {
  salt: string;
  verifier: string;
}

export interface LibraryFolder {
  id: string;
  name: string;
  parentId: string | null;
  collapsed?: boolean;
}

export interface LibraryRunbook {
  id: string;
  label: string;
  filename: string;
  /** A label set by hand. */
  named?: boolean;
  folderId?: string;
  sync?: RunbookSync;
  secured?: boolean;
  vault?: VaultRecord;
}

export interface RunbookStats {
  bytes: number;
  blocks: number;
  variables: number;
}

/** The runbooks a runbook embeds, and the ones embedding it. */
export interface RunbookLinks {
  uses: LibraryRunbook[];
  usedBy: LibraryRunbook[];
}

// Resolved commands

export interface SpanOrigin {
  /** The links it came through. */
  path: string;
  /** The operations that produced it. */
  operations?: string;
  /** What those operations read. */
  derivedFrom?: readonly SpanOrigin[];
}

export interface ResolvedSpan {
  text: string;
  depth: number;
  source?: string;
  unresolved?: boolean;
  /** What the operations that worked this span out read. */
  derivedFrom?: readonly SpanOrigin[];
  /** The operations that produced this span. */
  operations?: string;
  /** The sources this span came through. */
  via?: string;
}

export interface CommandSegment {
  key?: string;
  text: string;
  type: CommandSegmentType;
  spans?: ResolvedSpan[];
}

// Notes

export interface NoteSegment {
  text: string;
  type: NoteSegmentType;
  href?: string;
  start: number;
  from: number;
  to: number;
}

export interface NoteTableCell {
  align: NoteTableAlign;
  segments: NoteSegment[];
}

export interface NoteTable {
  head: NoteTableCell[];
  rows: NoteTableCell[][];
}

export interface NoteList {
  ordered: boolean;
  start: number;
  items: NoteListItem[];
}

export interface NoteListMarker {
  start: number;
  indent: string;
  symbol: string;
  gap: string;
}

export interface NoteListItem {
  marker: NoteListMarker;
  segments: NoteSegment[];
  lists: NoteList[];
}

export type NoteNode =
  | {
      type: typeof NoteNodeType.TEXT;
      segments: NoteSegment[];
      emptyLastLine?: number;
    }
  | { type: typeof NoteNodeType.TABLE; table: NoteTable }
  | { type: typeof NoteNodeType.LIST; list: NoteList };
