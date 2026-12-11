import { CssClass } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { Key } from "@/common/constants/events";
import { classNames } from "@/utils/string";
import {
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChevronRight } from "react-bootstrap-icons";

import { SubmenuActivationContext } from "./contextMenuActivation";
import "./ContextMenuSubmenu.css";
import { focusFirstItem } from "./menuFocus";
import { SubmenuActivationProvider } from "./SubmenuActivationProvider";

interface ContextMenuSubmenuProps {
  children: ReactNode;
  label: ReactNode;
  icon?: ReactNode;
  iconlessItems?: boolean;
  disabled?: boolean;
}

const OPEN_KEYS: ReadonlySet<string> = new Set([
  Key.ARROW_RIGHT,
  Key.ENTER,
  Key.SPACE,
]);

export function ContextMenuSubmenu({
  children,
  label,
  icon,
  iconlessItems,
  disabled = false,
}: ContextMenuSubmenuProps) {
  const id = useId();
  const { activeId, setActiveId } = useContext(SubmenuActivationContext);
  const isActive = activeId === id;

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const focusOnOpen = useRef(false);
  const [flipped, setFlipped] = useState({ x: false, y: false });
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = !disabled && isActive && (hovered || pinned);

  useEffect(() => {
    if (!isActive) {
      setHovered(false);
      setPinned(false);
    }
  }, [isActive]);

  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const panel = panelRef.current;
    if (!open || !wrapper || !panel) {
      return;
    }

    const rect = wrapper.getBoundingClientRect();
    setFlipped({
      x: rect.right + panel.offsetWidth > window.innerWidth,
      y: rect.top + panel.offsetHeight > window.innerHeight,
    });
  }, [open]);

  useEffect(() => {
    if (open && focusOnOpen.current) {
      focusOnOpen.current = false;
      focusFirstItem(panelRef.current);
    }
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) {
      return;
    }

    if (event.target === triggerRef.current && OPEN_KEYS.has(event.key)) {
      event.preventDefault();

      if (open) {
        focusFirstItem(panelRef.current);
      } else {
        focusOnOpen.current = true;
      }

      setActiveId(id);
      setPinned(true);
    } else if (
      event.key === Key.ARROW_LEFT &&
      panelRef.current?.contains(event.target as Node)
    ) {
      event.preventDefault();
      setPinned(false);
      setHovered(false);

      triggerRef.current?.focus({ preventScroll: true });
    }
  };

  return (
    <div
      className="context-menu-submenu"
      ref={wrapperRef}
      onMouseEnter={() => {
        setHovered(true);
        setActiveId(id);
      }}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={onKeyDown}
    >
      <button
        ref={triggerRef}
        className={CssClass.CONTEXT_MENU_ITEM}
        disabled={disabled}
        role={AriaRole.MENU_ITEM}
        aria-haspopup={AriaRole.MENU}
        aria-expanded={open}
        onClick={() => {
          setActiveId(id);
          setPinned((value) => !value);
        }}
      >
        <span className={CssClass.CONTEXT_MENU_ICON}>{icon}</span>

        {label}

        <ChevronRight
          className={classNames("context-menu-submenu-arrow", CssClass.ICON_SM)}
        />
      </button>

      {open && (
        <div
          className={classNames(
            CssClass.CONTEXT_MENU,
            "context-menu-submenu-panel",
            iconlessItems && "context-menu-panel-iconless",
            flipped.x && "is-flipped-x",
            flipped.y && "is-flipped-y",
          )}
          ref={panelRef}
          role={AriaRole.MENU}
        >
          <SubmenuActivationProvider>{children}</SubmenuActivationProvider>
        </div>
      )}
    </div>
  );
}
