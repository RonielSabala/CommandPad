import { DRAG_TIMEOUT_MS, PinnedHeadingConfig } from "@/common/config";
import { CssClass, REVEAL_TONE_CLASS } from "@/common/constants/css";
import { DataAttr } from "@/common/constants/dom";
import { DragEffect } from "@/common/constants/events";
import { AppMode, LassoMode, SelectionGroup } from "@/common/enums";
import type { Block, Variable } from "@/common/types";
import { DragHandle } from "@/components/common/DragHandle";
import { blockDrag, clearBlockDrag } from "@/hooks/blockDrag";
import { lasso } from "@/hooks/lasso";
import {
  getActiveTab,
  useStore,
  useStoreActions,
  useStoreApi,
} from "@/store/store";
import {
  getBlockOutline,
  sectionDepth,
  visibleBlocks,
} from "@/utils/blockOutline";
import { applyDragImage } from "@/utils/dom";
import { getBlockScope } from "@/utils/resolution";
import { classNames, classSelector } from "@/utils/string";
import {
  memo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react";

import { BlockActionsMenu } from "./BlockActionsMenu";
import "./BlockItem.css";
import { getBlockComponent, type BlockViewProps } from "./blockViews";

interface Props extends BlockViewProps {
  /** How many sections the block is inside. */
  depth: number;
}

export const BlockItem = memo(function BlockItem({
  block,
  variableMap,
  secretKeys,
  sectionSize,
  depth,
}: Props) {
  const store = useStoreApi();
  const isSelected = useStore((state) => state.selectedBlockIds.has(block.id));
  const isFlashing = useStore((state) => state.flashBlockIds.has(block.id));
  const { clearFlash, clearBlockReveal, reorderBlocks, setBlockSelected } =
    useStoreActions();
  const revealTone = useStore((state) =>
    state.revealedBlockId === block.id ? state.blockRevealTone : null,
  );

  const [draggable, setDraggable] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const BlockView = getBlockComponent(block.type);
  const disarmTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const onDragOver = (event: DragEvent) => {
    if (!blockDrag.srcId) {
      return;
    }

    event.preventDefault();

    const activeTabId = getActiveTab(store.getState())?.id ?? null;
    const isCrossTab = blockDrag.sourceTabId !== activeTabId;

    event.dataTransfer.dropEffect = isCrossTab
      ? DragEffect.COPY
      : DragEffect.MOVE;

    if (blockDrag.srcId !== block.id) {
      setDragOver(true);
    }
  };

  return (
    <div
      className={classNames(
        CssClass.BLOCK_ITEM,
        CssClass.REORDER_ROW,
        dragging && CssClass.DRAGGING,
        dragOver && CssClass.DRAG_OVER,
        isFlashing && CssClass.DUPLICATE_FLASH,
        revealTone && CssClass.ROW_REVEAL,
        revealTone && REVEAL_TONE_CLASS[revealTone],
        isSelected && "block-selected",
      )}
      style={{ [PinnedHeadingConfig.DEPTH_PROPERTY]: depth } as CSSProperties}
      {...{ [DataAttr.BLOCK_ID]: block.id }}
      draggable={draggable}
      onDragStart={(event) => {
        if (!draggable) {
          event.preventDefault();
          return;
        }

        const state = store.getState();

        blockDrag.srcId = block.id;
        blockDrag.sourceTabId = getActiveTab(state)?.id ?? null;
        blockDrag.blockIds = state.selectedBlockIds.has(block.id)
          ? [...state.selectedBlockIds]
          : [block.id];

        setDragging(true);

        // Move within the list, copy when dropped onto another tab
        event.dataTransfer.effectAllowed = DragEffect.COPY_MOVE;

        // Blocks without a drag image drag their surface
        applyDragImage(event, classSelector(CssClass.BLOCK_SURFACE));
      }}
      onDragEnd={() => {
        clearBlockDrag();
        setDraggable(false);
        setDragging(false);
        setDragOver(false);
      }}
      onDragEnter={onDragOver}
      onDragOver={onDragOver}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node))
          setDragOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setDragOver(false);

        const { srcId, sourceTabId, blockIds } = blockDrag;
        if (!srcId) {
          return;
        }

        const state = store.getState();
        const activeTabId = getActiveTab(state)?.id ?? null;

        // Blocks arriving from another tab
        if (sourceTabId && activeTabId && sourceTabId !== activeTabId) {
          state.copyBlocksToTab(sourceTabId, activeTabId, blockIds, block.id);
          return;
        }

        if (srcId !== block.id) {
          reorderBlocks(srcId, block.id);
        }
      }}
      onMouseEnter={() => {
        const drag = lasso[SelectionGroup.BLOCK];
        if (drag.active && store.getState().mode !== AppMode.READ) {
          setBlockSelected(block.id, drag.mode === LassoMode.SELECT);
        }
      }}
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }

        if (isFlashing) {
          clearFlash(block.id);
        }

        if (revealTone) {
          clearBlockReveal();
        }
      }}
    >
      <BlockView
        block={block}
        variableMap={variableMap}
        secretKeys={secretKeys}
        sectionSize={sectionSize}
      />

      <div
        className={classNames(CssClass.ITEM_CONTROL, CssClass.ITEM_DRAG_HANDLE)}
      >
        <DragHandle
          handleProps={{
            onMouseDown: () => setDraggable(true),
            onMouseUp: () => {
              clearTimeout(disarmTimer.current);
              disarmTimer.current = setTimeout(
                () => setDraggable(false),
                DRAG_TIMEOUT_MS,
              );
            },
          }}
        />
      </div>

      <BlockActionsMenu
        block={block}
        variableMap={variableMap}
        secretKeys={secretKeys}
      />
    </div>
  );
});

/** The rows of the blocks no folded heading hides. */
export function BlockItems({
  blocks,
  variables,
}: {
  blocks: Block[];
  variables: Variable[];
}) {
  const outline = getBlockOutline(blocks);

  return visibleBlocks(blocks, outline).map((block) => {
    const scope = getBlockScope(block, variables);

    return (
      <BlockItem
        key={block.id}
        block={block}
        variableMap={scope.variableMap}
        secretKeys={scope.secretKeys}
        sectionSize={outline.sizes.get(block.id)}
        depth={sectionDepth(outline, block)}
      />
    );
  });
}
