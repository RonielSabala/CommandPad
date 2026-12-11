import { InputSelector } from "@/common/constants/dom";
import { EventType, Key, Modifier } from "@/common/constants/events";
import { MoveDirection } from "@/common/enums";
import { isModifierPressed, keybindingFromEvent } from "@/common/keybindings";
import { isEditing, isRowSelectionBlocked } from "@/hooks/lasso";
import { useStoreApi } from "@/store/store";
import { useEffect } from "react";

import { getWorkspaceAction, isActionAvailable } from "./workspaceActions";

const RUNBOOK_LIST_KEYS: Partial<Record<string, MoveDirection>> = {
  [Key.ARROW_UP]: MoveDirection.UP,
  [Key.ARROW_DOWN]: MoveDirection.DOWN,
};

/** Whether `event` holds Ctrl or Alt. */
function isCommandChord(event: KeyboardEvent): boolean {
  return (
    isModifierPressed(event, Modifier.CTRL) ||
    isModifierPressed(event, Modifier.ALT)
  );
}

export function useKeybindings(): void {
  const store = useStoreApi();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) {
        return;
      }

      const commandChord = isCommandChord(event);
      if (!commandChord && isEditing()) {
        return;
      }

      const state = store.getState();
      const id = keybindingFromEvent(event);

      const action = id && getWorkspaceAction(id);
      if (action) {
        const available = isActionAvailable(state, action);

        // Where no row can be selected, the key is the browser's
        if (action.selectsRows && (!available || isRowSelectionBlocked())) {
          return;
        }

        if (available) {
          action.run(state);
        }

        if (available || commandChord) {
          event.preventDefault();
        }

        return;
      }

      const direction = RUNBOOK_LIST_KEYS[event.key];
      if (
        direction &&
        state.focusedRunbookId !== null &&
        !commandChord &&
        !isModifierPressed(event, Modifier.SHIFT)
      ) {
        event.preventDefault();
        state.navigateRunbookList(direction);
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key !== Key.ESCAPE) {
        return;
      }

      const active = document.activeElement as HTMLElement | null;
      if (!active?.matches(InputSelector.CODE)) {
        active?.blur?.();
      }

      store.getState().clearUserInteraction();
    };

    document.addEventListener(EventType.KEY_DOWN, onKeyDown);
    document.addEventListener(EventType.KEY_UP, onKeyUp);
    return () => {
      document.removeEventListener(EventType.KEY_DOWN, onKeyDown);
      document.removeEventListener(EventType.KEY_UP, onKeyUp);
    };
  }, [store]);
}
