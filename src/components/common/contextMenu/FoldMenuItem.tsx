import { CssClass } from "@/common/constants/css";
import { ChevronBarContract, ChevronBarExpand } from "react-bootstrap-icons";

import { ContextMenuItem } from "./ContextMenu";

interface Props {
  folds: boolean | null;
  collapseLabel: string;
  expandLabel: string;
  onSelect: () => void;
  disabled?: boolean;
}

/** Folds or unfolds several things at once. */
export function FoldMenuItem({
  folds,
  collapseLabel,
  expandLabel,
  onSelect,
  disabled,
}: Props) {
  if (folds === null) {
    return null;
  }

  const Icon = folds ? ChevronBarContract : ChevronBarExpand;

  return (
    <ContextMenuItem
      icon={<Icon className={CssClass.ICON_MD} />}
      onSelect={onSelect}
      disabled={disabled}
    >
      {folds ? collapseLabel : expandLabel}
    </ContextMenuItem>
  );
}
