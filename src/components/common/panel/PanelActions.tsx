import { STANDARD_ICON_CLASS } from "@/common/constants/css";
import { PanelId, PanelSide } from "@/common/enums";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { PanelCollapseIcon, PanelSideIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { classNames } from "@/utils/string";

import "./PanelActions.css";

interface Props {
  panelId: PanelId;
  name: string;
}

export function PanelActions({ panelId, name }: Props) {
  const t = useTranslation();
  const side = useStore((state) => state.panels[panelId].side);
  const collapsed = useStore((state) => state.panels[panelId].collapsed);
  const { togglePanel, togglePanelSide } = useStoreActions();

  const isRight = side === PanelSide.RIGHT;
  const toggleLabel = collapsed ? t.panel.expand(name) : t.panel.collapse(name);
  const toggleSideLabel = isRight
    ? t.panel.moveLeft(name)
    : t.panel.moveRight(name);

  return (
    <div className="panel-actions">
      <IconButton
        look={IconButtonLook.FRAMED}
        label={toggleLabel}
        onClick={() => togglePanel(panelId)}
      >
        <PanelCollapseIcon
          className={classNames("panel-collapse-chevron", STANDARD_ICON_CLASS)}
        />
      </IconButton>

      <IconButton
        look={IconButtonLook.FRAMED}
        label={toggleSideLabel}
        onClick={() => togglePanelSide(panelId)}
      >
        <PanelSideIcon className={STANDARD_ICON_CLASS} mirrored={isRight} />
      </IconButton>
    </div>
  );
}
