import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { VariableEntryKind } from "@/common/enums";
import type { Variable } from "@/common/types";
import {
  ContextMenuItem,
  ContextMenuSeparator,
} from "@/components/common/contextMenu/ContextMenu";
import { ContextMenuSubmenu } from "@/components/common/contextMenu/ContextMenuSubmenu";
import { DeleteMenuItem } from "@/components/common/contextMenu/DeleteMenuItem";
import { SortMenuItems } from "@/components/common/contextMenu/SortMenuItems";
import { EyeIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import {
  hasOptionsToSort,
  hasOtherOptions,
  hasReferencesToInline,
  hasValuesToClear,
  useStore,
  useStoreActions,
} from "@/store/store";
import { getCaseOperationKeywords } from "@/utils/resolution";
import type { ReactNode } from "react";
import {
  AlphabetUppercase,
  Collection,
  Eraser,
  InputCursorText,
} from "react-bootstrap-icons";

import {
  DuplicateItem,
  RemoveItem,
  VariableRowMenu,
} from "./VariableRowMenuItems";

const CASE_KEYWORDS = getCaseOperationKeywords();

interface ItemProps {
  variableId: string;
  children: ReactNode;
}

function ClearValuesItem({ variableId, children }: ItemProps) {
  const { clearVariableValues } = useStoreActions();
  const hasValues = useStore((state) => hasValuesToClear(state, variableId));

  if (!hasValues) {
    return null;
  }

  return (
    <ContextMenuItem
      icon={<Eraser className={CssClass.ICON_MD} />}
      onSelect={() => clearVariableValues(variableId)}
    >
      {children}
    </ContextMenuItem>
  );
}

function InlineReferencesItem({ variableId, children }: ItemProps) {
  const { inlineVariableReferences } = useStoreActions();
  const hasReferences = useStore((state) =>
    hasReferencesToInline(state, variableId),
  );

  return (
    <ContextMenuItem
      icon={<InputCursorText className={CssClass.ICON_MD} />}
      onSelect={() => inlineVariableReferences(variableId)}
      disabled={!hasReferences}
    >
      {children}
    </ContextMenuItem>
  );
}

function RemoveOtherOptionsItem({ variableId, children }: ItemProps) {
  const hasOthers = useStore((state) => hasOtherOptions(state, variableId));
  const { removeOtherVariableOptions } = useStoreActions();

  return (
    <DeleteMenuItem
      onSelect={() => removeOtherVariableOptions(variableId)}
      disabled={!hasOthers}
    >
      {children}
    </DeleteMenuItem>
  );
}

interface Props {
  variable: Variable;
  className: string;
  /** Whether this surface shows sections. */
  sectioned?: boolean;
}

export function VariableActionsMenu({ variable, className, sectioned }: Props) {
  const t = useTranslation();
  const {
    toggleVariableSecret,
    applyVariableKeyCase,
    addVariableSection,
    sortVariableOptions,
  } = useStoreActions();

  const { id: variableId, options } = variable;
  const isSecret = !!variable.secret;
  const isEnum = !!options;
  const hasManyOptions = (options?.length ?? 0) > 1;

  return (
    <VariableRowMenu
      targetId={variableId}
      kind={VariableEntryKind.VARIABLE}
      title={t.variables.actions}
      className={className}
      sectioned={sectioned}
      removeItems={(count) => (
        <>
          {hasManyOptions && (
            <RemoveOtherOptionsItem variableId={variableId}>
              {t.variables.removeOtherOptions}
            </RemoveOtherOptionsItem>
          )}

          <RemoveItem targetId={variableId}>
            {t.variables.remove(count)}
          </RemoveItem>
        </>
      )}
    >
      {(count, selectItem) => (
        <>
          {!isEnum && (
            <ContextMenuItem
              icon={
                <EyeIcon slashed={!isSecret} className={STANDARD_ICON_CLASS} />
              }
              onSelect={() => toggleVariableSecret(variableId)}
            >
              {isSecret ? t.variables.reveal(count) : t.variables.mask(count)}
            </ContextMenuItem>
          )}

          {selectItem}

          <DuplicateItem targetId={variableId}>
            {t.variables.duplicate(count)}
          </DuplicateItem>

          <ContextMenuSubmenu
            icon={<AlphabetUppercase className={CssClass.ICON_MD} />}
            label={t.variables.renameCase}
            iconlessItems
          >
            {CASE_KEYWORDS.map((keyword) => (
              <ContextMenuItem
                key={keyword}
                onSelect={() => applyVariableKeyCase(variableId, keyword)}
              >
                {keyword}
              </ContextMenuItem>
            ))}
          </ContextMenuSubmenu>

          {!isSecret && (
            <InlineReferencesItem variableId={variableId}>
              {t.variables.inlineReferences(count)}
            </InlineReferencesItem>
          )}

          <ClearValuesItem variableId={variableId}>
            {t.variables.clearValues(count)}
          </ClearValuesItem>

          {sectioned && (
            <ContextMenuItem
              icon={<Collection className={CssClass.ICON_MD} />}
              onSelect={() => void addVariableSection(variableId)}
            >
              {t.variables.moveToNewSection(count)}
            </ContextMenuItem>
          )}

          {hasManyOptions && (
            <>
              <ContextMenuSeparator />
              <SortMenuItems
                labels={t.variables.sortOptions}
                canSort={(state, direction) =>
                  hasOptionsToSort(state, variableId, direction)
                }
                onSort={(direction) =>
                  sortVariableOptions(variableId, direction)
                }
              />
            </>
          )}
        </>
      )}
    </VariableRowMenu>
  );
}
