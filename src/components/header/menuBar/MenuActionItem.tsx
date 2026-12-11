import type { KeyBinding } from "@/common/keybindings";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import {
  canRunWorkspaceAction,
  runWorkspaceAction,
} from "@/components/workspace/workspaceActions";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useStore, useStoreApi } from "@/store/store";
import type { ReactNode } from "react";

interface Props {
  action: KeyBinding;
  children: ReactNode;
  checked?: boolean;
  danger?: boolean;
}

/** A menu item that runs what a shortcut runs, and shows it. */
export function MenuActionItem({ action, children, checked, danger }: Props) {
  const store = useStoreApi();
  const shortcut = useBindingLabel(action);
  const available = useStore((state) => canRunWorkspaceAction(state, action));

  return (
    <ContextMenuItem
      shortcut={shortcut}
      checked={checked}
      danger={danger}
      disabled={!available}
      onSelect={() => runWorkspaceAction(store.getState(), action)}
    >
      {children}
    </ContextMenuItem>
  );
}
