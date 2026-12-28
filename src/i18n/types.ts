import type { DocsSectionId } from "@/common/constants/docs";
import type {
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
import type { KeyBinding } from "@/common/keybindings";
import type { OperationName } from "@/common/variableSyntax";

// Supported UI languages
export const Language = {
  EN: "en",
  ES: "es",
} as const;
export type Language = (typeof Language)[keyof typeof Language];

export const LANGUAGE_ORDER: readonly Language[] = [Language.EN, Language.ES];

export const LANGUAGE_LABELS: Record<Language, string> = {
  [Language.EN]: "EN",
  [Language.ES]: "ES",
};

export const LANGUAGE_NAMES: Record<Language, string> = {
  [Language.EN]: "English",
  [Language.ES]: "Español",
};

/** What an operation does, and what each of its arguments is for. */
export interface OperationText {
  description: string;
  arguments: readonly string[];
}

interface LegalSectionMessage {
  heading: string;
  paragraphs: string[];
  bullets?: string;
}

export interface LegalPageMessages {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSectionMessage[];
}

// The full translation catalog
export interface Messages {
  common: {
    loading: string;
    cancel: string;
    close: string;
    back: string;
    ok: string;
    create: string;
    save: string;
    dragToReorder: string;
    clearSearch: string;
    noMatches: string;
    untitledTab: string;
    untitledRunbook: string;
    showDescription: string;
    hideDescription: string;
    expandSection: string;
    collapseSection: string;
    withShortcut: (label: string, shortcut: string) => string;
  };
  header: {
    reloadTitle: string;
    mode: string;
    modes: Record<AppMode, string>;
    switchMode: Record<AppMode, string>;
    switchToDark: string;
    switchToLight: string;
    changeLanguage: string;
  };
  menuBar: {
    title: string;
    menus: Record<AppMenu, string>;
    openRunbook: string;
    searchRunbooks: string;
    openRecent: string;
    import: string;
    pasteRunbook: string;
    export: string;
    insertBlock: string;
    insertVariable: string;
    duplicateSelection: string;
    deleteSelection: string;
    selectAll: string;
    invertSelection: string;
    clearSelection: string;
    commandPalette: string;
    views: Record<RunbookView, string>;
    toggleFolding: string;
    sidebar: string;
    show: string;
    moveLeft: string;
    moveRight: string;
    readMode: string;
  };
  panel: {
    names: Record<PanelId, string>;
    expand: (name: string) => string;
    collapse: (name: string) => string;
    moveLeft: (name: string) => string;
    moveRight: (name: string) => string;
    doubleClickExpand: string;
    dragResizeCollapse: string;
  };
  contextMenu: {
    copyMarkdown: string;
    collapseHeadings: string;
    expandHeadings: string;
    collapseSections: string;
    expandSections: string;
    minimap: string;
    moveMinimapLeft: string;
    moveMinimapRight: string;
    spellcheck: string;
  };
  runbooks: {
    title: string;
    show: string;
    searchPlaceholder: string;
    recentlyOpened: string;
    empty: string;
    import: string;
    importTitle: string;
    importOptions: string;
    importZip: string;
    pasteTitle: string;
    actions: string;
    duplicate: string;
    deleteRunbook: string;
    dropToImport: string;
    clearLibraryTitle: string;
    stopSyncing: string;
    rename: string;
    resetName: string;
    copyPath: string;
    newFolder: string;
    newRunbook: string;
    new: string;
    newFolderItem: string;
    newRunbookItem: string;
    folderName: string;
    folderActions: string;
    sortContents: Record<SortDirection, string>;
    collapseAll: string;
    expandAll: string;
    downloadZip: string;
    duplicateFolder: string;
    deleteFolder: string;
    syncStatus: Record<
      RunbookSyncStatus,
      (provider: string, shortcut: string) => string
    >;
    secretStatus: Record<VaultStatus, string>;
  };
  librarySearch: {
    title: string;
    show: string;
    placeholder: string;
    emptyTitle: string;
    emptyHint: string;
    matchCase: string;
    wholeWord: string;
    regex: string;
    invalidRegex: string;
    summary: (matches: number, runbooks: number) => string;
    noResults: string;
    truncated: (limit: number) => string;
    matchCount: (count: number) => string;
  };
  operations: {
    values: Record<OperationValue, string>;
    arguments: Record<OperationArgument, string>;
    accepts: (value: string) => string;
    acceptsNothing: string;
    returns: (value: string) => string;
    description: string;
    example: string;
    showDetails: string;
    hideDetails: string;
    moreAbout: (operation: string) => string;
    help: Record<OperationName, OperationText>;
  };
  variables: {
    title: string;
    searchPlaceholder: string;
    empty: string;
    emptyTitle: string;
    emptyHint: string;
    newTitle: string;
    openEditorTitle: string;
    keyPlaceholder: string;
    valuePlaceholder: string;
    emptyValue: string;
    reveal: (count: number) => string;
    mask: (count: number) => string;
    enumLabel: string;
    newEnumTitle: string;
    variableInfo: string;
    enumInfo: string;
    sectionInfo: string;
    optionPlaceholder: string;
    noOptions: string;
    searchOptionsPlaceholder: string;
    addOptionPlaceholder: string;
    addOption: string;
    optionActions: string;
    editOption: string;
    duplicateOption: string;
    copyOption: string;
    moveOptionToTop: string;
    moveOptionToBottom: string;
    removeOption: string;
    sortOptions: Record<SortDirection, string>;
    removeOtherOptions: string;
    actions: string;
    duplicate: (count: number) => string;
    renameCase: string;
    clearValues: (count: number) => string;
    inlineReferences: (count: number) => string;
    remove: (count: number) => string;
    selected: (count: number) => string;
    dragResizeSplit: string;
    unusedTitle: (key: string) => string;
    variableTitle: string;
    enumTitle: string;
    sectionTitle: string;
    newRowLabel: string;
    variableLabel: string;
    sectionLabel: string;
    moveToNewSection: (count: number) => string;
    sectionPlaceholder: string;
    sectionActions: string;
    selectRow: Record<VariableEntryKind, string>;
    deselectRow: Record<VariableEntryKind, string>;
    duplicateSection: (count: number) => string;
    removeSection: (count: number) => string;
    duplicateItems: string;
    removeItems: string;
    insertAbove: string;
    insertBelow: string;
    sectionsSelected: (count: number) => string;
    itemsSelected: (count: number) => string;
    sectionCount: (count: number) => string;
  };
  tabs: {
    newTab: string;
    closeTab: string;
    close: string;
    closeOthers: string;
    closeAll: string;
    closeUnresolvedTab: string;
    unresolvedSummary: (problems: number, blocks: number) => string;
    unresolvedProblems: (problems: number) => string;
    unresolvedCause: Record<UnresolvedCause, string>;
    unresolvedIn: (blocks: number) => string;
    unresolvedBlock: (number: number, type: string) => string;
    defineVariable: string;
    defineVariableTitle: (key: string) => string;
  };
  source: {
    openSource: string;
    openPreview: string;
    invalid: string;
  };
  blocks: {
    newBlockLabel: string;
    typeLabel: Record<BlockType, string>;
    typeTitle: (label: string) => string;
    typeInfo: Record<BlockType, string>;
    actions: string;
    insertAbove: string;
    insertBelow: string;
    select: string;
    deselect: string;
    copyNote: string;
    collapseSubheadings: string;
    expandSubheadings: string;
    duplicate: (count: number) => string;
    delete: (count: number) => string;
    selected: (count: number) => string;
    emptyTitle: string;
    emptyHint: string;
  };
  info: {
    action: string;
    properties: string;
    runbookTitle: string;
    folderTitle: string;
    manualName: string;
    derivedName: string;
    vaultState: Record<VaultStatus, string>;
    syncState: Record<RunbookSyncStatus, string>;
    blockTitle: (type: string) => string;
    variableTitle: string;
    enumTitle: string;
    sectionTitle: string;
    position: (index: number, total: number) => string;
    usedBy: (blocks: number, variables: number) => string;
    unused: string;
    variablesIn: (variables: number) => string;
    variableLink: (number: number, key: string) => string;
    undefinedKey: string;
    seeMore: string;
    seeLess: string;
    yes: string;
    no: string;
    readingTime: (minutes: string) => string;
    attached: string;
    linked: string;
    library: string;
    visibleValue: string;
    maskedValue: string;
    embedStatus: Record<EmbeddedRunbookStatus, string>;
    embedNoSource: string;
    embedCircular: string;
    embedTooDeep: string;
    embedLocked: string;
    sections: {
      overview: string;
      file: string;
      reading: string;
      size: string;
      variables: string;
      text: string;
      content: string;
      dimensions: string;
      details: string;
      overrides: string;
      value: string;
      references: string;
      options: string;
      breakdown: string;
      status: string;
      cloud: string;
    };
    columns: {
      editor: string;
      preview: string;
    };
    rows: {
      visibility: string;
      valueReferences: string;
      sectionVariables: string;
      language: string;
      references: string;
      nestedReferences: string;
      secretsUsed: string;
      unresolved: string;
      style: string;
      lines: string;
      paragraphs: string;
      words: string;
      characters: string;
      nonSpaceCharacters: string;
      links: string;
      tables: string;
      listItems: string;
      readingTime: string;
      source: string;
      format: string;
      size: string;
      resolution: string;
      aspectRatio: string;
      alt: string;
      link: string;
      runbook: string;
      cloudPath: string;
      status: string;
      blocks: string;
      variables: string;
      nestedRunbooks: string;
      overrides: string;
      outputSize: string;
      overriddenOutputSize: string;
      sizeDifference: string;
      blocksInSection: string;
      key: string;
      valueSize: string;
      resolvedSize: string;
      blanks: string;
      usedBy: string;
      options: string;
      selected: string;
      longestOption: string;
      optionsSize: string;
      optionsWithReferences: string;
      name: string;
      enums: string;
      secrets: string;
      unusedVariables: string;
      emptyOrUnresolved: string;
      valuesSize: string;
      collapsed: string;
      nameSource: string;
      location: string;
      openInTab: string;
      runbookUses: string;
      runbookUsedBy: string;
      openInTabs: string;
      fileName: string;
      provider: string;
      folders: string;
      runbooks: string;
    };
  };
  runbookBlock: {
    changeSource: string;
    labelPlaceholder: string;
    pathPlaceholder: string;
    parentFolder: string;
    unresolvedLabel: string;
    emptyLabel: string;
    emptyPath: string;
    choiceStats: (size: string, blocks: number, variables: number) => string;
    noSource: string;
    loading: string;
    missing: string;
    error: string;
    signedOut: (provider: string) => string;
    signIn: string;
    unlock: string;
    refresh: string;
    open: string;
    collapse: string;
    expand: string;
    circular: string;
    tooDeep: string;
    empty: string;
    noVariables: string;
    showVariables: string;
    showBlocks: string;
    resetOverride: string;
  };
  command: {
    emptyPreview: string;
    copy: string;
    changeLanguage: string;
    showEditor: string;
    hideEditor: string;
    showMoreLines: string;
    showFewerLines: string;
    copiedUnresolved: (parts: number) => string;
    showUnresolved: string;
    copiedEncrypted: (values: number) => string;
    unlockEncrypted: string;
    placeholder: string;
    extractVariable: string;
    inlineVariable: string;
    escapeVariable: string;
    unescapeVariable: string;
    goToDefinition: string;
    goToDefinitionBinding: (binding: string) => string;
    goToDefinitionTitle: (key: string) => string;
    goToEmbeddedDefinitionTitle: (key: string, runbook: string) => string;
    editVariable: string;
    editVariableTitle: (key: string) => string;
    editValueTitle: (key: string) => string;
    fillBlank: string;
    fillBlankTitle: (param: string) => string;
    pickSourceTitle: (key: string) => string;
    derivedFrom: string;
  };
  note: {
    styleLabel: Record<NoteStyle, string>;
    stylePlaceholder: Record<NoteStyle, string>;
    sectionCount: (count: number) => string;
    followLink: string;
    followLinkBinding: (binding: string) => string;
    formatToolbar: string;
    format: Record<NoteFormat, string>;
  };
  image: {
    dropHint: string;
    choose: string;
    urlPlaceholder: string;
    addUrl: string;
    viewFullscreen: string;
    download: string;
    previous: string;
    next: string;
    position: (index: number, total: number) => string;
    showImage: (index: number, total: number) => string;
    actions: string;
    replace: string;
    remove: string;
    emptyReadOnly: string;
    loadFailed: string;
    notAnImage: string;
    invalidUrl: string;
    readFailed: string;
    downloadFailed: string;
    tooLarge: (limit: string) => string;
  };
  exportModal: {
    title: string;
    cloudTitle: string;
    destinationLabel: string;
    formatLabel: string;
    filenameLabel: string;
    folderLabel: string;
    changeFolder: string;
    chooseFolder: string;
    selectFolder: string;
    confirm: string;
    savingTo: (provider: string) => string;
    savedTo: (provider: string) => string;
    exportError: string;
    tryAgain: string;
  };
  pasteModal: {
    title: string;
    message: string;
    error: string;
  };
  destinationModal: {
    title: string;
    message: string;
    local: string;
  };
  vaultModal: {
    title: Record<VaultPrompt, string>;
    message: Record<VaultPrompt, string>;
    unlockFileMessage: (filename: string) => string;
    batchMessage: (pending: number, skipAllLabel: string) => string;
    submit: Record<VaultPrompt, string>;
    fieldLabel: Record<VaultPrompt, Record<VaultField, string>>;
    reveal: string;
    hide: string;
    skip: string;
    skipOne: string;
    skipAll: string;
    working: string;
    errors: Record<VaultError, string>;
    footnote: Record<VaultPrompt, string>;
  };
  cloudModal: {
    importTitle: string;
    changeProvider: string;
    signInPrompt: (provider: string) => string;
    signInOneDrive: string;
    signInGoogleDrive: string;
    signOut: string;
    signedInAs: (account: string) => string;
    refresh: string;
    emptyFiles: string;
    emptyFolders: string;
    columnName: string;
    columnModified: string;
    columnSize: string;
    folderItemCount: (count: number) => string;
    sortAscending: (column: string) => string;
    sortDescending: (column: string) => string;
    searchFilesPlaceholder: string;
    searchFoldersPlaceholder: string;
    noResultsFiles: string;
    noResultsFolders: string;
    navigateBack: string;
    navigateForward: string;
    openFolderAction: (name: string) => string;
    newFolder: string;
    folderNamePlaceholder: string;
    createFolder: string;
    cancelNewFolder: string;
    importAction: (filename: string) => string;
    entryActions: string;
    selectRow: (name: string) => string;
    deselectRow: (name: string) => string;
    selectAll: string;
    deselectAll: string;
    clearSelection: string;
    importFiles: string;
    rename: string;
    edit: string;
    duplicate: (count: number) => string;
    download: (count: number) => string;
    delete: (count: number) => string;
    editTitle: (path: string) => string;
    editHint: string;
    saveName: string;
    cancelRename: string;
    namePlaceholder: string;
    signInError: string;
    genericError: string;
    invalidFileError: string;
    invalidJsonError: string;
    readError: string;
    saveError: string;
    renameError: string;
    duplicateError: string;
    downloadError: string;
    deleteError: string;
    renameFolderError: string;
    duplicateFolderError: string;
    downloadFolderError: string;
    deleteFolderError: string;
    downloadEntriesError: string;
    createFolderError: string;
    nameTakenError: (filename: string) => string;
  };
  alert: {
    defaultTitle: string;
  };
  confirm: {
    defaultTitle: string;
  };
  cloudConflict: {
    title: (filename: string) => string;
    message: (provider: string) => string;
    cloudSide: (provider: string) => string;
    localSide: string;
    useCloud: (provider: string) => string;
    keepMine: string;
    invalidError: string;
  };
  dialogs: {
    overwriteTitle: string;
    overwriteConfirm: string;
    overwriteMessage: (filename: string, existingName: string) => string;
    overwriteCloudFileTitle: string;
    overwriteCloudFileConfirm: string;
    overwriteCloudFileMessage: (filename: string) => string;
    importFailedTitle: string;
    importFailed: (count: number) => string;
    exportLibraryFailedTitle: string;
    exportLibraryFailed: string;
    pastedRunbook: string;
    resetTitle: string;
    resetConfirm: string;
    resetMessage: string;
    clearLibraryTitle: string;
    clearLibraryConfirm: string;
    clearLibraryMessage: string;
    deleteFolderTitle: string;
    deleteFolderConfirm: string;
    deleteFolderMessage: (name: string) => string;
    nameTakenTitle: string;
    nameTakenConfirm: string;
    folderNameTakenMessage: (name: string, numbered: string) => string;
    runbookNameTakenMessage: (name: string, numbered: string) => string;
    deleteRunbookTitle: string;
    deleteRunbookConfirm: string;
    deleteRunbookMessage: (label: string) => string;
    deleteUnsavedRunbookMessage: (label: string) => string;
    deleteCloudFileTitle: string;
    deleteCloudFileConfirm: string;
    deleteCloudFileMessage: (filename: string) => string;
    deleteCloudFolderTitle: string;
    deleteCloudFolderConfirm: string;
    deleteCloudFolderMessage: (name: string) => string;
    deleteCloudEntriesTitle: string;
    deleteCloudEntriesConfirm: string;
    deleteCloudEntriesMessage: (names: string[]) => string;
    duplicateCloudEntriesTitle: string;
    duplicateCloudEntriesConfirm: string;
    duplicateCloudEntriesMessage: (names: string[]) => string;
    importCloudFilesTitle: string;
    importCloudFilesConfirm: string;
    importCloudFilesMessage: (names: string[]) => string;
    downloadCloudEntriesTitle: string;
    downloadCloudEntriesConfirm: string;
    downloadCloudEntriesMessage: (names: string[]) => string;
    signOutCloudTitle: string;
    signOutCloudConfirm: string;
    signOutCloudMessage: string;
    discardCloudEditTitle: string;
    discardCloudEditConfirm: string;
    discardCloudEditMessage: (filename: string) => string;
    replaceImageTitle: string;
    replaceImageConfirm: string;
    replaceImageMessage: string;
    inlineReferencesTitle: string;
    inlineReferencesConfirm: string;
    inlineReferencesMessage: (key: string) => string;
    inlineManyReferencesMessage: (keys: string[]) => string;
  };
  notices: {
    save: Record<SaveOutcome, (provider: string) => string>;
    copied: Record<CopiedContent, string>;
    copyFailed: string;
    blocksCopied: (count: number, tabLabel: string) => string;
  };
  quickOpen: {
    placeholder: (commandPrefix: string) => string;
    commands: Record<PaletteCommand, string>;
  };
  keybindings: Record<KeyBinding, string>;
  settings: {
    title: string;
    defaultTag: string;
    categories: Record<SettingsCategory, string>;
    theme: {
      title: string;
      description: string;
      options: Record<ThemeSetting, string>;
    };
    language: {
      title: string;
      description: string;
    };
    commandLanguage: {
      title: string;
      description: string;
    };
    variableLanguage: {
      title: string;
      description: string;
    };
    tabWidth: {
      title: string;
      description: string;
      value: (columns: number) => string;
    };
    commandPrompt: {
      title: string;
      description: string;
    };
    clampLines: {
      title: string;
      description: string;
      value: (lines: number) => string;
    };
    pinnedHeadings: {
      title: string;
      description: string;
      value: (count: number) => string;
    };
    variableSplit: {
      title: string;
      description: string;
      value: (keyPercent: number, valuePercent: number) => string;
    };
    spellcheck: {
      title: string;
      description: string;
    };
    minimap: {
      title: string;
      description: string;
    };
    minimapSide: {
      title: string;
      description: string;
      options: Record<PanelSide, string>;
    };
    keyboard: {
      search: string;
      noMatch: string;
      resetAll: string;
      resetAllTitle: string;
      resetAllMessage: string;
      actions: string;
      change: string;
      reset: string;
      remove: string;
      unbound: string;
      modified: (defaultLabel: string) => string;
      modifiedFromUnbound: string;
      recording: string;
      accept: string;
      recordingHint: (accept: string, cancel: string) => string;
      conflict: (action: string) => string;
    };
    quickOpenRecents: {
      title: string;
      description: string;
      value: (count: number) => string;
    };
    dangerZone: string;
    reset: {
      title: string;
      description: string;
      action: string;
    };
  };
  footer: {
    privacy: string;
    terms: string;
  };
  home: {
    meta: {
      openApp: string;
    };
    hero: {
      eyebrow: string;
      title: string;
      subtitle: string;
      primaryCta: string;
      secondaryCta: string;
    };
    demo: {
      title: string;
      hint: string;
    };
    features: {
      title: string;
      subtitle: string;
      items: { title: string; body: string }[];
    };
    closing: {
      title: string;
      body: string;
      cta: string;
    };
  };
  privacy: LegalPageMessages;
  terms: LegalPageMessages;
  docs: {
    meta: {
      title: string;
      openDocs: string;
      backToApp: string;
      tocTitle: string;
      expandAll: string;
      collapseAll: string;
      showSubsections: string;
      hideSubsections: string;
      previousPage: string;
      nextPage: string;
      backTo: (title: string) => string;
      pageProgress: (position: number, total: number) => string;
    };
    toc: Record<DocsSectionId, string>;
    demo: {
      tryIt: string;
      reset: string;
      noteSample: string;
      tableSample: string;
      listSample: string;
      tabSamples: {
        backup: { title: string; note: string; constants: string };
        siteCheck: { title: string; note: string };
      };
      runbookSamples: string[];
      folderSamples: { operations: string; databases: string };
      multiSelectNotes: string[];
      greetingTemplate: string;
      commitSubject: string;
      commitLengthCommand: string;
      projectName: string;
      reportFile: string;
      folderName: string;
      ticketTitle: string;
    };
    gettingStarted: {
      intro: string;
      why: string;
      journey: string;
      navigate: string;
      tryIt: string;
    };
    workspace: {
      intro: string;
      items: string;
      persistence: string;
    };
    header: {
      intro: string;
      items: (
        menus: Record<AppMenu, string>,
        searchLabel: string,
        editLabel: string,
        readLabel: string,
      ) => string;
      menus: string;
    };
    mainPanel: {
      intro: (newBlockLabel: string) => string;
      minimap: string;
    };
    tabs: {
      intro: string;
      items: (
        openSourceLabel: string,
        openPreviewLabel: string,
        openEditorLabel: string,
        openSourceShortcut: string,
        openEditorShortcut: string,
        propertiesLabel: string,
        closeLabel: string,
        closeOthersLabel: string,
        closeAllLabel: string,
        firstTabShortcut: string,
        lastTabShortcut: string,
      ) => string;
      variablesEditorNote: (commandPad: string) => string;
      variableSections: (
        newRowLabel: string,
        sectionLabel: string,
        moveToNewSection: string,
      ) => string;
      autoCreate: string;
      labelDemo: string;
      copyBlocks: string;
      dragToTabDelay: string;
      unresolvedMarker: (create: string, edit: string, back: string) => string;
    };
    sidebar: {
      intro: string;
      items: (toggleShortcut: string) => string;
      resizeDetails: string;
    };
    runbookLibrary: {
      intro: (runbooksTitle: string) => string;
      items: (
        importLabel: string,
        runbookActionsLabel: string,
        newLabel: string,
        pasteLabel: string,
        importOptionsLabel: string,
        clearLibraryLabel: string,
      ) => string;
      autoLabel: string;
      manualName: (renameLabel: string, resetNameLabel: string) => string;
      properties: (propertiesLabel: string) => string;
      copyPath: (copyPathLabel: string) => string;
      folders: (
        newFolderLabel: string,
        newRunbookLabel: string,
        folderActionsLabel: string,
        newLabel: string,
        collapseAllLabel: string,
        expandAllLabel: string,
      ) => string;
      sorting: (
        sortAscendingLabel: string,
        sortDescendingLabel: string,
      ) => string;
      moving: string;
      zipExport: (downloadZipLabel: string) => string;
      zipImport: (importZipLabel: string, importOptionsLabel: string) => string;
      quickOpen: (binding: string, recentlyOpened: string) => string;
      commandPalette: (commandPrefix: string, binding: string) => string;
      librarySearch: (
        binding: string,
        section: string,
        searchButton: string,
        runbooksButton: string,
        matchCase: string,
        wholeWord: string,
        regex: string,
      ) => string;
      uniqueNames: string;
      labelDetails: string;
      autoSave: string;
    };
    variables: {
      why: string;
      intro: string;
      usage: string;
      hover: (edit: string) => string;
      extract: (extractLabel: string) => string;
      inline: (inlineLabel: string) => string;
      inlineAll: (inlineAllLabel: string) => string;
      unresolved: string;
      tooltip: string;
      split: string;
      demoHint: (variableActionsLabel: string) => string;
      constants: string;
      constantsDemoHint: string;
      enums: (
        enumLabel: string,
        newRowLabel: string,
        editOptionLabel: string,
        duplicateOptionLabel: string,
        copyOptionLabel: string,
        moveToTopLabel: string,
        moveToBottomLabel: string,
        removeOptionLabel: string,
        sortAscendingLabel: string,
        sortDescendingLabel: string,
        removeOtherOptionsLabel: string,
      ) => string;
      enumsDemoHint: string;
      clearValues: (clearValuesLabel: string) => string;
    };
    variableReferences: {
      intro: string;
      demoHint: string;
      shades: string;
      shadesDemoHint: string;
      shadesHover: (
        goToDefinition: string,
        edit: string,
        create: string,
        back: string,
        tracingTitle: string,
      ) => string;
      shadesUnresolved: string;
      shadesUnresolvedDemoHint: string;
      circular: string;
    };
    parameterizedPlaceholders: {
      intro: string;
      fill: string;
      seeExample: string;
      unfilled: (fillBlank: string) => string;
      multiple: string;
      nested: string;
      chained: string;
    };
    placeholderDefaults: {
      intro: string;
      override: string;
      shared: string;
    };
    variableOperations: {
      intro: string;
      demoHint: string;
      chaining: string;
      signatures: string;
      hover: string;
    };
    variableSlicing: {
      intro: string;
      demoHint: string;
      howItWorks: string;
      positionsHint: string;
      step: string;
      math: string;
      invalid: string;
      python: string;
    };
    variableLen: {
      intro: string;
      demoHint: string;
      chaining: string;
    };
    variableCount: {
      intro: string;
      demoHint: string;
    };
    variableKey: {
      intro: string;
      demoHint: string;
      chaining: string;
    };
    variableHash: {
      intro: string;
      demoHint: string;
    };
    variableCase: {
      intro: string;
      table: string;
      rebuild: string;
      demoHint: string;
      renameHint: (renameCaseLabel: string) => string;
    };
    variableStrip: {
      intro: string;
      table: string;
      demoHint: string;
      repeats: string;
      whitespace: string;
    };
    variableFill: {
      intro: string;
      table: string;
      demoHint: string;
      rules: string;
      computedHint: string;
      justify: string;
      justifyTable: string;
      justifyDemoHint: string;
    };
    variableReplace: {
      intro: string;
      demoHint: string;
      verbatim: string;
      remove: string;
      removeDemoHint: string;
    };
    variableInsert: {
      intro: string;
      demoHint: string;
      rules: string;
    };
    transformedPlaceholders: {
      intro: string;
      demoHint: string;
    };
    unnamedReferences: {
      intro: string;
      demoHint: string;
      rule: string;
      anywhere: string;
    };
    variableDate: {
      intro: string;
      demoHint: string;
      format: string;
      table: string;
      formatDemoHint: (resetDemoLabel: string) => string;
      clock: string;
    };
    variableCalc: {
      intro: string;
      demoHint: string;
      table: string;
      rules: string;
      rounding: string;
      roundingDemoHint: string;
      roundingTable: string;
      roundingRules: string;
    };
    variableBoolean: {
      intro: string;
      table: string;
      matching: string;
      matchTable: string;
      demoHint: string;
      empty: string;
    };
    variableLogic: {
      table: string;
      compare: string;
      compareTable: string;
      negation: string;
      demoHint: string;
      booleans: string;
    };
    variableConditional: {
      intro: string;
      table: string;
      demoHint: string;
      partialBranch: string;
    };
    tracingNestedValues: {
      intro: (from: string) => string;
      arrow: string;
      blank: string;
      operation: (from: string) => string;
      argument: string;
      unnamed: string;
      nested: (from: string) => string;
    };
    multilineReferences: {
      intro: string;
    };
    escapingBraces: {
      intro: string;
      menu: (escapeLabel: string, unescapeLabel: string) => string;
      tryHint: string;
      scope: string;
    };
    secretVariables: {
      intro: (actionsLabel: string, maskLabel: string) => string;
      copyNote: string;
    };
    secretEncryption: {
      intro: string;
      passphrase: (createLabel: string) => string;
      covered: string;
      unlocking: string;
      importing: (skipAllLabel: string) => string;
      changing: (changeLabel: string) => string;
      markdownWarning: string;
    };
    blocks: {
      intro: (blockActionsLabel: string) => string;
      info: (infoLabel: string) => string;
    };
    commandBlock: {
      intro: string;
      parts: string;
      multiline: string;
      editorFeatures: string;
      language: (languages: string, commandPad: string) => string;
      longCommands: (showMoreLines: string) => string;
      variablesTeaser: string;
    };
    noteBlock: {
      intro: string;
      copy: (copyNoteLabel: string) => string;
      styles: (heading: string, subheading: string, body: string) => string;
      markdown: string;
      markdownTable: string;
      escapes: string;
      spellcheck: (spellcheckLabel: string) => string;
      tables: string;
      lists: string;
      noNesting: string;
      links: string;
      wrapKeys: string;
      folding: (heading: string, subheading: string) => string;
      foldingExtent: string;
      foldingSubheadings: (collapseLabel: string) => string;
      pinnedHeadings: string;
      foldDemoHeading: string;
      foldDemoSubheading: string;
      foldDemoNext: string;
    };
    imageBlock: {
      intro: string;
      ways: (chooseLabel: string) => string;
      attachedVsLinked: (limit: string) => string;
      sizing: string;
      slideshow: string;
      demoHint: (
        viewFullscreen: string,
        download: string,
        replace: string,
        remove: string,
      ) => string;
    };
    dividerBlock: {
      intro: string;
      demoNote: string;
    };
    runbookBlock: {
      teaser: (embeddingSection: string, tabsSection: string) => string;
      intro: string;
      demoHint: (showVariables: string) => string;
      overrides: string;
      readOnly: (open: string) => string;
      folding: string;
      cloud: (local: string, signIn: string, refresh: string) => string;
      secrets: (unlock: string) => string;
      limits: string;
      demoDeployTitle: string;
      demoReleaseTitle: string;
    };
    multiSelect: {
      intro: string;
      menuAction: (selectLabel: string) => string;
      actions: string;
      clear: string;
    };
    readMode: {
      intro: (readLabel: string) => string;
      rules: string;
      persisted: string;
      exit: (editLabel: string, shortcut: string) => string;
    };
    export: {
      intro: (
        fileLabel: string,
        exportLabel: string,
        shortcut: string,
      ) => string;
      formats: string;
      saveDialog: string;
      copyMarkdown: (copyMarkdownLabel: string) => string;
    };
    cloudExport: {
      intro: (exportLabel: string, importLabel: string) => string;
      switchProvider: string;
      overwrite: string;
    };
    cloudLinkedSync: {
      intro: (shortcut: string) => string;
      localSave: (shortcut: string) => string;
      syncBadge: (runbooksTitle: string) => string;
      conflicts: (keepMine: string) => string;
      stopSyncing: (stopSyncingLabel: string) => string;
    };
    cloudFileManagement: {
      folders: string;
      search: string;
      actions: (
        rename: string,
        edit: string,
        duplicate: string,
        download: string,
        deleteLabel: string,
      ) => string;
      multiSelect: string;
      bulkActions: string;
      editFile: string;
      recycleBin: string;
    };
    aiAgent: {
      intro: string;
      promptLanguage: string;
      updates: string;
    };
    settings: {
      intro: (
        fileLabel: string,
        settingsLabel: string,
        shortcut: string,
      ) => string;
      categories: (
        appearanceLabel: string,
        editorLabel: string,
        keyboardLabel: string,
        workspaceLabel: string,
        resetAllLabel: string,
        resetLabel: string,
      ) => string;
    };
    keyboardShortcuts: {
      intro: (binding: string, keyboardLabel: string) => string;
    };
    qa: {
      intro: string;
      items: { question: string; answer: string }[];
    };
  };
}
