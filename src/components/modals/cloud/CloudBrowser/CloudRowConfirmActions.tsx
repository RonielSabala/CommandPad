import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { CheckIcon, XIcon } from "@/components/icons";

interface CloudRowConfirmActionsProps {
  onConfirm: () => void;
  onCancel: () => void;
  confirmDisabled?: boolean;
  confirmTitle: string;
  cancelTitle: string;
}

export function CloudRowConfirmActions({
  onConfirm,
  onCancel,
  confirmDisabled,
  confirmTitle,
  cancelTitle,
}: CloudRowConfirmActionsProps) {
  return (
    <div className="cloud-browser-row-actions">
      <IconButton
        look={IconButtonLook.FLAT}
        label={confirmTitle}
        onClick={onConfirm}
        disabled={confirmDisabled}
      >
        <CheckIcon className={STANDARD_ICON_CLASS} />
      </IconButton>

      <IconButton
        look={IconButtonLook.FLAT}
        label={cancelTitle}
        onClick={onCancel}
      >
        <XIcon className={STANDARD_ICON_CLASS} />
      </IconButton>
    </div>
  );
}
