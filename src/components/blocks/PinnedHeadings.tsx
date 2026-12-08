import { CssClass } from "@/common/constants/css";
import { DataAttr } from "@/common/constants/dom";
import { BlockType, NoteStyle } from "@/common/enums";
import type { Block, NoteBlock, PinnedPlace } from "@/common/types";
import { PinnedSection } from "@/components/common/PinnedSection";
import { SectionFoldToggle } from "@/components/common/SectionFold";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import {
  getBlockOutline,
  pinnedSections,
  visibleBlocks,
} from "@/utils/blockOutline";
import { memo } from "react";

interface Props extends PinnedPlace {
  block: NoteBlock;
  coversSection: boolean;
}

const PinnedHeading = memo(function PinnedHeading({ block, ...place }: Props) {
  const t = useTranslation();
  const { toggleHeadingFolded } = useStoreActions();
  const style = block.style ?? NoteStyle.BODY;

  return (
    <PinnedSection
      key={style}
      id={block.id}
      rowAttr={DataAttr.BLOCK_ID}
      lineClass={CssClass.NOTE_LINE}
      text={block.text}
      placeholder={t.note.stylePlaceholder[style]}
      nameClass={`style-${style}`}
      onFold={toggleHeadingFolded}
      {...place}
    >
      {(name, fold) => (
        <div className={CssClass.NOTE_LINE}>
          <SectionFoldToggle collapsed={false} tabIndex={-1} onToggle={fold} />
          {name}
        </div>
      )}
    </PinnedSection>
  );
});

export const PinnedHeadings = memo(function PinnedHeadings({
  blocks,
  count,
}: {
  blocks: Block[];
  count: number;
}) {
  const outline = getBlockOutline(blocks);
  const pins = pinnedSections(visibleBlocks(blocks, outline), outline, count);
  const covering = new Set(
    pins
      .filter(({ block, startId }) => startId !== block.id)
      .map(({ startId }) => startId),
  );

  return pins.map(
    ({ block, ...place }) =>
      block.type === BlockType.NOTE && (
        <PinnedHeading
          key={`${block.id}:${place.startId}`}
          block={block}
          coversSection={covering.has(block.id)}
          {...place}
        />
      ),
  );
});
