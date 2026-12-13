import {
  createBlock,
  getBlockLabelText,
  isSectionFolded,
  mapBlockCommandTexts,
  setBlockFolded,
  setSectionFolded,
} from "@/blocks";
import {
  AppMode,
  BlockType,
  InsertPosition,
  NoticeKind,
  RunbookView,
} from "@/common/enums";
import type { Block, Tab } from "@/common/types";
import {
  getBlockOutline,
  keepVisible,
  toggleHeadings,
  toggleSubsections,
  withFoldedSections,
} from "@/utils/blockOutline";
import { withoutMembers, withSetMember } from "@/utils/collections";
import { generateId } from "@/utils/id";
import { carryVariables, renameAllCommandTokens } from "@/utils/resolution";
import {
  hiddenVariableIds,
  toggleVariableSections,
} from "@/utils/variableSections";

import type { StoreKit } from "@/store/kit";
import {
  actsOnBlockSelection,
  foldsAllBlocks,
  foldsAllSections,
  getActiveTab,
  getRunbookView,
  getTabById,
} from "@/store/selectors";
import type { StoreServices } from "@/store/services";
import {
  relabelActive,
  relabelTab,
  withActiveTab,
  withActiveTabRelabeled,
} from "@/store/tabState";
import type { StoreState } from "@/store/types";

type BlocksActions = Pick<
  StoreState,
  | "addBlock"
  | "removeBlock"
  | "duplicateBlock"
  | "copyBlocksToTab"
  | "updateBlock"
  | "setRunbookOverrides"
  | "toggleAllBlocksFolded"
  | "toggleHeadingFolded"
  | "toggleSubheadingsFolded"
  | "toggleAllSectionsFolded"
  | "toggleCollapseAll"
  | "reorderBlocks"
  | "clearFlash"
  | "consumeBlockFocus"
>;

/** The ids of the copies whose originals no folded section hides. */
function shownCopies(
  blocks: readonly Block[],
  originals: readonly Block[],
  copies: readonly Block[],
): string[] {
  const { hidden } = getBlockOutline(blocks);
  return copies
    .filter((_, index) => !hidden.has(originals[index].id))
    .map((copy) => copy.id);
}

/** Folds the active tab's blocks. */
function withFoldedBlocks(
  state: StoreState,
  fold: (blocks: Block[]) => Block[],
): Partial<StoreState> {
  const active = getActiveTab(state);
  if (!active) {
    return {};
  }

  const blocks = fold(active.blocks);
  return {
    ...withActiveTab(state, (tab) => ({ ...tab, blocks })),
    selectedBlockIds: withoutMembers(
      state.selectedBlockIds,
      getBlockOutline(blocks).hidden,
    ),
  };
}

/** The same over every section of the active tab's variables. */
function withToggledVariableSections(state: StoreState): Partial<StoreState> {
  const active = getActiveTab(state);
  if (!active) {
    return {};
  }

  const toggled = {
    ...active,
    variableSections: toggleVariableSections(active),
  };

  return {
    ...withActiveTab(state, () => toggled),
    selectedVariableIds: withoutMembers(
      state.selectedVariableIds,
      hiddenVariableIds(toggled),
    ),
  };
}

export function createBlocksSlice(
  kit: StoreKit,
  services: StoreServices,
): BlocksActions {
  const { set, get, debouncedSaveState } = kit;
  const { persistTabContent, showNotice } = services;

  return {
    addBlock: async (blockType, anchor) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }
      if (state.tabs.length === 0) {
        await get().createNewTab();
      }

      get().showRunbookView(RunbookView.PREVIEW);

      const created = createBlock(blockType);
      const newBlock =
        created.type === BlockType.COMMAND
          ? { ...created, language: state.defaultCommandLanguage }
          : created;

      set((s) => ({
        ...withActiveTab(s, (tab) => {
          const blocks = [...tab.blocks];
          const anchorIndex = anchor
            ? blocks.findIndex((b) => b.id === anchor.blockId)
            : -1;

          // An unknown anchor appends to the end
          if (anchorIndex < 0) {
            blocks.push(newBlock);
          } else {
            const offset = anchor?.position === InsertPosition.ABOVE ? 0 : 1;
            blocks.splice(anchorIndex + offset, 0, newBlock);
          }

          return {
            ...tab,
            blocks: keepVisible(tab.blocks, blocks, [newBlock.id]),
          };
        }),
        pendingFocusBlockId: newBlock.id,
      }));
      get().saveState();
    },

    removeBlock: (blockId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const isSelected = actsOnBlockSelection(state, blockId);
      const idsToRemove = isSelected
        ? new Set(state.selectedBlockIds)
        : new Set([blockId]);

      set((s) => ({
        ...withActiveTabRelabeled(s, (tab) => ({
          ...tab,
          blocks: keepVisible(
            tab.blocks,
            tab.blocks.filter((b) => !idsToRemove.has(b.id)),
          ),
        })),
        selectedBlockIds: isSelected ? new Set() : s.selectedBlockIds,
      }));

      get().saveState();
    },

    duplicateBlock: (blockId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const active = getActiveTab(state);
      if (!active) {
        return;
      }

      const isFromSelection = actsOnBlockSelection(state, blockId);
      const originals = withFoldedSections(
        active.blocks,
        isFromSelection ? state.selectedBlockIds : [blockId],
      );

      const last = originals.at(-1);
      if (!last) {
        return;
      }

      const copies = originals.map((b) => ({ ...b, id: generateId() }));
      const shown = shownCopies(active.blocks, originals, copies);

      const blocks = [...active.blocks];
      blocks.splice(blocks.indexOf(last) + 1, 0, ...copies);

      set((s) => ({
        ...withActiveTab(s, (tab) => ({
          ...tab,
          blocks: keepVisible(tab.blocks, blocks, shown),
        })),
        flashBlockIds: new Set(shown),
        pendingFocusBlockId: isFromSelection ? null : copies[0].id,
      }));

      get().saveState();
    },

    copyBlocksToTab: (sourceTabId, targetTabId, blockIds, beforeBlockId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const source = getTabById(state, sourceTabId);
      const target = getTabById(state, targetTabId);
      if (!source || !target || source.id === target.id) {
        return;
      }

      // Copy in source document order, regardless of selection order
      const ordered = withFoldedSections(source.blocks, blockIds);
      if (ordered.length === 0) {
        return;
      }

      // Carry over referenced variables
      const { variables: carriedVariables, renames } = carryVariables(
        ordered,
        source.variables,
        target.variables,
      );

      const copies = ordered.map((b) => ({
        ...mapBlockCommandTexts(b, (text) =>
          renameAllCommandTokens(text, renames),
        ),
        id: generateId(),
      }));
      const shown = shownCopies(source.blocks, ordered, copies);

      let copied: Tab | undefined;
      set((s) => {
        const tabs = s.tabs.map((t) => {
          if (t.id !== targetTabId) {
            return t;
          }

          // Insert before the given block, or append at the end
          const blocks = [...t.blocks];
          const beforeIndex = beforeBlockId
            ? blocks.findIndex((b) => b.id === beforeBlockId)
            : -1;

          blocks.splice(
            beforeIndex >= 0 ? beforeIndex : blocks.length,
            0,
            ...copies,
          );

          copied = {
            ...t,
            blocks: keepVisible(t.blocks, blocks, shown),
            variables: [...t.variables, ...carriedVariables],
          };

          return copied;
        });

        return {
          ...relabelTab({ ...s, tabs }, copied ?? null),
          flashBlockIds: new Set(shown),
        };
      });

      // A tab not showing takes the blocks out of sight, so say where they went
      const after = get();
      const landed = getTabById(after, targetTabId);

      if (landed && landed.id !== getActiveTab(after)?.id) {
        if (landed.runbookId) {
          persistTabContent(landed.runbookId, landed);
        }

        showNotice({
          kind: NoticeKind.BLOCKS_COPIED,
          count: ordered.length,
          tabLabel: landed.label,
        });
      }

      get().saveState();
    },

    updateBlock: (blockId, type, patch) => {
      if (get().mode === AppMode.READ) {
        return;
      }

      set((s) => {
        const updated = withActiveTab(s, (tab) => ({
          ...tab,
          blocks: keepVisible(
            tab.blocks,
            tab.blocks.map((b) =>
              b.id === blockId && b.type === type
                ? ({ ...b, ...patch } as Block)
                : b,
            ),
          ),
        }));

        // The label comes from the first block that can name a runbook
        const next = { ...s, ...updated };
        const first = getActiveTab(next)?.blocks[0];
        const namesRunbook =
          first?.id === blockId && getBlockLabelText(first) !== null;

        return namesRunbook ? { ...updated, ...relabelActive(next) } : updated;
      });

      debouncedSaveState();
    },

    setRunbookOverrides: (blockId, overrides) => {
      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          blocks: tab.blocks.map((b) =>
            b.id === blockId && b.type === BlockType.RUNBOOK
              ? { ...b, overrides }
              : b,
          ),
        })),
      );

      debouncedSaveState();
    },

    toggleAllBlocksFolded: () => {
      const folded = foldsAllBlocks(get());
      if (folded === null) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          blocks: tab.blocks.map((b) => setBlockFolded(b, folded)),
        })),
      );
      get().saveState();
    },

    toggleHeadingFolded: (blockId) => {
      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          blocks: tab.blocks.map((b) =>
            b.id === blockId ? setSectionFolded(b, !isSectionFolded(b)) : b,
          ),
        })),
      );

      get().saveState();
    },

    toggleSubheadingsFolded: (blockId) => {
      set((s) =>
        withFoldedBlocks(s, (blocks) => toggleSubsections(blocks, blockId)),
      );

      get().saveState();
    },

    toggleAllSectionsFolded: () => {
      if (foldsAllSections(get()) === null) {
        return;
      }

      set((s) =>
        getRunbookView(s) === RunbookView.VARIABLES
          ? withToggledVariableSections(s)
          : withFoldedBlocks(s, toggleHeadings),
      );

      get().saveState();
    },

    toggleCollapseAll: () => {
      const state = get();
      if (getRunbookView(state) === RunbookView.VARIABLES) {
        state.toggleAllSectionsFolded();
      } else {
        state.toggleAllBlocksFolded();
      }
    },

    reorderBlocks: (sourceId, targetId) => {
      const state = get();
      const active = getActiveTab(state);
      if (state.mode === AppMode.READ || !active) {
        return;
      }

      const { blocks } = active;
      const sourceIndex = blocks.findIndex((b) => b.id === sourceId);
      const targetIndex = blocks.findIndex((b) => b.id === targetId);

      // A folded heading moves with its section
      const moving = new Set(
        withFoldedSections(
          blocks,
          actsOnBlockSelection(state, sourceId)
            ? state.selectedBlockIds
            : [sourceId],
        ),
      );
      const target = blocks[targetIndex];

      if (sourceIndex < 0 || !target || moving.has(target)) {
        return;
      }

      const reordered = blocks.filter((b) => !moving.has(b));
      let insertIndex = reordered.indexOf(target);

      // Dropped below a folded heading lands after what it hides
      if (sourceIndex < targetIndex) {
        const landing = withFoldedSections(blocks, [targetId]);
        insertIndex += landing.filter((b) => !moving.has(b)).length;
      }

      reordered.splice(insertIndex, 0, ...moving);

      // A different block may now be the first one, which names the runbook
      set((s) =>
        withActiveTabRelabeled(s, (tab) => ({
          ...tab,
          blocks: keepVisible(tab.blocks, reordered),
        })),
      );

      get().saveState();
    },

    clearFlash: (blockId) =>
      set((s) =>
        s.flashBlockIds.has(blockId)
          ? { flashBlockIds: withSetMember(s.flashBlockIds, blockId, false) }
          : {},
      ),

    consumeBlockFocus: () => set({ pendingFocusBlockId: null }),
  };
}
