import { RunbookConfig } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { DataAttr } from "@/common/constants/dom";
import { AppMode, LibraryItemKind } from "@/common/enums";
import type { LibraryRunbook } from "@/common/types";
import { ActionsMenu } from "@/components/common/contextMenu/ActionsMenu";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { DeleteMenuItem } from "@/components/common/contextMenu/DeleteMenuItem";
import { DragHandle } from "@/components/common/DragHandle";
import { DragImage } from "@/components/common/DragImage";
import { InfoMenuItem } from "@/components/common/info/InfoMenuItem";
import { useInfoTooltip } from "@/components/common/info/useInfoTooltip";
import { MatchedText } from "@/components/common/MatchedText";
import { clippedTooltip, tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import {
  getTabByRunbookId,
  isRunbookOpen,
  useStore,
  useStoreActions,
  useStoreApi,
} from "@/store/store";
import { EMPTY_RANGES, type TextRange } from "@/utils/fuzzy";
import { libraryDropZone } from "@/utils/libraryTree";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import { memo, useState } from "react";
import {
  ArrowCounterclockwise,
  CloudSlash,
  Copy,
  FileEarmark,
  Vr,
} from "react-bootstrap-icons";

import { RunbookSecretBadge } from "../badges/RunbookSecretBadge";
import { RunbookSyncBadge } from "../badges/RunbookSyncBadge";
import { LibraryContextMenu } from "../menu/LibraryContextMenu";
import { LibraryCopyPathItem } from "../menu/LibraryCopyPathItem";
import { RunbookProperties } from "../menu/LibraryProperties";

import { libraryDepthStyle } from "./libraryDepth";
import "./LibraryRow.css";
import { LibraryRowLabel } from "./LibraryRowLabel";
import "./LibraryRunbookRow.css";
import { renameOnBlank } from "./renameOnBlank";
import { useLibraryRowDrag } from "./useLibraryRowDrag";
import { useLibraryRowMenu } from "./useLibraryRowMenu";

interface Props {
  runbook: LibraryRunbook;
  marksOpenTabs?: boolean;
  depth?: number;
  path?: string;
  /** What a search matched in its name and its path. */
  nameRanges?: readonly TextRange[];
  pathRanges?: readonly TextRange[];
}

export const LibraryRunbookRow = memo(function LibraryRunbookRow({
  runbook,
  marksOpenTabs = true,
  depth = 0,
  path,
  nameRanges,
  pathRanges = EMPTY_RANGES,
}: Props) {
  const t = useTranslation();
  const store = useStoreApi();
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const runbookId = runbook.id;
  const runbookLabel = displayLabel(runbook.label, t);
  const {
    setRunbookFocus,
    loadLibraryRunbook,
    renameLibraryRunbook,
    removeLibraryRunbook,
    resetLibraryRunbookName,
    duplicateLibraryRunbook,
    unlinkRunbookSync,
  } = useStoreActions();

  const sync = runbook.sync;
  const isActive = useStore((state) => state.activeRunbookId === runbookId);
  const isFocused = useStore((state) => state.focusedRunbookId === runbookId);
  const isOpen = useStore(
    (state) => marksOpenTabs && isRunbookOpen(state, runbookId),
  );

  const [renaming, setRenaming] = useState(false);
  const { isDragging, dropClassName, handleProps, rowProps } =
    useLibraryRowDrag(runbookId, (sourceKind, fraction) =>
      libraryDropZone(sourceKind, LibraryItemKind.RUNBOOK, false, fraction),
    );

  const info = useInfoTooltip();
  const { menuAnchor, onContextMenu, closeMenu } = useLibraryRowMenu();

  const closeRunbookTab = () => {
    const state = store.getState();
    const tab = getTabByRunbookId(state, runbookId);
    if (tab) {
      state.closeTab(tab.id);
    }
  };

  const runbookActions = (
    <>
      <ContextMenuItem
        icon={<Vr className={CssClass.ICON_MD} />}
        onSelect={() => setRenaming(true)}
      >
        {t.runbooks.rename}
      </ContextMenuItem>

      {runbook.named && (
        <ContextMenuItem
          icon={<ArrowCounterclockwise className={CssClass.ICON_MD} />}
          onSelect={() => void resetLibraryRunbookName(runbookId)}
        >
          {t.runbooks.resetName}
        </ContextMenuItem>
      )}

      <ContextMenuItem
        icon={<Copy className={CssClass.ICON_MD} />}
        onSelect={() => void duplicateLibraryRunbook(runbookId)}
      >
        {t.runbooks.duplicate}
      </ContextMenuItem>

      {sync && (
        <ContextMenuItem
          icon={<CloudSlash className={CssClass.ICON_MD} />}
          onSelect={() => unlinkRunbookSync(runbookId)}
        >
          {t.runbooks.stopSyncing}
        </ContextMenuItem>
      )}
    </>
  );

  const startRenamingOnBlank = renameOnBlank(readMode, () => setRenaming(true));

  const readActions = (
    <>
      <LibraryCopyPathItem runbook={runbook} />
      <InfoMenuItem label={t.info.properties} onSelect={info.open} />
    </>
  );

  const endActions = (
    <DeleteMenuItem onSelect={() => void removeLibraryRunbook(runbookId)}>
      {t.runbooks.deleteRunbook}
    </DeleteMenuItem>
  );

  return (
    <div
      className={classNames(
        dropClassName,
        isActive && CssClass.ACTIVE,
        menuAnchor && CssClass.MENU_OPEN,
        isFocused && "library-runbook-focused",
        isDragging && CssClass.DRAGGING,
        CssClass.LIBRARY_ROW,
        CssClass.SIDEBAR_SECTION_LIST_ROW,
      )}
      style={libraryDepthStyle(depth)}
      {...{ [DataAttr.RUNBOOK_ID]: runbookId }}
      {...rowProps}
      onContextMenu={onContextMenu}
    >
      <DragImage icon={<FileEarmark className={CssClass.ICON_MD} />}>
        {runbookLabel}
      </DragImage>

      <DragHandle handleProps={handleProps} />

      <div
        className={CssClass.LIBRARY_ROW_MAIN}
        onDoubleClick={startRenamingOnBlank}
      >
        <div
          className="library-runbook-row-content"
          onDoubleClick={startRenamingOnBlank}
        >
          <LibraryRowLabel
            leading={
              <FileEarmark
                className={classNames(
                  CssClass.ICON_MD,
                  CssClass.LIBRARY_ROW_ICON,
                )}
              />
            }
            name={runbookLabel}
            nameRanges={nameRanges}
            renaming={renaming}
            maxLength={RunbookConfig.LABEL_MAX_LENGTH}
            onRename={(name) => renameLibraryRunbook(runbookId, name)}
            onRenameEnd={() => setRenaming(false)}
            onClick={() => {
              setRunbookFocus(null);
              void loadLibraryRunbook(runbookId);
            }}
            onDoubleClick={() => setRenaming(!readMode)}
            {...clippedTooltip(runbookLabel)}
          />

          {path && (
            <span className="library-runbook-row-path">
              <MatchedText text={path} ranges={pathRanges} />
            </span>
          )}
        </div>

        {runbook.secured && <RunbookSecretBadge runbookId={runbookId} />}

        {sync && <RunbookSyncBadge runbookId={runbookId} sync={sync} />}

        {isOpen && (
          <button
            className={classNames(
              "library-runbook-open-dot",
              CssClass.LIBRARY_RUNBOOK_BADGE,
            )}
            aria-label={t.tabs.closeTab}
            {...tooltip(t.tabs.closeTab)}
            onClick={closeRunbookTab}
          />
        )}
      </div>

      <ActionsMenu
        className={classNames(CssClass.ROW_ACTIONS, info.menuClassName)}
        title={t.runbooks.actions}
        triggerRef={info.triggerRef}
      >
        {!readMode && (
          <>
            {runbookActions}
            <ContextMenuSeparator />
          </>
        )}

        {readActions}

        {!readMode && (
          <>
            <ContextMenuSeparator />
            {endActions}
          </>
        )}
      </ActionsMenu>

      {menuAnchor && (
        <LibraryContextMenu
          anchor={menuAnchor}
          folderId={runbook.folderId}
          onClose={closeMenu}
          actions={runbookActions}
          readActions={readActions}
          endActions={endActions}
        />
      )}

      {info.render(() => (
        <RunbookProperties runbookId={runbookId} />
      ))}
    </div>
  );
});
