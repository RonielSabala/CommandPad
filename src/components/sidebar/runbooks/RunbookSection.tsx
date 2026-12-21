import { AppMode, LibraryView } from "@/common/enums";
import { DeleteMenuItem } from "@/components/common/contextMenu/DeleteMenuItem";
import { InfoMenuItem } from "@/components/common/info/InfoMenuItem";
import { useInfoTooltip } from "@/components/common/info/useInfoTooltip";
import { useFileDrop } from "@/hooks/useFileDrop";
import { useWorkspaceContextMenu } from "@/hooks/useWorkspaceContextMenu";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { useRef } from "react";

import { LibrarySearch } from "../search/LibrarySearch";
import { SidebarSection } from "../shared/SidebarSection";

import { LibraryContextMenu } from "./menu/LibraryContextMenu";
import { LibraryDownloadItem } from "./menu/LibraryDownloadItem";
import { FolderProperties } from "./menu/LibraryProperties";
import { RunbookTree } from "./RunbookTree";
import { LibraryToolbar } from "./toolbar/LibraryToolbar";

export function RunbookSection() {
  const t = useTranslation();
  const isEmpty = useStore(
    (state) =>
      state.libraryFolders.length === 0 && state.libraryRunbooks.length === 0,
  );
  const isReadMode = useStore((state) => state.mode === AppMode.READ);
  const isCollapsed = useStore((state) => state.runbookSectionCollapsed);
  const searching = useStore(
    (state) => state.libraryView === LibraryView.SEARCH,
  );
  const {
    toggleRunbookSection: onToggle,
    importRunbooks,
    clearRunbookLibrary,
  } = useStoreActions();

  const fileDrop = useFileDrop(
    (files) => void importRunbooks(files),
    !isReadMode && !isCollapsed,
  );

  const { menuAnchor, onContextMenu, closeMenu } = useWorkspaceContextMenu();
  const info = useInfoTooltip();
  const toolbarRef = useRef<HTMLDivElement>(null);

  return (
    <SidebarSection
      id="runbook-section"
      title={searching ? t.librarySearch.title : t.runbooks.title}
      collapsed={isCollapsed}
      onToggle={onToggle}
      fills={searching}
      dropZone={{ ...fileDrop, hint: t.runbooks.dropToImport }}
      onContextMenu={searching ? undefined : onContextMenu}
    >
      <LibraryToolbar ref={toolbarRef} />

      {searching ? <LibrarySearch /> : <RunbookTree />}

      {menuAnchor && (
        <LibraryContextMenu
          anchor={menuAnchor}
          levelActions
          onClose={closeMenu}
          readActions={
            <>
              <LibraryDownloadItem folderId={null} disabled={isEmpty} />
              <InfoMenuItem
                label={t.info.properties}
                onSelect={() => info.open(toolbarRef.current)}
              />
            </>
          }
          endActions={
            !isEmpty && (
              <DeleteMenuItem onSelect={() => void clearRunbookLibrary()}>
                {t.runbooks.clearLibraryTitle}
              </DeleteMenuItem>
            )
          }
        />
      )}

      {info.render(() => (
        <FolderProperties folderId={null} />
      ))}
    </SidebarSection>
  );
}
