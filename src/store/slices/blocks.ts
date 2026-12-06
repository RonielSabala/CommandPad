import {
  createBlock,
  getBlockLabelText,
  isBlockFoldable,
  isBlockFolded,
  isSectionFolded,
  mapBlockCommandTexts,
  opensSection,
  setBlockFolded,
  setSectionFolded,
} from "@/blocks";
import {
  AppMode,
  BlockType,
  InsertPosition,
  RunbookView,
} from "@/common/enums";
import type { Block, Tab } from "@/common/types";
import {
  getBlockOutline,
  revealBlocks,
  withFoldedSections,
} from "@/utils/blockOutline";
import { withSetMember } from "@/utils/collections";
import { generateId } from "@/utils/id";
import { carryVariables, renameAllCommandTokens } from "@/utils/resolution";
import { toggleAllSections } from "@/utils/variableSections";

import type { StoreKit } from "@/store/kit";
import {
  actsOnBlockSelection,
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
  | "toggleCollapseAll"
  | "reorderBlocks"
  | "clearFlash"
  | "consumeBlockFocus"
>;

interface PlacedBlocks {
  blocks: Block[];
  /** The placed blocks a folded section doesn't hide. */
  shown: Set<string>;
}

/** Unfolds a section the placed run of blocks landed inside. */
function placeBlocks(blocks: Block[], placed: readonly Block[]): PlacedBlocks {
  const first = placed[0];
  const revealed = first ? revealBlocks(blocks, [first.id]) : blocks;
  const { hidden } = getBlockOutline(revealed);

  return {
    blocks: revealed,
    shown: new Set(placed.map((b) => b.id).filter((id) => !hidden.has(id))),
  };
}

export function createBlocksSlice(
  kit: StoreKit,
  services: StoreServices,
): BlocksActions {
  const { set, get, debouncedSaveState } = kit;
  const { persistTabContent } = services;

  return {
    addBlock: async (blockType, anchor) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }
      if (state.tabs.length === 0) {
        await get().createNewTab();
      }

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

          return { ...tab, blocks: revealBlocks(blocks, [newBlock.id]) };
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
          blocks: tab.blocks.filter((b) => !idsToRemove.has(b.id)),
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
      const idsToDuplicate = withFoldedSections(
        active.blocks,
        isFromSelection ? state.selectedBlockIds : [blockId],
      );

      const lastId = idsToDuplicate[idsToDuplicate.length - 1];
      const lastIndex = active.blocks.findIndex((b) => b.id === lastId);

      const copyIds = new Map<string, string>();
      const duplicated = idsToDuplicate
        .map((id) => {
          const source = active.blocks.find((b) => b.id === id);
          if (!source) {
            return null;
          }

          const copy = { ...source, id: generateId() };
          copyIds.set(id, copy.id);

          return copy;
        })
        .filter((b): b is Block => b !== null);

      const blocks = [...active.blocks];
      blocks.splice(lastIndex + 1, 0, ...duplicated);
      const placed = placeBlocks(blocks, duplicated);

      set((s) => ({
        ...withActiveTab(s, (tab) => ({ ...tab, blocks: placed.blocks })),
        flashBlockIds: placed.shown,
        pendingFocusBlockId: isFromSelection
          ? null
          : (copyIds.get(blockId) ?? null),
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
      const copying = new Set(withFoldedSections(source.blocks, blockIds));
      const ordered = source.blocks.filter((b) => copying.has(b.id));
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

      let copied: Tab | undefined;
      let placed: PlacedBlocks | undefined;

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

          placed = placeBlocks(blocks, copies);
          copied = {
            ...t,
            blocks: placed.blocks,
            variables: [...t.variables, ...carriedVariables],
          };

          return copied;
        });

        return {
          ...relabelTab({ ...s, tabs }, copied ?? null),
          flashBlockIds: placed?.shown ?? new Set(),
        };
      });

      // saveState only persists the active tab, so another target is written here
      if (copied?.runbookId && copied.id !== getActiveTab(get())?.id) {
        persistTabContent(copied.runbookId, copied);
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
          blocks: tab.blocks.map((b) =>
            b.id === blockId && b.type === type
              ? ({ ...b, ...patch } as Block)
              : b,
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
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const active = getActiveTab(state);
      if (!active) {
        return;
      }

      const folded = !active.blocks
        .filter(isBlockFoldable)
        .every(isBlockFolded);

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          blocks: tab.blocks.map((b) => setBlockFolded(b, folded)),
        })),
      );
      get().saveState();
    },

    toggleHeadingFolded: (blockId) => {
      const block = getActiveTab(get())?.blocks.find((b) => b.id === blockId);
      if (!block || !opensSection(block)) {
        return;
      }

      const folded = !isSectionFolded(block);
      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          blocks: tab.blocks.map((b) =>
            b.id === blockId ? setSectionFolded(b, folded) : b,
          ),
        })),
      );

      get().saveState();
    },

    toggleCollapseAll: () => {
      const state = get();
      const tab = getActiveTab(state);
      if (getRunbookView(state) !== RunbookView.VARIABLES) {
        state.toggleAllBlocksFolded();
        return;
      }

      if (!tab?.variableSections.length) {
        return;
      }

      const variableSections = toggleAllSections(tab);
      const hidden = variableSections.some((section) => section.collapsed)
        ? new Set(
            tab.variables
              .slice(variableSections[0].start)
              .map((variable) => variable.id),
          )
        : new Set<string>();

      set((s) => ({
        ...withActiveTab(s, (t) => ({ ...t, variableSections })),
        selectedVariableIds: new Set(
          [...s.selectedVariableIds].filter((id) => !hidden.has(id)),
        ),
      }));

      get().saveState();
    },

    reorderBlocks: (sourceId, targetId) => {
      const state = get();
      if (state.mode === AppMode.READ || sourceId === targetId) {
        return;
      }
      const active = getActiveTab(state);
      if (!active) {
        return;
      }

      // A folded heading moves with its section
      const movingIds = withFoldedSections(
        active.blocks,
        actsOnBlockSelection(state, sourceId)
          ? state.selectedBlockIds
          : [sourceId],
      );

      const targetIndex = active.blocks.findIndex((b) => b.id === targetId);
      const sourceIndex = active.blocks.findIndex((b) => b.id === sourceId);
      if (sourceIndex < 0 || targetIndex < 0) {
        return;
      }

      // Dropped below a folded heading lands after what it hides
      const movingDown = sourceIndex < targetIndex;
      const anchorId = movingDown
        ? (withFoldedSections(active.blocks, [targetId])
            .filter((id) => !movingIds.includes(id))
            .at(-1) ?? targetId)
        : targetId;

      const movingBlocks = movingIds
        .map((id) => active.blocks.find((b) => b.id === id))
        .filter((b): b is Block => b !== undefined)
        .sort((a, b) => active.blocks.indexOf(a) - active.blocks.indexOf(b));

      // A different block may now be the first one, which names the runbook
      set((s) =>
        withActiveTabRelabeled(s, (tab) => {
          const remaining = tab.blocks.filter((b) => !movingIds.includes(b.id));
          const newTargetIndex = remaining.findIndex((b) => b.id === anchorId);

          const insertIndex = movingDown ? newTargetIndex + 1 : newTargetIndex;
          remaining.splice(insertIndex, 0, ...movingBlocks);

          return {
            ...tab,
            blocks: placeBlocks(remaining, movingBlocks).blocks,
          };
        }),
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
