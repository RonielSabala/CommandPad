import { getBlockCommandTexts, mapBlockCommandTexts } from "@/blocks";
import { ReferenceSurface, VariableKind } from "@/common/enums";
import type { Tab, Variable, VariableSection } from "@/common/types";
import { generateId } from "@/utils/id";
import {
  getVariableKey,
  inlineKeyReferences,
  renameAllCommandTokens,
  renameAllValueTokens,
} from "@/utils/resolution";
import { revealVariables } from "@/utils/variableSections";

import { getActiveTab, targetVariableIds } from "./selectors";
import { withActiveTab } from "./tabState";
import type { StoreState } from "./types";

export function createVariable(
  state: Pick<StoreState, "defaultVariableLanguage">,
  kind: VariableKind,
): Variable {
  const variable = { id: generateId(), key: "", value: "" };

  return kind === VariableKind.ENUM
    ? { ...variable, options: [] }
    : { ...variable, language: state.defaultVariableLanguage };
}

/** Rewrites a variable's value and options. */
function mapVariableTexts(
  variable: Variable,
  transform: (text: string) => string,
): Variable {
  const value = transform(variable.value);
  const options = variable.options?.map(transform);

  const optionsChanged = options?.some(
    (option, index) => option !== variable.options?.[index],
  );

  return value === variable.value && !optionsChanged
    ? variable
    : { ...variable, value, options };
}

function withRenamedReferences(
  variable: Variable,
  renames: ReadonlyMap<string, string>,
): Variable {
  return mapVariableTexts(variable, (text) =>
    renameAllValueTokens(text, renames),
  );
}

const sameItems = (items: readonly unknown[], next: readonly unknown[]) =>
  next.every((item, index) => item === items[index]);

function referenceInliner(tab: Tab, variableId: string) {
  const { variables } = tab;
  const target = variables.find((variable) => variable.id === variableId);
  const key = target && !target.secret ? getVariableKey(target) : "";

  if (!key) {
    return null;
  }

  const inlineOn = (surface: ReferenceSurface) => (text: string) =>
    inlineKeyReferences(text, key, variables, surface);

  return {
    target,
    inCommand: inlineOn(ReferenceSurface.COMMAND),
    inValue: inlineOn(ReferenceSurface.VALUE),
  };
}

/**
 * Writes the content of the variable `variableId` in place of every reference
 * to it in the tab's blocks and other variables.
 */
export function withInlinedReferences(tab: Tab, variableId: string): Tab {
  const inliner = referenceInliner(tab, variableId);
  if (!inliner) {
    return tab;
  }

  const { target, inCommand, inValue } = inliner;
  const blocks = tab.blocks.map((block) =>
    mapBlockCommandTexts(block, inCommand),
  );
  const variables = tab.variables.map((variable) =>
    variable === target ? variable : mapVariableTexts(variable, inValue),
  );

  return sameItems(tab.blocks, blocks) && sameItems(tab.variables, variables)
    ? tab
    : { ...tab, blocks, variables };
}

/** Whether `withInlinedReferences` would change the tab. */
function hasInlinableReferences(tab: Tab, variableId: string): boolean {
  const inliner = referenceInliner(tab, variableId);
  if (!inliner) {
    return false;
  }

  const { target, inCommand, inValue } = inliner;
  const changes = (inline: (text: string) => string) => (text: string) =>
    inline(text) !== text;

  return (
    tab.blocks.some((block) =>
      getBlockCommandTexts(block).some(changes(inCommand)),
    ) ||
    tab.variables.some(
      (variable) =>
        variable !== target &&
        (changes(inValue)(variable.value) ||
          !!variable.options?.some(changes(inValue))),
    )
  );
}

/**
 * Gives variables new keys (by id), rewriting every reference
 * to the old keys in one pass.
 */
export function withVariableKeys(
  tab: Tab,
  keys: ReadonlyMap<string, string>,
): Tab {
  const renames = new Map<string, string>();

  for (const variable of tab.variables) {
    const oldKey = getVariableKey(variable);
    const newKey = keys.get(variable.id)?.trim();

    if (oldKey && newKey && oldKey !== newKey) {
      renames.set(oldKey, newKey);
    }
  }

  const variables = tab.variables.map((variable) => {
    const renamed =
      renames.size > 0 ? withRenamedReferences(variable, renames) : variable;

    const key = keys.get(variable.id);
    return key === undefined ? renamed : { ...renamed, key };
  });

  const blocks =
    renames.size > 0
      ? tab.blocks.map((block) =>
          mapBlockCommandTexts(block, (text) =>
            renameAllCommandTokens(text, renames),
          ),
        )
      : tab.blocks;

  return { ...tab, blocks, variables };
}

/** Whether a variable a row action on `variableId` targets has a reference to inline. */
export function hasReferencesToInline(
  state: StoreState,
  variableId: string,
): boolean {
  const tab = getActiveTab(state);
  if (!tab) {
    return false;
  }

  for (const id of targetVariableIds(state, variableId)) {
    if (hasInlinableReferences(tab, id)) {
      return true;
    }
  }

  return false;
}

/** The variables a row action on `variableId` would inline. */
export function variablesToInline(
  state: StoreState,
  variableId: string,
): Variable[] {
  const tab = getActiveTab(state);
  if (!tab) {
    return [];
  }

  const targets = targetVariableIds(state, variableId);
  return tab.variables.filter(
    (variable) =>
      targets.has(variable.id) && hasInlinableReferences(tab, variable.id),
  );
}

function appendVariable(tab: Tab, variable: Variable): Tab {
  const variables = [...tab.variables, variable];
  return {
    ...tab,
    variables,
    variableSections: revealVariables(
      { variables, variableSections: tab.variableSections },
      new Set([variable.id]),
    ),
  };
}

/** Add a variable to the active tab. */
export function withNewVariable(
  state: StoreState,
  variable: Variable,
): Pick<StoreState, "tabs" | "variableSearchQuery"> {
  return {
    ...withActiveTab(state, (tab) => appendVariable(tab, variable)),
    variableSearchQuery: "",
  };
}

/** Replace one section of the active tab. */
export function withVariableSection(
  state: StoreState,
  sectionId: string,
  patch: (section: VariableSection) => VariableSection,
) {
  return withActiveTab(state, (tab) => ({
    ...tab,
    variableSections: tab.variableSections.map((section) =>
      section.id === sectionId ? patch(section) : section,
    ),
  }));
}
