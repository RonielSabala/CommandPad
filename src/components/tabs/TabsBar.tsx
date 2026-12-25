import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { DataAttr, ElementId } from "@/common/constants/dom";
import { RunbookView } from "@/common/enums";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { PlusIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { getRunbookView, useStore, useStoreActions } from "@/store/store";
import { useCallback, useState } from "react";
import { BodyText, Braces, FileEarmarkCode } from "react-bootstrap-icons";

import { TabItem } from "./TabItem";
import "./TabsBar.css";

export function TabsBar() {
  const t = useTranslation();
  const tabs = useStore((state) => state.tabs);
  const runbookView = useStore(getRunbookView);
  const { createNewTab, toggleRunbookView } = useStoreActions();

  const [renamingTabId, setRenamingTabId] = useState<string | null>(null);
  const endRename = useCallback(() => setRenamingTabId(null), []);

  const showingSource = runbookView === RunbookView.SOURCE;
  const showingVariables = runbookView === RunbookView.VARIABLES;

  const toggleVariablesLabel = showingVariables
    ? t.source.openPreview
    : t.variables.openEditorTitle;
  const toggleSourceLabel = showingSource
    ? t.source.openPreview
    : t.source.openSource;

  return (
    <div id={ElementId.TABS_BAR} {...{ [DataAttr.RUNBOOK_VIEW]: runbookView }}>
      <div id="tabs-strip">
        {tabs.map((tab) => (
          <TabItem
            key={tab.id}
            tab={tab}
            renaming={tab.id === renamingTabId}
            onRename={setRenamingTabId}
            onRenameEnd={endRename}
          />
        ))}
      </div>
      <IconButton
        id="add-tab-btn"
        label={t.tabs.newTab}
        onClick={() => void createNewTab()}
      >
        <PlusIcon className={STANDARD_ICON_CLASS} />
      </IconButton>

      {tabs.length > 0 && (
        <div id="runbook-view-actions">
          <IconButton
            look={IconButtonLook.SOFT}
            className="runbook-view-btn"
            label={toggleVariablesLabel}
            onClick={() => toggleRunbookView(RunbookView.VARIABLES)}
          >
            {showingVariables ? (
              <BodyText className={CssClass.ICON_MD} />
            ) : (
              <Braces className={CssClass.ICON_MD} />
            )}
          </IconButton>

          <IconButton
            look={IconButtonLook.SOFT}
            className="runbook-view-btn"
            label={toggleSourceLabel}
            onClick={() => toggleRunbookView(RunbookView.SOURCE)}
          >
            {showingSource ? (
              <BodyText className={CssClass.ICON_MD} />
            ) : (
              <FileEarmarkCode className={CssClass.ICON_MD} />
            )}
          </IconButton>
        </div>
      )}
    </div>
  );
}
