import { CssClass } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { classNames } from "@/utils/string";
import { useRef, useState, type ReactNode, type RefObject } from "react";
import { ThreeDots, ThreeDotsVertical } from "react-bootstrap-icons";

import {
  ContextMenu,
  ContextMenuAlign,
  type ContextMenuAnchor,
} from "./ContextMenu";

interface Props {
  title: string;
  children: ReactNode;
  className?: string;
  align?: ContextMenuAlign;
  look?: IconButtonLook;
  triggerClassName?: string;
  horizontal?: boolean;
  /** Replaces the three dots on the trigger. */
  icon?: ReactNode;
  /** Opens beside the trigger's closest match instead of below the trigger. */
  besideSelector?: string;
  /** Lets the owner anchor something else on the trigger. */
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

export function ActionsMenu({
  title,
  children,
  className,
  align = ContextMenuAlign.START,
  look = IconButtonLook.FLAT,
  triggerClassName,
  horizontal = false,
  icon,
  besideSelector,
  triggerRef: ownerTriggerRef,
}: Props) {
  const ownTriggerRef = useRef<HTMLButtonElement>(null);
  const triggerRef = ownerTriggerRef ?? ownTriggerRef;
  const [anchor, setAnchor] = useState<ContextMenuAnchor | null>(null);

  const toggle = () => {
    const trigger = triggerRef.current;

    if (anchor !== null || !trigger) {
      setAnchor(null);
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const container = besideSelector && trigger.closest(besideSelector);
    if (container) {
      const box = container.getBoundingClientRect();
      setAnchor({ x: box.right, y: rect.top, flipX: box.left });
      return;
    }

    setAnchor({
      x: align === ContextMenuAlign.END ? rect.right : rect.left,
      y: rect.bottom,
    });
  };

  return (
    <div
      className={classNames(className, anchor && CssClass.MENU_OPEN)}
      onMouseDown={(event) => event.preventDefault()}
    >
      <IconButton
        ref={triggerRef}
        look={look}
        className={triggerClassName}
        label={title}
        onClick={toggle}
        aria-haspopup={AriaRole.MENU}
        aria-expanded={anchor !== null}
      >
        {icon ??
          (horizontal ? (
            <ThreeDots className={CssClass.ICON_MD} />
          ) : (
            <ThreeDotsVertical className={CssClass.ICON_MD} />
          ))}
      </IconButton>

      {anchor && (
        <ContextMenu
          anchor={anchor}
          align={align}
          triggerRef={triggerRef}
          onClose={() => setAnchor(null)}
        >
          {children}
        </ContextMenu>
      )}
    </div>
  );
}
