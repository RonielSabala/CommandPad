import { CssClass } from "@/common/constants/css";
import { AriaRole } from "@/common/constants/dom";
import { Key, PointerType } from "@/common/constants/events";
import { AppMenu } from "@/common/enums";
import {
  ContextMenu,
  type ContextMenuAnchor,
} from "@/components/common/contextMenu/ContextMenu";
import { ContextMenuSubmenu } from "@/components/common/contextMenu/ContextMenuSubmenu";
import { IconButton } from "@/components/common/IconButton";
import { useTranslation } from "@/i18n";
import { classNames, classSelector } from "@/utils/string";
import {
  useCallback,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { List } from "react-bootstrap-icons";

import { EditMenu } from "./EditMenu";
import { FileMenu } from "./FileMenu";
import { HelpMenu } from "./HelpMenu";
import "./MenuBar.css";
import { SelectionMenu } from "./SelectionMenu";
import { ViewMenu } from "./ViewMenu";

interface OpenMenu {
  menu: AppMenu | null;
  anchor: ContextMenuAnchor;
  focusOnOpen: boolean;
}

const MENUS: Record<AppMenu, ComponentType> = {
  [AppMenu.FILE]: FileMenu,
  [AppMenu.EDIT]: EditMenu,
  [AppMenu.SELECTION]: SelectionMenu,
  [AppMenu.VIEW]: ViewMenu,
  [AppMenu.HELP]: HelpMenu,
};

const MENU_ORDER = Object.values(AppMenu);
const MENU_TRIGGER_CLASS = "menu-bar-menu";

const MENU_STEPS: Partial<Record<string, number>> = {
  [Key.ARROW_RIGHT]: 1,
  [Key.ARROW_LEFT]: -1,
};

/** Every menu as a submenu. */
function FoldedMenus() {
  const t = useTranslation();

  return MENU_ORDER.map((menu) => {
    const Menu = MENUS[menu];

    return (
      <ContextMenuSubmenu key={menu} label={t.menuBar.menus[menu]}>
        <Menu />
      </ContextMenuSubmenu>
    );
  });
}

export function MenuBar() {
  const t = useTranslation();
  const barRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<OpenMenu | null>(null);
  const close = useCallback(() => setOpen(null), []);

  const openFrom = (
    trigger: Element,
    menu: AppMenu | null,
    focusOnOpen = false,
  ) => {
    const { left, bottom } = trigger.getBoundingClientRect();
    setOpen({ menu, anchor: { x: left, y: bottom }, focusOnOpen });
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented) {
      return;
    }

    const bar = event.currentTarget;
    const inBar = bar.contains(event.target as Node);
    const trigger = event.target as HTMLElement;
    const triggers = [
      ...bar.querySelectorAll<HTMLElement>(classSelector(MENU_TRIGGER_CLASS)),
    ];

    if (inBar && event.key === Key.ARROW_DOWN) {
      event.preventDefault();
      openFrom(trigger, MENU_ORDER[triggers.indexOf(trigger)] ?? null, true);
      return;
    }

    const step = MENU_STEPS[event.key];
    const index = inBar
      ? triggers.indexOf(trigger)
      : MENU_ORDER.findIndex((menu) => menu === open?.menu);

    if (step === undefined || index < 0) {
      return;
    }

    event.preventDefault();

    const next = (index + step + MENU_ORDER.length) % MENU_ORDER.length;
    triggers[next].focus();

    if (open) {
      openFrom(triggers[next], MENU_ORDER[next], !inBar);
    }
  };

  const triggerProps = (menu: AppMenu | null) => {
    const isOpen = open !== null && open.menu === menu;

    return {
      role: AriaRole.MENU_ITEM,
      "aria-haspopup": AriaRole.MENU,
      "aria-expanded": isOpen,
      onClick: (event: MouseEvent) =>
        isOpen ? close() : openFrom(event.currentTarget, menu),
    };
  };

  const Menu = open?.menu ? MENUS[open.menu] : FoldedMenus;

  return (
    <div
      ref={barRef}
      className={classNames(CssClass.MENU_BAR, CssClass.NO_USER_SELECT)}
      role={AriaRole.MENU_BAR}
      onKeyDown={onKeyDown}
    >
      <IconButton
        className="menu-bar-item menu-bar-folded"
        label={t.menuBar.title}
        tip={null}
        {...triggerProps(null)}
      >
        <List className={CssClass.ICON} />
      </IconButton>

      {MENU_ORDER.map((menu) => (
        <button
          key={menu}
          className={classNames("menu-bar-item", MENU_TRIGGER_CLASS)}
          {...triggerProps(menu)}
          onPointerEnter={(event) => {
            if (
              open &&
              open.menu !== menu &&
              event.pointerType !== PointerType.TOUCH
            ) {
              openFrom(event.currentTarget, menu);
            }
          }}
        >
          {t.menuBar.menus[menu]}
        </button>
      ))}

      {open && (
        <ContextMenu
          key={open.menu}
          anchor={open.anchor}
          triggerRef={barRef}
          onClose={close}
          focusOnOpen={open.focusOnOpen}
        >
          <Menu />
        </ContextMenu>
      )}
    </div>
  );
}
