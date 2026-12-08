import { BLOCK_TYPE_ORDER } from "@/blocks";
import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { BlockType, type InsertPosition } from "@/common/enums";
import { ActionsMenu } from "@/components/common/contextMenu/ActionsMenu";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { DeleteMenuItem } from "@/components/common/contextMenu/DeleteMenuItem";
import { FoldMenuItem } from "@/components/common/contextMenu/FoldMenuItem";
import { InsertSubmenus } from "@/components/common/contextMenu/InsertSubmenus";
import { SelectionActionsContext } from "@/components/common/contextMenu/selectionActionsContext";
import { SelectionToggleItem } from "@/components/common/contextMenu/SelectionToggleItem";
import { InfoMenuItem } from "@/components/common/info/InfoMenuItem";
import { useInfoTooltip } from "@/components/common/info/useInfoTooltip";
import { CopyIcon, DuplicateIcon } from "@/components/icons";
import { useScopedTab } from "@/components/tabs/tabScope";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { foldsSubsections } from "@/utils/blockOutline";
import { classNames } from "@/utils/string";
import { useContext } from "react";

import { getBlockIcon, getBlockInfo, type BlockViewProps } from "./blockViews";

type Props = BlockViewProps;

interface InsertItemsProps {
  blockId: string;
  position: InsertPosition;
}

function InsertItems({ blockId, position }: InsertItemsProps) {
  const t = useTranslation();
  const { addBlock } = useStoreActions();

  return BLOCK_TYPE_ORDER.map((type) => {
    const Icon = getBlockIcon(type);
    return (
      <ContextMenuItem
        key={type}
        icon={<Icon className={STANDARD_ICON_CLASS} />}
        onSelect={() => void addBlock(type, { blockId, position })}
      >
        {t.blocks.typeLabel[type]}
      </ContextMenuItem>
    );
  });
}

/** Folds or unfolds every subheading under a heading that has any. */
function SubheadingsToggleItem({ blockId }: { blockId: string }) {
  const t = useTranslation();
  const { toggleSubheadingsFolded } = useStoreActions();

  const folds = useScopedTab((tab) =>
    tab ? foldsSubsections(tab.blocks, blockId) : null,
  );

  return (
    <FoldMenuItem
      folds={folds}
      collapseLabel={t.blocks.collapseSubheadings}
      expandLabel={t.blocks.expandSubheadings}
      onSelect={() => toggleSubheadingsFolded(blockId)}
    />
  );
}

export function BlockActionsMenu({ block, variableMap, secretKeys }: Props) {
  const t = useTranslation();
  const info = useInfoTooltip();
  const Info = getBlockInfo(block.type);
  const blockId = block.id;
  const isNote = block.type === BlockType.NOTE;
  const { duplicateBlock, removeBlock, toggleBlockSelection } =
    useStoreActions();

  const isSelected = useStore((state) => state.selectedBlockIds.has(blockId));
  const canSelect = useContext(SelectionActionsContext);
  const selectionCount = useStore((state) =>
    state.selectedBlockIds.has(blockId) ? state.selectedBlockIds.size : 1,
  );

  return (
    <>
      <ActionsMenu
        className={classNames(
          CssClass.ITEM_CONTROL,
          CssClass.ITEM_ACTIONS,
          info.menuClassName,
        )}
        title={t.blocks.actions}
        triggerRef={info.triggerRef}
      >
        {isNote && (
          <>
            <ContextMenuItem
              icon={<CopyIcon className={STANDARD_ICON_CLASS} />}
              onSelect={() => void navigator.clipboard.writeText(block.text)}
              disabled={!block.text.trim()}
            >
              {t.blocks.copyNote}
            </ContextMenuItem>

            <SubheadingsToggleItem blockId={blockId} />

            <ContextMenuSeparator />
          </>
        )}

        {canSelect && (
          <SelectionToggleItem
            selected={isSelected}
            onToggle={() => toggleBlockSelection(blockId)}
            selectLabel={t.blocks.select}
            deselectLabel={t.blocks.deselect}
          />
        )}

        <ContextMenuItem
          icon={<DuplicateIcon className={STANDARD_ICON_CLASS} />}
          onSelect={() => duplicateBlock(blockId)}
        >
          {t.blocks.duplicate(selectionCount)}
        </ContextMenuItem>

        <ContextMenuSeparator />

        <InsertSubmenus
          aboveLabel={t.blocks.insertAbove}
          belowLabel={t.blocks.insertBelow}
        >
          {(position) => <InsertItems blockId={blockId} position={position} />}
        </InsertSubmenus>

        <ContextMenuSeparator />

        <InfoMenuItem onSelect={info.open} />

        <ContextMenuSeparator />

        <DeleteMenuItem onSelect={() => removeBlock(blockId)}>
          {t.blocks.delete(selectionCount)}
        </DeleteMenuItem>
      </ActionsMenu>

      {info.render(() => (
        <Info block={block} variableMap={variableMap} secretKeys={secretKeys} />
      ))}
    </>
  );
}
