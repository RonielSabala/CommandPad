import type { StoreKit } from "@/store/kit";
import { getLibraryRunbook } from "@/store/selectors";
import { EMPTY_LIBRARY_SEARCH } from "@/utils/librarySearch";
import { withFolderExpanded } from "@/utils/libraryTree";
import { createCloudBrowse } from "./cloudBrowse";
import { createCloudSave } from "./cloudSave";
import { createContentService } from "./content";
import { createEmbedLoading, createEmbedState } from "./embeds";
import { createNoticeService } from "./notice";
import { createSyncService } from "./sync";
import { createVaultFlows, createVaultRecords } from "./vault";

/** Every private helper the slices share, built in dependency order. */
export function createStoreServices(kit: StoreKit) {
  const notice = createNoticeService(kit);
  const sync = createSyncService(kit);
  const embedState = createEmbedState(kit);
  const vaultRecords = createVaultRecords(kit);
  const content = createContentService(kit, {
    ...sync,
    ...embedState,
    ...vaultRecords,
  });
  const vaultFlows = createVaultFlows(kit, {
    ...sync,
    ...embedState,
    ...vaultRecords,
    ...content,
  });
  const embedLoading = createEmbedLoading(kit, { ...content });
  const cloudSave = createCloudSave(kit, {
    ...notice,
    ...sync,
    ...content,
    ...vaultFlows,
    ...embedLoading,
  });
  const cloudBrowse = createCloudBrowse(kit);

  const { set, get, saveLibrary } = kit;
  const { syncedContent } = sync;
  const { embedRequests } = embedState;
  const { forgetAllStored } = content;
  const { declinedVaultSetup } = vaultFlows;

  /** Empties the workspace, after its stored runbooks are gone. */
  const resetWorkspace = () => {
    syncedContent.clear();
    declinedVaultSetup.clear();
    embedRequests.clear();
    forgetAllStored();

    set({
      tabs: [],
      activeTabId: null,
      activeRunbookId: null,
      recentRunbookIds: [],
      libraryFolders: [],
      libraryRunbooks: [],
      runbookSyncStatus: {},
      embeddedRunbooks: {},
      embeddedSectionFolds: {},
      variableSearchQuery: "",
      librarySearch: EMPTY_LIBRARY_SEARCH,
      selectedBlockIds: new Set(),
      selectedVariableIds: new Set(),
      focusedRunbookId: null,
    });
  };

  /** Expands the folders hiding a runbook's row. */
  const revealRunbook = (runbookId: string | null) => {
    const state = get();
    const folderId = runbookId && getLibraryRunbook(state, runbookId)?.folderId;
    const libraryFolders = withFolderExpanded(state.libraryFolders, folderId);

    if (libraryFolders !== state.libraryFolders) {
      set({ libraryFolders });
      saveLibrary();
    }
  };

  return {
    ...notice,
    ...sync,
    ...embedState,
    ...vaultRecords,
    ...content,
    ...vaultFlows,
    ...embedLoading,
    ...cloudSave,
    ...cloudBrowse,
    resetWorkspace,
    revealRunbook,
  };
}

export type StoreServices = ReturnType<typeof createStoreServices>;
