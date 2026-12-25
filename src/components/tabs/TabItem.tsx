import { RunbookConfig, TAB_HOVER_SWITCH_MS } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { DragEffect, MouseButton } from "@/common/constants/events";
import { AppMode, TabDropSide } from "@/common/enums";
import type { Tab } from "@/common/types";
import { IconButton } from "@/components/common/IconButton";
import { useInfoTooltip } from "@/components/common/info/useInfoTooltip";
import { RenameInput } from "@/components/common/RenameInput";
import { useRichTooltip } from "@/components/common/tooltip/richTooltip";
import { clippedTooltip } from "@/components/common/tooltip/tooltip";
import { CloseIcon } from "@/components/icons";
import { RunbookProperties } from "@/components/sidebar/runbooks/menu/LibraryProperties";
import { blockDrag } from "@/hooks/blockDrag";
import { useTabUnresolved } from "@/hooks/useTabUnresolved";
import { useWorkspaceContextMenu } from "@/hooks/useWorkspaceContextMenu";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import { useEffect, useRef, useState, type DragEvent } from "react";

import { TabContextMenu } from "./TabContextMenu";
import "./TabItem.css";
import { TabUnresolvedTooltip } from "./TabUnresolvedTooltip";

const tabDrag: { srcId: string | null } = { srcId: null };

interface Props {
  tab: Tab;
  renaming: boolean;
  onRename: (tabId: string) => void;
  onRenameEnd: () => void;
}

export function TabItem({ tab, renaming, onRename, onRenameEnd }: Props) {
  const t = useTranslation();
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const {
    switchTab,
    closeTab,
    reorderTabs,
    copyBlocksToTab,
    renameLibraryRunbook,
  } = useStoreActions();

  const tabId = tab.id;
  const runbookId = tab.runbookId;
  const isActive = useStore((state) => state.activeTabId === tabId);
  const tabLabel = displayLabel(tab.label || t.common.untitledTab, t);

  const unresolved = useTabUnresolved(tab);
  const unresolvedTip = useRichTooltip();
  const showsUnresolvedTip = unresolved || unresolvedTip.pinned;

  const tabRef = useRef<HTMLDivElement>(null);
  const properties = useInfoTooltip();
  const { menuAnchor, onContextMenu, closeMenu } = useWorkspaceContextMenu();

  const [dragging, setDragging] = useState(false);
  const [dropSide, setDropSide] = useState<TabDropSide | null>(null);
  const [blockDropTarget, setBlockDropTarget] = useState(false);

  const hoverSwitchTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const cancelHoverSwitch = () => {
    clearTimeout(hoverSwitchTimer.current);
    hoverSwitchTimer.current = undefined;
  };

  useEffect(() => cancelHoverSwitch, []);

  const isLeftHalf = (event: DragEvent) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientX < rect.left + rect.width / 2;
  };

  const closeLabel = unresolved ? t.tabs.closeUnresolvedTab : t.tabs.closeTab;
  return (
    <>
      <div
        ref={tabRef}
        className={classNames(
          "tab",
          isActive && "tab-active",
          blockDropTarget && "block-drop-target",
          dropSide === TabDropSide.LEFT && "drag-over-left",
          dropSide === TabDropSide.RIGHT && "drag-over-right",
          dragging && CssClass.DRAGGING,
        )}
        {...(renaming ? {} : clippedTooltip(tabLabel))}
        draggable={!renaming}
        onClick={() => switchTab(tabId)}
        onMouseDown={(event) => {
          if (event.button === MouseButton.MIDDLE) {
            event.preventDefault();
          }
        }}
        onContextMenu={onContextMenu}
        onMouseUp={(event) => {
          if (event.button === MouseButton.MIDDLE) {
            event.preventDefault();
            closeTab(tabId);
          }
        }}
        onDragStart={(event) => {
          tabDrag.srcId = tabId;
          setDragging(true);
          event.dataTransfer.effectAllowed = DragEffect.MOVE;
        }}
        onDragEnd={() => {
          tabDrag.srcId = null;
          setDragging(false);
          setDropSide(null);
        }}
        onDragOver={(event) => {
          // A block drag
          if (blockDrag.srcId) {
            if (isActive) {
              return;
            }

            event.preventDefault();
            event.dataTransfer.dropEffect = DragEffect.COPY;
            setBlockDropTarget(true);

            // Keep hovering to open the tab and drop at a specific spot
            if (!hoverSwitchTimer.current) {
              hoverSwitchTimer.current = setTimeout(() => {
                hoverSwitchTimer.current = undefined;

                if (blockDrag.srcId) {
                  setBlockDropTarget(false);
                  switchTab(tabId);
                }
              }, TAB_HOVER_SWITCH_MS);
            }

            return;
          }

          if (!tabDrag.srcId || tabDrag.srcId === tabId) {
            return;
          }

          event.preventDefault();
          event.dataTransfer.dropEffect = DragEffect.MOVE;
          setDropSide(isLeftHalf(event) ? TabDropSide.LEFT : TabDropSide.RIGHT);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setDropSide(null);
            setBlockDropTarget(false);
            cancelHoverSwitch();
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDropSide(null);
          setBlockDropTarget(false);
          cancelHoverSwitch();

          // Copy into this tab at the end
          if (blockDrag.srcId) {
            if (blockDrag.sourceTabId) {
              copyBlocksToTab(blockDrag.sourceTabId, tabId, blockDrag.blockIds);
            }

            return;
          }

          const srcId = tabDrag.srcId;
          if (!srcId || srcId === tabId) {
            return;
          }

          reorderTabs(srcId, tabId, !isLeftHalf(event));
        }}
      >
        {renaming ? (
          <RenameInput
            className="tab-rename-input"
            value={tabLabel}
            maxLength={RunbookConfig.LABEL_MAX_LENGTH}
            onCommit={(name) => {
              if (runbookId) {
                renameLibraryRunbook(runbookId, name);
              }

              onRenameEnd();
            }}
            onCancel={onRenameEnd}
          />
        ) : (
          <span
            className="tab-label"
            onDoubleClick={() => !readMode && onRename(tabId)}
          >
            {tabLabel}
          </span>
        )}
        <IconButton
          className={classNames(
            "tab-close",
            unresolved && CssClass.IS_UNRESOLVED,
          )}
          label={closeLabel}
          tip={showsUnresolvedTip ? null : closeLabel}
          {...(showsUnresolvedTip && unresolvedTip.props)}
          onClick={(event) => {
            event.stopPropagation();
            closeTab(tabId);
          }}
        >
          <CloseIcon
            className={classNames(
              "tab-close-icon",
              CssClass.ICON_SM,
              CssClass.ICON_BOLD,
            )}
          />
        </IconButton>
      </div>

      {showsUnresolvedTip &&
        unresolvedTip.render((tip) => (
          <TabUnresolvedTooltip tab={tab} tip={tip} />
        ))}

      {menuAnchor && (
        <TabContextMenu
          tabId={tabId}
          anchor={menuAnchor}
          onClose={closeMenu}
          onRename={onRename}
          onProperties={() => properties.open(tabRef.current)}
        />
      )}

      {runbookId &&
        properties.render(() => <RunbookProperties runbookId={runbookId} />)}
    </>
  );
}
