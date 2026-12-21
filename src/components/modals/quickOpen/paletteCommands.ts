import { QuickOpenConfig } from "@/common/config";
import { PaletteCommand } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { canRunWorkspaceAction } from "@/components/workspace/workspaceActions";
import type { Messages } from "@/i18n/types";
import type { StoreState } from "@/store/store";
import { fuzzyMatcher, type TextRange } from "@/utils/fuzzy";

/** A command a search found. */
export interface FoundCommand {
  command: PaletteCommand;
  ranges: readonly TextRange[];
}

/** The workspace action each command runs. */
export const PALETTE_COMMANDS: Record<PaletteCommand, KeyBinding> = {
  [PaletteCommand.NEW_RUNBOOK]: KeyBinding.NEW_TAB,
  [PaletteCommand.NEW_FOLDER]: KeyBinding.NEW_FOLDER,
  [PaletteCommand.IMPORT_RUNBOOKS]: KeyBinding.IMPORT_RUNBOOK,
  [PaletteCommand.PASTE_RUNBOOK]: KeyBinding.PASTE_RUNBOOK,
  [PaletteCommand.SEARCH_LIBRARY]: KeyBinding.SEARCH_LIBRARY,
  [PaletteCommand.TOGGLE_MODE]: KeyBinding.TOGGLE_MODE,
  [PaletteCommand.TOGGLE_FOLDING]: KeyBinding.TOGGLE_EDITORS,
  [PaletteCommand.TOGGLE_VARIABLES_VIEW]: KeyBinding.TOGGLE_VARIABLES_VIEW,
  [PaletteCommand.TOGGLE_SOURCE_VIEW]: KeyBinding.TOGGLE_SOURCE_VIEW,
  [PaletteCommand.TOGGLE_SIDEBAR]: KeyBinding.TOGGLE_SIDEBAR,
  [PaletteCommand.MOVE_SIDEBAR]: KeyBinding.MOVE_SIDEBAR,
  [PaletteCommand.TOGGLE_THEME]: KeyBinding.TOGGLE_THEME,
  [PaletteCommand.TOGGLE_MINIMAP]: KeyBinding.TOGGLE_MINIMAP,
  [PaletteCommand.MOVE_MINIMAP]: KeyBinding.MOVE_MINIMAP,
  [PaletteCommand.TOGGLE_SPELLCHECK]: KeyBinding.TOGGLE_SPELLCHECK,
  [PaletteCommand.OPEN_SETTINGS]: KeyBinding.OPEN_SETTINGS,
};

const COMMAND_ORDER = Object.values(PaletteCommand);

/** The search after the command prefix. */
export function commandSearch(query: string): string | null {
  return query.startsWith(QuickOpenConfig.COMMAND_PREFIX)
    ? query.slice(QuickOpenConfig.COMMAND_PREFIX.length).trim()
    : null;
}

/** The commands that can run in `state`. */
export function availableCommands(state: StoreState): PaletteCommand[] {
  return COMMAND_ORDER.filter((command) =>
    canRunWorkspaceAction(state, PALETTE_COMMANDS[command]),
  );
}

/** Every command `query` finds fuzzily. */
export function foundCommands(
  commands: readonly PaletteCommand[],
  query: string,
  t: Messages,
): FoundCommand[] {
  const match = fuzzyMatcher(query);
  const found: (FoundCommand & { score: number })[] = [];

  for (const command of commands) {
    const matched = match(t.quickOpen.commands[command]);
    if (matched) {
      found.push({ command, ranges: matched.ranges, score: matched.score });
    }
  }

  return found
    .sort((a, b) => b.score - a.score)
    .map(({ command, ranges }) => ({ command, ranges }));
}
