import { SignatureText } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { VariableHoverConfig } from "@/common/editorConfig";
import {
  bindingLabel,
  KeyBinding,
  SPACED_BINDING_SEPARATOR,
} from "@/common/keybindings";
import { SourceKey } from "@/components/common/VariableSourceName";
import {
  EditVariableLink,
  GoToDefinitionLink,
} from "@/components/variables/VariableTooltipLinks";
import { useTranslation } from "@/i18n";
import type { VariableCompletion } from "@/monaco/completions";

import "./VariableHover.css";

interface Props {
  variable: VariableCompletion;
  edit?: () => void;
  goToDefinition?: () => void;
}

export function VariableHover({ variable, edit, goToDefinition }: Props) {
  const t = useTranslation();
  const { key, detail, origin } = variable;

  return (
    <div className="variable-hover">
      <div className="variable-hover-value">
        <SourceKey name={key} />{" "}
        <span className="variable-hover-muted">
          {detail ? SignatureText.ASSIGN : t.variables.emptyValue}
        </span>{" "}
        {detail.slice(0, VariableHoverConfig.MAX_CHARS)}
      </div>

      {(edit || goToDefinition) && (
        <div className={CssClass.TOOLTIP_DIVIDED}>
          {edit && <EditVariableLink variableKey={key} onClick={edit} />}

          {goToDefinition && (
            <span className="variable-hover-muted">
              <GoToDefinitionLink
                variableKey={key}
                runbook={origin?.embed && origin.name}
                onClick={goToDefinition}
                showIcon={false}
              />{" "}
              {t.command.goToDefinitionBinding(
                bindingLabel(
                  KeyBinding.GO_TO_DEFINITION,
                  SPACED_BINDING_SEPARATOR,
                ),
              )}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
