import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { EventType, Key } from "@/common/constants/events";
import { CheckIcon } from "@/components/icons";
import { clamp } from "@/utils/number";
import { classNames } from "@/utils/string";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import "./ContextMenu.css";
import { focusFirstItem, moveMenuFocus } from "./menuFocus";
import { SubmenuActivationProvider } from "./SubmenuActivationProvider";

export const ContextMenuAlign = {
  START: "start",
  END: "end",
} as const;
export type ContextMenuAlign =
  (typeof ContextMenuAlign)[keyof typeof ContextMenuAlign];

export interface ContextMenuAnchor {
  x: number;
  y: number;
  flipX?: number;
}

interface ContextMenuProps {
  anchor: ContextMenuAnchor;
  onClose: () => void;
  children: ReactNode;
  align?: ContextMenuAlign;
  triggerRef?: RefObject<HTMLElement | null>;
  className?: string;
  /** Opens with its first item focused. */
  focusOnOpen?: boolean;
}

const CloseContext = createContext<(() => void) | null>(null);

export function ContextMenu({
  anchor,
  onClose,
  children,
  align = ContextMenuAlign.START,
  triggerRef,
  className,
  focusOnOpen = false,
}: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(anchor);

  // Keep the menu fully on screen
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) {
      return;
    }

    const maxX = window.innerWidth - menu.offsetWidth;
    const maxY = window.innerHeight - menu.offsetHeight;
    let x =
      align === ContextMenuAlign.END ? anchor.x - menu.offsetWidth : anchor.x;

    if (anchor.flipX !== undefined && x > maxX) {
      x = anchor.flipX - menu.offsetWidth;
    }

    setPosition({
      x: clamp(x, 0, maxX),
      y: clamp(anchor.y, 0, maxY),
    });
  }, [anchor.x, anchor.y, anchor.flipX, align]);

  useEffect(() => {
    if (focusOnOpen) {
      focusFirstItem(menuRef.current);
    }
  }, [focusOnOpen]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (
        !menuRef.current?.contains(target) &&
        !triggerRef?.current?.contains(target)
      ) {
        onClose();
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === Key.ESCAPE) {
        onClose();
      }
    };

    document.addEventListener(EventType.POINTER_DOWN, onPointerDown);
    document.addEventListener(EventType.KEY_DOWN, onKeyDown);
    document.addEventListener(EventType.SCROLL, onClose, true);
    return () => {
      document.removeEventListener(EventType.POINTER_DOWN, onPointerDown);
      document.removeEventListener(EventType.KEY_DOWN, onKeyDown);
      document.removeEventListener(EventType.SCROLL, onClose, true);
    };
  }, [onClose, triggerRef]);

  return createPortal(
    <CloseContext.Provider value={onClose}>
      <SubmenuActivationProvider>
        <div
          className={classNames(
            className,
            CssClass.CONTEXT_MENU,
            CssClass.NO_USER_SELECT,
          )}
          ref={menuRef}
          role={AriaRole.MENU}
          style={{ left: position.x, top: position.y }}
          onKeyDown={moveMenuFocus}
        >
          {children}
        </div>
      </SubmenuActivationProvider>
    </CloseContext.Provider>,
    document.body,
  );
}

interface ContextMenuItemProps {
  children: ReactNode;
  onSelect: () => void;
  icon?: ReactNode;
  checked?: boolean;
  disabled?: boolean;
  danger?: boolean;
  shortcut?: string;
}

export function ContextMenuItem({
  children,
  onSelect,
  icon,
  checked,
  disabled,
  danger,
  shortcut,
}: ContextMenuItemProps) {
  const close = useContext(CloseContext);
  const isCheckbox = checked !== undefined;

  return (
    <button
      className={classNames(CssClass.CONTEXT_MENU_ITEM, danger && "is-danger")}
      role={isCheckbox ? AriaRole.MENU_ITEM_CHECKBOX : AriaRole.MENU_ITEM}
      aria-checked={checked}
      disabled={disabled}
      onClick={() => {
        onSelect();
        close?.();
      }}
    >
      <span className={CssClass.CONTEXT_MENU_ICON}>
        {isCheckbox && checked ? (
          <CheckIcon className={STANDARD_ICON_CLASS} />
        ) : (
          icon
        )}
      </span>

      {children}
      {shortcut && <span className="context-menu-shortcut">{shortcut}</span>}
    </button>
  );
}

export function ContextMenuSeparator() {
  return <div className="context-menu-separator" role={AriaRole.SEPARATOR} />;
}
