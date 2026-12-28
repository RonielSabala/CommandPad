import { CssClass } from "@/common/constants/css";
import { ButtonType } from "@/common/constants/dom";
import { AppMode } from "@/common/enums";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import {
  PLAIN_TOOLTIP_LINK,
  titleName,
} from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import { useStore } from "@/store/store";
import { BoxArrowUpRight } from "react-bootstrap-icons";

interface EditLinkProps {
  variableKey: string;
  onClick: () => void;
}

export function EditVariableLink({ variableKey, onClick }: EditLinkProps) {
  const t = useTranslation();
  const readMode = useStore((state) => state.mode === AppMode.READ);
  const name = titleName(variableKey);

  return (
    <button
      type={ButtonType.BUTTON}
      className={PLAIN_TOOLTIP_LINK}
      title={
        readMode
          ? t.command.editValueTitle(name)
          : t.command.editVariableTitle(name)
      }
      onClick={onClick}
    >
      {t.command.editVariable}
    </button>
  );
}

interface GoToDefinitionProps {
  variableKey: string;
  runbook?: string;
  onClick: () => void;
}

function useGoToDefinitionTitle({ variableKey, runbook }: GoToDefinitionProps) {
  const { command } = useTranslation();
  const name = titleName(variableKey);

  return runbook === undefined
    ? command.goToDefinitionTitle(name)
    : command.goToEmbeddedDefinitionTitle(name, titleName(runbook));
}

interface GoToDefinitionLinkProps extends GoToDefinitionProps {
  showIcon?: boolean;
}

export function GoToDefinitionLink({
  showIcon = true,
  ...props
}: GoToDefinitionLinkProps) {
  const t = useTranslation();
  const title = useGoToDefinitionTitle(props);

  return (
    <button
      type={ButtonType.BUTTON}
      className={PLAIN_TOOLTIP_LINK}
      title={title}
      onClick={props.onClick}
    >
      {t.command.goToDefinition}
      {showIcon && <BoxArrowUpRight className={CssClass.ICON_SM} />}
    </button>
  );
}

/** The same link as an icon alone. */
export function GoToDefinitionButton(props: GoToDefinitionProps) {
  const t = useTranslation();
  const title = useGoToDefinitionTitle(props);

  return (
    <IconButton
      look={IconButtonLook.FLAT}
      label={t.command.goToDefinition}
      tip={null}
      title={title}
      onClick={props.onClick}
    >
      <BoxArrowUpRight className={CssClass.ICON_SM} />
    </IconButton>
  );
}
