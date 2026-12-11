import { AppMode, RunbookView } from "@/common/enums";
import { revealBlocks } from "@/utils/blockOutline";
import { withSetMember } from "@/utils/collections";
import { getVariableKey } from "@/utils/resolution";
import { revealVariables } from "@/utils/variableSections";

import type { StoreKit } from "@/store/kit";
import {
  getActiveTab,
  getRunbookView,
  getSelectableRowIds,
} from "@/store/selectors";
import { withActiveTab, withTab } from "@/store/tabState";
import type { StoreState } from "@/store/types";

type InteractionActions = Pick<
  StoreState,
  | "revealBlock"
  | "finishBlockReveal"
  | "clearBlockReveal"
  | "revealVariable"
  | "revealEmbeddedVariable"
  | "finishVariableReveal"
  | "clearVariableReveal"
  | "toggleClampSurfaceExpanded"
  | "openImageViewer"
  | "closeImageViewer"
  | "setBlockSelected"
  | "toggleBlockSelection"
  | "clearBlockSelection"
  | "setVariableSelected"
  | "toggleVariableSelection"
  | "clearVariableSelection"
  | "selectAllRows"
  | "invertRowSelection"
  | "setSelectKeyHeld"
  | "setLinkKeyHeld"
  | "setScrollTop"
  | "clearUserInteraction"
>;

/** Unfolds the sections of the active tab hiding a block. */
function unfoldAround(
  state: StoreState,
  blockId: string,
): Partial<StoreState> | null {
  const blocks = getActiveTab(state)?.blocks;
  const revealed = blocks && revealBlocks(blocks, [blockId]);

  return revealed && revealed !== blocks
    ? withActiveTab(state, (tab) => ({ ...tab, blocks: revealed }))
    : null;
}

export function createInteractionSlice(kit: StoreKit): InteractionActions {
  const { set, get, saveTabs } = kit;

  /** Sets `patch`, unfolding the sections that hide the block it points at. */
  function setShowing(blockId: string, patch: Partial<StoreState>) {
    const unfold = unfoldAround(get(), blockId);
    set({ ...unfold, ...patch });

    if (unfold) {
      get().saveState();
    }
  }

  /** Selects the rows of the view showing that `isPicked` picks. */
  function selectRows(isPicked: (selected: boolean) => boolean) {
    const state = get();
    if (state.mode === AppMode.READ) {
      return;
    }

    const key =
      getRunbookView(state) === RunbookView.VARIABLES
        ? "selectedVariableIds"
        : "selectedBlockIds";

    set({
      [key]: new Set(
        getSelectableRowIds(state).filter((id) => isPicked(state[key].has(id))),
      ),
    });
  }

  return {
    revealBlock: (tabId, blockId, tone) => {
      get().switchTab(tabId);
      get().showRunbookView(RunbookView.PREVIEW);

      setShowing(blockId, {
        pendingRevealBlockId: blockId,
        blockRevealTone: tone,
      });
    },

    finishBlockReveal: () =>
      set((s) =>
        s.pendingRevealBlockId
          ? {
              pendingRevealBlockId: null,
              revealedBlockId: s.pendingRevealBlockId,
            }
          : {},
      ),

    clearBlockReveal: () => set({ revealedBlockId: null }),

    revealVariable: (variableId, tone) => {
      get().showRunbookView(RunbookView.VARIABLES);

      // A folded section unfolds to show it
      set((s) => {
        const tab = getActiveTab(s);
        const sections = tab
          ? revealVariables(tab, new Set([variableId]))
          : undefined;

        const unfold =
          tab && sections && sections !== tab.variableSections
            ? withActiveTab(s, (active) => ({
                ...active,
                variableSections: sections,
              }))
            : {};

        return {
          ...unfold,
          pendingRevealVariable: { id: variableId, tone },
        };
      });

      get().saveState();
    },

    revealEmbeddedVariable: async (source, key, tone) => {
      const before = get().activeTabId;
      await get().openEmbeddedRunbook(source);

      const state = get();
      if (state.activeTabId === before) {
        return;
      }

      const variable = getActiveTab(state)?.variables.find(
        (v) => getVariableKey(v) === key,
      );

      if (variable) {
        state.revealVariable(variable.id, tone);
      }
    },

    finishVariableReveal: () =>
      set((s) =>
        s.pendingRevealVariable
          ? {
              pendingRevealVariable: null,
              revealedVariable: s.pendingRevealVariable,
            }
          : {},
      ),

    clearVariableReveal: () => set({ revealedVariable: null }),

    toggleClampSurfaceExpanded: (id, surface) =>
      set((s) => {
        const ids = s.expandedClampSurfaces[surface];
        return {
          expandedClampSurfaces: {
            ...s.expandedClampSurfaces,
            [surface]: withSetMember(ids, id, !ids.has(id)),
          },
        };
      }),

    openImageViewer: (blockId, slides) => {
      if (!slides) {
        setShowing(blockId, {
          imageViewerBlockId: blockId,
          imageViewerSlides: null,
        });

        return;
      }

      set({ imageViewerBlockId: blockId, imageViewerSlides: slides });

      slides
        .find((slide) => slide.id === blockId)
        ?.hiddenBy.forEach((foldKey) =>
          get().setEmbeddedSectionFolded(foldKey, false),
        );
    },

    closeImageViewer: () =>
      set({ imageViewerBlockId: null, imageViewerSlides: null }),

    setBlockSelected: (blockId, selected) =>
      set((s) => ({
        selectedBlockIds: withSetMember(s.selectedBlockIds, blockId, selected),
      })),

    toggleBlockSelection: (blockId) =>
      get().setBlockSelected(blockId, !get().selectedBlockIds.has(blockId)),

    clearBlockSelection: () => {
      if (get().selectedBlockIds.size === 0) {
        return;
      }

      set({ selectedBlockIds: new Set() });
    },

    setVariableSelected: (variableId, selected) =>
      set((s) => ({
        selectedVariableIds: withSetMember(
          s.selectedVariableIds,
          variableId,
          selected,
        ),
      })),

    toggleVariableSelection: (variableId) =>
      get().setVariableSelected(
        variableId,
        !get().selectedVariableIds.has(variableId),
      ),

    clearVariableSelection: () => {
      if (get().selectedVariableIds.size === 0) {
        return;
      }

      set({ selectedVariableIds: new Set() });
    },

    selectAllRows: () => selectRows(() => true),
    invertRowSelection: () => selectRows((selected) => !selected),

    setSelectKeyHeld: (held) => set({ selectKeyHeld: held }),
    setLinkKeyHeld: (held) => set({ linkKeyHeld: held }),
    setScrollTop: (tabId, view, scrollTop) => {
      set((s) =>
        withTab(s, tabId, (tab) => ({
          ...tab,
          scrollTop: { ...tab.scrollTop, [view]: scrollTop },
        })),
      );

      saveTabs();
    },

    clearUserInteraction: () =>
      set({
        selectKeyHeld: false,
        linkKeyHeld: false,
        selectedBlockIds: new Set(),
        selectedVariableIds: new Set(),
        focusedRunbookId: null,
      }),
  };
}
