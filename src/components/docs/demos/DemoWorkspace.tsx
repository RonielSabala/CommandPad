import { CssClass } from "@/common/constants/css";
import { InputSelector } from "@/common/constants/dom";
import { SelectionGroup } from "@/common/enums";
import { KeyBinding, keybindingFromEvent } from "@/common/keybindings";
import { ImageLightbox } from "@/components/blocks/image/ImageLightbox";
import { SelectionActionsContext } from "@/components/common/contextMenu/selectionActionsContext";
import { LibraryTopLevelDrop } from "@/components/sidebar/runbooks/rows/LibraryTopLevelDrop";
import { LibraryTreeRow } from "@/components/sidebar/runbooks/rows/LibraryTreeRow";
import "@/components/sidebar/shared/SidebarSectionList.css";
import { VariableRow } from "@/components/sidebar/variables/VariableRow";
import { EditVariableProvider } from "@/components/variables/EditVariableProvider";
import { Notice } from "@/components/workspace/Notice";
import { useSelectModeBodyClass } from "@/hooks/useBodyClasses";
import { useLassoSelection } from "@/hooks/useLassoSelection";
import { useUsedVariableKeys } from "@/hooks/useUsedVariableKeys";
import { useLanguage } from "@/i18n";
import {
  createAppStore,
  EMPTY_BLOCKS,
  EMPTY_VARIABLES,
  getActiveTab,
  getAppliedTheme,
  StoreProvider,
  useStore,
  useStoreApi,
  type StoreState,
} from "@/store/store";
import { libraryRowKey, libraryRows } from "@/utils/libraryTree";
import { isVariableUnused } from "@/utils/resolution";
import { classNames } from "@/utils/string";
import {
  useLayoutEffect,
  useMemo,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useShallow } from "zustand/react/shallow";

import {
  buildDemoSeed,
  demoSeedSignature,
  type DemoContent,
  type DemoSeed,
} from "./demoSeeds";
import "./DemoWorkspace.css";
import { DocsDemo } from "./DocsDemo";

const EMPTY_CONTENT: DemoContent[] = [];

/** The user's settings a demo follows. */
const getDemoSettings = (state: StoreState) => ({
  theme: getAppliedTheme(state),
  spellcheckEnabled: state.spellcheckEnabled,
  commandPromptEnabled: state.commandPromptEnabled,
  clampMaxLines: state.clampMaxLines,
  defaultCommandLanguage: state.defaultCommandLanguage,
  defaultVariableLanguage: state.defaultVariableLanguage,
  minimapEnabled: state.minimapEnabled,
  minimapPosition: state.minimapPosition,
  maxPinnedHeadings: state.maxPinnedHeadings,
});

interface DemoWorkspaceProps {
  tabs?: DemoContent[];
  library?: DemoContent[];
  className?: string;
  /** Multi-select, off where it isn't explained yet. */
  selectable?: boolean;
  children: ReactNode;
}

/**
 * A docs playground running the real app components against an isolated demo store.
 */
export function DemoWorkspace({
  tabs = EMPTY_CONTENT,
  library = EMPTY_CONTENT,
  className,
  selectable = true,
  children,
}: DemoWorkspaceProps) {
  const language = useLanguage();
  const settings = useStore(useShallow(getDemoSettings));

  const buildDemo = (
    previous?: DemoSeed,
    signature = demoSeedSignature(tabs, library),
  ) => {
    const seed = buildDemoSeed(tabs, library, language, previous);
    const store = createAppStore({
      isDemo: true,
      contentSeed: seed.contentSeed,
    });

    store.setState({ ...seed.state, ...settings });
    return { store, seed, language, signature };
  };

  const [demo, setDemo] = useState(() => buildDemo());
  const [version, setVersion] = useState(0);
  const { store } = demo;

  const reset = () => {
    setDemo(buildDemo());
    setVersion((count) => count + 1);
  };

  // A language switch reseeds only a demo whose content is translated
  if (demo.language !== language) {
    const signature = demoSeedSignature(tabs, library);
    setDemo(
      signature === demo.signature
        ? { ...demo, language }
        : buildDemo(demo.seed, signature),
    );
  }

  useLayoutEffect(() => {
    store.setState({ ...settings, language });
  }, [store, settings, language]);

  return (
    <StoreProvider value={store}>
      <DocsDemo onReset={reset} className={className}>
        <SelectionActionsContext.Provider value={selectable}>
          <div key={version} className="docs-demo-content">
            <EditVariableProvider>
              {selectable ? (
                <DemoSelectionArea>{children}</DemoSelectionArea>
              ) : (
                children
              )}
            </EditVariableProvider>
          </div>
        </SelectionActionsContext.Provider>
      </DocsDemo>
      <ImageLightbox />
      <Notice />
    </StoreProvider>
  );
}

export function DemoVariableRows() {
  const activeTab = useStore(getActiveTab);
  const variables = activeTab?.variables ?? EMPTY_VARIABLES;
  const blocks = activeTab?.blocks ?? EMPTY_BLOCKS;
  const usedKeys = useUsedVariableKeys(blocks, variables);

  if (variables.length === 0) {
    return null;
  }

  const showSecretColumn = variables.some((variable) => variable.secret);

  return (
    <div className={classNames("docs-demo-variables", CssClass.VARIABLE_ROWS)}>
      {variables.map((variable) => (
        <VariableRow
          key={variable.id}
          variable={variable}
          unused={isVariableUnused(variable, usedKeys)}
          showSecretColumn={showSecretColumn}
        />
      ))}
    </div>
  );
}

export function DemoRunbookList() {
  const folders = useStore((state) => state.libraryFolders);
  const runbooks = useStore((state) => state.libraryRunbooks);
  const rows = useMemo(
    () => libraryRows(folders, runbooks),
    [folders, runbooks],
  );

  return (
    <div className="docs-demo-sidebar-frame">
      {rows.map((row) => (
        <LibraryTreeRow
          key={libraryRowKey(row)}
          row={row}
          marksOpenTabs={false}
        />
      ))}

      <LibraryTopLevelDrop />
    </div>
  );
}

/** Multi-select for a demo. */
function DemoSelectionArea({ children }: { children: ReactNode }) {
  const store = useStoreApi();
  const [root, setRoot] = useState<HTMLDivElement | null>(null);

  useLassoSelection(root, SelectionGroup.BLOCK);
  useSelectModeBodyClass();

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as Element).matches(InputSelector.EDITABLE)) {
      return;
    }

    const state = store.getState();
    const firstSelected = [...state.selectedBlockIds][0];

    switch (keybindingFromEvent(event.nativeEvent)) {
      case KeyBinding.DUPLICATE_BLOCK:
        event.preventDefault();
        if (firstSelected) {
          state.duplicateBlock(firstSelected);
        }

        break;

      case KeyBinding.DELETE_BLOCK:
        if (firstSelected) {
          event.preventDefault();
          state.removeBlock(firstSelected);
        }

        break;

      case KeyBinding.ESCAPE:
        state.clearBlockSelection();
        break;
    }
  };

  return (
    <div
      ref={setRoot}
      className="docs-demo-multiselect"
      tabIndex={0}
      onKeyDown={onKeyDown}
    >
      {children}
    </div>
  );
}
