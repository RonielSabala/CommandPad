import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import { DataAttr, ScrollIntoView } from "@/common/constants/dom";
import { ImportIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions, useStoreApi } from "@/store/store";
import { scrollRowIntoView } from "@/utils/dom";
import {
  libraryRowKey,
  libraryRows,
  type LibraryRow,
} from "@/utils/libraryTree";
import { memo, useEffect, useMemo, useRef } from "react";

import { SidebarSectionFooter } from "../shared/SidebarSectionFooter";
import { SidebarSectionList } from "../shared/SidebarSectionList";

import { LibraryTopLevelDrop } from "./rows/LibraryTopLevelDrop";
import { LibraryTreeRow } from "./rows/LibraryTreeRow";
import "./RunbookTree.css";

const renderRow = (row: LibraryRow) => <LibraryTreeRow row={row} />;

/** The library section's runbooks view. */
export const RunbookTree = memo(function RunbookTree() {
  const t = useTranslation();
  const store = useStoreApi();
  const folders = useStore((state) => state.libraryFolders);
  const runbooks = useStore((state) => state.libraryRunbooks);
  const activeRunbookId = useStore((state) => state.activeRunbookId);
  const focusedRunbookId = useStore((state) => state.focusedRunbookId);
  const { beginImport } = useStoreActions();

  const listRef = useRef<HTMLDivElement>(null);
  const rows = useMemo(
    () => libraryRows(folders, runbooks),
    [folders, runbooks],
  );

  useEffect(() => {
    scrollRowIntoView(
      listRef.current,
      DataAttr.RUNBOOK_ID,
      focusedRunbookId,
      ScrollIntoView.BLOCK_CENTER,
    );
  }, [focusedRunbookId]);

  // Keyboard navigation already scrolls to the row it focuses
  useEffect(() => {
    if (store.getState().focusedRunbookId !== activeRunbookId) {
      scrollRowIntoView(
        listRef.current,
        DataAttr.RUNBOOK_ID,
        activeRunbookId,
        ScrollIntoView.BLOCK_NEAREST,
      );
    }
  }, [store, activeRunbookId]);

  return (
    <>
      <SidebarSectionList
        isEmpty={folders.length === 0 && runbooks.length === 0}
        visibleItems={rows}
        emptyMessage={t.runbooks.empty}
        getKey={libraryRowKey}
        renderItem={renderRow}
        listRef={listRef}
      />

      <div className="runbook-section-footer">
        <SidebarSectionFooter
          onClick={beginImport}
          title={t.runbooks.importTitle}
          label={t.runbooks.import}
          icon={<ImportIcon className={STANDARD_ICON_CLASS} />}
        />

        <LibraryTopLevelDrop />
      </div>
    </>
  );
});
