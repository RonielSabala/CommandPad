import { ButtonType, ScrollIntoView } from "@/common/constants/dom";
import type { ImageBlock } from "@/common/types";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import { withSetMember } from "@/utils/collections";
import { classNames } from "@/utils/string";
import {
  type WheelEvent,
  memo,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import "./ImageLightboxStrip.css";
import { ImagePlaceholderBadge } from "./ImagePlaceholderBadge";

interface Props {
  images: readonly ImageBlock[];
  currentId: string;
  open: boolean;
  onPick: (id: string) => void;
}

// A vertical wheel scrolls the strip sideways
function scrollSideways(event: WheelEvent<HTMLDivElement>) {
  if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
    event.currentTarget.scrollLeft += event.deltaY;
  }
}

export const ImageLightboxStrip = memo(function ImageLightboxStrip({
  images,
  currentId,
  open,
  onPick,
}: Props) {
  const t = useTranslation();
  const stripRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLButtonElement>(null);
  const placed = useRef(false);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());

  // Centers the current thumbnail
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const thumb = currentRef.current;
    if (!open) {
      placed.current = false;
      return;
    }

    if (!strip || !thumb) {
      return;
    }

    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: placed.current
        ? ScrollIntoView.BEHAVIOR_SMOOTH
        : ScrollIntoView.BEHAVIOR_INSTANT,
    });
    placed.current = true;
  }, [open, currentId]);

  return (
    <div
      ref={stripRef}
      className="image-lightbox-strip"
      role="group"
      onWheel={scrollSideways}
    >
      {images.map((image, index) => {
        const isCurrent = image.id === currentId;
        const label = t.image.showImage(index + 1, images.length);

        return (
          <button
            key={image.id}
            ref={isCurrent ? currentRef : undefined}
            type={ButtonType.BUTTON}
            className={classNames(
              "image-lightbox-thumb",
              isCurrent && "is-current",
            )}
            {...tooltip(label)}
            aria-label={label}
            aria-current={isCurrent}
            onClick={() => onPick(image.id)}
          >
            {failed.has(image.src) ? (
              <ImagePlaceholderBadge />
            ) : (
              <img
                className="image-lightbox-thumb-image"
                src={image.src}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
                onError={() =>
                  setFailed((srcs) => withSetMember(srcs, image.src, true))
                }
              />
            )}
          </button>
        );
      })}
    </div>
  );
});
