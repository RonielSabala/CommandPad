import { LibrarySearchConfig } from "@/common/config";
import { useStore, useStoreActions } from "@/store/store";
import type {
  LibrarySearchOutcome,
  SearchPattern,
} from "@/utils/librarySearch";
import { useEffect, useState } from "react";

/** What `pattern` finds in the library. */
export function useLibrarySearchOutcome(
  pattern: SearchPattern,
  enabled: boolean,
): LibrarySearchOutcome | null {
  const { searchLibrary } = useStoreActions();
  const tabs = useStore((state) => state.tabs);
  const folders = useStore((state) => state.libraryFolders);
  const runbooks = useStore((state) => state.libraryRunbooks);
  const language = useStore((state) => state.language);

  const [outcome, setOutcome] = useState<LibrarySearchOutcome | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let current = true;
    const timer = window.setTimeout(() => {
      void searchLibrary(pattern).then((found) => {
        if (current) {
          setOutcome(found);
        }
      });
    }, LibrarySearchConfig.DEBOUNCE_MS);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [searchLibrary, pattern, enabled, tabs, folders, runbooks, language]);

  return outcome;
}
