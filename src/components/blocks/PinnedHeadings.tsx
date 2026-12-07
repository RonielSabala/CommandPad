import { PinnedHeadingConfig } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { DataAttr, ScrollIntoView } from "@/common/constants/dom";
import { BlockType, NoteStyle } from "@/common/enums";
import type { Block, NoteBlock } from "@/common/types";
import { SectionFoldToggle } from "@/components/common/SectionFold";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import {
  getBlockOutline,
  pinnedSections,
  visibleBlocks,
  type PinnedSection,
} from "@/utils/blockOutline";
import { toPx } from "@/utils/dom";
import { noteToPlainText } from "@/utils/markdown";
import { findScrollContainer } from "@/utils/scrollParent";
import { classNames, classSelector } from "@/utils/string";
import { memo, useEffect, useRef, type CSSProperties } from "react";
import { flushSync } from "react-dom";

import { NotePreview } from "./note/NotePreview";
import "./PinnedHeadings.css";

interface Props extends PinnedSection {
  block: NoteBlock;
  /** Whether another heading waits behind it to take its place back. */
  coversHeading: boolean;
}

function findRow(track: HTMLElement | null, id: string): HTMLElement | null {
  return (
    track?.parentElement?.querySelector<HTMLElement>(
      `:scope > [${DataAttr.BLOCK_ID}="${id}"]`,
    ) ?? null
  );
}

const PinnedHeading = memo(function PinnedHeading({
  block,
  slot,
  start,
  end,
  startId,
  meetsHeading,
  coversHeading,
}: Props) {
  const t = useTranslation();
  const { toggleHeadingFolded } = useStoreActions();

  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);

  const { id } = block;
  const style = block.style ?? NoteStyle.BODY;

  // Shows once its own line passes where the copy draws it
  useEffect(() => {
    const pin = pinRef.current;
    const line = lineRef.current;
    const startLine = findRow(trackRef.current, startId)?.querySelector(
      classSelector(CssClass.NOTE_LINE),
    );

    if (!pin || !line || !startLine) {
      return;
    }

    const top = slot * pin.offsetHeight + (startId === id ? line.offsetTop : 0);
    const { UNBOUNDED_MARGIN: far } = PinnedHeadingConfig;

    const observer = new IntersectionObserver(
      (entries) => {
        const { boundingClientRect, rootBounds } = entries[entries.length - 1];

        pin.classList.toggle(
          "is-pinned",
          rootBounds !== null && boundingClientRect.top < rootBounds.top,
        );
      },
      {
        root: findScrollContainer(pin),
        rootMargin: `${toPx(-top)} ${far} ${far}`,
        threshold: 1,
      },
    );

    observer.observe(startLine);
    return () => observer.disconnect();
  }, [id, startId, slot, style]);

  return (
    <div
      ref={trackRef}
      className={classNames(
        "pinned-heading-track",
        meetsHeading && "meets-heading",
        coversHeading && "covers-heading",
      )}
      style={
        {
          gridRow: `${start + 1} / ${end + 1}`,
          [PinnedHeadingConfig.SLOT_PROPERTY]: slot,
        } as CSSProperties
      }
    >
      <div ref={pinRef} className="pinned-heading">
        <div ref={lineRef} className={CssClass.NOTE_LINE}>
          <SectionFoldToggle
            collapsed={false}
            tabIndex={-1}
            onToggle={() => {
              const row = findRow(trackRef.current, id);

              flushSync(() => toggleHeadingFolded(id));
              row?.scrollIntoView({ block: ScrollIntoView.BLOCK_START });
            }}
          />

          <button
            className="pinned-heading-text"
            tabIndex={-1}
            aria-label={noteToPlainText(block.text)}
            onClick={() =>
              findRow(trackRef.current, id)?.scrollIntoView({
                block: ScrollIntoView.BLOCK_START,
                behavior: ScrollIntoView.BEHAVIOR_SMOOTH,
              })
            }
          >
            <div inert>
              <NotePreview
                text={block.text}
                placeholder={t.note.stylePlaceholder[style]}
                styleClass={`style-${style}`}
              />
            </div>
          </button>
        </div>
      </div>
    </div>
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
          coversHeading={covering.has(block.id)}
          {...place}
        />
      ),
  );
});
