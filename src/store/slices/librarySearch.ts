import { LibrarySearchConfig } from "@/common/config";
import {
  LibraryView,
  PanelId,
  RevealTone,
  SearchTargetKind,
} from "@/common/enums";
import type { Block, Tab } from "@/common/types";
import { getMessages } from "@/i18n/messages";
import type { StoreKit } from "@/store/kit";
import { getTabByRunbookId } from "@/store/selectors";
import type { StoreServices } from "@/store/services";
import { contentFields } from "@/store/tabState";
import type { StoreState } from "@/store/types";
import { sidebarSectionsSnapshot } from "@/store/uiState";
import {
  memoizedFieldMatcher,
  searchFields,
  searchLibrary,
  type SearchField,
  type SearchTarget,
} from "@/utils/librarySearch";
import { runbookListings } from "@/utils/libraryTree";
import { findTabByRunbookId } from "@/utils/tabs";

type LibrarySearchActions = Pick<
  StoreState,
  | "setLibrarySearch"
  | "setLibraryView"
  | "focusLibrarySearch"
  | "consumeLibrarySearchFocus"
  | "searchLibrary"
  | "openSearchMatch"
>;

const NO_FIELDS: readonly SearchField[] = [];

/** Whether `tab` still holds the row `target` points at. */
function holdsTarget(tab: Tab, { kind, id }: SearchTarget): boolean {
  const hasId = (item: { id: string }) => item.id === id;

  switch (kind) {
    case SearchTargetKind.BLOCK:
      return tab.blocks.some(hasId);
    case SearchTargetKind.VARIABLE:
      return tab.variables.some(hasId);
    case SearchTargetKind.SECTION:
      return tab.variableSections.some(hasId);
  }
}

export function createLibrarySearchSlice(
  kit: StoreKit,
  services: StoreServices,
): LibrarySearchActions {
  const { set, get, persist } = kit;
  const { storedSearchFields, readStored } = services;

  /** By an open runbook's blocks, the text read from its content. */
  const tabFields = new WeakMap<
    readonly Block[],
    Pick<Tab, "variables" | "variableSections"> & {
      fields: readonly SearchField[];
    }
  >();
  const matchFields = memoizedFieldMatcher();

  const readTabFields = ({ blocks, variables, variableSections }: Tab) => {
    const last = tabFields.get(blocks);
    if (
      last?.variables === variables &&
      last.variableSections === variableSections
    ) {
      return last.fields;
    }

    const fields = searchFields({ blocks, variables, variableSections });
    tabFields.set(blocks, { variables, variableSections, fields });

    return fields;
  };

  const readFields = async (
    tabs: readonly Tab[],
    runbookId: string,
  ): Promise<readonly SearchField[]> => {
    const tab = findTabByRunbookId(tabs, runbookId);
    if (tab) {
      return readTabFields(tab);
    }

    const stored = await readStored(storedSearchFields, runbookId, (content) =>
      searchFields(contentFields(content)),
    );

    return stored ?? NO_FIELDS;
  };

  return {
    setLibrarySearch: (patch) =>
      set((s) => ({ librarySearch: { ...s.librarySearch, ...patch } })),

    setLibraryView: (libraryView) => {
      const state = get();
      const changed =
        state.libraryView !== libraryView || state.runbookSectionCollapsed;

      set({
        libraryView,
        runbookSectionCollapsed: false,
        pendingFocusLibrarySearch: libraryView === LibraryView.SEARCH,
      });

      if (changed) {
        persist.saveSidebarSections(sidebarSectionsSnapshot(get()));
      }
    },

    focusLibrarySearch: () => {
      const state = get();
      if (state.panels[PanelId.SIDEBAR].collapsed) {
        state.togglePanel(PanelId.SIDEBAR);
      }

      state.setLibraryView(LibraryView.SEARCH);
    },

    consumeLibrarySearchFocus: () => set({ pendingFocusLibrarySearch: false }),

    searchLibrary: async (pattern) => {
      const { libraryFolders, libraryRunbooks, tabs, language } = get();
      const listings = runbookListings(
        libraryFolders,
        libraryRunbooks,
        getMessages(language),
      );

      const runbooks = await Promise.all(
        listings.map(async ({ runbook, path }) => ({
          runbook,
          folders: path,
          fields: await readFields(tabs, runbook.id),
        })),
      );

      return searchLibrary(
        runbooks,
        pattern,
        LibrarySearchConfig.MAX_MATCHES,
        matchFields,
      );
    },

    openSearchMatch: async (runbookId, target) => {
      await get().loadLibraryRunbook(runbookId);

      const state = get();
      const tab = getTabByRunbookId(state, runbookId);

      if (!tab || tab.id !== state.activeTabId || !holdsTarget(tab, target)) {
        return;
      }

      if (target.kind === SearchTargetKind.BLOCK) {
        state.revealBlock(tab.id, target.id, RevealTone.NEUTRAL);
      } else {
        state.revealVariable(target.id, RevealTone.NEUTRAL);
      }
    },
  };
}
