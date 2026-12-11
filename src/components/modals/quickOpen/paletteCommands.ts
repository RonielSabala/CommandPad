import { QuickOpenConfig } from "@/common/config";
import { PaletteCommand, QueryMatch } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { canRunWorkspaceAction } from "@/components/workspace/workspaceActions";
import type { Messages } from "@/i18n/types";
import type { StoreState } from "@/store/store";
import { queryMatch } from "@/utils/string";

/** The workspace action each command runs. */
export const PALETTE_COMMANDS: Record<PaletteCommand, KeyBinding> = {
  [PaletteCommand.NEW_RUNBOOK]: KeyBinding.NEW_TAB,
  [PaletteCommand.NEW_FOLDER]: KeyBinding.NEW_FOLDER,
  [PaletteCommand.IMPORT_RUNBOOKS]: KeyBinding.IMPORT_RUNBOOK,
  [PaletteCommand.PASTE_RUNBOOK]: KeyBinding.PASTE_RUNBOOK,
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

/** Every command `query` finds. */
export function foundCommands(
  commands: readonly PaletteCommand[],
  query: string,
  t: Messages,
): PaletteCommand[] {
  const found: { command: PaletteCommand; match: QueryMatch }[] = [];

  for (const command of commands) {
    const match = queryMatch(query, t.quickOpen.commands[command]);
    if (match !== QueryMatch.ELSEWHERE) {
      found.push({ command, match });
    }
  }

  return found.sort((a, b) => a.match - b.match).map(({ command }) => command);
}
