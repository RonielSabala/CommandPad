import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { classNames } from "@/utils/string";
import type { ComponentPropsWithRef } from "react";

export const IconButtonLook = {
  /** A box around the icon. */
  FRAMED: "framed",
  /** The icon alone. */
  FLAT: "flat",
  /** A background on hover. */
  SOFT: "soft",
  /** `SOFT`, for a toolbar. */
  TOOL: "tool",
} as const;
export type IconButtonLook =
  (typeof IconButtonLook)[keyof typeof IconButtonLook];

const LOOK_CLASS: Record<IconButtonLook, string> = {
  [IconButtonLook.FRAMED]: classNames(CssClass.BTN, CssClass.BTN_ICON),
  [IconButtonLook.FLAT]: classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON),
  [IconButtonLook.SOFT]: classNames(CssClass.BTN, CssClass.BTN_SOFT_ICON),
  [IconButtonLook.TOOL]: classNames(
    CssClass.BTN,
    CssClass.BTN_SOFT_ICON,
    CssClass.BTN_TOOL,
  ),
};

interface Props extends Omit<ComponentPropsWithRef<"button">, "aria-label"> {
  label: string;
  tip?: string | null;
  look?: IconButtonLook;
}

/** A button that shows only an icon. */
export function IconButton({
  label,
  tip = label,
  look,
  className,
  ...props
}: Props) {
  return (
    <button
      type={ButtonType.BUTTON}
      className={classNames(look && LOOK_CLASS[look], className)}
      aria-label={label}
      {...tooltip(tip)}
      {...props}
    />
  );
}
