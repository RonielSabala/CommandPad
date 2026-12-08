import { CssClass } from "@/common/constants/css";
import { DataAttr } from "@/common/constants/dom";
import { asButton } from "@/components/common/asButton";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";

import "./ImageView.css";

interface Props {
  src: string;
  alt?: string;
  /** Identifies an embedded image. */
  embeddedId?: string;
  onExpand?: () => void;
  onError?: () => void;
}

export function ImageView({ src, alt, embeddedId, onExpand, onError }: Props) {
  const t = useTranslation();

  return (
    <img
      className={classNames(
        "image-view",
        onExpand && "is-clickable",
        onExpand && CssClass.SELECT_KEY_INERT,
      )}
      src={src}
      alt={alt ?? ""}
      draggable={false}
      {...{ [DataAttr.EMBEDDED_IMAGE_ID]: embeddedId }}
      {...tooltip(onExpand && t.image.viewFullscreen)}
      {...(onExpand ? asButton(onExpand) : {})}
      onError={onError}
    />
  );
}
