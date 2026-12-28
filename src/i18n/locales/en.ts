import { ELLIPSIS, MIDDLE_DOT } from "@/common/config";
import { DocsSectionId } from "@/common/constants/docs";
import { COMMAND_PROMPT_PREFIX } from "@/common/editorConfig";
import {
  AppMenu,
  AppMode,
  BlockType,
  CopiedContent,
  EmbeddedRunbookStatus,
  NoteFormat,
  NoteStyle,
  OperationArgument,
  OperationValue,
  PaletteCommand,
  PanelId,
  PanelSide,
  RunbookSyncStatus,
  RunbookView,
  SaveOutcome,
  SettingsCategory,
  SortDirection,
  ThemeSetting,
  UnresolvedCause,
  VariableEntryKind,
  VaultError,
  VaultField,
  VaultPrompt,
  VaultStatus,
} from "@/common/enums";
import { KeyBinding, mapTabKeybindings } from "@/common/keybindings";
import { VaultConfig } from "@/common/vaultConfig";
import { codeBulletList } from "../lists";
import { MessageSlot } from "../slots";
import type { Messages } from "../types";

const andMore = (count: number) => `_and ${count} more..._`;

export const en: Messages = {
  common: {
    loading: `Loading${ELLIPSIS}`,
    cancel: "Cancel",
    close: "Close",
    back: "Back",
    ok: "OK",
    create: "Create",
    save: "Save",
    dragToReorder: "Drag to reorder",
    clearSearch: "Clear search",
    noMatches: "No matches.",
    untitledTab: "Untitled",
    untitledRunbook: "Untitled runbook",
    showDescription: "Show description",
    hideDescription: "Hide description",
    expandSection: "Expand section",
    collapseSection: "Collapse section",
    withShortcut: (label, shortcut) => `${label} (${shortcut})`,
  },
  header: {
    reloadTitle: "Reload CommandPad",
    mode: "App mode",
    modes: {
      [AppMode.EDIT]: "Edit",
      [AppMode.READ]: "Read",
    },
    switchMode: {
      [AppMode.EDIT]: "Switch to Edit mode",
      [AppMode.READ]: "Switch to Read mode",
    },
    switchToDark: "Switch to dark mode",
    switchToLight: "Switch to light mode",
    changeLanguage: "Change language",
  },
  menuBar: {
    title: "Menu",
    menus: {
      [AppMenu.FILE]: "File",
      [AppMenu.EDIT]: "Edit",
      [AppMenu.SELECTION]: "Selection",
      [AppMenu.VIEW]: "View",
      [AppMenu.HELP]: "Help",
    },
    openRunbook: `Open runbook${ELLIPSIS}`,
    searchRunbooks: `Search in runbooks${ELLIPSIS}`,
    openRecent: "Open recent",
    import: `Import${ELLIPSIS}`,
    pasteRunbook: `Paste runbook JSON${ELLIPSIS}`,
    export: `Export${ELLIPSIS}`,
    insertBlock: "Insert block",
    insertVariable: "Insert variable",
    duplicateSelection: "Duplicate selection",
    deleteSelection: "Delete selection",
    selectAll: "Select all",
    invertSelection: "Invert selection",
    clearSelection: "Clear selection",
    commandPalette: `Command palette${ELLIPSIS}`,
    views: {
      [RunbookView.PREVIEW]: "Blocks",
      [RunbookView.VARIABLES]: "Variables",
      [RunbookView.SOURCE]: "Source",
    },
    toggleFolding: "Collapse or expand all",
    sidebar: "Sidebar",
    show: "Show",
    moveLeft: "Move left",
    moveRight: "Move right",
    readMode: "Read mode",
  },
  panel: {
    names: {
      [PanelId.SIDEBAR]: "sidebar",
      [PanelId.DOCS_TOC]: "navigation",
    },
    expand: (name) => `Expand ${name}`,
    collapse: (name) => `Collapse ${name}`,
    moveLeft: (name) => `Move ${name} to left`,
    moveRight: (name) => `Move ${name} to right`,
    doubleClickExpand: "Double-click to expand",
    dragResizeCollapse: `Drag to resize ${MIDDLE_DOT} double-click to collapse`,
  },
  contextMenu: {
    copyMarkdown: "Copy runbook as Markdown",
    collapseHeadings: "Collapse all headings",
    expandHeadings: "Expand all headings",
    collapseSections: "Collapse all sections",
    expandSections: "Expand all sections",
    minimap: "Minimap",
    moveMinimapLeft: "Move minimap left",
    moveMinimapRight: "Move minimap right",
    spellcheck: "Spell check notes",
  },
  runbooks: {
    title: "RUNBOOKS",
    show: "Runbooks",
    searchPlaceholder: `Search runbooks${ELLIPSIS}`,
    recentlyOpened: "recently opened",
    empty: "No runbooks imported.",
    import: "Import",
    importTitle: "Import runbook",
    importOptions: "More ways to import",
    importZip: "Import from zip",
    pasteTitle: "Paste runbook JSON",
    actions: "Runbook actions",
    duplicate: "Duplicate runbook",
    deleteRunbook: "Delete runbook",
    dropToImport: "Drop runbooks or a zip to import",
    clearLibraryTitle: "Delete all runbooks from the library",
    stopSyncing: "Stop syncing",
    rename: "Rename",
    resetName: "Reset name",
    copyPath: "Copy path",
    newFolder: "New folder",
    newRunbook: "New runbook",
    new: "New",
    newFolderItem: "Folder",
    newRunbookItem: "Runbook",
    folderName: "New folder",
    folderActions: "Folder actions",
    sortContents: {
      [SortDirection.ASC]: "Sort ascending",
      [SortDirection.DESC]: "Sort descending",
    },
    collapseAll: "Collapse all",
    expandAll: "Expand all",
    downloadZip: "Download as zip",
    duplicateFolder: "Duplicate folder",
    deleteFolder: "Delete folder",
    syncStatus: {
      [RunbookSyncStatus.SYNCED]: (provider) => `Saved to ${provider}`,
      [RunbookSyncStatus.UNSAVED]: (provider, shortcut) =>
        shortcut
          ? `Unsaved changes ${MIDDLE_DOT} click or press ${shortcut} to save to ${provider}`
          : `Unsaved changes ${MIDDLE_DOT} click to save to ${provider}`,
      [RunbookSyncStatus.SYNCING]: (provider) =>
        `Saving to ${provider}${ELLIPSIS}`,
      [RunbookSyncStatus.SIGNED_OUT]: (provider) =>
        `Signed out of ${provider} ${MIDDLE_DOT} click to sign in and save`,
      [RunbookSyncStatus.ERROR]: (provider) =>
        `Could not save to ${provider} ${MIDDLE_DOT} click to retry`,
    },
    secretStatus: {
      [VaultStatus.UNLOCKED]: `Secrets are encrypted ${MIDDLE_DOT} click to change the passphrase`,
      [VaultStatus.LOCKED]: `Secrets are locked ${MIDDLE_DOT} click to unlock them`,
      [VaultStatus.ABSENT]: `Secrets are stored unencrypted ${MIDDLE_DOT} click to set a passphrase`,
      [VaultStatus.UNSUPPORTED]:
        "This browser cannot encrypt secrets, so they are stored as written",
    },
  },
  librarySearch: {
    title: "SEARCH",
    show: "Search in runbooks",
    placeholder: `Search in runbooks${ELLIPSIS}`,
    emptyTitle: "Search every runbook.",
    emptyHint: "Type above to find text in commands, notes and variables.",
    matchCase: "Match case",
    wholeWord: "Match whole word",
    regex: "Use regular expression",
    invalidRegex: "This is not a valid regular expression.",
    summary: (matches, runbooks) =>
      `${matches} ${matches === 1 ? "result" : "results"} in ${runbooks} ${
        runbooks === 1 ? "runbook" : "runbooks"
      }`,
    noResults: "No results found.",
    truncated: (limit) =>
      `Showing the first ${limit} results. Narrow the search to see the rest.`,
    matchCount: (count) => (count === 1 ? "1 match" : `${count} matches`),
  },
  operations: {
    values: {
      [OperationValue.TEXT]: "text",
      [OperationValue.NUMBER]: "number",
      [OperationValue.BOOLEAN]: "boolean",
    },
    arguments: {
      [OperationArgument.START]: "start",
      [OperationArgument.STOP]: "stop",
      [OperationArgument.STEP]: "step",
      [OperationArgument.TIMES]: "times",
      [OperationArgument.WIDTH]: "width",
      [OperationArgument.POSITION]: "position",
      [OperationArgument.OLD]: "old",
      [OperationArgument.NEW]: "new",
      [OperationArgument.FORMAT]: "format",
      [OperationArgument.EXPRESSION]: "expression",
      [OperationArgument.DECIMALS]: "decimals",
      [OperationArgument.CONDITION]: "condition",
      [OperationArgument.THEN]: "then",
      [OperationArgument.ELSE]: "else",
    },
    accepts: (value) => `Accepts: ${value}`,
    acceptsNothing: "Accepts: no value",
    returns: (value) => `Returns: ${value}`,
    description: "Description",
    example: "Example",
    showDetails: "Show the details",
    hideDetails: "Hide the details",
    moreAbout: (operation) => `More about ${operation}`,
    help: {
      slice: {
        description:
          "Takes a piece of the value. Characters are counted from 0.",
        arguments: [
          "Where the piece starts. On its own, it takes only that character. A negative number counts from the end.",
          "Where the piece stops, without including that character. Leave it empty to reach the end.",
          "How far to move each time: 2 takes one character out of every two. A negative number goes backwards.",
        ],
      },
      len: {
        description: "Counts the characters in the value.",
        arguments: [],
      },
      count: {
        description: "Counts how many times a text appears in the value.",
        arguments: ["The text to look for, spaces included."],
      },
      key: {
        description: "Gives the variable's name instead of its value.",
        arguments: [],
      },
      hash: {
        description:
          "Gives the SHA-256 hash of the value. The same value always gives the same hash.",
        arguments: [],
      },
      date: {
        description:
          "Gives the current date and time in the format you choose.",
        arguments: [
          "YYYY year, MM month, DD day, HH hour, mm minutes, ss seconds. Anything else stays as written. Left out, it is YYYY-MM-DD.",
        ],
      },
      calc: {
        description: "Works out an arithmetic expression.",
        arguments: [
          "Numbers and references joined with +, -, *, / or %. Parentheses go first.",
        ],
      },
      round: {
        description: "Rounds the number to the nearest one.",
        arguments: [
          "How many decimals to keep, none if left out. A negative number rounds to tens, hundreds and so on.",
        ],
      },
      floor: {
        description: "Rounds the number down.",
        arguments: [
          "How many decimals to keep, none if left out. A negative number rounds to tens, hundreds and so on.",
        ],
      },
      ceil: {
        description: "Rounds the number up.",
        arguments: [
          "How many decimals to keep, none if left out. A negative number rounds to tens, hundreds and so on.",
        ],
      },
      snakecase: {
        description: "Writes the words in lower case, joined by underscores.",
        arguments: [],
      },
      kebabcase: {
        description: "Writes the words in lower case, joined by dashes.",
        arguments: [],
      },
      camelcase: {
        description:
          "Joins the words, each one after the first starting with a capital.",
        arguments: [],
      },
      pascalcase: {
        description: "Joins the words, each one starting with a capital.",
        arguments: [],
      },
      capitalize: {
        description:
          "Writes the first letter in upper case and the rest in lower case.",
        arguments: [],
      },
      title: {
        description:
          "Starts every word with a capital and writes the rest in lower case.",
        arguments: [],
      },
      lowercase: {
        description: "Writes every letter in lower case.",
        arguments: [],
      },
      uppercase: {
        description: "Writes every letter in upper case.",
        arguments: [],
      },
      swapcase: {
        description:
          "Turns upper case letters into lower case, and lower case into upper case.",
        arguments: [],
      },
      strip: {
        description:
          "Removes a text from both ends of the value, as many times as it is there.",
        arguments: [
          "The text to remove, matched whole. Left out, it removes spaces, tabs and line breaks.",
        ],
      },
      lstrip: {
        description:
          "Removes a text from the start of the value, as many times as it is there.",
        arguments: [
          "The text to remove, matched whole. Left out, it removes spaces, tabs and line breaks.",
        ],
      },
      rstrip: {
        description:
          "Removes a text from the end of the value, as many times as it is there.",
        arguments: [
          "The text to remove, matched whole. Left out, it removes spaces, tabs and line breaks.",
        ],
      },
      fill: {
        description: "Adds copies of a text to both ends of the value.",
        arguments: [
          "The text to add, spaces included.",
          "How many copies to add to each end.",
        ],
      },
      lfill: {
        description: "Adds copies of a text to the start of the value.",
        arguments: [
          "The text to add, spaces included.",
          "How many copies to add.",
        ],
      },
      rfill: {
        description: "Adds copies of a text to the end of the value.",
        arguments: [
          "The text to add, spaces included.",
          "How many copies to add.",
        ],
      },
      just: {
        description:
          "Adds a text to both ends of the value until it reaches a width.",
        arguments: [
          "The text to add, spaces included.",
          "How many characters the result has. A longer value stays as it is.",
        ],
      },
      ljust: {
        description:
          "Adds a text to the end of the value until it reaches a width.",
        arguments: [
          "The text to add, spaces included.",
          "How many characters the result has. A longer value stays as it is.",
        ],
      },
      rjust: {
        description:
          "Adds a text to the start of the value until it reaches a width.",
        arguments: [
          "The text to add, spaces included.",
          "How many characters the result has. A longer value stays as it is.",
        ],
      },
      replace: {
        description: "Swaps a text for another everywhere it appears.",
        arguments: [
          "The text to look for, spaces included.",
          "The text to write in its place, spaces included.",
        ],
      },
      remove: {
        description: "Removes a text everywhere it appears.",
        arguments: ["The text to remove, spaces included."],
      },
      index: {
        description:
          "Gives the position where a text first appears, counting from 0, or -1 if it isn't there.",
        arguments: ["The text to look for, spaces included."],
      },
      insert: {
        description: "Adds a text at a position of the value.",
        arguments: [
          "The text to add, spaces included.",
          "How many characters go before it. A negative number counts from the end.",
        ],
      },
      isupper: {
        description:
          "True when the value has letters and all of them are upper case.",
        arguments: [],
      },
      islower: {
        description:
          "True when the value has letters and all of them are lower case.",
        arguments: [],
      },
      istitle: {
        description: "True when every word starts with a capital.",
        arguments: [],
      },
      isnumeric: {
        description:
          "True when every character is a number, including ones like ½.",
        arguments: [],
      },
      isdigit: {
        description: "True when every character is a digit.",
        arguments: [],
      },
      isalnum: {
        description: "True when every character is a letter or a digit.",
        arguments: [],
      },
      isalpha: {
        description: "True when every character is a letter.",
        arguments: [],
      },
      isspace: {
        description:
          "True when every character is a space, a tab or a line break.",
        arguments: [],
      },
      isascii: {
        description:
          "True when the value has no accents, emoji or letters of other alphabets.",
        arguments: [],
      },
      isempty: {
        description: "True when the value has no text.",
        arguments: [],
      },
      startswith: {
        description: "True when the value starts with any of the texts.",
        arguments: ["A text to look for. Add as many as you need."],
      },
      endswith: {
        description: "True when the value ends with any of the texts.",
        arguments: ["A text to look for. Add as many as you need."],
      },
      contains: {
        description: "True when any of the texts appears in the value.",
        arguments: ["A text to look for. Add as many as you need."],
      },
      AND: {
        description: "True when every answer is true.",
        arguments: [
          "true or false, usually from another operation. Add as many as you need.",
        ],
      },
      OR: {
        description: "True when at least one answer is true.",
        arguments: [
          "true or false, usually from another operation. Add as many as you need.",
        ],
      },
      XOR: {
        description:
          "True when an odd number of answers are true, so exactly one of a pair.",
        arguments: [
          "true or false, usually from another operation. Add as many as you need.",
        ],
      },
      NOT: {
        description: "Turns true into false, and false into true.",
        arguments: ["true or false, usually from another operation."],
      },
      EQUALS: {
        description: "True when two texts are the same.",
        arguments: ["The first text.", "The text to compare it with."],
      },
      NOTEQUALS: {
        description: "True when two texts are different.",
        arguments: ["The first text.", "The text to compare it with."],
      },
      EQUALSIGNORECASE: {
        description:
          "True when two texts are the same, whatever their capitals.",
        arguments: ["The first text.", "The text to compare it with."],
      },
      IF: {
        description: "Gives one text or another depending on a condition.",
        arguments: [
          "true or false, usually from another operation.",
          "The text to give when the condition is true.",
          "The text to give when it is false, nothing if left out.",
        ],
      },
    },
  },
  variables: {
    title: "VARIABLES",
    searchPlaceholder: `Search variables${ELLIPSIS}`,
    empty: "No variables defined.",
    emptyTitle: "No variables yet.",
    emptyHint: "Add one below, then reference it anywhere.",
    newTitle: "New variable",
    openEditorTitle: "Open variables editor",
    keyPlaceholder: "key",
    valuePlaceholder: "value",
    emptyValue: "(empty)",
    reveal: (count) => (count === 1 ? "Reveal value" : "Reveal values"),
    mask: (count) => (count === 1 ? "Mask value" : "Mask values"),
    enumLabel: "Enum",
    newEnumTitle: "New enum variable",
    variableInfo:
      "Holds a value you write once and reference anywhere as {KEY}, like a host, a path or a token. Mask it to hide secrets on screen.",
    enumInfo:
      "A variable whose value is picked from a fixed list of choices, like an environment or a region. References see the selected choice.",
    sectionInfo:
      "A named, collapsible group for the variables below it, to tuck away the ones you rarely touch. Only the variables editor shows sections.",
    optionPlaceholder: "choose an option",
    noOptions: "No options yet",
    searchOptionsPlaceholder: `Search options${ELLIPSIS}`,
    addOptionPlaceholder: `Add option${ELLIPSIS}`,
    addOption: "Add option",
    optionActions: "Option actions",
    editOption: "Edit option",
    duplicateOption: "Duplicate option",
    copyOption: "Copy option",
    moveOptionToTop: "Move to top",
    moveOptionToBottom: "Move to bottom",
    removeOption: "Remove option",
    sortOptions: {
      [SortDirection.ASC]: "Sort options ascending",
      [SortDirection.DESC]: "Sort options descending",
    },
    removeOtherOptions: "Remove other options",
    actions: "Variable actions",
    duplicate: (count) =>
      count === 1 ? "Duplicate variable" : "Duplicate variables",
    renameCase: "Change key case",
    clearValues: (count) => (count === 1 ? "Clear value" : "Clear values"),
    inlineReferences: (count) =>
      count === 1 ? "Inline all references" : "Inline all their references",
    remove: (count) => (count === 1 ? "Remove variable" : "Remove variables"),
    selected: (count) =>
      count === 1 ? "1 variable selected" : `${count} variables selected`,
    dragResizeSplit: `Drag to resize key and value ${MIDDLE_DOT} double-click to even out`,
    unusedTitle: (key) => `${key} (unused)`,
    variableTitle: "Variable",
    enumTitle: "Enumerated variable",
    sectionTitle: "Variable section",
    newRowLabel: "NEW",
    variableLabel: "Variable",
    sectionLabel: "Section",
    moveToNewSection: (count) =>
      count === 1 ? "Move to a new section" : "Move variables to a new section",
    sectionPlaceholder: "Section name",
    sectionActions: "Section actions",
    selectRow: {
      [VariableEntryKind.VARIABLE]: "Select variable",
      [VariableEntryKind.SECTION]: "Select section",
    },
    deselectRow: {
      [VariableEntryKind.VARIABLE]: "Deselect variable",
      [VariableEntryKind.SECTION]: "Deselect section",
    },
    duplicateSection: (count) =>
      count === 1 ? "Duplicate section" : "Duplicate sections",
    removeSection: (count) =>
      count === 1 ? "Remove section" : "Remove sections",
    duplicateItems: "Duplicate items",
    removeItems: "Remove items",
    insertAbove: "Insert above",
    insertBelow: "Insert below",
    sectionsSelected: (count) =>
      count === 1 ? "1 section selected" : `${count} sections selected`,
    itemsSelected: (count) =>
      count === 1 ? "1 item selected" : `${count} items selected`,
    sectionCount: (count) =>
      count === 1 ? "1 variable" : `${count} variables`,
  },
  tabs: {
    newTab: "New tab",
    closeTab: "Close tab",
    close: "Close",
    closeOthers: "Close others",
    closeAll: "Close all",
    closeUnresolvedTab: "Close tab (this runbook has unresolved parts)",
    unresolvedSummary: (problems, blocks) =>
      `${MessageSlot.PROBLEMS} ${problems === 1 ? "problem" : "problems"} in ${MessageSlot.BLOCKS} ${blocks === 1 ? "block" : "blocks"}`,
    unresolvedProblems: (problems) =>
      `${MessageSlot.PROBLEMS} ${problems === 1 ? "problem" : "problems"}`,
    unresolvedCause: {
      [UnresolvedCause.UNDEFINED]: "Undefined variables",
      [UnresolvedCause.EMPTY]: "Empty values",
      [UnresolvedCause.BLANK]: "Unfilled placeholders",
      [UnresolvedCause.FAILED]: "Failed references",
      [UnresolvedCause.MISSING_RUNBOOK]: "Runbooks not found",
    },
    unresolvedIn: (blocks) => (blocks === 1 ? "Block" : "Blocks"),
    unresolvedBlock: (number, type) => `Block ${number} ${MIDDLE_DOT} ${type}`,
    defineVariable: "Create",
    defineVariableTitle: (key) => `Add '${key}' to this runbook's variables.`,
  },
  source: {
    openSource: "Open source file",
    openPreview: "Open preview",
    invalid:
      "This is not valid runbook JSON, so the runbook is still on its last good version.",
  },
  blocks: {
    newBlockLabel: "NEW BLOCK",
    typeLabel: {
      [BlockType.COMMAND]: "Command",
      [BlockType.NOTE]: "Note",
      [BlockType.IMAGE]: "Image",
      [BlockType.RUNBOOK]: "Runbook",
      [BlockType.DIVIDER]: "Divider",
    },
    typeTitle: (label) => `${label} block`,
    typeInfo: {
      [BlockType.COMMAND]:
        "A command to run. Its {KEY} references resolve against your variables, so copying it gives you the finished command.",
      [BlockType.NOTE]:
        "Free text with markdown: explain a step, leave a warning or link to more information.",
      [BlockType.IMAGE]:
        "A picture, attached or linked, like a diagram or a screenshot of the expected output.",
      [BlockType.RUNBOOK]:
        "Embeds another runbook, read-only, from your library or the cloud. Override its variables without touching the original.",
      [BlockType.DIVIDER]:
        "A horizontal line that splits the runbook into parts.",
    },
    actions: "Block actions",
    insertAbove: "Insert block above",
    insertBelow: "Insert block below",
    select: "Select block",
    deselect: "Deselect block",
    copyNote: "Copy note",
    collapseSubheadings: "Collapse subheadings",
    expandSubheadings: "Expand subheadings",
    duplicate: (count) =>
      count === 1 ? "Duplicate block" : "Duplicate blocks",
    delete: (count) => (count === 1 ? "Delete block" : "Delete blocks"),
    selected: (count) =>
      count === 1 ? "1 block selected" : `${count} blocks selected`,
    emptyTitle: "No blocks yet.",
    emptyHint: "Add a command or note below.",
  },
  info: {
    action: "Info",
    properties: "Properties",
    runbookTitle: "Runbook properties",
    folderTitle: "Folder properties",
    manualName: "Set by hand",
    derivedName: "From its first note",
    vaultState: {
      [VaultStatus.UNLOCKED]: "Encrypted, unlocked",
      [VaultStatus.LOCKED]: "Encrypted, locked",
      [VaultStatus.ABSENT]: "Not encrypted",
      [VaultStatus.UNSUPPORTED]: "Not encrypted (unsupported browser)",
    },
    syncState: {
      [RunbookSyncStatus.SYNCED]: "Saved",
      [RunbookSyncStatus.UNSAVED]: "Unsaved changes",
      [RunbookSyncStatus.SYNCING]: "Saving",
      [RunbookSyncStatus.SIGNED_OUT]: "Signed out",
      [RunbookSyncStatus.ERROR]: "Could not save",
    },
    blockTitle: (type) => `${type} block info`,
    variableTitle: "Variable info",
    enumTitle: "Enum info",
    sectionTitle: "Section info",
    position: (index, total) => `${index} of ${total}`,
    usedBy: (blocks, variables) =>
      [
        blocks > 0 && `${blocks} ${blocks === 1 ? "block" : "blocks"}`,
        variables > 0 &&
          `${variables} ${variables === 1 ? "variable" : "variables"}`,
      ]
        .filter(Boolean)
        .join(", "),
    unused: "Unused",
    variablesIn: (variables) => (variables === 1 ? "Variable" : "Variables"),
    variableLink: (number, key) => `Variable ${number} ${MIDDLE_DOT} ${key}`,
    undefinedKey: "No variable defines this key",
    seeMore: "(see more)",
    seeLess: "(see less)",
    yes: "Yes",
    no: "No",
    readingTime: (minutes) => `${minutes} min`,
    attached: "Attached",
    linked: "Linked",
    library: "Library",
    visibleValue: "Visible",
    maskedValue: "Masked",
    embedStatus: {
      [EmbeddedRunbookStatus.ERROR]: "Couldn't load",
      [EmbeddedRunbookStatus.MISSING]: "Not found",
      [EmbeddedRunbookStatus.SIGNED_OUT]: "Signed out",
      [EmbeddedRunbookStatus.LOADING]: "Loading",
      [EmbeddedRunbookStatus.READY]: "Loaded",
    },
    embedNoSource: "No runbook chosen",
    embedCircular: "Embeds itself",
    embedTooDeep: "Nested too deeply",
    embedLocked: "Locked",
    sections: {
      overview: "Overview",
      file: "File",
      reading: "Reading",
      size: "Size",
      variables: "Variables",
      text: "Text",
      content: "Content",
      dimensions: "Dimensions",
      details: "Details",
      overrides: "Overrides",
      value: "Value format",
      references: "Relations",
      options: "Options",
      breakdown: "Contents",
      status: "Problems",
      cloud: "Cloud sync",
    },
    columns: {
      editor: "Editor",
      preview: "Preview",
    },
    rows: {
      visibility: "Visibility",
      valueReferences: "Uses",
      sectionVariables: "Variables",
      language: "Highlighting",
      references: "Variables referenced",
      nestedReferences: "All variables needed",
      secretsUsed: "Secrets used",
      unresolved: "Unresolved references",
      style: "Style",
      lines: "Lines",
      paragraphs: "Paragraphs",
      words: "Words",
      characters: "Characters",
      nonSpaceCharacters: "Characters without spaces",
      links: "Links",
      tables: "Tables",
      listItems: "List items",
      readingTime: "Reading time",
      source: "Source",
      format: "Format",
      size: "Size",
      resolution: "Resolution",
      aspectRatio: "Aspect ratio",
      alt: "Alt text",
      link: "Link",
      runbook: "Runbook",
      cloudPath: "Cloud path",
      status: "Status",
      blocks: "Blocks",
      variables: "Variables",
      nestedRunbooks: "Embedded runbooks",
      overrides: "Overridden variables",
      outputSize: "Output size (own values)",
      overriddenOutputSize: "Output size (overridden)",
      sizeDifference: "Difference",
      blocksInSection: "Blocks until the next divider",
      key: "Key",
      valueSize: "Written size",
      resolvedSize: "Resolved size",
      blanks: "Blanks to fill",
      usedBy: "Used by",
      options: "Count",
      selected: "Selected",
      longestOption: "Max length",
      optionsSize: "Total size",
      optionsWithReferences: "With references",
      name: "Name",
      enums: "Enums",
      secrets: "Secrets",
      unusedVariables: "Unused",
      emptyOrUnresolved: "Empty or unresolved",
      valuesSize: "Total size",
      collapsed: "Folded",
      nameSource: "Name source",
      location: "Location",
      openInTab: "Open in a tab",
      runbookUses: "Uses",
      runbookUsedBy: "Used by",
      openInTabs: "Open in tabs",
      fileName: "File name",
      provider: "Provider",
      folders: "Folders",
      runbooks: "Runbooks",
    },
  },
  runbookBlock: {
    changeSource: "Where the runbook lives",
    labelPlaceholder: "Runbook label or path",
    pathPlaceholder: "folder/runbook.json",
    parentFolder: "Back to the previous folder",
    unresolvedLabel: `No runbook in your library matches ${MessageSlot.LABEL}.`,
    emptyLabel: "Type the label or path of a runbook in your library.",
    emptyPath: "Type the path of a runbook in the cloud.",
    choiceStats: (size, blocks, variables) =>
      [
        size,
        blocks > 0 && `${blocks} ${blocks === 1 ? "block" : "blocks"}`,
        variables > 0 &&
          `${variables} ${variables === 1 ? "variable" : "variables"}`,
      ]
        .filter(Boolean)
        .join(` ${MIDDLE_DOT} `),
    noSource: "No runbook is embedded here.",
    loading: "Loading the runbook...",
    missing: "No runbook was found at this path.",
    error: "The runbook couldn't be loaded.",
    signedOut: (provider) => `Sign in to ${provider} to load this runbook.`,
    signIn: "Sign in",
    unlock: "Unlock",
    refresh: "Load it again",
    open: "Open the runbook",
    collapse: "Collapse the runbook",
    expand: "Expand the runbook",
    circular: "This runbook embeds itself, so it isn't shown again here.",
    tooDeep: "This runbook is nested too deeply to be shown.",
    empty: "This runbook is empty.",
    noVariables: "This runbook has no variables.",
    showVariables: "Show its variables",
    showBlocks: "Show its blocks",
    resetOverride: "Use the runbook's own value",
  },
  command: {
    emptyPreview: "empty command",
    copy: "Copy command",
    changeLanguage: "Change the editor language",
    showEditor: "Show editor",
    hideEditor: "Hide editor",
    showMoreLines: "Show more lines",
    showFewerLines: "Show less",
    copiedUnresolved: (parts) =>
      `Copied with ${parts} unresolved ${parts === 1 ? "part" : "parts"}`,
    showUnresolved: "Show what is unresolved",
    copiedEncrypted: (values) =>
      `Copied with ${values} encrypted ${values === 1 ? "value" : "values"}`,
    unlockEncrypted: "Unlock the runbook to copy the real values",
    placeholder: "ssh {USER}@{HOST}",
    extractVariable: "Extract into a variable",
    inlineVariable: "Inline the variable",
    escapeVariable: "Escape the reference",
    unescapeVariable: "Unescape the reference",
    goToDefinition: "Go to definition",
    goToDefinitionBinding: (binding) => `(${binding})`,
    goToDefinitionTitle: (key) =>
      `Switch to this runbook's variables view and highlight '${key}'.`,
    goToEmbeddedDefinitionTitle: (key, runbook) =>
      `Leave this tab for the '${runbook}' runbook, then highlight '${key}' in its variables view.`,
    editVariable: "Edit",
    editVariableTitle: (key) => `Change the key and value of '${key}'.`,
    editValueTitle: (key) => `Change the value of '${key}'.`,
    fillBlank: "Fill here",
    fillBlankTitle: (param) =>
      `Add '${param}=' to this reference in the command and type its value there.`,
    pickSourceTitle: (key) =>
      `Pick '${key}' to edit it or go to its definition.`,
    derivedFrom: "from",
  },
  note: {
    styleLabel: {
      [NoteStyle.HEADING]: "heading",
      [NoteStyle.SUBHEADING]: "subheading",
      [NoteStyle.BODY]: "body",
    },
    stylePlaceholder: {
      [NoteStyle.HEADING]: "Section heading...",
      [NoteStyle.SUBHEADING]: "Section subheading...",
      [NoteStyle.BODY]: "Section body...",
    },
    sectionCount: (count) => (count === 1 ? "1 block" : `${count} blocks`),
    followLink: "Follow link",
    followLinkBinding: (binding: string) => `(${binding})`,
    formatToolbar: "Formatting",
    format: {
      [NoteFormat.BOLD]: "Bold",
      [NoteFormat.ITALIC]: "Italic",
      [NoteFormat.STRIKETHROUGH]: "Strikethrough",
      [NoteFormat.CODE]: "Inline code",
      [NoteFormat.NUMBERED_LIST]: "Numbered list",
      [NoteFormat.BULLETED_LIST]: "Bulleted list",
      [NoteFormat.CLEAR]: "Clear formatting",
    },
  },
  image: {
    dropHint: "Drop an image here, or paste one",
    choose: "Choose an image",
    urlPlaceholder: "https://example.com/image.png",
    addUrl: "Add",
    viewFullscreen: "View full screen",
    download: "Download image",
    previous: "Previous image",
    next: "Next image",
    position: (index, total) => `${index} / ${total}`,
    showImage: (index, total) => `Show image ${index} of ${total}`,
    actions: "Image actions",
    replace: "Replace image",
    remove: "Remove image",
    emptyReadOnly: "No image",
    loadFailed: "This image could not be loaded.",
    notAnImage: "That file is not an image.",
    invalidUrl: "Enter an http or https image address.",
    readFailed: "That image could not be read.",
    downloadFailed:
      "That image could not be downloaded. A linked image can only be saved when the site hosting it allows it.",
    tooLarge: (limit) => `Images have to be smaller than ${limit}.`,
  },
  exportModal: {
    title: "Export",
    cloudTitle: `Export to ${MessageSlot.PROVIDER}`,
    destinationLabel: "Destination",
    formatLabel: "Format",
    filenameLabel: "Filename",
    folderLabel: "Folder",
    changeFolder: "Change",
    chooseFolder: "Choose a folder to save into.",
    selectFolder: "Save here",
    confirm: "Export",
    savingTo: (provider) => `Saving to ${provider}${ELLIPSIS}`,
    savedTo: (provider) => `Saved to ${provider}`,
    exportError: "Export failed. Please try again.",
    tryAgain: "Try again",
  },
  pasteModal: {
    title: "Paste Runbook",
    message: "Paste raw runbook JSON to create a new runbook.",
    error: "That doesn't look like valid runbook JSON.",
  },
  destinationModal: {
    title: "Import",
    message: "Choose where to import a runbook from.",
    local: "This Device",
  },
  vaultModal: {
    title: {
      [VaultPrompt.CREATE]: "Protect your secrets",
      [VaultPrompt.UNLOCK]: "Unlock your secrets",
      [VaultPrompt.CHANGE]: "Change your passphrase",
    },
    message: {
      [VaultPrompt.CREATE]: "Choose a passphrase for this runbook.",
      [VaultPrompt.UNLOCK]:
        "Enter this runbook's passphrase to decrypt its secret values.",
      [VaultPrompt.CHANGE]:
        "Every secret in this runbook is re-encrypted with the new passphrase.",
    },
    unlockFileMessage: (filename) =>
      `\`${filename}\` holds secrets encrypted with a different passphrase. Enter it to open them.`,
    batchMessage: (pending, skipAllLabel) =>
      pending === 1
        ? `**1** more runbook in this import is locked. If it shares this passphrase, it opens without asking; **${skipAllLabel}** leaves it encrypted too.`
        : `**${pending}** more runbooks in this import are locked. Those that share this passphrase open without asking; **${skipAllLabel}** leaves them all encrypted.`,
    submit: {
      [VaultPrompt.CREATE]: "Encrypt secrets",
      [VaultPrompt.UNLOCK]: "Unlock",
      [VaultPrompt.CHANGE]: "Change passphrase",
    },
    fieldLabel: {
      [VaultPrompt.CREATE]: {
        [VaultField.CURRENT]: "Passphrase",
        [VaultField.NEXT]: "Passphrase",
        [VaultField.CONFIRM]: "Repeat passphrase",
      },
      [VaultPrompt.UNLOCK]: {
        [VaultField.CURRENT]: "Passphrase",
        [VaultField.NEXT]: "Passphrase",
        [VaultField.CONFIRM]: "Repeat passphrase",
      },
      [VaultPrompt.CHANGE]: {
        [VaultField.CURRENT]: "Current passphrase",
        [VaultField.NEXT]: "New passphrase",
        [VaultField.CONFIRM]: "Repeat new passphrase",
      },
    },
    reveal: "Show passphrase",
    hide: "Hide passphrase",
    skip: "Not now",
    skipOne: "Skip this one",
    skipAll: "Skip all",
    working: `Deriving key${ELLIPSIS}`,
    errors: {
      [VaultError.TOO_SHORT]: `Use at least ${VaultConfig.MIN_PASSPHRASE_LENGTH} characters.`,
      [VaultError.MISMATCH]: "The two passphrases do not match.",
      [VaultError.UNCHANGED]: "The new passphrase is the one you already use.",
      [VaultError.WRONG_PASSPHRASE]: "That passphrase did not work.",
    },
    footnote: {
      [VaultPrompt.CREATE]:
        "Keep it somewhere safe: **a lost passphrase can't be recovered**.",
      [VaultPrompt.UNLOCK]:
        "Your passphrase never leaves this browser and is forgotten when you close the tab.",
      [VaultPrompt.CHANGE]:
        "Keep the new one somewhere safe: **a lost passphrase can't be recovered**.",
    },
  },
  cloudModal: {
    importTitle: `Import from ${MessageSlot.PROVIDER}`,
    changeProvider: "Change provider",
    signInPrompt: (provider) =>
      `Sign in to ${provider} to browse and manage your runbooks there.`,
    signInOneDrive: "Sign in with Microsoft",
    signInGoogleDrive: "Sign in with Google",
    signOut: "Sign out",
    signedInAs: (account) => `Signed in as ${account}`,
    refresh: "Refresh",
    emptyFiles: "Nothing saved in this folder yet.",
    emptyFolders: "No folders in here yet.",
    columnName: "Name",
    columnModified: "Modified",
    columnSize: "Size",
    folderItemCount: (count) => (count === 1 ? "1 item" : `${count} items`),
    sortAscending: (column) => `Sort by ${column}, ascending`,
    sortDescending: (column) => `Sort by ${column}, descending`,
    searchFilesPlaceholder: "Search files and folders",
    searchFoldersPlaceholder: "Search folders",
    noResultsFiles: "No files or folders match your search.",
    noResultsFolders: "No folders match your search.",
    navigateBack: "Back",
    navigateForward: "Forward",
    openFolderAction: (name) => `Open ${name}`,
    newFolder: "New folder",
    folderNamePlaceholder: "Folder name",
    createFolder: "Create folder",
    cancelNewFolder: "Cancel new folder",
    importAction: (filename) => `Import ${filename}`,
    entryActions: "More actions",
    selectRow: (name) => `Select ${name}`,
    deselectRow: (name) => `Deselect ${name}`,
    selectAll: "Select all",
    deselectAll: "Deselect all",
    clearSelection: "Clear selection",
    importFiles: "Import files",
    rename: "Rename",
    edit: "Edit",
    duplicate: (count) =>
      count === 1 ? "Duplicate" : `Duplicate ${count} items`,
    download: (count) => (count === 1 ? "Download" : `Download ${count} items`),
    delete: (count) => (count === 1 ? "Delete" : `Delete ${count} items`),
    saveName: "Save name",
    cancelRename: "Cancel rename",
    namePlaceholder: "Filename",
    editTitle: (path) => `Editing \`${path}\``,
    editHint:
      "Changes are written straight back to the cloud file when you save.",
    signInError: "Sign-in failed. Please try again.",
    genericError: "Something went wrong. Please try again.",
    invalidFileError: "That file doesn't look like valid runbook JSON.",
    invalidJsonError: "That isn't valid JSON, so it can't be saved yet.",
    readError: "Could not open that file. Please try again.",
    saveError: "Could not save that file. Please try again.",
    renameError: "Could not rename that file. Please try again.",
    duplicateError: "Could not duplicate that file. Please try again.",
    downloadError: "Could not download that file. Please try again.",
    deleteError: "Could not delete that file. Please try again.",
    renameFolderError: "Could not rename that folder. Please try again.",
    duplicateFolderError: "Could not duplicate that folder. Please try again.",
    downloadFolderError: "Could not download that folder. Please try again.",
    deleteFolderError: "Could not delete that folder. Please try again.",
    downloadEntriesError:
      "Could not download the selected items. Please try again.",
    createFolderError: "Could not create that folder. Please try again.",
    nameTakenError: (filename) => `${filename} already exists in this folder.`,
  },
  alert: {
    defaultTitle: "Notice",
  },
  confirm: {
    defaultTitle: "Confirm",
  },
  cloudConflict: {
    title: (filename) => `\`${filename}\` changed in the cloud`,
    message: (provider) =>
      `Someone saved this runbook to ${provider} after you last did. The left side is the copy in ${provider}, the right side is yours: edit it to keep what you want from both (the arrow beside a change takes the ${provider} side of it), then save.`,
    cloudSide: (provider) => `In ${provider}`,
    localSide: "Yours",
    useCloud: (provider) => `Use ${provider} Version`,
    keepMine: "Save Mine",
    invalidError: "That isn't valid runbook JSON, so it can't be saved yet.",
  },
  dialogs: {
    overwriteTitle: "Overwrite Runbook",
    overwriteConfirm: "Overwrite",
    overwriteMessage: (filename, existingName) =>
      `\`${filename}\` matches a runbook you already have.\n\nImporting it **overwrites** \`${existingName}\`.`,
    overwriteCloudFileTitle: "Overwrite Cloud Runbook",
    overwriteCloudFileConfirm: "Overwrite",
    overwriteCloudFileMessage: (filename) =>
      `\`${filename}\` already exists in the selected folder.\n\nExporting replaces its contents, and **this cannot be undone**.`,
    importFailedTitle: "Invalid Format",
    importFailed: (count) =>
      count === 1
        ? "**1 file** could not be imported because its format isn't recognized."
        : `**${count} files** could not be imported because their formats aren't recognized.`,
    exportLibraryFailedTitle: "Export Failed",
    exportLibraryFailed:
      "The zip could not be created because a runbook could not be read. Please try again.",
    pastedRunbook: "Pasted runbook",
    resetTitle: "Reset Workspace",
    resetConfirm: "Reset",
    resetMessage:
      "Delete **every variable, block, runbook and preference**? This cannot be undone.",
    clearLibraryTitle: "Delete All Runbooks",
    clearLibraryConfirm: "Delete All",
    clearLibraryMessage:
      "Delete **every runbook** in the library? This cannot be undone.",
    deleteFolderTitle: "Delete Folder",
    deleteFolderConfirm: "Delete",
    deleteFolderMessage: (name) =>
      `Delete \`${name}\` and everything in it? **This cannot be undone.**`,
    nameTakenTitle: "Name Already Taken",
    nameTakenConfirm: "Use this name",
    folderNameTakenMessage: (name, numbered) =>
      `There's already a folder named \`${name}\` here.\n\nUse \`${numbered}\` instead?`,
    runbookNameTakenMessage: (name, numbered) =>
      `That folder already has a runbook named \`${name}\`.\n\nUse \`${numbered}\` instead?`,
    deleteRunbookTitle: "Delete Runbook",
    deleteRunbookConfirm: "Delete",
    deleteRunbookMessage: (label) =>
      `Delete \`${label}\`? **This cannot be undone.**`,
    deleteUnsavedRunbookMessage: (label) =>
      `\`${label}\` has changes that were never saved to the cloud. Delete it anyway? **Those changes cannot be recovered.**`,
    deleteCloudFileTitle: "Delete Cloud Runbook",
    deleteCloudFileConfirm: "Delete",
    deleteCloudFileMessage: (filename) =>
      `Delete \`${filename}\` from your cloud folder?\n\nYour provider keeps it in the _Recycle Bin_ for a while, so you can still restore it from there.`,
    deleteCloudFolderTitle: "Delete Cloud Folder",
    deleteCloudFolderConfirm: "Delete",
    deleteCloudFolderMessage: (name) =>
      `Delete the folder \`${name}\`?\n\nYour provider keeps deleted items in the _Recycle Bin_ for a while, so you can still restore them from there.`,
    deleteCloudEntriesTitle: "Delete Cloud Items",
    deleteCloudEntriesConfirm: "Delete",
    deleteCloudEntriesMessage: (names) =>
      `Delete these ${names.length} items from your cloud folder?\n${codeBulletList(names, andMore)}\n\nYour provider keeps deleted items in the _Recycle Bin_ for a while, so you can still restore them from there.`,
    duplicateCloudEntriesTitle: "Duplicate Cloud Items",
    duplicateCloudEntriesConfirm: "Duplicate",
    duplicateCloudEntriesMessage: (names) =>
      `Make a copy of these ${names.length} items in your cloud folder?\n${codeBulletList(names, andMore)}\n\nEach copy is added next to the original, and a folder is copied with everything inside it.`,
    importCloudFilesTitle: "Import Cloud Files",
    importCloudFilesConfirm: "Import",
    importCloudFilesMessage: (names) =>
      `Import these ${names.length} files into your library?\n${codeBulletList(names, andMore)}\n\nEach one is added as its own runbook and stays linked to its cloud file, so later edits are pushed back to it.`,
    downloadCloudEntriesTitle: "Download Cloud Items",
    downloadCloudEntriesConfirm: "Download",
    downloadCloudEntriesMessage: (names) =>
      `Download these ${names.length} items from your cloud folder?\n${codeBulletList(names, andMore)}\n\nThey are saved together as a single _.zip_ archive, and a folder is downloaded with everything inside it.`,
    signOutCloudTitle: "Sign Out",
    signOutCloudConfirm: "Sign Out",
    signOutCloudMessage:
      "Sign out of this account? Your runbooks **stay in the cloud**, and you can sign back in at any time.",
    discardCloudEditTitle: "Discard Changes",
    discardCloudEditConfirm: "Discard",
    discardCloudEditMessage: (filename) =>
      `Close the editor without saving? Your **unsaved changes** to \`${filename}\` will be lost.`,
    replaceImageTitle: "Replace Image",
    replaceImageConfirm: "Replace",
    replaceImageMessage:
      "This block already holds an image. Replacing it **discards the current one**.",
    inlineReferencesTitle: "Inline All References",
    inlineReferencesConfirm: "Inline",
    inlineReferencesMessage: (key) =>
      `Write the content of \`${key}\` in place of every reference to it, in commands and in other variables' values? **This cannot be undone.**`,
    inlineManyReferencesMessage: (keys) =>
      `Write the content of these ${keys.length} variables in place of every reference to them, in commands and in other variables' values?\n${codeBulletList(keys, andMore)}\n\n**This cannot be undone.**`,
  },
  notices: {
    save: {
      [SaveOutcome.LOCAL]: () => "CommandPad saves as you go.",
      [SaveOutcome.SAVING]: (provider) => `Saving to ${provider}${ELLIPSIS}`,
      [SaveOutcome.SAVED]: (provider) => `Saved to ${provider}`,
      [SaveOutcome.UP_TO_DATE]: () => "Already up to date",
      [SaveOutcome.UPDATED]: (provider) => `Updated from ${provider}`,
      [SaveOutcome.SIGNED_OUT]: (provider) => `Signed out of ${provider}`,
      [SaveOutcome.FAILED]: (provider) => `Couldn't save to ${provider}`,
    },
    copied: {
      [CopiedContent.PATH]: "Path copied to the clipboard",
      [CopiedContent.MARKDOWN]: "Runbook copied as Markdown",
      [CopiedContent.NOTE]: "Note copied to the clipboard",
      [CopiedContent.OPTION]: "Option copied to the clipboard",
    },
    copyFailed: "Couldn't copy to the clipboard",
    blocksCopied: (count, tabLabel) =>
      count === 1
        ? `Copied 1 block to ${tabLabel}`
        : `Copied ${count} blocks to ${tabLabel}`,
  },
  quickOpen: {
    placeholder: (commandPrefix) =>
      `Search runbooks, or type ${commandPrefix} for actions`,
    commands: {
      [PaletteCommand.NEW_RUNBOOK]: "New runbook",
      [PaletteCommand.NEW_FOLDER]: "New folder",
      [PaletteCommand.IMPORT_RUNBOOKS]: "Import runbooks",
      [PaletteCommand.PASTE_RUNBOOK]: "Paste runbook JSON",
      [PaletteCommand.SEARCH_LIBRARY]: "Search in runbooks",
      [PaletteCommand.TOGGLE_MODE]: "Toggle read mode",
      [PaletteCommand.TOGGLE_FOLDING]: "Fold or unfold all",
      [PaletteCommand.TOGGLE_VARIABLES_VIEW]: "Toggle variables editor",
      [PaletteCommand.TOGGLE_SOURCE_VIEW]: "Toggle source view",
      [PaletteCommand.TOGGLE_SIDEBAR]: "Toggle sidebar",
      [PaletteCommand.MOVE_SIDEBAR]: "Move sidebar to the other side",
      [PaletteCommand.TOGGLE_THEME]: "Toggle light / dark theme",
      [PaletteCommand.TOGGLE_MINIMAP]: "Toggle minimap",
      [PaletteCommand.MOVE_MINIMAP]: "Move minimap to the other side",
      [PaletteCommand.TOGGLE_SPELLCHECK]: "Toggle spell check",
      [PaletteCommand.OPEN_SETTINGS]: "Open settings",
    },
  },
  keybindings: {
    [KeyBinding.TOGGLE_MODE]: "Toggle read / edit mode",
    [KeyBinding.ESCAPE]: "Clear block selection / close modals",
    [KeyBinding.SAVE_RUNBOOK]:
      "Save the runbook to the cloud file it is linked to",
    [KeyBinding.NEW_TAB]: "Open a new tab",
    [KeyBinding.CLOSE_TAB]: "Close the active tab",
    ...mapTabKeybindings((position) => `Go to tab ${position}`),
    [KeyBinding.QUICK_OPEN]:
      "Search the library and open a runbook, or run an action",
    [KeyBinding.COMMAND_PALETTE]: "Open quick open ready to run an action",
    [KeyBinding.SEARCH_LIBRARY]: "Search the text of every runbook",
    [KeyBinding.FOCUS_RUNBOOK]: "Select active runbook",
    [KeyBinding.NAVIGATE_RUNBOOKS]:
      "Navigate runbooks with the active runbook selected",
    [KeyBinding.IMPORT_RUNBOOK]: "Open runbook import dialog",
    [KeyBinding.NEW_FOLDER]: "Create a folder in the library",
    [KeyBinding.PASTE_RUNBOOK]: "Open the paste runbook JSON dialog",
    [KeyBinding.EXPORT]: "Open export dialog",
    [KeyBinding.DELETE_RUNBOOK]: "Delete the focused runbook from the library",
    [KeyBinding.DELETE_ACTIVE_RUNBOOK]:
      "Delete the active runbook from the library",
    [KeyBinding.TOGGLE_EDITORS]:
      "Toggle all blocks, or all sections in the variables editor",
    [KeyBinding.TOGGLE_VARIABLES_VIEW]:
      "Switch between the blocks and the variables editor",
    [KeyBinding.TOGGLE_SOURCE_VIEW]:
      "Switch between the blocks and the runbook's source file",
    [KeyBinding.TOGGLE_SIDEBAR]: "Collapse or expand the sidebar",
    [KeyBinding.MOVE_SIDEBAR]: "Move the sidebar to the other side",
    [KeyBinding.TOGGLE_THEME]: "Switch between the light and dark theme",
    [KeyBinding.TOGGLE_MINIMAP]: "Show or hide the minimap",
    [KeyBinding.MOVE_MINIMAP]: "Move the minimap to the other side",
    [KeyBinding.TOGGLE_SPELLCHECK]: "Turn spell check in notes on or off",
    [KeyBinding.OPEN_SETTINGS]: "Open the settings",
    [KeyBinding.MULTISELECT_BLOCKS]: "Multi-select blocks",
    [KeyBinding.SELECT_ALL]:
      "Select all blocks, or all rows in the variables editor",
    [KeyBinding.INVERT_SELECTION]:
      "Select what is not selected, and deselect the rest",
    [KeyBinding.DUPLICATE_BLOCK]: "Duplicate selected blocks",
    [KeyBinding.DELETE_BLOCK]: "Delete selected blocks",
    [KeyBinding.OPEN_LINK]: "Open note link in new tab",
    [KeyBinding.GO_TO_DEFINITION]:
      "Go to a variable's definition (code editor)",
    [KeyBinding.NOTE_BOLD]: "Bold selected text (note text)",
    [KeyBinding.NOTE_ITALIC]: "Italicize selected text (note text)",
    [KeyBinding.NOTE_STRIKETHROUGH]: "Strike through selected text (note text)",
    [KeyBinding.NOTE_CODE]: "Wrap selected text in backticks (note text)",
    [KeyBinding.NOTE_NUMBERED_LIST]:
      "Turn selected lines into a numbered list (note text)",
    [KeyBinding.NOTE_BULLETED_LIST]:
      "Turn selected lines into a bulleted list (note text)",
    [KeyBinding.WRAP_SELECTION]:
      "Wrap selected text in the typed pair (any text field)",
    [KeyBinding.SUBMIT_EDITOR]: "Save / create from a code editor",
  },
  settings: {
    title: "Settings",
    defaultTag: "(default)",
    categories: {
      [SettingsCategory.APPEARANCE]: "Appearance",
      [SettingsCategory.EDITOR]: "Editor",
      [SettingsCategory.KEYBOARD]: "Keyboard shortcuts",
      [SettingsCategory.WORKSPACE]: "Workspace",
    },
    theme: {
      title: "Theme",
      description:
        "The color scheme of the whole app. Following the system switches it along with your device.",
      options: {
        [ThemeSetting.DARK]: "Dark",
        [ThemeSetting.LIGHT]: "Light",
        [ThemeSetting.SYSTEM]: "System",
      },
    },
    language: {
      title: "Language",
      description:
        "The language of the interface. The content of your runbooks is never translated.",
    },
    commandLanguage: {
      title: "Default command language",
      description:
        "The language a new command block starts in. Existing commands and imported runbooks keep their own.",
    },
    variableLanguage: {
      title: "Default variable language",
      description:
        "The language a new text variable's value starts in. Existing variables and imported runbooks keep their own.",
    },
    tabWidth: {
      title: "Tab width",
      description:
        "How many columns a tab spans in commands, variable values and notes.",
      value: (columns) => (columns === 1 ? "1 column" : `${columns} columns`),
    },
    commandPrompt: {
      title: "Command prompt",
      description: `Show the ${COMMAND_PROMPT_PREFIX} before the first line of a command's editor.`,
    },
    clampLines: {
      title: "Long command limit",
      description:
        "How many lines a command or a variable's value shows before the rest folds away.",
      value: (lines) => `${lines} lines`,
    },
    pinnedHeadings: {
      title: "Pinned headings",
      description: "How many headings stay at the top while you scroll.",
      value: (count) =>
        count === 0 ? "None" : count === 1 ? "1 heading" : `${count} headings`,
    },
    variableSplit: {
      title: "Variable split",
      description:
        "How a variable row shares its width between the key and the value.",
      value: (keyPercent, valuePercent) =>
        `Key ${keyPercent}% ${MIDDLE_DOT} Value ${valuePercent}%`,
    },
    spellcheck: {
      title: "Spell check",
      description: "Underline misspelled words while you write a note.",
    },
    minimap: {
      title: "Minimap",
      description:
        "Show a miniature of the content in place of the scrollbar, in the blocks, the variables editor and the source view.",
    },
    minimapSide: {
      title: "Minimap side",
      description: "The edge of the content the minimap sits on.",
      options: {
        [PanelSide.LEFT]: "Left",
        [PanelSide.RIGHT]: "Right",
      },
    },
    keyboard: {
      search: "Search shortcuts",
      noMatch: "No shortcut matches your search.",
      resetAll: "Reset all",
      resetAllTitle: "Reset all shortcuts?",
      resetAllMessage:
        "Every shortcut goes back to its **default**, and the ones you added are removed.",
      actions: "Shortcut actions",
      change: "Change shortcut",
      reset: "Reset to default",
      remove: "Remove shortcut",
      unbound: "Unbound",
      modified: (defaultLabel) => `Changed from ${defaultLabel}`,
      modifiedFromUnbound: "Added by you",
      recording: "Press the keys",
      accept: "Accept shortcut",
      recordingHint: (accept, cancel) =>
        `${accept} to accept, ${cancel} to cancel`,
      conflict: (action) =>
        `Already used by "${action}". Accepting moves it here.`,
    },
    quickOpenRecents: {
      title: "Recent runbooks in quick open",
      description:
        "How many of the runbooks you opened last quick open lists first.",
      value: (count) =>
        count === 0 ? "None" : count === 1 ? "1 runbook" : `${count} runbooks`,
    },
    dangerZone: "Danger zone",
    reset: {
      title: "Reset workspace",
      description:
        "Delete every tab, runbook, variable and preference stored in this browser. This cannot be undone.",
      action: "Reset workspace",
    },
  },
  footer: {
    privacy: "Privacy",
    terms: "Terms",
  },
  home: {
    meta: {
      openApp: "Open app",
    },
    hero: {
      eyebrow: "Variable-aware command runbooks",
      title: "Write commands once. Reuse them everywhere.",
      subtitle:
        "Define your variables a single time, reference them across every command, and copy fully-resolved commands in one click. No server, no accounts, everything stays in your browser.",
      primaryCta: "Open CommandPad",
      secondaryCta: "Read the docs",
    },
    demo: {
      title: "See it in action",
      hint: "Change a value below and watch every command update live.",
    },
    features: {
      title: "Why you'll keep it around",
      subtitle: "A small tool for an everyday annoyance.",
      items: [
        {
          title: "Change it once",
          body: "Update a host or a version in one place. Every command that mentions it follows.",
        },
        {
          title: "Copy and run",
          body: "Every `{VARIABLE}` resolves as you type, so what you copy is the real command.",
        },
        {
          title: "Reads like a guide",
          body: "Markdown notes and dividers between commands, so a runbook still makes sense months later.",
        },
        {
          title: "Stays on your machine",
          body: "No backend, no account, no analytics. Everything lives in your browser.",
        },
        {
          title: "Out of your way",
          body: "Tabs, drag to reorder, read mode, shortcuts, light and dark. Small comforts that just work.",
        },
        {
          title: "Yours to take",
          body: "Export to JSON, Markdown, or plain text, and load it back anywhere.",
        },
      ],
    },
    closing: {
      title: "Ready to build your first runbook?",
      body: "CommandPad runs entirely in your browser. Nothing to install, nothing to sign up for.",
      cta: "Open CommandPad",
    },
  },
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated: September 21, 2026",
    intro:
      "CommandPad is a client-side application that runs entirely in your web browser. This policy explains what data the app handles and, more importantly, what it does not.",
    sections: [
      {
        heading: "The short version",
        paragraphs: [
          "CommandPad has no backend server, no user accounts, and no analytics or tracking. The app does not collect, transmit, or sell any of your data. Everything you create stays on your device, unless you choose to sync a runbook to your own OneDrive or Google Drive account.",
        ],
      },
      {
        heading: "What data we store",
        paragraphs: [
          "All data you enter, such as variables, commands, notes, and runbooks, is saved locally in your browser so your work is still there when you return.",
        ],
        bullets: `* **localStorage** holds your preferences (theme, language, layout) and lightweight tab metadata.
* **IndexedDB** holds the actual runbook content (your variables and command blocks).`,
      },
      {
        heading: "Images",
        paragraphs: [
          "An image block holds a picture in one of two ways, and neither one uploads anything. **There is no image server, no upload endpoint, and no image host operated by us.**",
        ],
        bullets: `* An **attached** image (dropped, pasted, or chosen with the file picker) is read by your browser on your own device and stored as text inside the runbook, next to the rest of its content. The file is never sent anywhere.
* A **linked** image is only an address you typed. Nothing is stored and nothing is uploaded, but your browser fetches the picture from whatever site hosts it, so that site sees the request just as it would for any page showing the image.
* If you sync a runbook to your own cloud account, its attached images travel with it into that account, the same as any other part of the runbook.`,
      },
      {
        heading: "What we do not do",
        paragraphs: [
          "We want to be explicit about the things CommandPad deliberately avoids.",
        ],
        bullets: `* We do not operate a backend server that receives your data. The only time your runbooks leave your device is when you explicitly export or sync them to your own cloud account.
* We do not use cookies, advertising identifiers, or third-party analytics.
* We do not track your behavior across sites or build a profile about you.
* We do not require a CommandPad account, an email address, or any sign-in to use the app.`,
      },
      {
        heading: "Cloud sync (optional)",
        paragraphs: [
          "CommandPad can optionally export a runbook to, or import one from, your own OneDrive or Google Drive account. This feature is off until you choose to use it.",
        ],
        bullets: `* You sign in through the provider's own sign-in flow (Microsoft or Google). CommandPad never sees your password, and it only requests access to the dedicated **CommandPad** folder it creates for your runbooks.
* Synced runbooks are stored in that folder inside your own account. They are not sent to, or stored on, any server operated by us.
* The data you sync travels between your browser and the provider you chose. Once it reaches that provider, their privacy policy and terms apply to it.
* You can sign out at any time, and you can delete synced files directly from your cloud account.`,
      },
      {
        heading: "Secret variables",
        paragraphs: [
          "Marking a variable secret always masks it in the interface. Encrypting the value at rest is a separate, optional step: set a passphrase for a runbook and its secret values are encrypted in local storage, in JSON exports, and in synced cloud copies. Without a passphrase, a secret value is still stored in plain text, and the passphrase itself is never stored, so a lost one cannot be recovered.",
        ],
      },
      {
        heading: "External links",
        paragraphs: [
          "Notes may contain links you add yourself, and the app links to external sites such as GitHub and LinkedIn. Once you follow a link, the privacy practices of that destination apply. This policy only covers CommandPad itself.",
        ],
      },
      {
        heading: "Controlling your data",
        paragraphs: [
          "Because everything is local, you are always in control. Use **Export** to back up a runbook as JSON, and use **Reset Workspace** to permanently erase all locally stored data. Clearing your browser's site data for this app has the same effect.",
        ],
      },
      {
        heading: "Changes to this policy",
        paragraphs: [
          "If this policy changes, the updated date at the top of the page will change with it. Continued use of the app reflects your acceptance of the current policy.",
        ],
      },
    ],
  },
  terms: {
    title: "Terms of Service",
    updated: "Last updated: September 21, 2026",
    intro:
      "These terms govern your use of CommandPad. By using the app you agree to them. Please read them, as they are short and written to be understandable.",
    sections: [
      {
        heading: "Acceptance of terms",
        paragraphs: [
          "By accessing or using CommandPad, you agree to be bound by these terms. If you do not agree, please do not use the app.",
        ],
      },
      {
        heading: "The service",
        paragraphs: [
          "CommandPad is a free, client-side tool for building variable-aware command runbooks. It runs in your browser and stores your work locally on your device. It can optionally connect to your own OneDrive or Google Drive account to export and import runbooks, entirely at your discretion. It is provided as-is, and features may change or be removed over time.",
        ],
      },
      {
        heading: "Your responsibilities",
        paragraphs: [
          "You are responsible for the commands and content you create and for how you use them.",
        ],
        bullets: `* Review every command before you run it. CommandPad resolves and copies text; it does not execute anything for you.
* Keep your own backups of anything important by exporting your runbooks.
* Only attach images you have the right to use. An attached image becomes part of the runbook itself, so it goes wherever you export or sync that runbook.
* Secret variables mask values on screen and can be encrypted at rest with a passphrase; they are not a substitute for a dedicated secrets manager.
* Use the app in compliance with the laws and policies that apply to you.`,
      },
      {
        heading: "No warranty",
        paragraphs: [
          "CommandPad is provided **without warranties of any kind**, express or implied, including fitness for a particular purpose. We do not guarantee that the app will be uninterrupted, error-free, or that locally stored data will never be lost.",
        ],
      },
      {
        heading: "Limitation of liability",
        paragraphs: [
          "To the fullest extent permitted by law, the author is not liable for any damages arising from your use of the app, including the loss of data or any consequences of running commands you assembled with it.",
        ],
      },
      {
        heading: "Third-party cloud services",
        paragraphs: [
          "If you choose to sync runbooks with OneDrive or Google Drive, you do so through your own account with Microsoft or Google. Your use of those services is governed by their terms and privacy policies, not ours.",
        ],
        bullets: `* CommandPad only accesses the dedicated folder it creates for your runbooks; it does not read the rest of your cloud storage.
* We are not responsible for the availability, behavior, or data handling of Microsoft, Google, or any other third-party provider.
* You are responsible for keeping your cloud account secure and for any content you store there.`,
      },
      {
        heading: "Data and privacy",
        paragraphs: [
          "CommandPad stores your data locally and does not transmit it, except when you explicitly sync a runbook to your own cloud account. Images you attach are no exception: they are read in your browser and kept inside the runbook, and are never uploaded to any server operated by us. For details, see the Privacy Policy, which is incorporated into these terms by reference.",
        ],
      },
      {
        heading: "Changes to these terms",
        paragraphs: [
          "These terms may be updated from time to time. The updated date at the top reflects the latest revision, and continued use of the app constitutes acceptance of the current terms.",
        ],
      },
    ],
  },
  docs: {
    meta: {
      title: "Documentation",
      openDocs: "Open documentation",
      backToApp: "Back to app",
      tocTitle: "Contents",
      expandAll: "Expand all sections",
      collapseAll: "Collapse all sections",
      showSubsections: "Show subsections",
      hideSubsections: "Hide subsections",
      previousPage: "Previous",
      nextPage: "Next",
      backTo: (title) => `Back to ${title}`,
      pageProgress: (position, total) => `${position} of ${total}`,
    },
    toc: {
      [DocsSectionId.GETTING_STARTED]: "Getting started",
      [DocsSectionId.WORKSPACE]: "Workspace",
      [DocsSectionId.HEADER]: "Header",
      [DocsSectionId.TABS]: "Tabs",
      [DocsSectionId.SIDEBAR]: "Sidebar",
      [DocsSectionId.MAIN_PANEL]: "Main panel",
      [DocsSectionId.RUNBOOK_LIBRARY]: "Runbook library",
      [DocsSectionId.VARIABLES]: "Variables",
      [DocsSectionId.VARIABLE_REFERENCES]: "Variable references",
      [DocsSectionId.PARAMETERIZED_PLACEHOLDERS]: "Parameterized placeholders",
      [DocsSectionId.PLACEHOLDER_DEFAULTS]: "Placeholder defaults",
      [DocsSectionId.VARIABLE_OPERATIONS]: "Operations",
      [DocsSectionId.VARIABLE_CASE]: "Changing case",
      [DocsSectionId.VARIABLE_SLICING]: "Slicing values",
      [DocsSectionId.VARIABLE_LEN]: "Character length",
      [DocsSectionId.VARIABLE_COUNT]: "Counting occurrences",
      [DocsSectionId.VARIABLE_KEY]: "Using the variable name",
      [DocsSectionId.VARIABLE_HASH]: "Hashing a value",
      [DocsSectionId.VARIABLE_STRIP]: "Trimming ends",
      [DocsSectionId.VARIABLE_FILL]: "Adding to the ends",
      [DocsSectionId.VARIABLE_REPLACE]: "Swapping text out",
      [DocsSectionId.VARIABLE_INSERT]: "Finding and inserting text",
      [DocsSectionId.TRANSFORMED_PLACEHOLDERS]: "Transforming a blank",
      [DocsSectionId.UNNAMED_REFERENCES]: "References with no variable",
      [DocsSectionId.VARIABLE_DATE]: "Current date",
      [DocsSectionId.VARIABLE_CALC]: "Arithmetic",
      [DocsSectionId.VARIABLE_BOOLEAN]: "Boolean operations",
      [DocsSectionId.VARIABLE_LOGIC]: "Logical operations",
      [DocsSectionId.VARIABLE_CONDITIONAL]: "Conditional operations",
      [DocsSectionId.TRACING_NESTED_VALUES]: "Tracing nested values",
      [DocsSectionId.MULTILINE_REFERENCES]: "Long references",
      [DocsSectionId.ESCAPING_BRACES]: "Escaping braces",
      [DocsSectionId.SECRET_VARIABLES]: "Secret variables",
      [DocsSectionId.SECRET_ENCRYPTION]: "Encrypting secrets",
      [DocsSectionId.BLOCKS]: "Blocks",
      [DocsSectionId.COMMAND_BLOCK]: "Command block",
      [DocsSectionId.NOTE_BLOCK]: "Note block",
      [DocsSectionId.IMAGE_BLOCK]: "Image block",
      [DocsSectionId.RUNBOOK_BLOCK]: "Runbook block",
      [DocsSectionId.EMBEDDING_RUNBOOKS]: "Embedding runbooks",
      [DocsSectionId.DIVIDER_BLOCK]: "Divider block",
      [DocsSectionId.MULTI_SELECT]: "Multi-select",
      [DocsSectionId.READ_MODE]: "Read mode",
      [DocsSectionId.EXPORT]: "Export",
      [DocsSectionId.CLOUD_EXPORT]: "Cloud export & import",
      [DocsSectionId.CLOUD_LINKED_SYNC]: "Keeping a runbook in sync",
      [DocsSectionId.CLOUD_FILE_MANAGEMENT]: "Managing cloud files",
      [DocsSectionId.AI_AGENT]: "AI agent",
      [DocsSectionId.SETTINGS]: "Settings",
      [DocsSectionId.KEYBOARD_SHORTCUTS]: "Keyboard shortcuts",
      [DocsSectionId.QA]: "Q&A",
    },
    demo: {
      tryIt: "Try it",
      reset: "Reset demo",
      tabSamples: {
        backup: {
          title: "Backup checklist",
          note: "Run this before you shut down for the day.",
          constants: "Constants",
        },
        siteCheck: {
          title: "Website check",
          note: "Run this whenever the site feels slow.",
        },
      },
      runbookSamples: ["Release checklist", "Postgres backup", "K8s debugging"],
      folderSamples: { operations: "Operations", databases: "Databases" },
      multiSelectNotes: ["Create the backup", "Clean up"],
      greetingTemplate: "Hi {;name}, welcome to {;place}!",
      commitSubject: "Fix retry backoff on failed uploads",
      commitLengthCommand: 'echo "{message|len} of 50 characters used"',
      projectName: "monthly SALES report",
      reportFile: "monthly-sales.pdf",
      folderName: "   Sales Reports   ",
      ticketTitle: "fix login timeout",
      noteSample:
        "Click this note to see its raw text: it mixes **bold**, _italic_, ~strikethrough~, `code`, and a link: https://example.com. Click away to see it rendered again.",
      tableSample: `| Exit code | Meaning | Action |
| :---: | --- | --- |
| 126 | Permission denied | \`chmod +x\` the script |
| 127 | Command not found | Check your \`PATH\` |
| 137 | Killed (out of memory) | **Raise the memory limit** |`,
      listSample: `Before you start:
* Close any other copies of the file
* Save a backup, just in case

If something goes wrong, undo it in this order:
1. Stop what you're doing
2. Put the backup back
\t1. Copy it over the original
\t2. Open it to make sure it looks right
3. Let your team know what happened`,
    },
    gettingStarted: {
      intro:
        "Welcome to CommandPad! Here you'll build **runbooks**: documents that mix the commands you run often with the notes that help explain them.",
      why: "You know the ritual: scrolling through shell history, digging through old chat messages, or keeping a `commands.txt` somewhere on your computer. A runbook ends that. Each command lives next to the note that explains it, with the changing parts filled in for you, ready to copy.",
      journey:
        "This guide walks you through how the app works, one piece at a time, so you can get the most out of it. You'll start with the block types your runbooks are built from, then variables, the feature that makes command blocks truly powerful, and finally the workspace itself: the sidebar, tabs, and everything around your runbooks.",
      navigate:
        "Read it start to finish, or jump straight to whatever interests you from the contents panel beside the article: you set the pace. Clicking an entry there takes you to its section and folds it away, and its heading in the article does the same, so you can collapse what you have already read and keep the rest in view.",
      tryIt:
        "Most sections come with a real, working example marked **Try it**: a piece of the app you're free to mess with, since nothing you do there touches your actual workspace. Go ahead and poke at it, that's the fastest way to get a feel for how something works. If you ever get lost, the arrow button in its corner brings it back to where it started.",
    },
    workspace: {
      intro:
        "The workspace is the app's main screen, where you'll spend most of your time building and polishing your runbooks. It's made of three areas:",
      items: `* The **header**: gathers the menus, the runbook search and the switch between edit and read mode.
* The **sidebar**: holds the runbook library and the variables panel.
* The **main panel**: where every runbook you have open lives, its blocks included.`,
      persistence:
        "Everything you do is saved automatically in your browser and restored when you reload the page. Your data is never sent to a server.",
    },
    header: {
      intro:
        "The header gathers the actions that affect the whole app. From left to right:",
      items: (menus, searchLabel, editLabel, readLabel) =>
        `* The **CommandPad icon**: click it to reload the app.
* **${menus[AppMenu.FILE]}**: create, open, import, save and export runbooks, and open the settings.
* **${menus[AppMenu.EDIT]}**: insert a block or a variable, and duplicate or delete what is selected.
* **${menus[AppMenu.SELECTION]}**: select every block at once, or every row in the variables editor.
* **${menus[AppMenu.VIEW]}**: switch between the blocks, the variables editor and the source, collapse everything, and arrange the sidebar and the minimap.
* **${menus[AppMenu.HELP]}**: this documentation, the keyboard shortcuts and the legal pages.
* **${searchLabel}**: finds a runbook in your library by name.
* **${editLabel} / ${readLabel}**: the mode the app is in is lit, and a click on the other one switches to it. It has its own section later in this guide.`,
      menus:
        "Each item shows its keyboard shortcut, and is dimmed while it has nothing to act on. In a narrow window the menus fold into a single button.",
    },
    mainPanel: {
      intro: (newBlockLabel) =>
        `The main panel is your workbench. At the top sits the **tabs bar** with your open runbooks; below it, the blocks of the active runbook; and at the end, the **${newBlockLabel}** row to keep adding content.`,
      minimap:
        "On the right edge lives the **minimap**: a miniature of the real content that replaces the scrollbar. Click or drag on it to jump anywhere in a runbook. The part on screen is highlighted while you scroll or point at it. The blocks, the variables editor and the source view each have one of their own. **Right-click** anywhere in the runbook content to open a small menu where you can turn it on or off, or move it to the other side, and all three follow that one switch.",
    },
    tabs: {
      intro: "Each tab holds one open runbook.",
      items: (
        openSourceLabel,
        openPreviewLabel,
        openEditorLabel,
        openSourceShortcut,
        openEditorShortcut,
        propertiesLabel,
        closeLabel,
        closeOthersLabel,
        closeAllLabel,
        firstTabShortcut,
        lastTabShortcut,
      ) => `* **Click** a tab to switch to it, or press **${firstTabShortcut}** to **${lastTabShortcut}** to jump to one of the first nine.
* **Drag** a tab to reorder it.
* **Middle-click** a tab to close it.
* **Right-click** a tab for **${propertiesLabel}**, **${closeLabel}**, **${closeOthersLabel}** and **${closeAllLabel}**.
* **Click** the **+** at the end of the tabs bar to open a new tab.
* **${openSourceLabel}**, at the far end of the tabs bar, swaps the blocks below for the runbook's raw JSON (**${openSourceShortcut}**).
* **${openEditorLabel}**, beside it, swaps them for the runbook's variables instead (**${openEditorShortcut}**).
* **${openPreviewLabel}** brings the blocks back.`,
      variablesEditorNote: (commandPad) =>
        `The variables editor works just like the block editor above, one row per variable instead of per block, down to the language selector on each value: a value starts in **${commandPad}**, and picking another only changes how it is highlighted and checked. Try it below.`,
      variableSections: (newRowLabel, sectionLabel, moveToNewSection) =>
        `Variables you never touch, like constants, can be tucked away in a **section**. A section has a name and holds every variable below it until the next section, and collapsing it hides them all. Add one with **${sectionLabel}** in the **${newRowLabel}** row, or select variables and pick **${moveToNewSection}** from their actions menu; drag variables across a section's header to move them in or out, and drag the header itself to move where the section starts. While you scroll through a section, its name stays at the top: click the chevron there to collapse it without scrolling back up, or click the name to go back to where it starts.`,
      autoCreate:
        "If no tabs are open and you add a block or a variable, a new untitled tab is created automatically.",
      labelDemo:
        "A tab takes its name from the first note block of its runbook. Watch it live below: the note belongs to the active tab, and editing it renames the tab as you type. Try it all here: add a tab with the **+**, drag them around, switch between them, close one, and open the source file to see a tab's runbook as JSON.",
      copyBlocks:
        "To copy blocks into another tab, select them and drag any selected block's handle onto that tab in the tabs bar. Referenced variables travel with the blocks; if the target tab already defines one of them with a different value, the copy is added under a new name and the copied blocks are rewritten to reference it, so neither tab's values are touched.",
      dragToTabDelay:
        "While dragging blocks over the tabs bar, hover a tab for a moment to switch to it, then drop.",
      unresolvedMarker: (create, edit, back) =>
        `When a tab's close button is a solid red dot, that runbook has unresolved parts, so a runbook that isn't ready to run stands out without opening it. Point at the dot and it turns back into the close button, with a summary of what doesn't resolve: how many problems there are and how many blocks they reach, each problem listed once under its cause, followed by the blocks it breaks. Click a block to jump straight to it, use the arrow to open the variable a problem comes from, or **${create}** to add a variable that doesn't exist yet. On the open tab, an empty value or an unfilled placeholder also offers **${edit}**. Both open the variable's editor right in the summary, ready to type the value without leaving the tab, and **${back}** in its corner returns to the summary. The third tab above wears one: open its variables and give \`HOST\` a value, and the dot goes as soon as every reference resolves.`,
    },
    sidebar: {
      intro: "The sidebar holds the runbook library and the variables panel.",
      items: (toggleShortcut) =>
        `* **Collapse / expand**: click the chevron button or press \`${toggleShortcut}\`.
* **Move left / right**: click the layout button to move the sidebar to the other side of the screen.
* **Resize**: drag the sidebar's inner edge; double-click it to collapse.`,
      resizeDetails:
        "The sidebar stops shrinking while its rows still fit, and dragging well past that point collapses it completely. It can never grow wider than half of the screen. Double-clicking the edge of a sidebar you have widened snaps it back to its normal width. Expanding a collapsed sidebar also restores that normal width.",
    },
    runbookLibrary: {
      intro: (runbooksTitle) =>
        `The sidebar's **${runbooksTitle}** section holds your imported runbooks.`,
      items: (
        importLabel,
        runbookActionsLabel,
        newLabel,
        pasteLabel,
        importOptionsLabel,
        clearLibraryLabel,
      ) => `* Click **${importLabel}** at the bottom of the section to load one or more \`.json\` files at once, or open the **${importOptionsLabel}** menu (the three dots at the top of the section) for **${pasteLabel}**.
* You can also **drag files** from your file explorer and drop them onto the section to import them.
* Click any runbook to open it. If it's already open in a tab, that tab becomes active.
* A small ring beside a runbook means it's open in a tab you aren't viewing. Click the ring to close that tab.
* Open the **${runbookActionsLabel}** menu shown on row hover to duplicate a runbook or delete it from the library.
* Right-click anywhere in the library for **${newLabel}** (a folder or a runbook). On a row, the menu also holds that row's actions. On an empty area, it also offers **${clearLibraryLabel}**.
* Drag the handle on the left of a runbook or folder to move it.`,
      autoLabel:
        "**Auto-labelling:** if a runbook's first block is a note, its text is used as the library label. Otherwise the imported filename is used as the fallback.",
      manualName: (renameLabel, resetNameLabel) =>
        `**Naming it yourself:** double-click the empty space beside a runbook's name in the list above, or its tab, or pick **${renameLabel}** from either menu, then press Enter or Escape to keep the name. A name you choose stays put while you edit the runbook; **${resetNameLabel}** goes back to auto-labelling.`,
      properties: (propertiesLabel) =>
        `**${propertiesLabel}**, in a folder's or runbook's menu, shows where it lives and how big it is, and a runbook's also lists the runbooks it embeds and the ones embedding it; right-click empty space in the list for the same about the whole library.`,
      copyPath: (copyPathLabel) =>
        `**${copyPathLabel}**, in a folder's or runbook's menu, puts its place in the library on your clipboard, written from the top of the library.`,
      folders: (
        newFolderLabel,
        newRunbookLabel,
        folderActionsLabel,
        newLabel,
        collapseAllLabel,
        expandAllLabel,
      ) =>
        `**Folders:** the **${newFolderLabel}** and **${newRunbookLabel}** buttons at the top of the section create a top-level folder or an empty runbook. A folder's **${folderActionsLabel}** menu creates either one inside it through its **${newLabel}** submenu, renames the folder, duplicates it, or deletes it, either one with everything it holds. Double-clicking the empty space beside a folder's name renames it too. The library's right-click menu has the same **${newLabel}** submenu. Folders nest as deep as you like: click one to fold or unfold it. **${collapseAllLabel}** and **${expandAllLabel}**, in a folder's menu or the library's right-click menu, fold or unfold that folder and every folder inside it at any depth. An empty folder shows no arrow.`,
      sorting: (sortAscendingLabel, sortDescendingLabel) =>
        `**Sorting:** **${sortAscendingLabel}** and **${sortDescendingLabel}** order what sits directly in a folder. Folders inside it are sorted among themselves and stay above its runbooks, and what's inside each subfolder keeps its order.`,
      moving:
        "**Moving things:** a line shows where a dragged runbook or folder will land, so you can put it between two runbooks or between two folders, even in another folder. Drop anything on a folder to move it inside; hold it there for a moment and a folded folder opens.",
      zipExport: (downloadZipLabel) =>
        `**Taking it with you:** **${downloadZipLabel}**, in a folder's menu, downloads that folder. Folders stay folders, even empty ones, and each runbook becomes a \`.json\` file.`,
      zipImport: (importZipLabel, importOptionsLabel) =>
        `**Bringing it back:** drop a \`.zip\` on the library, or pick **${importZipLabel}** from the **${importOptionsLabel}** menu. It lands in a new folder named after the zip, with its folders and runbooks inside.`,
      quickOpen: (binding, recentlyOpened) =>
        `**Opening by name:** press \`${binding}\` anywhere in the workspace to search the whole library by label, folder path or filename. Pick a result with the arrow keys and press Enter to open it. Names that match come before paths, the closest first, and among equally close ones the runbooks you opened last come first, tagged \`${recentlyOpened}\`.`,
      commandPalette: (commandPrefix, binding) =>
        `**Running an action:** type \`${commandPrefix}\` first in the same search, or press \`${binding}\` to open it with \`${commandPrefix}\` already typed, to look through the workspace actions instead.`,
      librarySearch: (
        binding,
        section,
        searchButton,
        runbooksButton,
        matchCase,
        wholeWord,
        regex,
      ) =>
        `**Searching inside runbooks:** press \`${binding}\`, or click **${searchButton}** at the top of the sidebar's **${section}** section, to turn that section into a search that finds text in every runbook of the library, open or not. Results are grouped by runbook, one row per matching line with the match in bold, and clicking a row opens its runbook at that block or variable. The buttons in the box turn on **${matchCase}**, **${wholeWord}** and **${regex}**. **${runbooksButton}**, beside it, brings the list back.`,
      uniqueNames:
        "**Names are unique per folder:** two runbooks can share a name in different folders, but not in the same one, because a runbook block finds a runbook by its name. Renaming a runbook to a name its folder already has, or moving it into a folder that has its name, offers a numbered name like `Deploy (1)`, which you can take or cancel. New runbooks, copies and automatic labels get the number on their own. Folders follow the same rule among the folders beside them.",
      labelDetails:
        "Labels are normalized: markdown formatting is stripped and they are trimmed to 60 characters.",
      autoSave:
        "Edits made to the active runbook are automatically saved back to the library.",
    },
    variables: {
      why: "This is the feature everything else has been building toward. A server name, a file path, a version number: the same little values repeat over and over in the commands you use, and the day one changes, you get to fix it in every single command. With variables you write that value **once**, and every command updates on its own.",
      intro:
        "Each variable has a **key** and a **value**. Keys are case-sensitive. If two variables share the same key, the one defined last wins.",
      usage:
        "Use a variable in any command by wrapping its key in curly braces, e.g. `{KEY}`. As you type, the suggestions list every variable with its value beside it, and the ones no command uses are dimmed. Renaming a key updates every command that uses it, and variables no command uses are dimmed so you can spot the ones you no longer need.",
      hover: (edit) =>
        `Hover over a variable in an editor to see its value without leaving the line. **${edit}** in that tooltip opens the variable's key and value right there.`,
      extract: (extractLabel) =>
        `You do not have to write a variable out by hand. Select any piece of a command in its editor, then right-click it (or press \`Ctrl+.\`) and pick **${extractLabel}**: the selected text becomes a new variable, and the command keeps a reference to it in its place. Its guessed name is selected right there in the editor, so just type over it to rename it. Try it on the demo above.`,
      inline: (inlineLabel) =>
        `The opposite works too: put the caret on a reference and pick **${inlineLabel}** to write the variable's content in its place. The variable itself is kept. Secret values are never written out, and the option only shows up when there is a reference that fully resolves.`,
      inlineAll: (inlineAllLabel) =>
        `To stop using a variable altogether, open its actions menu and pick **${inlineAllLabel}**: every reference to it, in commands and in other variables' values, gets its content written in place. Since this can't be undone, you are asked to confirm first. The variable is kept, now unused, so you can remove it.`,
      unresolved:
        "If a command references a key that does not exist, or a variable with an empty value, that part is highlighted as **unresolved**, even when the reference sits inside another variable's value.",
      tooltip:
        "If a key or value is too long to fit its box, hover over it to see the full text in a tooltip.",
      split:
        "Keys and values split the row evenly, but you can change that: drag the divider between them to give one side more room, and double-click it to go back to an even split. The new balance applies to every variable and is remembered between sessions.",
      demoHint: (variableActionsLabel) =>
        `See it for yourself below: one variable feeds two commands. Edit its value and watch both previews follow along as you type. Hover over a row to reveal its controls: a drag handle on the left to reorder it among the others, and a **${variableActionsLabel}** menu on the right to duplicate or remove it.`,
      constants:
        "Not every variable changes for the same reason. Some are values you swap all the time, and some are **constants**: they stay the same for the whole life of the runbook, and they are only variables because the same value shows up in command after command. CommandPad tells them apart by naming convention: a key written entirely in **capitals** is treated as a _constant_, and any key with a **lowercase** letter in it is treated as a _variable_.",
      constantsDemoHint:
        "The convention is purely a naming one: constants resolve, get referenced and get renamed exactly like any other variable. Rename a key below from capitals to lowercase and back to see the color follow along.",
      enums: (
        enumLabel,
        newRowLabel,
        editOptionLabel,
        duplicateOptionLabel,
        copyOptionLabel,
        moveToTopLabel,
        moveToBottomLabel,
        removeOptionLabel,
        sortAscendingLabel,
        sortDescendingLabel,
        removeOtherOptionsLabel,
      ) =>
        `A value can also be a fixed set of choices, like an environment or a region, instead of free text. Add an **${enumLabel}** variable, from the **${newRowLabel}** row of the variables editor or the bottom of the sidebar list, and its value is a combo box with a box at the bottom that adds a new choice. Drag a choice by its handle to reorder it, or open its **three dots** menu to **${editOptionLabel}**, **${duplicateOptionLabel}**, **${copyOptionLabel}**, **${moveToTopLabel}** or **${moveToBottomLabel}**, or **${removeOptionLabel}**. A long list gets a search box at the top: type to filter the choices, and **Enter** picks the first match. The variable's own actions menu works on the whole list: **${sortAscendingLabel}** or **${sortDescendingLabel}**, or **${removeOtherOptionsLabel}** to keep only the selected choice. A choice can hold references too: the list shows what it resolves to in a dimmed hint beside it, with secrets masked.`,
      enumsDemoHint:
        "Below, `env` can only be one of three clusters. Pick another one and the command follows, with no chance of a typo in the context name:",
      clearValues: (clearValuesLabel) =>
        `In the variables editor, a row's actions menu also offers **${clearValuesLabel}**, which empties the value and leaves the key.`,
    },
    variableReferences: {
      intro:
        "A variable's value can reference other variables. That way you can build values out of smaller pieces.",
      demoHint:
        "Below, `BASE_URL` is built from `HOST`. Change `HOST` and watch the change ripple through to the command:",
      shades:
        "The preview highlights resolved text by how far it was read through. Text the variable you referenced wrote takes the lightest tint, text a reference **inside** that value wrote sits on a deeper one, and anything further in shares the deepest. One glance then tells you which part of a command came from where.",
      shadesDemoHint:
        "Here `HOST` is built from `SERVICE`, which is built from `NAME`, so the resolved command wears all three tints at once:",
      shadesHover: (
        goToDefinition: string,
        edit: string,
        create: string,
        back: string,
        tracingTitle: string,
      ) =>
        `When the tints alone are not enough, hover over any highlighted piece of a resolved command: it names the variable that wrote it, after every variable it was read through, each one joined to the next by \`->\`. Once blanks and operations come in, the tooltip has a lot more to say, and **${tracingTitle}** reads it step by step. The tooltip's actions work on the highlighted name, the last variable it was read through until you click another. In the workspace its arrow button (**${goToDefinition}**) takes you to that variable in the variables view, and **${edit}** opens its key and value right there in the tooltip, so you can change them without leaving the command. A reference to a variable that doesn't exist yet offers **${create}** instead, which adds it and opens the same editor with its value ready to type. **${back}**, in the editor's corner, returns to the names, so you can pick and edit another variable.`,
      shadesUnresolved:
        "A reference that does not resolve is counted the same way, in red instead of green: the rest of the command still resolves and only the broken part is marked, at the depth it sits at. So one glance also tells you how deep a problem is, not just that there is one.",
      shadesUnresolvedDemoHint:
        "Below, `BUCKET` references `{REGIN}`, a typo for `REGION`, which is the only part in red. Fix the typo in the value and watch it turn green:",
      circular:
        "Circular references are safe: if two variables reference each other, the app detects the loop and leaves the reference as plain text.",
    },
    parameterizedPlaceholders: {
      intro:
        "Sometimes a variable is almost right for every command, except for one small part that changes each time. Parameterized placeholders let you leave that part blank in the variable, then fill it in differently wherever you use it.",
      fill: "Mark the blank with `{;param}` inside the variable's value. It works like a fill-in-the-blank sentence: the variable holds the fixed wording, and you drop in the missing word each time you use it. Wherever you reference that variable, fill the blank with `{key;param=param_value}`, and your value lands right where the blank sat.",
      seeExample:
        "If that sounds abstract, don't worry: it clicks the moment you see it. Take a look at the example below before reading on.",
      unfilled: (fillBlank: string) =>
        `A blank nobody fills stays on screen exactly as you wrote it, marked in red, and the rest of the value still resolves around it. Delete \`;name=commandpad\` from the command above to see at a glance the missing part. Hovering over a red blank offers **${fillBlank}**, which writes \`;name=\` into the reference that left it empty, with the caret ready for the value.`,
      multiple:
        "A value can have several blanks. Give each one a name, then fill them all in the same command, separated by semicolons.",
      nested:
        "A blank can even be filled with another variable. That way the same value can fill a blank in one command and be used on its own in another:",
      chained:
        "A value can also spell out a reference **around** its own blank. Filling the blank finishes that reference, so one template can build on another instead of stopping at the text it wrote:",
    },
    placeholderDefaults: {
      intro:
        "A blank usually stands for the part that changes, but often one answer is the one you want almost every time. Write it after an `=` inside the blank, `{;param=default}`, and the variable already knows what to do when nobody fills it in.",
      override:
        "Filling a blank always wins over its default, so a default costs you nothing: it just saves you from typing the usual answer over and over.",
      shared:
        "A default only has to be written once. When the same blank turns up several times in one value, they all share it.",
    },
    variableOperations: {
      intro:
        "A reference can do more than hand a value over: an **operation** changes that value on its way into the command. Every operation is written the same way. Put a `|` after the key, then the operation's name, still inside the braces: `{KEY|operation}`.",
      demoHint:
        "Below, a project's name becomes a folder name. Don't worry about what each operation does yet, only about the shape:",
      chaining:
        "A reference can carry several operations, one `|` each, and they run left to right. An operation only runs on a value that fully resolved: if the value still holds an unfilled blank or a reference that did not resolve, no operation runs: the reference shows the value as far as it resolved, followed by its operations as written, and is marked in red. When one operation fails after others applied, the reference shows what those produced and stays red from the one that failed. Hover over a result to see the variable it came from followed by the operations that produced it, as you wrote them. That is the whole idea; the sections that follow take the operations one by one.",
      signatures:
        "The suggestions show the kind of value every operation takes and the kind it gives back, such as `text -> number`. Beside the list you can read what the selected one does, with an example. A `?` marks an argument you can leave out, and `…` means you can add more of the same. The arrow in the card's corner folds it down to one line, and `Ctrl+Space` brings the card back if you closed it.",
      hover:
        "To look up an operation that is already written, hover over its name in the editor: the same card shows up, with its example and what each argument is for.",
    },
    variableSlicing: {
      intro:
        "A variable holds one value, but a command does not always need all of it. For example, a commit hash is forty characters long when you check it out and seven when it goes in a tag. Slicing lets you keep **one** variable and take just the part you need.",
      demoHint:
        "The first command below uses the whole hash. The second takes only its first seven characters. Edit the variable and both stay in step:",
      howItWorks:
        "`slice(...)` takes the piece you want, its numbers separated by semicolons. Counting starts at zero, and the second number marks where to **stop without including it**: `slice(;7)` is the first seven characters, and `slice(2;5)` is characters two, three, and four. Leave either number out to run from the very start, or all the way to the end.",
      positionsHint:
        "Negative numbers count back from the end, so `slice(-2;)` is the last two characters. A date shows the three forms side by side:",
      step: "A third number is the **step**: how many positions the slice skips between one character and the next. `slice(;;2)` takes one character out of every two and skips the rest, and a negative step walks backwards, so `slice(;;-1)` on its own reverses a value:",
      math: "Each number can also be a small calculation, using `+`, `-`, `*`, `/`, `%` and parentheses, as long as the result is a whole number.",
      invalid:
        "If a slice does not make sense, such as a step of zero, the whole reference stays **unresolved** and shows up exactly as you typed it, so the mistake is easy to spot. Asking for more characters than there are is fine, though: you simply get the ones that exist.",
      python:
        "The way the numbers work comes from Python, if you are curious to read more about it: [string slicing in Python](https://www.geeksforgeeks.org/python/string-slicing-in-python/). You do not need to know Python to use it here.",
    },
    variableLen: {
      intro: "`len` gives you **how many characters the value takes up**.",
      demoHint:
        "For example, a commit subject is supposed to stay under 50 characters, but nobody counts them by hand. Type into the message below and watch the number keep up:",
      chaining:
        "Chained after a slice, it measures what the slice left: `{commit|slice(;7)|len}` shortens the commit first, then counts what remains.",
    },
    variableCount: {
      intro:
        "`count(x)` gives you **how many times `x` appears** in the value.",
      demoHint:
        "Below, each `/` marks one directory level. Edit the path and the count keeps up:",
    },
    variableKey: {
      intro:
        "Sometimes a command needs to say a variable's name as well as use its value. `key` gives you **the name you gave the variable**, instead of what it holds.",
      demoHint:
        "Try renaming the variable below and watch the command update itself, the name and the value never fall out of sync:",
      chaining:
        "It ignores the value entirely, so nothing the variable holds can change what you get back.",
    },
    variableHash: {
      intro:
        "`hash` gives you the value's SHA-256 hash. The same value always gives the same hash, and changing one character changes all of it.",
      demoHint: "Change the config below and watch the tag change:",
    },
    variableCase: {
      intro:
        "A case keyword respells the value on its way into the command. Each result below is written in the case it names:",
      table: `| Operation | Result |
| --- | --- |
| \`snakecase\` | words\\_joined\\_by\\_underscores |
| \`kebabcase\` | words-joined-by-dashes |
| \`camelcase\` | wordsJoinedByCapitals |
| \`pascalcase\` | TheSameStartingWithACapital |
| \`capitalize\` | Only the first letter of the value |
| \`title\` | The First Letter Of Every Word |
| \`uppercase\` | EVERY LETTER IN CAPITALS |
| \`lowercase\` | no capital letters at all |
| \`swapcase\` | eVERY LETTER THE OTHER WAY ROUND |`,
      rebuild:
        "The first four **rebuild** the value out of its words, so spaces disappear. The rest only change letters.",
      demoHint:
        "For example, a folder name is better off without spaces; a title reads better with them. See the same value below, both ways:",
      renameHint: (renameCaseLabel) =>
        `These same conversions rename a variable's key, too: open a variable's actions menu and pick **${renameCaseLabel}** to rewrite the key; every command referencing it updates along with it.`,
    },
    variableStrip: {
      intro:
        "The `strip(value)` operation removes the text passed in parentheses from both ends of a value; `lstrip` removes it from the front only, and `rstrip` from the back only. Below, each one against a value padded with dashes:",
      table: `| Operation | Result |
| --- | --- |
| \`lstrip(-)\` | no dashes at the front--- |
| \`rstrip(-)\` | ---no dashes at the back |
| \`strip(-)\` | no dashes at either end |`,
      demoHint:
        "Below is an address copied from the browser bar and a file that already has its extension. Edit either and the commands keep up:",
      repeats:
        "The text is removed as many times as it appears, and it is matched **whole**: `rstrip(ing)` never takes a stray `g`.",
      whitespace:
        "By default, `strip` operations written without parentheses remove whitespace:",
    },
    variableFill: {
      intro:
        "The `rfill(text; times)` operation is the mirror of the last one: it adds the text in parentheses to the **end** of a value, repeated as many times as the number says. `lfill` adds it to the **front** instead, and `fill` adds it to **both ends**.",
      table: `| Operation | Result |
| --- | --- |
| \`rfill(~; 3)\` | \`the value~~~\` |
| \`lfill(~; 3)\` | \`~~~the value\` |
| \`fill(~; 3)\` | \`~~~the value~~~\` |`,
      demoHint: "Edit the value below and the frame around it stays put:",
      rules:
        "The text is added exactly as you typed it, spaces included, so `rfill( -; 2)` adds a space and a dash twice. Asking for `0` copies leaves the value untouched, and a count that is missing or negative leaves the whole reference exactly as written.",
      computedHint:
        "The count does not have to be a fixed number: it can be worked out from the value itself. Try a longer or shorter name:",
      justify:
        "Padding a value out to a set width is common enough to have operations of its own. `ljust(text; width)` adds the text to the **end** until the value is `width` characters long, `rjust` adds it to the **front**, and `just` splits it between **both ends**.",
      justifyTable: `| Operation | Result |
| --- | --- |
| \`ljust(~; 6)\` | \`api~~~\` |
| \`rjust(~; 6)\` | \`~~~api\` |
| \`just(~; 9)\` | \`~~~api~~~\` |`,
      justifyDemoHint:
        "Don't mix them up with `fill`: the number in `rfill` is **how many copies** to add, so a longer value comes out longer, while the number in `ljust` is the **total width**, so every value comes out the same size. Rename either service below: the `rfill` lines stay ragged, while the `ljust` lines keep their columns:",
    },
    variableReplace: {
      intro:
        "The `replace(old;new)` operation swaps every occurrence of one piece of text for another, wherever it sits in the value. Unlike `strip`, it is not tied to the ends.",
      demoHint:
        "Below, a ticket title becomes a branch name. Retitle the ticket and the branch follows:",
      verbatim:
        "Both arguments are taken **exactly as written**, spaces included, which is what lets a space be the thing you swap.",
      remove:
        "When there is nothing to swap in, write `remove(text)` instead: it takes that text out wherever it appears.",
      removeDemoHint:
        "Below, a byte count copied out of a file browser still carries its thousands separators, which the command cannot take. Edit the number and the command stays runnable:",
    },
    variableInsert: {
      intro:
        "`index(text)` gives the position of the first `text`, starting at `0`, or `-1` if it is not there. `insert(text; position)` puts `text` at that position.",
      demoHint:
        "Together they back up a file by adding `-old` right before its extension, whatever the name is. Try another file name:",
      rules:
        "Positions count like `slice`, so a negative one counts from the end. If `index` finds nothing, its `-1` inserts before the last character.",
    },
    transformedPlaceholders: {
      intro:
        "A parameterized placeholder's blank can transform whatever fills it, the same way a variable's own value does. An operation can go right after the blank's name, `{;name|operation}`, and whatever fills the blank is respelled on its way in before it ever reaches the command. Like a reference's operations, they never read a fill that holds a reference that did not resolve.",
      demoHint: "This works with every operation from the sections above.",
    },
    unnamedReferences: {
      intro:
        "A reference does not have to name a variable. Leave the key out and write only operations, `{|operation}`, and the reference starts from an empty value: what you get back is whatever the operations make of it.",
      demoHint:
        "`{|len}` below has no variable behind it, so there is nothing to measure; it always resolves to `0`:",
      rule: "The braces have to hold at least one operation. Empty braces are left exactly as they are, so a command that writes `{}` itself keeps them.",
      anywhere:
        "On its own that is not much use, but the next operation turns this exact trick into something worth reaching for.",
    },
    variableDate: {
      intro:
        "`date` gives you **the current date**, spelled `YYYY-MM-DD`. It replaces whatever it is handed, so it is normally written on its own.",
      demoHint: "That is all it takes to put today's date in a name:",
      format:
        "Put a format in the parentheses to write the date some other way. Each placeholder below is filled in, and everything else is kept exactly as you typed it, so the separators are yours:",
      table: `| Placeholder | Meaning |
| --- | --- |
| \`YYYY\` | Four-digit year |
| \`YY\` | Last two digits of the year |
| \`MM\` | Month, 01 to 12 |
| \`DD\` | Day of the month, 01 to 31 |
| \`HH\` | Hour, 00 to 23 |
| \`mm\` | Minutes, 00 to 59 |
| \`ss\` | Seconds, 00 to 59 |`,
      formatDemoHint: (resetDemoLabel) =>
        `The date is read the moment the command is shown, not when it was written. Press **${resetDemoLabel}** below a couple of times and watch the seconds move:`,
      clock:
        "It reads your own clock, in your own time zone, so a runbook left open overnight copies tomorrow's date tomorrow.",
    },
    variableCalc: {
      intro:
        "`calc(expression)` works out the arithmetic in its parentheses and gives back the result. Like `date`, it ignores the value it is handed, so it is normally written on its own, and any reference inside it is filled in before the sum is done.",
      demoHint:
        "A classic case is a pause in a script: `sleep` counts in seconds, but nobody thinks of a wait that way. Set the minutes below and let the command do the conversion:",
      table: `| Operator | Meaning |
| --- | --- |
| \`+\` \`-\` | Add, subtract |
| \`*\` \`/\` | Multiply, divide |
| \`%\` | Remainder |
| \`( )\` | Group, to work something out first |`,
      rules:
        "Multiplying and dividing come before adding and subtracting, as usual. Division can give a decimal (`7 / 2` is `3.5`), and a remainder takes the sign of the number you divide by, so `-1 % 3` is `2`. Dividing by zero, or anything that is not a number, leaves the reference exactly as written. A number can also be written in scientific notation: `1e3` is `1000` and `2.5e-7` is `0.00000025`. A result that is very small or very large comes out that way too (`1 / 10000000` gives `1e-7`), and any operation that reads a number accept it.",
      rounding:
        "A division rarely lands on a whole number, and a command usually wants one. `round`, `floor` and `ceil` turn the value coming down the chain into a whole number: to the nearest one, always down, or always up.",
      roundingDemoHint:
        "Picking the right one matters. Below, photos are sorted into folders of 400. 1250 photos fill 3.125 folders, and `ceil` rounds that up to 4: with only 3, the last 50 photos would have nowhere to go. Change the number of photos and watch the folder count follow.",
      roundingTable: `| Operation | \`2.5\` | \`-2.5\` | \`3.14159\` |
| --- | --- | --- | --- |
| \`round\` | 3 | -3 | 3 |
| \`floor\` | 2 | -3 | 3 |
| \`ceil\` | 3 | -2 | 4 |
| \`round(2)\` | 2.5 | -2.5 | 3.14 |
| \`ceil(2)\` | 2.5 | -2.5 | 3.15 |`,
      roundingRules:
        "The number in parentheses is how many decimals to keep, `0` when left out, and a negative one rounds to tens, hundreds and so on. A value that is not a number, such as `api` or `1 + 2`, leaves the reference exactly as written.",
    },
    variableBoolean: {
      intro:
        "A boolean operation does not change a value, it **asks a question about it** and answers with `true` or `false`. These are the questions:",
      table: `| Operation | Description |
| --- | --- |
| \`isdigit\` | Every character is a digit |
| \`isnumeric\` | Every character is a number, digits included |
| \`isalpha\` | Every character is a letter |
| \`isalnum\` | Every character is a letter or a digit |
| \`isspace\` | Every character is a space, a tab or a line break |
| \`isascii\` | Nothing needs an accent or a non-Latin script |
| \`isupper\` | There are letters, and none of them are lower case |
| \`islower\` | There are letters, and none of them are upper case |
| \`istitle\` | Every word starts with a capital |
| \`isempty\` | Nothing is left at all |`,
      matching:
        "Three more take what to look for, in parentheses. List **several separated by** `;` and the answer is true as soon as one of them matches:",
      matchTable: `| Operation | Description |
| --- | --- |
| \`startswith(a; b)\` | The value starts with \`a\` or with \`b\` |
| \`endswith(a; b)\` | The value ends with \`a\` or with \`b\` |
| \`contains(a; b)\` | \`a\` or \`b\` appears somewhere in the value |`,
      demoHint:
        "Below, put a letter in the port or change the extension, and watch the answers flip:",
      empty:
        "Each of these needs at least one character to look at, so they all answer `false` for an empty value. That is what `isempty` is for. It works on a variable you left blank (`{PATH|isempty}`) and on what an earlier operation produced (`{PATH|strip(/tmp/)|isempty}`). A blank variable with nothing to say about it, like a plain `{PATH}`, still stays as written so you can see it needs filling in.",
    },
    variableLogic: {
      table: `| Operation | Description |
| --- | --- |
| \`AND(a; b; c)\` | True when every answer is true |
| \`OR(a; b; c)\` | True when at least one answer is true |
| \`XOR(a; b; c)\` | True when an odd number of them are true, so exactly one of a pair |
| \`NOT(a)\` | True when \`a\` is false |`,
      compare: "Three more compare two texts and answer with the result:",
      compareTable: `| Operation | Description |
| --- | --- |
| \`EQUALS(a; b)\` | True when the two texts are identical |
| \`NOTEQUALS(a; b)\` | True when they differ |
| \`EQUALSIGNORECASE(a; b)\` | True ignoring capitals, so \`PROD\` and \`prod\` count as the same |`,
      negation:
        "`NOT` is not the only way to flip an answer. A `!` right before any of these keywords does the same to whatever the call returns, so `{|!AND(a; b)}` and `{|NOT({|AND(a; b)})}` say the same thing with one reference instead of two.",
      demoHint:
        "Below, both checks have to pass \u2014 switch the branch, or put a letter in the port, and the line turns to `false`:",
      booleans:
        "Anywhere an answer is expected you can write one yourself: `true`, `false`, `1` and `0` are accepted, in any mix of capitals. Anything else is not an answer, so the reference stays on screen exactly as you typed it, which is how you spot the mistake.",
    },
    variableConditional: {
      intro:
        "`IF` is where the two sections above pay off: it reads an answer and gives back **one of two texts**, so a command can change shape on its own. It is written `IF(condition; then; else)`:",
      table: `| Part | Description |
| --- | --- |
| \`condition\` | An answer, usually a question asked with the operations above |
| \`then\` | The text used when the condition is true |
| \`else\` | The text used when it is false. Leave it out for nothing at all |`,
      demoHint:
        "Below, change `LEVEL` to make the first flag come and go, and put a letter in `RETRIES` to make the second one disappear:",
      partialBranch:
        "A branch is handed back as you wrote it, so a reference inside it that does not resolve is marked in red and the rest of the branch still resolves. The branch nobody took is never read at all, so a broken reference parked there costs nothing. The condition is the one part that must resolve: without an answer there is nothing to choose with, so the whole reference stays as written.",
    },
    tracingNestedValues: {
      intro: (from) =>
        `Hover any highlighted text in a resolved command and its tooltip tells you where that text came from. A plain reference gives a short answer, but once blanks and operations mix, the answer grows into a small tree. Every tree, however big, is made of these few pieces:

| Piece | Meaning |
| --- | --- |
| \`A -> B\` | B was read inside A |
| \`A;b\` | Through A's blank b, filled or left to its default |
| **${from}** | What an operation read |
| A comma | Things read side by side |
| \`A\\|op\` | Through an operation on A: one of its arguments, or the branch IF handed on |
| \`\\|op\` | An unnamed reference, like \`{\\|calc(...)}\` |
| An indented **${from}** | What the row above it read |

Each step below shows one piece with a small example of its own. Hover the highlighted text in its command to see it.`,
      arrow:
        "**1. The arrow.** HOME\\_DIR is built from USER. Hover ada in the command: the tooltip reads `HOME_DIR -> USER`, so the command read HOME\\_DIR, and USER was read inside it. Hover /home/ and it is just `HOME_DIR`, which wrote that part itself.",
      blank:
        "**2. Blanks.** DUMP has a blank, name, and the command fills it with DB. Hover shop: `DUMP;name -> DB`, the text went through DUMP's blank name, which DB filled. Now delete `;name={DB}` from the command and hover all: it reads just `DUMP;name`, because the blank's own default wrote it.",
      operation: (from) =>
        `**3. Operations.** An operation turns what it read into one new piece, so the tooltip splits in two: the first line names the reference and its operations, and the line starting with **${from}** lists what they read. Hover ada\\_lovelace: \`FULL_NAME|snakecase\`, then \`FIRST, LAST\`, two variables read side by side.`,
      argument:
        "**4. Arguments.** Text can also reach an operation through one of its arguments. Hover the address: below the first line, `URL|replace -> STAGE` says STAGE came in through an argument of the replace on URL. Change STAGE and watch the address follow.",
      unnamed:
        "**5. Unnamed references.** A reference with no variable has no name to show, so the tooltip names it by its operation alone, starting with the bar. Hover 9: `|calc({CORES} + 1)`, and below it `|calc -> CORES`, the variable its argument read.",
      nested: (from) =>
        `**6. Nested operations.** Database names can't hold dashes, so the command swaps them for underscores in SLUG, which is SITE in kebab case. Hover acme\\_store: below the first line, \`SITE|kebabcase\` is the operation inside SLUG, and the indented **${from}** under it lists what that operation read: CLIENT.`,
    },
    multilineReferences: {
      intro:
        "References often get too long to read on a single line. You can spread them over as many lines as you like instead: the spaces and line breaks around each part are ignored, so the layout is yours to choose.",
    },
    escapingBraces: {
      intro:
        "Prefix a reference with a backslash (`\\`) to output it literally instead of resolving it.",
      menu: (escapeLabel, unescapeLabel) =>
        `You do not have to type the backslash yourself. Put the caret inside a reference (or select one or more of them), right-click it and pick **${escapeLabel}**. Every reference it covers gets a backslash, including the ones nested inside another. A backslash left against the closing brace is dropped. On an escaped reference, **${unescapeLabel}** removes the backslashes again. Each option only shows up when there is something for it to change.`,
      tryHint:
        "Try deleting the backslash in the command below and watch the literal braces turn into an active reference:",
      scope:
        "Escaping applies wherever a reference does: in a command block, in a variable's value, and in the text a filled blank produces. A value is read again by whatever references it, so a backslash written there stays in the value, and the command that finally renders it is the one that drops it.",
    },
    secretVariables: {
      intro: (actionsLabel, maskLabel) =>
        `Open a variable's **${actionsLabel}** menu and choose **${maskLabel}** to mark it as **secret**. An **eye icon** then appears on the row you can click to reveal it again.`,
      copyNote:
        "The mask follows the value wherever it ends up. It is purely visual: the **Copy** button always puts the **real** value on your clipboard, so your commands keep working. Try it below, and click the eye icon to reveal the value.",
    },
    secretEncryption: {
      intro:
        "Masking hides a value on screen. Encryption protects it wherever it's stored: on disk, in an exported `.json`, in a linked cloud file. Each runbook has its own passphrase; unlocking one says nothing about another.",
      passphrase: (createLabel) =>
        `Mark your first secret and CommandPad asks for a passphrase via **${createLabel}**. It never leaves your device or gets stored: CommandPad turns it into a key, uses that key for the session, then forgets both when you close the tab. Lose it and there's no recovering it, so declining just leaves the value plaintext, like before.`,
      covered:
        "Only secret values are encrypted; everything else stays plain text, so an exported runbook is still readable and diffable. On disk a secret looks like `cpv1.<salt>.<iv>.<ciphertext>`: a label plus everything needed to decrypt it except your passphrase, which is why the file opens on any machine that has it.",
      unlocking:
        "Reopening the tab locks every runbook again, and none asks for its passphrase on its own: locked secrets stay encrypted until you unlock them. A shield by a runbook's name shows its state: green and closed when unlocked, plain when locked, crossed out when nothing protects it. Click it to unlock, or to set a passphrase. Copying a command from a locked runbook still works, but its secrets come out as ciphertext, so the copy warns you how many values are still encrypted. Click that warning to unlock the runbook right there, then copy again.",
      importing: (skipAllLabel) =>
        `Importing a \`.json\` that holds secrets is the same story, with one shortcut: if any runbook you already unlocked this session uses the passphrase that file was encrypted with, it opens without asking you for it again. When several locked runbooks arrive together (a zip, a batch of files, a cloud import), each prompt says how many are still waiting, and **${skipAllLabel}** leaves the rest encrypted.`,
      changing: (changeLabel) =>
        `Click an unlocked shield to open **${changeLabel}**: enter the current passphrase, then the new one twice. Every secret in that runbook, including its copy in a linked cloud file, is re-encrypted on the spot. Other runbooks and past exports keep the old passphrase.`,
      markdownWarning:
        "Markdown and plain-text exports encrypt a secret's value too, so a command that references one bakes in ciphertext instead of the real value and isn't directly runnable as exported.",
    },
    blocks: {
      intro: (blockActionsLabel) =>
        `Blocks are the main content of a runbook. Hover over any block to reveal its controls: grab the handle on the left to drag it into a new spot, or open the **${blockActionsLabel}** menu on the right to insert a new block above or below it, duplicate it, or delete it. Every block has a minimum width that keeps it from shrinking into something unreadable.`,
      info: (infoLabel) =>
        `Pick **${infoLabel}** in that menu to see what a block holds, worked out the moment you ask. A value that is zero, empty or can't be worked out right now shows a dash, except the counts of problems, where 0 is the good news. Click a count of references to list each block or variable behind it, then click a number to jump there. Click anywhere else or press **Escape** to close it.`,
    },
    commandBlock: {
      intro:
        "It's a block that holds a command you want to keep at hand. It has two parts:",
      parts: `* **Preview** (always visible): the command exactly as it will be copied. Click its **Copy** button to send it to your clipboard. This button is disabled if the command is empty.
* **Editor** (collapsible): where you write the command. Use the chevron button to hide it when you only need the preview.`,
      multiline:
        "Commands can span several lines, and the editor can scroll sideways when a line gets very long. The left margin marks the first line with `$` and numbers the rest.",
      editorFeatures:
        "The editor is a full code editor. `Ctrl+F` finds text, `Alt+Up` and `Alt+Down` move a line, `Ctrl+Shift+K` deletes one, `Alt+Click` adds another cursor, etc.",
      language: (languages, commandPad) =>
        `The selector between the preview and the editor picks the language the editor highlights the command as: ${languages}. The choice never changes what the command *is*: it is copied and resolved exactly the same way in every language.\n\n**${commandPad}**, the default, is the only one that colors the variables, placeholders and operations you reference. The rest of the text stays plain, except for matching brackets.`,
      longCommands: (showMoreLines) =>
        `A very long command does not stretch the block forever. Once a part passes its height limit it stops there and fades out, with a **${showMoreLines}** control underneath. Click it to reveal the rest, and click it again to fold it back. The preview and the editor are capped separately, so you can open one without opening the other.`,
      variablesTeaser:
        "Command blocks become far more useful with **variables**, which fill in the parts of a command that change. They are explained a little further ahead, in their own section.",
    },
    noteBlock: {
      intro:
        "It's a free-form text block. Notes grow wider and taller as you type.",
      copy: (copyNoteLabel) =>
        `To grab a note's text as written open its block actions menu and pick **${copyNoteLabel}**.`,
      styles: (heading, subheading, body) =>
        `Three text styles are selectable on hover: **${heading}** (large, bold), **${subheading}** (medium, accented), and **${body}** (the default prose).`,
      markdown: "Notes support markdown formatting:",
      markdownTable: `| Syntax | Result |
| --- | --- |
| \\**bold-text\\** | **bold-text** |
| \\_italic-text\\_ | _italic-text_ |
| \\~struck-text\\~ | ~struck-text~ |
| \\\`code-text\\\` | \`code-text\` |
| \\[labelled-link](\\https://example.com) | [labelled-link](https://example.com) |`,
      escapes:
        "Put a backslash (`\\`) in front of a markdown mark to show it literally instead of applying it: typing `\\**text\\**` leaves the asterisks visible instead of making the text bold. Escape both ends of the mark, one at a time, and note that nothing is escaped inside `code`, where the backslash is already part of the content.",
      spellcheck: (spellcheckLabel) =>
        `Notes can be spell checked as you write them. **Right-click** anywhere in the runbook content and toggle **${spellcheckLabel}** in the menu.`,
      tables:
        "Notes also support [GitHub-flavored markdown tables](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/organizing-information-with-tables): cells separated by `|` bars, with a row of dashes under the header. Click the note below to see the raw syntax.",
      lists:
        "Lists work the same way: start a line with `*` or `-` for a bullet, or with a number and a dot for a numbered step. Indent a line to nest it under the item above it: Tab indents every selected line and Shift+Tab removes one level. Every item is one line long, so the list ends at the first line that does not start with a marker.",
      noNesting:
        "Styles do not combine: for example, bold and italics cannot be mixed on the same words. Whichever style starts first wins.",
      links:
        "Bare URLs are detected automatically and become clickable links. To open a link, hold `Ctrl` and click it, or hover it and click **Follow link** in its tooltip.",
      wrapKeys:
        "Select text in a note or in a variable section name and a formatting toolbar appears above it, with bold, italics, strikethrough, inline code, and numbered or bulleted lists, plus a button at the end that clears every style from the selection. Hover a button to see its shortcut. A button is highlighted when the selection already has that style, and clicking it removes the style; it is disabled when the selection only partly covers styled text, since styles don't combine. With several lines selected, each line gets its own style. Typing any parenthesis character (**(**, **[**, or **{**) or quote (**\"** or **'**) wraps it in that pair.",
      folding: (heading, subheading) =>
        `Long runbooks are easier to read when you can hide the parts you don't need. A **${heading}** or **${subheading}** with blocks under it gets a chevron beside it: click it to fold those blocks away, and click it again to bring them back. While folded, the heading says how many blocks it hides. Try it below:`,
      foldingExtent:
        "A heading folds everything up to the next heading, including its subheadings. A subheading folds up to the next subheading or heading. A divider right before the next heading stays visible, so it keeps separating the two sections.",
      foldingSubheadings: (collapseLabel) =>
        `To fold every subheading under a heading at once, open the heading's block actions menu and pick **${collapseLabel}**.`,
      pinnedHeadings:
        "In the workspace, the heading and subheading you are reading stay at the top of the tab while you scroll through their blocks. Click the chevron there to fold the section without scrolling back up, or click the text to go back to where it starts.",
      foldDemoHeading: "Back up a file",
      foldDemoSubheading: "Check the copy",
      foldDemoNext: "Restore the file",
    },
    imageBlock: {
      intro:
        "It's a block that holds a picture: the architecture diagram, a screenshot of the screen you are supposed to be looking at, the dashboard panel that says the deploy worked, etc.",
      ways: (
        chooseLabel,
      ) => `* **Drop it in**: drag an image file from your desktop straight onto the block.
* **Paste it**: click the block and press \`Ctrl+V\` with an image, or an image address, on your clipboard.
* **Pick it**: press **${chooseLabel}** to open your file browser.
* **Link it**: type or paste an \`http\` or \`https\` address into the box at the bottom of the block.`,
      attachedVsLinked: (limit) =>
        `An attached image has to stay under **${limit}**. A linked image will only show while it stays hosted online.`,
      sizing:
        "A picture is shown at its own size, but never below a readable minimum and never beyond what the block allows: a tiny image is scaled up, a huge one is scaled down, and neither is ever stretched out of shape.",
      slideshow:
        "When a runbook holds more than one image, full screen becomes a slideshow: the arrows parked at the left and right edges of the screen, or the `Left` and `Right` arrow keys, move you through every image in the runbook in the order they appear, and the counter tells you where you are. The strip of thumbnails along the bottom shows them all at once: click one to jump straight to it, and scroll the strip with the mouse wheel when it holds more than fit. The page follows along, parking each image at the top of the screen, so closing full screen leaves you right on the last one you looked at.",
      demoHint: (viewFullscreen, download, replace, remove) =>
        `Hover over an image to reveal its controls: **${viewFullscreen}** opens it over a dimmed page, and its actions menu holds **${download}**, which saves the picture to your computer, **${replace}**, which swaps the picture without touching the block, and **${remove}**, which empties it back to the drop area.`,
    },
    dividerBlock: {
      intro:
        "Nothing more than a visual separator. It stretches to match the width of the widest block, which makes it perfect for splitting a runbook into sections.",
      demoNote: "Type here and watch how the divider grows or shrinks.",
    },
    runbookBlock: {
      teaser: (embeddingSection, tabsSection) =>
        `There is one more block: the runbook block, which shows a whole other runbook inside this one. It's made of nearly everything else in CommandPad (variables, tabs, your runbook library), so it gets its own section, **${embeddingSection}**, right after **${tabsSection}**. Keep going in order. By the time you get there you'll have used every piece it's built from, and its demo will explain itself.`,
      intro:
        "A runbook block shows another runbook inside this one. Write a procedure you repeat in several places once, such as a deploy or a backup, and embed it wherever it's needed. To pick the runbook, use the box in the block's header: it lists your library one folder at a time. Picking a folder opens it, `..` goes back up a level, and picking a runbook embeds it and writes its path which follows the runbook when you rename or move it. You can also type or paste a path, or just a runbook's label, wherever it lives.",
      demoHint: (showVariables) =>
        `The first tab is a release runbook that embeds the deploy runbook from the second tab. Press **${showVariables}** in the block's header, change \`ENV\` from \`prod\` to \`dev\` and switch back: the embedded commands follow. Then edit a command in the deploy tab and come back to the first one. The change is already there.`,
      overrides:
        "A value you set on the block is an override. It belongs to this block and never changes the embedded runbook, so each runbook that embeds it only states what differs. It can reference this runbook's own variables or the embedded runbook's, and the arrow beside it drops it again. While you type a reference, the suggestions list this runbook's variables first and the embedded ones after them, and the selected one names the runbook it comes from.",
      readOnly: (open) =>
        `Embedded blocks are read-only: you can copy a command or view an image, but not edit them. To change the runbook itself, press **${open}**. Every runbook that embeds it picks up the edit, and renaming it doesn't break the link.`,
      folding:
        "Headings inside an embedded runbook fold just like your own, and so do its variable sections. That folding is only yours: it starts from how the runbook was saved and never changes it.",
      cloud: (local, signIn, refresh) =>
        `The runbook can also live in the cloud. Switch **${local}** to a provider and type the file's path, such as \`ops/deploy.json\`. Once you're signed in, the box suggests what's in the folder typed so far: picking a folder opens it, \`..\` goes back up a level, and picking a file loads it. Press \`Ctrl+Space\` to list the folder again. Embedding it reads the file, it doesn't import it, and **${refresh}** reads it again. While you're signed out, the block waits for you to press **${signIn}**.`,
      secrets: (unlock) =>
        `If the embedded runbook has encrypted secrets, press the warning shield in its header (**${unlock}**) and enter its passphrase. Once per session is enough.`,
      limits:
        "Embeds can nest a few levels deep, and a runbook that would end up embedding itself is shown only once. Markdown and text exports write the embedded blocks in place, with your overrides applied.",
      demoDeployTitle: "Deploy the API",
      demoReleaseTitle: "Release 2.4",
    },
    multiSelect: {
      intro:
        "Hold `Shift` and click blocks to build a selection. You can also hold `Shift` and drag the mouse across blocks to lasso-select them. Lassoing already-selected blocks deselects them.",
      menuAction: (selectLabel) =>
        `Without the keyboard, pick **${selectLabel}** in a block's actions menu to add it to the selection, and pick it again to drop it.`,
      actions: `* **Drag** any selected block's handle to move all selected blocks together, preserving relative order.
* **Duplicate**: \`Ctrl+D\` duplicates the entire group, inserted after the last selected block.
* **Delete**: \`Del\` deletes the entire group.`,
      clear:
        "Press `Escape` or click outside block controls to clear the selection.",
    },
    readMode: {
      intro: (readLabel) =>
        `Read mode locks editing, not navigation. Click **${readLabel}** at the end of the header to enter it:`,
      rules: `* All command editors collapse and cannot be expanded.
* Block and note text cannot be edited.
* Block structure cannot be changed (no adding, deleting, or reordering).
* Variable values can still be changed.
* Runbooks can still be opened.
* Library folders can still be downloaded as a zip.
* Links can be opened with a direct click.
* Images open full screen with a click.`,
      persisted:
        "This mode is part of your saved preferences, so reloading the app keeps you in read mode.",
      exit: (editLabel, shortcut) =>
        `Click **${editLabel}** to return to edit mode, or press \`${shortcut}\` to switch either way.`,
    },
    export: {
      intro: (fileLabel, exportLabel, shortcut) =>
        `Pick **${exportLabel}** in the **${fileLabel}** menu, or press \`${shortcut}\`, to open the format picker.`,
      formats: `* **JSON**: the full workspace (variables and blocks). Can be re-imported.
* **Markdown**: a human-readable \`.md\` file with headings, subheadings, dividers, resolved commands, and images.
* **Plain text**: the same content as Markdown, saved as \`.txt\`.`,
      saveDialog:
        "A native OS save dialog opens on supported browsers so you can choose the filename and folder. On other browsers the file downloads directly.",
      copyMarkdown: (copyMarkdownLabel) =>
        `You can also right-click anywhere inside a runbook and choose **${copyMarkdownLabel}** to skip the export process entirely. This option lets you copy a runbook's content ready to paste into a chat, a ticket, or a document.`,
    },
    cloudExport: {
      intro: (exportLabel, importLabel) =>
        `**${exportLabel}** and **${importLabel}** can go straight to OneDrive or Google Drive, not just this device. The dialog reopens with the destination and format you used last time already selected.`,
      switchProvider:
        "While you are browsing the cloud, the provider name in the dialog title is a **picker**: click it to switch providers.",
      overwrite:
        "If the destination folder already holds a file with the same name, the export stops and asks you to confirm before replacing it.",
    },
    cloudLinkedSync: {
      intro: (shortcut) =>
        `A runbook you import from the cloud stays **linked** to the file it came from. Your edits are kept in the browser as you type and reach the cloud file only when you save: press \`${shortcut}\` or click the **cloud icon** next to the runbook. That way, people working on the same file never see each other's half typed changes. Exporting a runbook as **JSON** links it the same way.`,
      localSave: (shortcut) =>
        `A runbook that isn't linked is always saved in the browser, so \`${shortcut}\` only confirms there is nothing left to save.`,
      syncBadge: (runbooksTitle) =>
        `The cloud icon next to a linked runbook in the **${runbooksTitle}** list shows where it stands: a check when the cloud file is current, an arrow pointing up when there are unsaved changes, a spinner while saving, and a crossed out cloud when you're signed out. Click it to save, sign in or retry.`,
      conflicts: (keepMine) =>
        `Saving reads the cloud file first. If nobody else saved it since you last did, your changes are written. If only the cloud copy changed, it is brought down instead. If both changed, a **side by side comparison** opens with the cloud copy on the left and yours on the right. Edit your side to keep what you want from both (the arrow beside a change copies the cloud's version of it), then click **${keepMine}**, or keep the cloud version and drop yours.`,
      stopSyncing: (stopSyncingLabel) =>
        `**${stopSyncingLabel}** (in the runbook's three dots menu) breaks the link without touching either copy.`,
    },
    cloudFileManagement: {
      folders:
        "Cloud runbooks can live in folders: click one to open it, click a file to import it. The **arrow** buttons and the path above the list move between folders you've visited. Exporting picks a destination the same way, with a **new folder** button.",
      search:
        "The **search bar** looks through the entire **CommandPad** folder, not just the one you have open, and shows each result's folder path.",
      actions: (rename, edit, duplicate, download, deleteLabel) =>
        `A row's **three dots** menu holds **${rename}**, **${edit}**, **${duplicate}**, **${download}**, and **${deleteLabel}**.`,
      multiSelect:
        "Rows select like files in a file explorer. Click a row to select it, click the **circle** on its left to add or drop it from the selection, `Ctrl`+click to do the same anywhere on the row, and `Shift`+click to take everything between the last row you clicked and this one. The circle in the header adds or drops the rows currently listed, and clicking the empty space below the rows clears the selection.",
      bulkActions:
        "With two or more rows selected, a menu action applies to the whole selection, and importing, duplicating, downloading or deleting that many items asks you to confirm first, listing exactly what it is about to touch. A single row still acts on one click.",
      editFile:
        "**Edit** opens the file's raw JSON in place, so a quick fix doesn't require importing, changing, and re-exporting it. It has to stay valid JSON to save.",
      recycleBin:
        "A deleted file or folder isn't gone for good: cloud providers move it to a _Recycle Bin_ first.",
    },
    aiAgent: {
      intro:
        "A runbook is plain JSON, so an AI assistant can write one for you. Copy the prompt below and give it to your assistant as a standing instruction. From then on you describe the task and paste the JSON it answers with.",
      promptLanguage:
        "The prompt is a specification, so it stays in English. You can still talk to your assistant, and have it write the runbook itself, in whatever language you prefer.",
      updates:
        "It grows with the app: every new block type, field and operation lands in it too, so copy it again after an update. And read what your agent writes before you run it, exactly as you would a script somebody sent you.",
    },
    settings: {
      intro: (fileLabel, settingsLabel, shortcut) =>
        `The settings gather the preferences that apply to the whole app. Open them with **${settingsLabel}** in the **${fileLabel}** menu, or press \`${shortcut}\`. A change applies at once and is remembered in this browser.`,
      categories: (
        appearanceLabel,
        editorLabel,
        keyboardLabel,
        workspaceLabel,
        resetAllLabel,
        resetLabel,
      ) =>
        `Pick a category on the left:
* **${appearanceLabel}**: the light or dark theme, or the one your device uses, and the interface language.
* **${editorLabel}**: the language a new command or variable starts in, how wide a tab is, the ${COMMAND_PROMPT_PREFIX} prompt in a command's editor, how many lines a long command shows before it folds, how many headings stay pinned at the top, how a variable row splits between key and value, spell check in notes, and the minimap and the side it sits on.
* **${keyboardLabel}**: every shortcut, searchable. Click a shortcut, press the new keys, then \`Enter\` or the check mark beside them to keep them, or \`Escape\` or the cross to cancel. If another action already uses those keys, the app says which, and accepting moves them over. Each row's menu also removes a shortcut or puts back its default, and **${resetAllLabel}** restores every default.
* **${workspaceLabel}**: how many recently opened runbooks quick open lists first. **${resetLabel}** wipes every tab, runbook, variable and preference from this browser. It cannot be undone, so the app always asks you to confirm first.`,
    },
    keyboardShortcuts: {
      intro: (binding, keyboardLabel) =>
        `Every shortcut available in the app, as you have them set: change any of them in the settings, under **${keyboardLabel}**. Each action in the command list also runs by name, including those with no shortcut yet, like switching the theme: press \`${binding}\` and pick one.`,
    },
    qa: {
      intro: "Quick answers to the questions that come up most often.",
      items: [
        {
          question: "Where is my data stored?",
          answer:
            "Everything lives in your browser: preferences and tab metadata in **localStorage** and runbook content in **IndexedDB**. Nothing is sent to any server.",
        },
        {
          question: "How do I back up a runbook or move it to another machine?",
          answer:
            "Export it as **JSON** and import the file on the other machine, or export it straight to OneDrive or Google Drive and import it from there on the other machine. The JSON export contains the full workspace (variables and blocks) and can always be re-imported.",
        },
        {
          question: "What exactly does Reset Workspace delete?",
          answer:
            "All of it: every tab, every runbook in the library, every variable, and every preference. It is a full wipe of the app's local storage and it cannot be undone, so export anything you want to save first.",
        },
        {
          question: "Why is part of my command highlighted in red?",
          answer:
            "That part is an unresolved reference: no variable with that key exists (keys are case-sensitive), or a `{;name}` placeholder was not given a value.",
        },
        {
          question: "Are secret variables encrypted?",
          answer:
            "Only if you set a passphrase for that runbook, from its shield icon in the library. Marking a variable secret always masks it on screen; without a passphrase the value is still stored in plain text.",
        },
        {
          question:
            "Why does export download directly instead of asking where to save?",
          answer:
            "The native save dialog uses the File System Access API, which is available in Chromium-based browsers (Chrome, Edge, Brave). Browsers without it fall back to a direct download.",
        },
        {
          question: "Can I add another language to the UI?",
          answer:
            "Yes, via a contribution to the project. Each language is a single catalog file, so adding one is just a data change.",
        },
      ],
    },
  },
};
