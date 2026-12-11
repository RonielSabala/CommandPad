import { InputSelector, ModalSelector } from "@/common/constants/dom";
import { LassoMode, SelectionGroup } from "@/common/enums";

interface LassoState {
  active: boolean;
  mode: LassoMode;
}

export const lasso: Record<SelectionGroup, LassoState> = {
  [SelectionGroup.BLOCK]: { active: false, mode: LassoMode.SELECT },
  [SelectionGroup.VARIABLE]: { active: false, mode: LassoMode.SELECT },
};

export function isEditing(): boolean {
  return !!document.activeElement?.matches(InputSelector.EDITABLE);
}

/** Whether typing or an open modal keeps rows from being selected. */
export function isRowSelectionBlocked(): boolean {
  return isEditing() || !!document.querySelector(ModalSelector.OPEN);
}
