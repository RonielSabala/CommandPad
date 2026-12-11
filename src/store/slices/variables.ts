import {
  AppMode,
  DialogTone,
  RunbookView,
  VariableEntryKind,
  VariableField,
  VariableKind,
} from "@/common/enums";
import type { Variable } from "@/common/types";
import { getMessages } from "@/i18n/messages";
import { withSetMember } from "@/utils/collections";
import { generateId } from "@/utils/id";
import {
  applyOperations,
  extractedVariableKey,
  getVariableKey,
  uniqueCopyKey,
} from "@/utils/resolution";
import { buildDuplicateName } from "@/utils/string";
import {
  entryId,
  fromVariableEntries,
  mapVariableEntries,
  moveVariableEntries,
  revealVariables,
  toVariableEntries,
  type VariableEntry,
} from "@/utils/variableSections";

import type { StoreKit } from "@/store/kit";
import {
  getActiveTab,
  getRunbookView,
  selectedOptionOnly,
  sidebarShowsVariables,
  sortedOptions,
  targetVariableIds,
} from "@/store/selectors";
import type { StoreServices } from "@/store/services";
import { withActiveTab } from "@/store/tabState";
import type { StoreState } from "@/store/types";
import {
  createVariable,
  variablesToInline,
  withInlinedReferences,
  withNewVariable,
  withVariableKeys,
} from "@/store/variableState";

type VariablesActions = Pick<
  StoreState,
  | "addVariable"
  | "extractVariable"
  | "defineVariable"
  | "removeVariable"
  | "duplicateVariable"
  | "updateVariable"
  | "toggleVariableSecret"
  | "addVariableOption"
  | "removeVariableOption"
  | "duplicateVariableOption"
  | "renameVariableOption"
  | "reorderVariableOptions"
  | "sortVariableOptions"
  | "removeOtherVariableOptions"
  | "applyVariableKeyCase"
  | "clearVariableValues"
  | "inlineVariableReferences"
  | "reorderVariables"
  | "clearVariableFlash"
  | "consumeVariableFocus"
>;

export function createVariablesSlice(
  kit: StoreKit,
  services: StoreServices,
): VariablesActions {
  const { set, get, debouncedSaveState } = kit;
  const { ensureVaultForSecrets } = services;

  /** Replace the options of every enum a row action on `variableId` targets. */
  const updateTargetOptions = (
    variableId: string,
    next: (variable: Variable) => string[] | null,
  ) => {
    const state = get();
    if (state.mode === AppMode.READ) {
      return;
    }

    const targets = targetVariableIds(state, variableId);

    set((s) =>
      withActiveTab(s, (tab) => ({
        ...tab,
        variables: tab.variables.map((v) => {
          const options = targets.has(v.id) ? next(v) : null;
          return options ? { ...v, options } : v;
        }),
      })),
    );

    get().saveState();
  };

  return {
    addVariable: async (kind = VariableKind.TEXT) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      if (state.tabs.length === 0) {
        await get().createNewTab();
      }

      if (!sidebarShowsVariables(get())) {
        get().showRunbookView(RunbookView.VARIABLES);
      }

      const newVariable = createVariable(state, kind);
      set((s) => ({
        ...withNewVariable(s, newVariable),
        pendingFocusVariableId: newVariable.id,
      }));

      get().saveState();
    },

    extractVariable: (value) => {
      const state = get();
      const tab = getActiveTab(state);

      if (state.mode === AppMode.READ || !tab || !value) {
        return null;
      }

      const key = extractedVariableKey(
        value,
        new Set(tab.variables.map((v) => getVariableKey(v))),
      );
      const newVariable = {
        ...createVariable(state, VariableKind.TEXT),
        key,
        value,
      };

      set((s) => withNewVariable(s, newVariable));

      if (
        get().variablesSectionCollapsed &&
        getRunbookView(get()) !== RunbookView.VARIABLES
      ) {
        get().toggleVariablesSection();
      }

      get().saveState();
      return { id: newVariable.id, key };
    },

    defineVariable: (tabId, key) => {
      if (get().mode === AppMode.READ) {
        return null;
      }

      get().switchTab(tabId);

      const newVariable = {
        ...createVariable(get(), VariableKind.TEXT),
        key,
      };

      set((s) => withNewVariable(s, newVariable));
      get().saveState();

      return newVariable.id;
    },

    removeVariable: (variableId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const targets = targetVariableIds(state, variableId);
      const fromSelection = targets.size > 1;

      set((s) => ({
        ...withActiveTab(s, (tab) => ({
          ...tab,
          ...mapVariableEntries(tab, (entries) =>
            entries.filter((entry) => !targets.has(entryId(entry))),
          ),
        })),
        selectedVariableIds: fromSelection
          ? new Set<string>()
          : s.selectedVariableIds,
      }));
      get().saveState();
    },

    duplicateVariable: (variableId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const active = getActiveTab(state);
      if (!active) {
        return;
      }

      // Duplicate in list order, sections included
      const targets = targetVariableIds(state, variableId);
      const entries = toVariableEntries(
        active.variables,
        active.variableSections,
      );

      const ordered: VariableEntry[] = [];
      let last = -1;

      entries.forEach((entry, i) => {
        if (targets.has(entryId(entry))) {
          ordered.push(entry);
          last = i;
        }
      });

      if (last < 0) {
        return;
      }

      const takenKeys = new Set(active.variables.map((v) => getVariableKey(v)));

      const copies = ordered.map((entry): VariableEntry => {
        if (entry.kind === VariableEntryKind.SECTION) {
          return {
            ...entry,
            section: { ...entry.section, id: generateId() },
          };
        }

        const source = entry.variable;
        const key = getVariableKey(source);
        const newKey = key ? uniqueCopyKey(key, takenKeys) : source.key;
        takenKeys.add(newKey);
        return {
          ...entry,
          variable: { ...source, id: generateId(), key: newKey },
        };
      });

      // Right after the last source, so the copies stay in its section
      entries.splice(last + 1, 0, ...copies);

      const layout = fromVariableEntries(entries, active);
      const copyIds = new Set(copies.map(entryId));
      const single = copies.length === 1 ? copies[0] : null;

      set((s) => ({
        ...withActiveTab(s, (tab) => ({
          ...tab,
          ...layout,
          variableSections: revealVariables(layout, copyIds),
        })),
        flashVariableIds: copyIds,
        pendingFocusVariableId:
          single?.kind === VariableEntryKind.VARIABLE
            ? single.variable.id
            : null,
        pendingFocusSectionId:
          single?.kind === VariableEntryKind.SECTION ? single.section.id : null,
      }));

      get().saveState();
    },

    updateVariable: (variableId, field, value) => {
      set((s) =>
        withActiveTab(s, (tab) => {
          if (!tab.variables.some((v) => v.id === variableId)) {
            return tab;
          }

          if (field === VariableField.KEY) {
            return withVariableKeys(tab, new Map([[variableId, value]]));
          }

          return {
            ...tab,
            variables: tab.variables.map((v) =>
              v.id === variableId ? { ...v, [field]: value } : v,
            ),
          };
        }),
      );

      debouncedSaveState();
    },

    toggleVariableSecret: (variableId) => {
      const state = get();
      const active = getActiveTab(state);
      const marking = !active?.variables.find((v) => v.id === variableId)
        ?.secret;

      // The clicked row decides
      const targets = targetVariableIds(state, variableId);

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) =>
            targets.has(v.id) && !v.options ? { ...v, secret: marking } : v,
          ),
        })),
      );

      if (!marking) {
        get().saveState();
        return;
      }

      void ensureVaultForSecrets().then(() => get().saveState());
    },

    addVariableOption: (variableId, option) => {
      const trimmed = option.trim();
      if (get().mode === AppMode.READ || !trimmed) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) =>
            v.id !== variableId || !v.options || v.options.includes(trimmed)
              ? v
              : {
                  ...v,
                  options: [...v.options, trimmed],
                  value: v.value || trimmed,
                },
          ),
        })),
      );

      get().saveState();
    },

    removeVariableOption: (variableId, option) => {
      if (get().mode === AppMode.READ) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) => {
            if (v.id !== variableId || !v.options?.includes(option)) {
              return v;
            }

            const options = v.options.filter((entry) => entry !== option);
            const value = v.value === option ? (options[0] ?? "") : v.value;
            return { ...v, options, value };
          }),
        })),
      );

      get().saveState();
    },

    duplicateVariableOption: (variableId, option) => {
      if (get().mode === AppMode.READ) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) => {
            if (v.id !== variableId || !v.options) {
              return v;
            }

            const index = v.options.indexOf(option);
            if (index < 0) {
              return v;
            }

            const options = [...v.options];
            options.splice(
              index + 1,
              0,
              buildDuplicateName(option, (name) => options.includes(name)),
            );

            return { ...v, options };
          }),
        })),
      );

      get().saveState();
    },

    renameVariableOption: (variableId, option, next) => {
      const trimmed = next.trim();
      if (get().mode === AppMode.READ || !trimmed || trimmed === option) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) =>
            v.id !== variableId ||
            !v.options?.includes(option) ||
            v.options.includes(trimmed)
              ? v
              : {
                  ...v,
                  options: v.options.map((entry) =>
                    entry === option ? trimmed : entry,
                  ),
                  value: v.value === option ? trimmed : v.value,
                },
          ),
        })),
      );

      get().saveState();
    },

    reorderVariableOptions: (variableId, sourceOption, targetOption) => {
      if (get().mode === AppMode.READ || sourceOption === targetOption) {
        return;
      }

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) => {
            const from = v.options?.indexOf(sourceOption) ?? -1;
            const to = v.options?.indexOf(targetOption) ?? -1;

            if (v.id !== variableId || !v.options || from < 0 || to < 0) {
              return v;
            }

            const options = [...v.options];
            options.splice(to, 0, ...options.splice(from, 1));
            return { ...v, options };
          }),
        })),
      );

      get().saveState();
    },

    sortVariableOptions: (variableId, direction) =>
      updateTargetOptions(variableId, (variable) =>
        sortedOptions(variable, direction),
      ),

    removeOtherVariableOptions: (variableId) =>
      updateTargetOptions(variableId, selectedOptionOnly),

    applyVariableKeyCase: (variableId, keyword) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      // Every key in one rename
      const targets = targetVariableIds(state, variableId);
      const keys = new Map<string, string>();

      for (const v of getActiveTab(state)?.variables ?? []) {
        const key = targets.has(v.id) ? getVariableKey(v) : "";
        if (key) {
          keys.set(
            v.id,
            applyOperations(key, [{ text: keyword }], { key }).text,
          );
        }
      }

      set((s) => withActiveTab(s, (tab) => withVariableKeys(tab, keys)));
      get().saveState();
    },

    clearVariableValues: (variableId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      const targets = targetVariableIds(state, variableId);

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          variables: tab.variables.map((v) =>
            targets.has(v.id) && v.value ? { ...v, value: "" } : v,
          ),
        })),
      );

      get().saveState();
    },

    inlineVariableReferences: async (variableId) => {
      const state = get();
      if (state.mode === AppMode.READ) {
        return;
      }

      // Only what the dialog names gets inlined
      const inlined = variablesToInline(state, variableId);
      if (inlined.length === 0) {
        return;
      }

      const keys = inlined.map(getVariableKey);
      const t = getMessages(state.language);
      const confirmed = await get().confirm(
        keys.length === 1
          ? t.dialogs.inlineReferencesMessage(keys[0])
          : t.dialogs.inlineManyReferencesMessage(keys),
        {
          title: t.dialogs.inlineReferencesTitle,
          confirmLabel: t.dialogs.inlineReferencesConfirm,
          tone: DialogTone.WARNING,
        },
      );

      if (!confirmed) {
        return;
      }

      // One at a time
      set((s) =>
        withActiveTab(s, (tab) =>
          inlined.reduce(
            (next, variable) => withInlinedReferences(next, variable.id),
            tab,
          ),
        ),
      );

      get().saveState();
    },

    reorderVariables: (sourceId, targetId) => {
      const state = get();
      if (
        state.mode === AppMode.READ ||
        sourceId === targetId ||
        !getActiveTab(state)
      ) {
        return;
      }

      const movingIds = targetVariableIds(state, sourceId);

      set((s) =>
        withActiveTab(s, (tab) => ({
          ...tab,
          ...mapVariableEntries(tab, (entries) =>
            moveVariableEntries(entries, movingIds, sourceId, targetId),
          ),
        })),
      );

      get().saveState();
    },

    clearVariableFlash: (variableId) =>
      set((s) =>
        s.flashVariableIds.has(variableId)
          ? {
              flashVariableIds: withSetMember(
                s.flashVariableIds,
                variableId,
                false,
              ),
            }
          : {},
      ),

    consumeVariableFocus: () => set({ pendingFocusVariableId: null }),
  };
}
