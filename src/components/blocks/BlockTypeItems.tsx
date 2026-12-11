import { BLOCK_TYPE_ORDER } from "@/blocks";
import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import type { BlockType } from "@/common/enums";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import { useTranslation } from "@/i18n";

import { getBlockIcon } from "./blockViews";

interface Props {
  onSelect: (type: BlockType) => void;
}

/** A menu item per block type to insert. */
export function BlockTypeItems({ onSelect }: Props) {
  const t = useTranslation();

  return BLOCK_TYPE_ORDER.map((type) => {
    const Icon = getBlockIcon(type);
    return (
      <ContextMenuItem
        key={type}
        icon={<Icon className={STANDARD_ICON_CLASS} />}
        onSelect={() => onSelect(type)}
      >
        {t.blocks.typeLabel[type]}
      </ContextMenuItem>
    );
  });
}
