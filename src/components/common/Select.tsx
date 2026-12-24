import { SelectConfig } from "@/common/config";
import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AriaRole, SelectSelector } from "@/common/constants/dom";
import { EventType, Key } from "@/common/constants/events";
import { SearchInput } from "@/components/common/SearchInput";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { SidebarSectionChevronIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStore } from "@/store/store";
import { toPx } from "@/utils/dom";
import {
  abbreviate,
  classNames,
  countCharacters,
  matchesQuery,
} from "@/utils/string";
import { isString } from "@/utils/typeGuards";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type LiHTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import "./Select.css";

export const SelectAlign = {
  START: "start",
  END: "end",
} as const;
export type SelectAlign = (typeof SelectAlign)[keyof typeof SelectAlign];

export interface SelectOption<T extends string> {
  value: T;
  label: ReactNode;
  hint?: ReactNode;
}

export interface SelectOptionRowProps<T extends string> {
  value: T;
  selected: boolean;
  rowProps: LiHTMLAttributes<HTMLLIElement>;
  children: ReactNode;
}

interface SelectProps<T extends string> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  align?: SelectAlign;
  title?: string;
  disabled?: boolean;
  portal?: boolean;
  matchTriggerWidth?: boolean;
  searchPlaceholder?: string;
  optionRow?: ComponentType<SelectOptionRowProps<T>>;
  empty?: ReactNode;
  footer?: ReactNode;
}

const PORTAL_MAX_WIDTH = `calc(100vw - ${toPx(2 * SelectConfig.VIEWPORT_MARGIN)})`;

export function Select<T extends string>({
  value,
  options,
  onChange,
  children,
  className,
  triggerClassName,
  align = SelectAlign.END,
  title,
  disabled,
  portal = false,
  matchTriggerWidth = true,
  searchPlaceholder,
  optionRow: OptionRow,
  empty,
  footer,
}: SelectProps<T>) {
  const t = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [focusSearch, setFocusSearch] = useState(false);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>();
  const [opensAbove, setOpensAbove] = useState(false);

  const mode = useStore((state) => state.mode);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const previousOptionsRef = useRef(options);

  const searchable =
    !!searchPlaceholder && options.length > SelectConfig.MAX_VISIBLE_OPTIONS;

  const shownOptions = searchable
    ? options.filter((option) =>
        matchesQuery(
          query,
          isString(option.label) ? option.label : option.value,
        ),
      )
    : options;

  const scrollable = shownOptions.length > SelectConfig.MAX_VISIBLE_OPTIONS;

  // A closed menu forgets its search
  if (!open && query) {
    setQuery("");
  }

  useEffect(() => {
    setOpen(false);
  }, [mode]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target) &&
        !(target as Element).closest?.(SelectSelector.NESTED_POPUP)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === Key.ESCAPE &&
        !document.querySelector(SelectSelector.NESTED_POPUP)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener(EventType.MOUSE_DOWN, onMouseDown);
    document.addEventListener(EventType.KEY_DOWN, onKeyDown);

    const onScroll = portal
      ? (event: Event) => {
          if (!menuRef.current?.contains(event.target as Node)) {
            setOpen(false);
          }
        }
      : null;

    if (onScroll) {
      document.addEventListener(EventType.SCROLL, onScroll, true);
    }

    return () => {
      document.removeEventListener(EventType.MOUSE_DOWN, onMouseDown);
      document.removeEventListener(EventType.KEY_DOWN, onKeyDown);
      if (onScroll) {
        document.removeEventListener(EventType.SCROLL, onScroll, true);
      }
    };
  }, [open, portal]);

  // Clamp the option list
  useLayoutEffect(() => {
    const list = listRef.current;
    const previous = previousOptionsRef.current;
    previousOptionsRef.current = options;

    const previousValues =
      previous !== options && new Set(previous.map((entry) => entry.value));
    const added = previousValues
      ? shownOptions.findIndex((option) => !previousValues.has(option.value))
      : -1;

    if (!list) {
      return;
    }

    const { scrollTop } = list;
    list.style.maxHeight = "";

    if (!scrollable) {
      return;
    }

    const rows = list.querySelectorAll<HTMLElement>(SelectSelector.OPTION);
    const lastVisible = rows[SelectConfig.MAX_VISIBLE_OPTIONS - 1];
    const clipped =
      rows[rows.length - 1].getBoundingClientRect().bottom -
      lastVisible.getBoundingClientRect().bottom;

    list.style.maxHeight = toPx(list.offsetHeight - clipped);
    list.scrollTop = scrollTop;

    // Reveal a new option only as far as needed
    if (added >= 0) {
      const row = rows[added].getBoundingClientRect();
      const bounds = list.getBoundingClientRect();

      list.scrollTop +=
        Math.max(row.bottom - bounds.bottom, 0) +
        Math.min(row.top - bounds.top, 0);
    }
  }, [open, scrollable, options, shownOptions]);

  // Open with the current value centered
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!open || !list) {
      return;
    }

    const selected = list
      .querySelector(SelectSelector.SELECTED_OPTION)
      ?.getBoundingClientRect();

    if (selected) {
      const bounds = list.getBoundingClientRect();
      list.scrollTop +=
        (selected.top + selected.bottom - bounds.top - bounds.bottom) / 2;
    }
  }, [open]);

  // Place the menu once its list is clamped
  useLayoutEffect(() => {
    const menu = menuRef.current;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!open || !menu || !rect) {
      return;
    }

    const style = getComputedStyle(menu);
    const gap = parseFloat(style.marginTop) + parseFloat(style.marginBottom);
    const below = window.innerHeight - rect.bottom - gap;
    const above = rect.top - gap;
    const opensAbove = menu.offsetHeight > below && above > below;
    setOpensAbove(opensAbove);

    if (portal) {
      const width = Math.max(
        menu.offsetWidth,
        matchTriggerWidth ? rect.width : 0,
      );

      // Shift a menu that would run past the far edge of the window
      const maxInset = window.innerWidth - SelectConfig.VIEWPORT_MARGIN - width;

      setMenuStyle({
        ...(opensAbove
          ? { bottom: window.innerHeight - rect.top }
          : { top: rect.bottom }),
        minWidth: matchTriggerWidth
          ? `max(var(--select-menu-min-width), ${toPx(rect.width)})`
          : undefined,
        ...(align === SelectAlign.END
          ? { right: Math.min(window.innerWidth - rect.right, maxInset) }
          : { left: Math.min(rect.left, maxInset) }),
      });
    }
  }, [open, portal, align, matchTriggerWidth, options]);

  const select = (next: T) => {
    onChange(next);
    setOpen(false);
  };

  const menu = open && (
    <div
      ref={menuRef}
      className={classNames(
        CssClass.SELECT_MENU,
        opensAbove && CssClass.SELECT_MENU_ABOVE,
        portal ? CssClass.SELECT_MENU_PORTAL : `align-${align}`,
        !portal && matchTriggerWidth && "match-trigger-width",
      )}
      style={portal ? { maxWidth: PORTAL_MAX_WIDTH, ...menuStyle } : undefined}
    >
      {searchable && (
        <div
          className="select-search"
          onKeyDown={(event) => {
            if (event.key === Key.ENTER && shownOptions.length > 0) {
              event.preventDefault();
              select(shownOptions[0].value);
            }
          }}
        >
          <SearchInput
            value={query}
            placeholder={searchPlaceholder}
            onChange={setQuery}
            autoFocus={focusSearch}
          />
        </div>
      )}

      <ul
        ref={listRef}
        className={classNames(
          "select-list",
          scrollable && "is-scrollable",
          OptionRow && CssClass.REORDER_LIST,
        )}
        role={AriaRole.LISTBOX}
      >
        {shownOptions.length === 0 && (query || empty) && (
          <li className={classNames("select-empty", CssClass.NO_USER_SELECT)}>
            {query ? t.common.noMatches : empty}
          </li>
        )}

        {shownOptions.map((option) => {
          const rowProps: LiHTMLAttributes<HTMLLIElement> = {
            className: classNames(
              CssClass.NO_USER_SELECT,
              OptionRow && "select-option-row",
            ),
            role: AriaRole.OPTION,
            "aria-selected": option.value === value,
          };

          const button = (
            <button
              className={classNames(
                CssClass.SELECT_OPTION,
                option.value === value && CssClass.IS_SELECTED,
              )}
              onClick={() => select(option.value)}
              {...tooltip(
                isString(option.label) &&
                  countCharacters(option.label) > SelectConfig.MAX_OPTION_CHARS
                  ? option.label
                  : null,
              )}
            >
              {isString(option.label)
                ? abbreviate(option.label, SelectConfig.MAX_OPTION_CHARS)
                : option.label}

              {option.hint}
            </button>
          );

          return OptionRow ? (
            <OptionRow
              key={option.value}
              value={option.value}
              selected={option.value === value}
              rowProps={rowProps}
            >
              {button}
            </OptionRow>
          ) : (
            <li key={option.value} {...rowProps}>
              {button}
            </li>
          );
        })}
      </ul>

      {footer && <div className="select-footer">{footer}</div>}
    </div>
  );

  return (
    <div className={classNames("select", className)} ref={rootRef}>
      <button
        className={triggerClassName}
        {...tooltip(title)}
        disabled={disabled}
        aria-haspopup={AriaRole.LISTBOX}
        aria-expanded={open}
        onClick={() => {
          setOpen((isOpen) => !isOpen);
          setFocusSearch(searchable);
        }}
      >
        {children}
        <SidebarSectionChevronIcon
          className={classNames(
            "select-chevron",
            open && "is-open",
            STANDARD_ICON_CLASS,
          )}
        />
      </button>

      {portal && menu ? createPortal(menu, document.body) : menu}
    </div>
  );
}
