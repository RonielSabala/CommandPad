import { CssClass } from "@/common/constants/css";
import { NoteStyle } from "@/common/enums";
import type {
  Block,
  CommandBlock,
  ImageBlock,
  NoteBlock,
} from "@/common/types";
import { useClampSurfaceStyle } from "@/hooks/useClampSurface";
import { useTranslation } from "@/i18n";
import { useStoreActions, type EmbeddedImageSlide } from "@/store/store";
import type { VariableMap } from "@/utils/resolution";
import { classNames } from "@/utils/string";
import { useRef } from "react";

import { CommandPreview } from "../command/CommandPreview";
import { DividerLine } from "../divider/DividerBlock";
import { ImageEmpty } from "../image/ImageEmpty";
import { ImageView } from "../image/ImageView";
import { NoteLine, type HeadingFold } from "../note/NoteLine";
import { NotePreview } from "../note/NotePreview";

export interface EmbeddedBlockProps<T extends Block = Block> {
  block: T;
  variableMap: VariableMap;
  secretKeys: ReadonlySet<string>;
  scopeId: string;
  /** The source keys of the embeds this one sits in, outermost first. */
  trail: readonly string[];
  images: EmbeddedImageSlide[];
  fold?: HeadingFold;
}

export function EmbeddedCommand({
  block,
  variableMap,
  secretKeys,
  scopeId,
}: EmbeddedBlockProps<CommandBlock>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const clampStyle = useClampSurfaceStyle();

  return (
    <div
      ref={rootRef}
      className={classNames(CssClass.COMMAND_CARD, CssClass.CLAMP_SURFACE)}
      style={clampStyle}
    >
      <CommandPreview
        clampId={scopeId}
        text={block.text}
        variableMap={variableMap}
        secretKeys={secretKeys}
        surfaceRef={rootRef}
      />
    </div>
  );
}

export function EmbeddedNote({ block, fold }: EmbeddedBlockProps<NoteBlock>) {
  const t = useTranslation();
  const style = block.style ?? NoteStyle.BODY;

  return (
    <NoteLine fold={fold}>
      <NotePreview
        text={block.text}
        placeholder={t.note.stylePlaceholder[style]}
        className={`style-${style}`}
        standalone
      />
    </NoteLine>
  );
}

export function EmbeddedImage({
  block,
  scopeId,
  images,
}: EmbeddedBlockProps<ImageBlock>) {
  const { openImageViewer } = useStoreActions();
  if (!block.src) {
    return <ImageEmpty />;
  }

  return (
    <ImageView
      src={block.src}
      alt={block.alt}
      embeddedId={scopeId}
      onExpand={() => openImageViewer(scopeId, images)}
    />
  );
}

export function EmbeddedDivider() {
  return <DividerLine />;
}
