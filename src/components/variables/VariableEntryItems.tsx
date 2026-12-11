import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import { VariableEntryKind, VariableKind } from "@/common/enums";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import { EnumIcon, SectionIcon, VariableIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";

interface Props {
  onSelect: (kind: VariableEntryKind, variableKind?: VariableKind) => void;
}

/** A menu item per kind of row to insert among the variables. */
export function VariableEntryItems({ onSelect }: Props) {
  const t = useTranslation();

  return (
    <>
      <ContextMenuItem
        icon={<VariableIcon className={STANDARD_ICON_CLASS} />}
        onSelect={() => onSelect(VariableEntryKind.VARIABLE)}
      >
        {t.variables.variableLabel}
      </ContextMenuItem>

      <ContextMenuItem
        icon={<EnumIcon className={STANDARD_ICON_CLASS} />}
        onSelect={() => onSelect(VariableEntryKind.VARIABLE, VariableKind.ENUM)}
      >
        {t.variables.enumLabel}
      </ContextMenuItem>

      <ContextMenuItem
        icon={<SectionIcon className={STANDARD_ICON_CLASS} />}
        onSelect={() => onSelect(VariableEntryKind.SECTION)}
      >
        {t.variables.sectionLabel}
      </ContextMenuItem>
    </>
  );
}
