import { CssClass } from "@/common/constants/css";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { useTranslation } from "@/i18n";
import type { OperationHint as Hint } from "@/monaco/operationHint";
import { useStore, useStoreActions } from "@/store/store";
import { operationDetails } from "@/utils/operationHelp";
import { activeParameter } from "@/utils/operationSignature";
import { classNames } from "@/utils/string";
import { useLayoutEffect } from "react";
import { ChevronDown, ChevronUp, XLg, type Icon } from "react-bootstrap-icons";

import { OperationDetails, OperationHeader } from "./OperationDetails";
import "./OperationHint.css";

interface HintButtonProps {
  icon: Icon;
  label: string;
  expanded?: boolean;
  onClick: () => void;
}

function HintButton({
  icon: ButtonIcon,
  label,
  expanded,
  onClick,
}: HintButtonProps) {
  return (
    <IconButton
      look={IconButtonLook.SOFT}
      label={label}
      aria-expanded={expanded}
      tabIndex={-1}
      onClick={onClick}
    >
      <ButtonIcon
        className={classNames(CssClass.ICON_SM, CssClass.ICON_SEMIBOLD)}
      />
    </IconButton>
  );
}

interface Props {
  hint: Hint;
}

export function OperationHint({ hint }: Props) {
  const t = useTranslation();
  const { operations } = t;
  const { keyword, argument, compact, layout, close } = hint;

  const collapsed = useStore((state) => state.operationHintCollapsed);
  const { toggleOperationHint } = useStoreActions();

  // Its size changed
  useLayoutEffect(layout);

  const details = operationDetails(keyword, t);
  if (!details) {
    return null;
  }

  const parameter = activeParameter(details.signature, argument);

  return (
    <div
      className="operation-hint-card"
      onMouseDown={(event) => event.preventDefault()}
    >
      <OperationHeader keyword={keyword} details={details} active={parameter}>
        {!compact && (
          <HintButton
            icon={collapsed ? ChevronDown : ChevronUp}
            label={collapsed ? operations.showDetails : operations.hideDetails}
            expanded={!collapsed}
            onClick={toggleOperationHint}
          />
        )}

        <HintButton icon={XLg} label={t.common.close} onClick={close} />
      </OperationHeader>

      {!compact && !collapsed && (
        <OperationDetails
          keyword={keyword}
          details={details}
          argument={argument}
          parameter={parameter}
        />
      )}
    </div>
  );
}
