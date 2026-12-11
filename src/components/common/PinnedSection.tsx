import { PinnedSectionConfig } from "@/common/config";
import { ScrollIntoView } from "@/common/constants/dom";
import type { PinnedPlace } from "@/common/types";
import { NotePreview } from "@/components/blocks/note/NotePreview";
import { beforeFirstPaint, toPx } from "@/utils/dom";
import { noteToPlainText } from "@/utils/markdown";
import { findScrollContainer, scrollParentBox } from "@/utils/scrollParent";
import { classNames, classSelector } from "@/utils/string";
import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

import "./PinnedSection.css";

interface Props extends PinnedPlace {
  id: string;
  rowAttr: string;
  /** The class of the line a section's name sits on. */
  lineClass: string;
  /** The section's name, as written. */
  text: string;
  placeholder: string;
  nameClass: string;
  /** Whether another section waits behind it to take its place back. */
  coversSection?: boolean;
  onFold: (id: string) => void;
  children: (name: ReactNode, fold: () => void) => ReactElement;
}

function findRow(track: HTMLElement | null, rowAttr: string, id: string) {
  return track?.parentElement?.querySelector<HTMLElement>(
    `:scope > [${rowAttr}="${id}"]`,
  );
}

export function PinnedSection({
  id,
  rowAttr,
  lineClass,
  text,
  placeholder,
  nameClass,
  slot,
  start,
  end,
  startId,
  meetsSection,
  coversSection,
  onFold,
  children,
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);

  // Shows once its own line passes where the copy draws it
  useEffect(() => {
    const lineSelector = classSelector(lineClass);
    const pin = pinRef.current;
    const line = pin?.querySelector<HTMLElement>(lineSelector);
    const startLine = findRow(
      trackRef.current,
      rowAttr,
      startId,
    )?.querySelector(lineSelector);

    if (!pin || !line || !startLine) {
      return;
    }

    const top = slot * pin.offsetHeight + (startId === id ? line.offsetTop : 0);
    const root = findScrollContainer(pin);
    const { UNBOUNDED_MARGIN: far } = PinnedSectionConfig;

    const setPinned = (pinned: boolean) =>
      pin.classList.toggle("is-pinned", pinned);

    const observer = new IntersectionObserver(
      (entries) => {
        const { boundingClientRect, rootBounds } = entries[entries.length - 1];

        if (rootBounds && boundingClientRect.height > 0) {
          setPinned(boundingClientRect.top < rootBounds.top);
        }
      },
      {
        root,
        rootMargin: `${toPx(-top)} ${far} ${far}`,
        threshold: 1,
      },
    );

    observer.observe(startLine);

    const cancelMeasure = beforeFirstPaint(pin, () => {
      const pinned =
        startLine.getBoundingClientRect().top < scrollParentBox(root).top + top;

      return () => setPinned(pinned);
    });

    return () => {
      observer.disconnect();
      cancelMeasure();
    };
  }, [id, startId, slot, rowAttr, lineClass]);

  const fold = () => {
    const row = findRow(trackRef.current, rowAttr, id);

    flushSync(() => onFold(id));
    row?.scrollIntoView({ block: ScrollIntoView.BLOCK_START });
  };

  return (
    <div
      ref={trackRef}
      className={classNames(
        "pinned-section-track",
        meetsSection && "meets-section",
        coversSection && "covers-section",
      )}
      style={
        {
          gridRow: `${start + 1} / ${end + 1}`,
          [PinnedSectionConfig.SLOT_PROPERTY]: slot,
        } as CSSProperties
      }
    >
      <div ref={pinRef} className="pinned-section">
        {children(
          <button
            className="pinned-section-name"
            tabIndex={-1}
            aria-label={noteToPlainText(text) || placeholder}
            onClick={() =>
              findRow(trackRef.current, rowAttr, id)?.scrollIntoView({
                block: ScrollIntoView.BLOCK_START,
                behavior: ScrollIntoView.BEHAVIOR_SMOOTH,
              })
            }
          >
            <div inert>
              <NotePreview
                text={text}
                placeholder={placeholder}
                className={nameClass}
              />
            </div>
          </button>,
          fold,
        )}
      </div>
    </div>
  );
}
