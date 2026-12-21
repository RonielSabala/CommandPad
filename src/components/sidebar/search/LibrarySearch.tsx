import { CssClass } from "@/common/constants/css";
import { PanelId } from "@/common/enums";
import { EmptyState } from "@/components/common/EmptyState";
import { SearchInput } from "@/components/common/SearchInput";
import { SearchIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { compileSearch } from "@/utils/librarySearch";
import { classNames } from "@/utils/string";
import { useEffect, useMemo, useRef } from "react";

import "./LibrarySearch.css";
import { SearchResults } from "./SearchResults";
import { SearchToggles } from "./SearchToggles";

/** The library section's search view. */
export function LibrarySearch() {
  const t = useTranslation();
  const shown = useStore(
    (state) =>
      !state.runbookSectionCollapsed &&
      !state.panels[PanelId.SIDEBAR].collapsed,
  );

  const search = useStore((state) => state.librarySearch);
  const pendingFocus = useStore((state) => state.pendingFocusLibrarySearch);
  const { setLibrarySearch, consumeLibrarySearchFocus } = useStoreActions();

  const inputRef = useRef<HTMLInputElement>(null);
  const pattern = useMemo(() => compileSearch(search), [search]);
  const invalid = pattern instanceof SyntaxError;

  useEffect(() => {
    const input = inputRef.current;
    if (pendingFocus && input) {
      input.focus({ preventScroll: true });
      input.select();
      consumeLibrarySearchFocus();
    }
  }, [pendingFocus, consumeLibrarySearchFocus]);

  return (
    <div className="library-search">
      <SearchInput
        value={search.query}
        placeholder={t.librarySearch.placeholder}
        onChange={(query) => setLibrarySearch({ query })}
        inputRef={inputRef}
        invalid={invalid}
        actions={<SearchToggles search={search} />}
      />

      {invalid ? (
        <p className="search-message search-error">
          {t.librarySearch.invalidRegex}
        </p>
      ) : pattern ? (
        <SearchResults pattern={pattern} enabled={shown} />
      ) : (
        <EmptyState
          icon={
            <SearchIcon
              className={classNames(
                "empty-state-icon",
                CssClass.ICON_LG,
                CssClass.ICON_SEMIBOLD,
              )}
            />
          }
          title={t.librarySearch.emptyTitle}
          hint={t.librarySearch.emptyHint}
        />
      )}
    </div>
  );
}
