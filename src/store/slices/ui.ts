import { PANEL_DEFINITIONS, VariableSplit } from "@/common/config";
import { AppMode, RunbookView, Theme } from "@/common/enums";
import type { RunbookContent } from "@/common/types";
import { clamp } from "@/utils/number";
import { buildRunbookSource, parseRunbookSource } from "@/utils/runbookSource";

import type { StoreKit } from "@/store/kit";
import {
  getActiveTab,
  getAppliedTheme,
  getRunbookView,
} from "@/store/selectors";
import {
  tabContent,
  withActiveTab,
  withActiveTabRelabeled,
} from "@/store/tabState";
import type { StoreData, StoreState } from "@/store/types";
import {
  oppositeSide,
  sidebarSectionsSnapshot,
  toClampMaxLines,
  toMaxPinnedHeadings,
  toQuickOpenRecents,
  toTabWidth,
  withPanel,
} from "@/store/uiState";

type UiActions = Pick<
  StoreState,
  | "setAppMode"
  | "toggleAppMode"
  | "showRunbookView"
  | "toggleRunbookView"
  | "applyRunbookSource"
  | "setTheme"
  | "setSystemTheme"
  | "toggleTheme"
  | "toggleSpellcheck"
  | "setTabWidth"
  | "toggleCommandPrompt"
  | "setClampMaxLines"
  | "setDefaultCommandLanguage"
  | "setDefaultVariableLanguage"
  | "setLanguage"
  | "toggleMinimap"
  | "toggleOperationHint"
  | "setMinimapPosition"
  | "toggleMinimapPosition"
  | "setMaxPinnedHeadings"
  | "setQuickOpenRecents"
  | "togglePanel"
  | "togglePanelSide"
  | "setPanelWidth"
  | "resetPanelWidth"
  | "setVariableKeyRatio"
  | "resetVariableKeyRatio"
  | "toggleRunbookSection"
  | "toggleVariablesSection"
  | "openSettingsModal"
  | "closeSettingsModal"
  | "setVariableSearchQuery"
>;

export function createUiSlice(kit: StoreKit): UiActions {
  const { set, get, persist, debouncedSaveState, saveTabs, saveUi } = kit;

  /** Sets and saves `key`. */
  const changeSetting = <K extends keyof StoreData>(
    key: K,
    value: StoreData[K],
  ) => {
    if (get()[key] !== value) {
      set({ [key]: value } as Pick<StoreData, K>);
      saveUi();
    }
  };

  return {
    setAppMode: (mode) => {
      if (get().mode === mode) {
        return;
      }

      if (mode === AppMode.READ) {
        get().clearUserInteraction();
      }

      set({ mode });
      get().saveState();
    },

    toggleAppMode: () => {
      const wasRead = get().mode === AppMode.READ;
      get().setAppMode(wasRead ? AppMode.EDIT : AppMode.READ);
    },

    showRunbookView: (view) => {
      const state = get();
      if (!getActiveTab(state) || getRunbookView(state) === view) {
        return;
      }

      state.clearUserInteraction();
      set((s) => withActiveTab(s, (tab) => ({ ...tab, view })));
      saveTabs();
    },

    toggleRunbookView: (view) =>
      get().showRunbookView(
        getRunbookView(get()) === view ? RunbookView.PREVIEW : view,
      ),

    applyRunbookSource: (text) => {
      const state = get();
      const active = getActiveTab(state);
      if (state.mode === AppMode.READ || !active) {
        return null;
      }

      let content: RunbookContent;
      try {
        content = parseRunbookSource(text, tabContent(active));
      } catch {
        return null;
      }

      set((s) => withActiveTabRelabeled(s, (tab) => ({ ...tab, ...content })));
      debouncedSaveState();
      return buildRunbookSource(content);
    },

    setTheme: (theme) => changeSetting("theme", theme),

    setSystemTheme: (systemTheme) => {
      if (get().systemTheme !== systemTheme) {
        set({ systemTheme });
      }
    },

    toggleTheme: () => {
      get().setTheme(
        getAppliedTheme(get()) === Theme.LIGHT ? Theme.DARK : Theme.LIGHT,
      );
    },

    toggleSpellcheck: () =>
      changeSetting("spellcheckEnabled", !get().spellcheckEnabled),

    setTabWidth: (width) => changeSetting("tabWidth", toTabWidth(width)),

    toggleCommandPrompt: () =>
      changeSetting("commandPromptEnabled", !get().commandPromptEnabled),

    setClampMaxLines: (lines) =>
      changeSetting("clampMaxLines", toClampMaxLines(lines)),

    setDefaultCommandLanguage: (language) =>
      changeSetting("defaultCommandLanguage", language),

    setDefaultVariableLanguage: (language) =>
      changeSetting("defaultVariableLanguage", language),

    setLanguage: (language) => changeSetting("language", language),

    toggleMinimap: () => changeSetting("minimapEnabled", !get().minimapEnabled),

    setMinimapPosition: (minimapPosition) =>
      changeSetting("minimapPosition", minimapPosition),

    toggleMinimapPosition: () => {
      get().setMinimapPosition(oppositeSide(get().minimapPosition));
    },

    setMaxPinnedHeadings: (count) =>
      changeSetting("maxPinnedHeadings", toMaxPinnedHeadings(count)),

    setQuickOpenRecents: (count) =>
      changeSetting("quickOpenRecents", toQuickOpenRecents(count)),

    toggleOperationHint: () =>
      changeSetting("operationHintCollapsed", !get().operationHintCollapsed),

    togglePanel: (panelId) => {
      set((s) =>
        withPanel(s, panelId, { collapsed: !s.panels[panelId].collapsed }),
      );

      get().saveState();
    },

    togglePanelSide: (panelId) => {
      set((s) =>
        withPanel(s, panelId, { side: oppositeSide(s.panels[panelId].side) }),
      );

      get().saveState();
    },

    setPanelWidth: (panelId, width, restoreWidth) => {
      const definition = PANEL_DEFINITIONS[panelId];
      const shouldCollapse = width < definition.collapseSnap;
      const max = Math.floor(window.innerWidth * definition.maxScreenFraction);

      set((s) =>
        withPanel(s, panelId, {
          collapsed: shouldCollapse,
          width: shouldCollapse
            ? restoreWidth
            : clamp(Math.round(width), definition.minWidth, max),
        }),
      );

      debouncedSaveState();
    },

    resetPanelWidth: (panelId) => {
      set((s) =>
        withPanel(s, panelId, {
          width: PANEL_DEFINITIONS[panelId].defaultWidth,
        }),
      );

      get().saveState();
    },

    setVariableKeyRatio: (ratio: number) => {
      set({
        variableKeyRatio: clamp(ratio, VariableSplit.MIN, VariableSplit.MAX),
      });
      debouncedSaveState();
    },

    resetVariableKeyRatio: () => {
      set({ variableKeyRatio: VariableSplit.DEFAULT });
      get().saveState();
    },

    toggleRunbookSection: () => {
      set((s) => ({ runbookSectionCollapsed: !s.runbookSectionCollapsed }));
      persist.saveSidebarSections(sidebarSectionsSnapshot(get()));
    },

    toggleVariablesSection: () => {
      set((s) => ({
        variablesSectionCollapsed: !s.variablesSectionCollapsed,
      }));
      persist.saveSidebarSections(sidebarSectionsSnapshot(get()));
    },

    openSettingsModal: () => set({ settingsModalOpen: true }),
    closeSettingsModal: () => set({ settingsModalOpen: false }),

    setVariableSearchQuery: (query) => set({ variableSearchQuery: query }),
  };
}
