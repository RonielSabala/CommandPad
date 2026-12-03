import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { CodeModelScope } from "@/common/editorConfig";
import { PLAIN_TOOLTIP_LINK } from "@/components/common/tooltip/tooltip";
import { useCompletionSource } from "@/hooks/useCompletionSource";
import { useUsedVariableKeys } from "@/hooks/useUsedVariableKeys";
import { useTranslation } from "@/i18n";
import { getActiveBlocks, getActiveVariables, useStore } from "@/store/store";
import { classNames } from "@/utils/string";
import { useRef, type ReactNode } from "react";
import { ChevronLeft } from "react-bootstrap-icons";

import { VariableEditor } from "./VariableEditor";
import "./VariableTooltipEditor.css";

interface Props {
  variableId: string;
  onBack: () => void;
  actions?: ReactNode;
}

export function VariableTooltipEditor({ variableId, onBack, actions }: Props) {
  const t = useTranslation();
  const blocks = useStore(getActiveBlocks);
  const variables = useStore(getActiveVariables);
  const usedKeys = useUsedVariableKeys(blocks, variables);
  const completions = useCompletionSource(variables, usedKeys);
  const variable = variables.find((entry) => entry.id === variableId);
  const keyRef = useRef<HTMLInputElement>(null);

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
          onClick={onBack}
        >
          <ChevronLeft className={CssClass.ICON_SM} />
          {t.common.back}
        </button>

        {actions}
      </div>

      <VariableEditor
        variable={variable}
        completions={completions}
        keyRef={keyRef}
        scope={CodeModelScope.VARIABLE_TOOLTIP}
        autoFocus
      />
    </div>
  );
}
