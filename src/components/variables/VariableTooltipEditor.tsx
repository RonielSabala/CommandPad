import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { CodeModelScope } from "@/common/editorConfig";
import { InfoDismissContext } from "@/components/common/info/infoTooltipContext";
import { PLAIN_TOOLTIP_LINK } from "@/components/common/tooltip/tooltip";
import { useCompletionSource } from "@/hooks/useCompletionSource";
import { useUsedVariableKeys } from "@/hooks/useUsedVariableKeys";
import { useTranslation } from "@/i18n";
import { getActiveBlocks, getActiveVariables, useStore } from "@/store/store";
import { getVariableKey } from "@/utils/resolution";
import { classNames } from "@/utils/string";
import { useCallback, useRef, useState } from "react";
import { ChevronLeft } from "react-bootstrap-icons";

import {
  EditVariableContext,
  type EditVariableRequest,
} from "./editVariableContext";
import { VariableEditor } from "./VariableEditor";
import "./VariableTooltipEditor.css";
import { GoToDefinitionLink } from "./VariableTooltipLinks";

interface Props {
  variableId: string;
  onBack: () => void;
  onLeave: () => void;
  goToDefinition?: (variableId: string) => void;
}

export function VariableTooltipEditor({
  variableId,
  onBack,
  onLeave,
  goToDefinition,
}: Props) {
  const t = useTranslation();
  const blocks = useStore(getActiveBlocks);
  const variables = useStore(getActiveVariables);
  const usedKeys = useUsedVariableKeys(blocks, variables);
  const completions = useCompletionSource(variables, usedKeys);
  const keyRef = useRef<HTMLInputElement>(null);

  // The variables opened from one another's value
  const [openedIds, setOpenedIds] = useState<string[]>([]);
  const shownId = openedIds.at(-1) ?? variableId;
  const variable = variables.find((entry) => entry.id === shownId);

  const openVariable = useCallback(
    (request: EditVariableRequest) =>
      setOpenedIds((ids) => [...ids, request.variableId]),
    [],
  );

  if (!variable) {
    return null;
  }

  return (
    <div className="variable-tooltip-editor">
      <div className="variable-tooltip-editor-bar">
        <button
          type={ButtonType.BUTTON}
          className={classNames(
            PLAIN_TOOLTIP_LINK,
            "variable-tooltip-editor-back",
          )}
          onClick={
            openedIds.length > 0
              ? () => setOpenedIds((ids) => ids.slice(0, -1))
              : onBack
          }
        >
          <ChevronLeft className={CssClass.ICON_SM} />
          {t.common.back}
        </button>

        {goToDefinition && (
          <GoToDefinitionLink
            variableKey={getVariableKey(variable)}
            onClick={() => goToDefinition(shownId)}
          />
        )}
      </div>

      <InfoDismissContext.Provider value={onLeave}>
        <EditVariableContext.Provider value={openVariable}>
          <div
            key={shownId}
            className={classNames(
              CssClass.TOOLTIP_SCROLL,
              "variable-tooltip-editor-scroll",
            )}
          >
            <VariableEditor
              variable={variable}
              completions={completions}
              keyRef={keyRef}
              scope={CodeModelScope.VARIABLE_TOOLTIP}
              autoFocus
            />
          </div>
        </EditVariableContext.Provider>
      </InfoDismissContext.Provider>
    </div>
  );
}
