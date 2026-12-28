import {
  CODE_LANGUAGE_LABEL,
  DEFAULT_VARIABLE_LANGUAGE,
} from "@/common/editorConfig";
import { NoteStyle, RunbookView } from "@/common/enums";
import { KeyBinding, TAB_KEYBINDINGS } from "@/common/keybindings";
import { BlocksList } from "@/components/blocks/BlocksList";
import { TabsBar } from "@/components/tabs/TabsBar";
import { RunbookVariables } from "@/components/variables/RunbookVariables";
import { VariablesViewContext } from "@/components/variables/variablesViewContext";
import { RunbookSource } from "@/components/workspace/RunbookSource";
import { useTranslation } from "@/i18n";
import { getRunbookView, useStore } from "@/store/store";
import type { ComponentType } from "react";

import {
  demoCommand,
  demoNote,
  demoSection,
  demoVariable,
} from "../demos/demoSeeds";
import { DemoWorkspace } from "../demos/DemoWorkspace";
import { Prose } from "../Prose";
import { useShortcutLabel } from "../useShortcutLabel";
import "./TabsSection.css";

const DEMO_RUNBOOK_VIEWS: Record<RunbookView, ComponentType> = {
  [RunbookView.SOURCE]: RunbookSource,
  [RunbookView.PREVIEW]: BlocksList,
  [RunbookView.VARIABLES]: RunbookVariables,
};

/** The active demo tab's runbook. */
export function DemoRunbookPanel() {
  const view = useStore(getRunbookView);
  const View = DEMO_RUNBOOK_VIEWS[view];

  return (
    <div id="docs-demo-tab-panel">
      <VariablesViewContext.Provider value>
        <View />
      </VariablesViewContext.Provider>
    </div>
  );
}

export function TabsDocs() {
  const t = useTranslation();
  const sourceKey = useShortcutLabel(KeyBinding.TOGGLE_SOURCE_VIEW);
  const variablesKey = useShortcutLabel(KeyBinding.TOGGLE_VARIABLES_VIEW);
  const firstTabKey = useShortcutLabel(TAB_KEYBINDINGS[0]);
  const lastTabKey = useShortcutLabel(
    TAB_KEYBINDINGS[TAB_KEYBINDINGS.length - 1],
  );

  const { backup, siteCheck } = t.docs.demo.tabSamples;

  return (
    <>
      <Prose text={t.docs.tabs.intro} />
      <Prose
        text={t.docs.tabs.items(
          t.source.openSource,
          t.source.openPreview,
          t.variables.openEditorTitle,
          sourceKey,
          variablesKey,
          t.info.properties,
          t.tabs.close,
          t.tabs.closeOthers,
          t.tabs.closeAll,
          firstTabKey,
          lastTabKey,
        )}
      />
      <Prose
        text={t.docs.tabs.variablesEditorNote(
          CODE_LANGUAGE_LABEL[DEFAULT_VARIABLE_LANGUAGE],
        )}
      />
      <Prose
        text={t.docs.tabs.variableSections(
          t.variables.newRowLabel,
          t.variables.sectionLabel,
          t.variables.moveToNewSection(1),
        )}
      />
      <Prose text={t.docs.tabs.autoCreate} />
      <Prose text={t.docs.tabs.labelDemo} />

      <DemoWorkspace
        tabs={[
          {
            blocks: [
              demoNote(backup.title, NoteStyle.HEADING),
              demoNote(backup.note),
              demoCommand("zip -r {BACKUP_DIR}/{archive} {SOURCE_DIR}"),
              demoCommand("ls {BACKUP_DIR}"),
            ],
            variables: [
              demoVariable("archive", "backup.zip"),
              demoVariable("BACKUP_DIR", "~/Backups"),
              demoVariable("SOURCE_DIR", "~/Documents"),
            ],
            variableSections: [demoSection(backup.constants, 1, true)],
          },
          {
            blocks: [
              demoNote(siteCheck.title, NoteStyle.HEADING),
              demoNote(siteCheck.note),
              demoCommand("ping {SITE}"),
              demoCommand("curl {SITE}/health"),
            ],
            variables: [demoVariable("SITE", "example.com")],
          },
          {
            blocks: [
              demoNote("", NoteStyle.HEADING),
              demoCommand("systemctl restart {SERVICE} --host {HOST}"),
            ],
            variables: [demoVariable("SERVICE", "nginx")],
          },
        ]}
      >
        <TabsBar />
        <DemoRunbookPanel />
      </DemoWorkspace>

      <Prose text={t.docs.tabs.copyBlocks} />
      <Prose text={t.docs.tabs.dragToTabDelay} />
      <Prose
        text={t.docs.tabs.unresolvedMarker(
          t.tabs.defineVariable,
          t.command.editVariable,
          t.common.back,
        )}
      />
    </>
  );
}
