import { LibrarySearchConfig } from "@/common/config";
import { useTranslation } from "@/i18n";
import { withSetMember } from "@/utils/collections";
import type { SearchPattern } from "@/utils/librarySearch";
import { libraryPath } from "@/utils/libraryTree";
import { useCallback, useState } from "react";

import { SidebarScrollList } from "../shared/SidebarScrollList";

import { SearchRunbookRows, type PickedLine } from "./SearchRunbookRows";
import { useLibrarySearchOutcome } from "./useLibrarySearchOutcome";

const NO_FOLDED: ReadonlySet<string> = new Set();

interface Props {
  pattern: SearchPattern;
  enabled: boolean;
}

/** What the library search found, by runbook. */
export function SearchResults({ pattern, enabled }: Props) {
  const t = useTranslation();
  const outcome = useLibrarySearchOutcome(pattern, enabled);
  const [folded, setFolded] = useState(NO_FOLDED);
  const [picked, setPicked] = useState<PickedLine | null>(null);

  const toggle = useCallback(
    (runbookId: string) =>
      setFolded((current) =>
        withSetMember(current, runbookId, !current.has(runbookId)),
      ),
    [],
  );

  if (!outcome) {
    return null;
  }

  const { runbooks, count, truncated } = outcome;
  return (
    <>
      <p className="search-message">
        {count > 0
          ? t.librarySearch.summary(count, runbooks.length)
          : t.librarySearch.noResults}
      </p>

      {truncated && (
        <p className="search-message">
          {t.librarySearch.truncated(LibrarySearchConfig.MAX_MATCHES)}
        </p>
      )}

      {count > 0 && (
        <SidebarScrollList>
          {runbooks.map(({ runbook, folders, lines, count }) => (
            <SearchRunbookRows
              key={runbook.id}
              runbook={runbook}
              path={folders.length > 0 ? libraryPath(folders) : null}
              lines={lines}
              count={count}
              folded={folded.has(runbook.id)}
              pickedKey={picked?.runbookId === runbook.id ? picked.key : null}
              onToggle={toggle}
              onPick={setPicked}
            />
          ))}
        </SidebarScrollList>
      )}
    </>
  );
}
