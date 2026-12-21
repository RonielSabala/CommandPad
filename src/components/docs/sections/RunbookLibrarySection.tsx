import { QuickOpenConfig } from "@/common/config";
import { NoteStyle, SortDirection } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { useTranslation } from "@/i18n";

import { demoNote } from "../demos/demoSeeds";
import { DemoRunbookList, DemoWorkspace } from "../demos/DemoWorkspace";
import { Prose } from "../Prose";
import { useShortcutLabel } from "../useShortcutLabel";

export function RunbookLibraryDocs() {
  const t = useTranslation();
  const quickOpenKey = useShortcutLabel(KeyBinding.QUICK_OPEN);
  const paletteKey = useShortcutLabel(KeyBinding.COMMAND_PALETTE);
  const searchKey = useShortcutLabel(KeyBinding.SEARCH_LIBRARY);

  const { runbookSamples, folderSamples } = t.docs.demo;
  const samplePaths = [
    [],
    [folderSamples.operations, folderSamples.databases],
    [folderSamples.operations],
  ];

  return (
    <>
      <Prose text={t.docs.runbookLibrary.intro(t.runbooks.title)} />
      <Prose
        text={t.docs.runbookLibrary.items(
          t.runbooks.import,
          t.runbooks.actions,
          t.runbooks.new,
          t.runbooks.pasteTitle,
          t.runbooks.importOptions,
          t.runbooks.clearLibraryTitle,
        )}
      />
      <DemoWorkspace
        library={runbookSamples.map((label, index) => ({
          blocks: [demoNote(label, NoteStyle.HEADING)],
          folderPath: samplePaths[index],
        }))}
      >
        <DemoRunbookList />
      </DemoWorkspace>
      <Prose
        text={t.docs.runbookLibrary.folders(
          t.runbooks.newFolder,
          t.runbooks.newRunbook,
          t.runbooks.folderActions,
          t.runbooks.new,
          t.runbooks.collapseAll,
          t.runbooks.expandAll,
        )}
      />
      <Prose
        text={t.docs.runbookLibrary.sorting(
          t.runbooks.sortContents[SortDirection.ASC],
          t.runbooks.sortContents[SortDirection.DESC],
        )}
      />
      <Prose text={t.docs.runbookLibrary.moving} />
      <Prose text={t.docs.runbookLibrary.zipExport(t.runbooks.downloadZip)} />
      <Prose
        text={t.docs.runbookLibrary.zipImport(
          t.runbooks.importZip,
          t.runbooks.importOptions,
        )}
      />
      <Prose
        text={t.docs.runbookLibrary.quickOpen(
          quickOpenKey,
          t.runbooks.recentlyOpened,
        )}
      />
      <Prose
        text={t.docs.runbookLibrary.commandPalette(
          QuickOpenConfig.COMMAND_PREFIX,
          paletteKey,
        )}
      />
      <Prose
        text={t.docs.runbookLibrary.librarySearch(
          searchKey,
          t.runbooks.title,
          t.librarySearch.show,
          t.runbooks.show,
          t.librarySearch.matchCase,
          t.librarySearch.wholeWord,
          t.librarySearch.regex,
        )}
      />
      <Prose text={t.docs.runbookLibrary.autoLabel} />
      <Prose
        text={t.docs.runbookLibrary.manualName(
          t.runbooks.rename,
          t.runbooks.resetName,
        )}
      />
      <Prose text={t.docs.runbookLibrary.properties(t.info.properties)} />
      <Prose text={t.docs.runbookLibrary.copyPath(t.runbooks.copyPath)} />
      <Prose text={t.docs.runbookLibrary.uniqueNames} />
      <Prose text={t.docs.runbookLibrary.labelDetails} />
      <Prose text={t.docs.runbookLibrary.autoSave} />
    </>
  );
}
