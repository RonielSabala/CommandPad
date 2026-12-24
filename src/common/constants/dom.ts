import { CssClass } from "@/common/constants/css";
import { MonacoLayer } from "@/common/editorConfig";
import { classSelector, compoundSelector } from "@/utils/string";

// Media queries

export const MediaQuery = {
  PREFERS_DARK: "(prefers-color-scheme: dark)",
} as const;

// Element ids

export const ElementId = {
  BLOCKS_LIST: "blocks-list",
  VARIABLES_LIST: "variables-list",
  TABS_BAR: "tabs-bar",
} as const;

// Elements and attributes

export const HtmlTag = {
  DIV: "div",
  SPAN: "span",
  ANCHOR: "a",
  PARAGRAPH: "p",
  LABEL: "label",
  BUTTON: "button",
  SCRIPT: "script",
  TABLE_CELL: "td",
  TABLE_HEADER_CELL: "th",
} as const;

export const ButtonType = {
  BUTTON: "button",
} as const;

export const InputType = {
  TEXT: "text",
  PASSWORD: "password",
  URL: "url",
  FILE: "file",
  CHECKBOX: "checkbox",
  RANGE: "range",
} as const;

export const AutoComplete = {
  OFF: "off",
} as const;

export const Anchor = {
  TARGET_BLANK: "_blank",
  REL: "noopener,noreferrer",
} as const;

export const DataAttr = {
  // Core
  BLOCK_ID: "data-block-id",
  VARIABLE_ID: "data-variable-id",
  RUNBOOK_ID: "data-runbook-id",
  EMBEDDED_IMAGE_ID: "data-embedded-image-id",
  NOTE_OFFSET: "data-note-offset",
  NOTE_ALIGN: "data-note-align",
  DRAG_IMAGE: "data-drag-image",

  // Panels and views
  RUNBOOK_VIEW: "data-runbook-view",
  PANEL_SIDE: "data-panel-side",
  PANEL_COLLAPSED: "data-panel-collapsed",

  // Tooltips
  TOOLTIP: "data-tooltip",
  TOOLTIP_VARIANT: "data-tooltip-variant",
  TOOLTIP_RICH: "data-tooltip-rich",
  TOOLTIP_SIDE: "data-tooltip-side",
  TOOLTIP_IF_CLIPPED: "data-tooltip-if-clipped",

  // Command preview
  SOURCE_VIA: "data-source-via",
  DERIVED_FROM: "data-derived-from",
  OPERATIONS: "data-operations",
  REFERENCE_INDEX: "data-reference-index",
  SOURCE_OCCURRENCE: "data-source-occurrence",
} as const;

// Accessibility

export const AriaRole = {
  STATUS: "status",
  TOOLTIP: "tooltip",
  TOOLBAR: "toolbar",
  OPTION: "option",
  DIALOG: "dialog",
  LISTBOX: "listbox",
  CHECKBOX: "checkbox",
  MENU: "menu",
  MENU_BAR: "menubar",
  MENU_ITEM: "menuitem",
  MENU_ITEM_CHECKBOX: "menuitemcheckbox",
  PROGRESSBAR: "progressbar",
  SEPARATOR: "separator",
  GROUP: "group",
} as const;

export const AriaCurrent = {
  PAGE: "page",
} as const;

// Selectors

export const MonacoSelector = {
  VISIBLE_HINT: compoundSelector("parameter-hints-widget", "visible"),
  SIGNATURE: `.parameter-hints-widget .code,
    .suggest-widget .monaco-list-row:has(.codicon-symbol-function)
      :is(.signature-label, .details-label)`,
  INPUT: "textarea.inputarea",
  EDIT_CONTEXT: classSelector("native-edit-context"),
  VIEW_LINES: classSelector("view-lines"),
  FIND_WIDGET: classSelector("find-widget"),
  CONTEXT_MENU: classSelector("monaco-menu"),
  MENU_ITEM: ".action-item:not(.disabled):not(.separator)",
} as const;

export const InputSelector = {
  EDITABLE: `textarea, input, ${MonacoSelector.EDIT_CONTEXT}`,
  CODE: `${MonacoSelector.INPUT}, ${MonacoSelector.EDIT_CONTEXT}`,
} as const;

export const CodeSurfaceSelector = {
  ROOT: classSelector(CssClass.CODE_EDITOR),
  HEADER: classSelector(CssClass.CODE_EDITOR_HEADER),
} as const;

export const PopupSelector = {
  LAYERS: classSelector(
    CssClass.SELECT_MENU_PORTAL,
    MonacoLayer.HOVER_ROOT_CLASS,
    MonacoLayer.OVERFLOW_ROOT_CLASS,
  ),
} as const;

export const SelectSelector = {
  MENU: classSelector(CssClass.SELECT_MENU),
  OPTION: `[role="${AriaRole.OPTION}"]`,
  SELECTED_OPTION: compoundSelector(
    CssClass.SELECT_OPTION,
    CssClass.IS_SELECTED,
  ),
  NESTED_POPUP: classSelector(CssClass.CONTEXT_MENU),
} as const;

export const MenuSelector = {
  PANEL: classSelector(CssClass.CONTEXT_MENU),
  ENABLED_ITEM: `${classSelector(CssClass.CONTEXT_MENU_ITEM)}:not(:disabled)`,
} as const;

export const ModalSelector = {
  OPEN: compoundSelector(CssClass.MODAL_BACKDROP, CssClass.MODAL_VISIBLE),
} as const;

export const BodySelector = {
  RESIZING: classSelector(
    CssClass.PANEL_RESIZING,
    CssClass.VARIABLE_SPLIT_RESIZING,
  ),
} as const;

// Editing and selection

export const EditCommand = {
  INSERT_TEXT: "insertText",
} as const;

export const SelectionDirection = {
  FORWARD: "forward",
  BACKWARD: "backward",
} as const;

// Pointer

export const Cursor = {
  DEFAULT: "",
  POINTER: "pointer",
  COL_RESIZE: "col-resize",
} as const;

// Scrolling

export const Overflow = {
  VISIBLE: "visible",
} as const;

export const ScrollIntoView = {
  BLOCK_START: "start",
  BLOCK_CENTER: "center",
  BLOCK_NEAREST: "nearest",
  BEHAVIOR_SMOOTH: "smooth",
  BEHAVIOR_INSTANT: "instant",
} as const;

export const ScrollSettle = {
  STABLE_FRAMES: 3,
  MAX_FRAMES: 60,
} as const;
