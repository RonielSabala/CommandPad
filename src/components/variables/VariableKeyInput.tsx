import { CssClass } from "@/common/constants/css";
import { AutoComplete, InputType } from "@/common/constants/dom";
import { Key } from "@/common/constants/events";
import { AppMode, TooltipVariant, VariableField } from "@/common/enums";
import { useDomScrollTarget } from "@/components/common/scrollTarget";
import { StickyScrollbar } from "@/components/common/StickyScrollbar";
import { clippedTooltip, tooltip } from "@/components/common/tooltip/tooltip";
import { usePairWrapping } from "@/hooks/usePairWrapping";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { isConstantVariableKey } from "@/utils/resolution";
import { classNames } from "@/utils/string";
import { useRef, type RefObject } from "react";

import "./VariableKeyInput.css";

interface Props {
  variableId: string;
  variableKey: string;
  className: string;
  unused?: boolean;
  inputRef?: RefObject<HTMLInputElement | null>;
  scrollable?: boolean;
}

export function VariableKeyInput({
  variableId,
  variableKey,
  className,
  unused,
  inputRef,
  scrollable,
}: Props) {
  const t = useTranslation();
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const { updateVariable } = useStoreActions();
  const handlePairWrap = usePairWrapping((value) =>
    updateVariable(variableId, VariableField.KEY, value),
  );

  const ownRef = useRef<HTMLInputElement>(null);
  const scrollTarget = useDomScrollTarget(ownRef);

  return (
    <div className="variable-key-wrap" data-value={variableKey}>
      <input
        ref={(node) => {
          ownRef.current = node;
          if (inputRef) {
            inputRef.current = node;
          }
        }}
        className={classNames(
          className,
          CssClass.NO_LIGATURES,
          isConstantVariableKey(variableKey) && CssClass.IS_CONSTANT,
        )}
        type={InputType.TEXT}
        placeholder={t.variables.keyPlaceholder}
        value={variableKey}
        readOnly={readMode}
        tabIndex={readMode ? -1 : undefined}
        spellCheck={false}
        autoComplete={AutoComplete.OFF}
        onChange={(event) =>
          updateVariable(variableId, VariableField.KEY, event.target.value)
        }
        onKeyDown={(event) => {
          if (event.key === Key.ENTER || event.key === Key.ESCAPE) {
            event.currentTarget.blur();
            return;
          }

          handlePairWrap(event);
        }}
        {...(unused
          ? tooltip(t.variables.unusedTitle(variableKey), TooltipVariant.CODE)
          : clippedTooltip(variableKey, TooltipVariant.CODE))}
      />

      {scrollable && (
        <StickyScrollbar target={scrollTarget} deps={[variableKey]} />
      )}
    </div>
  );
}
