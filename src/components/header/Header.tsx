import { SiteLink } from "@/common/config";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";

import "./Header.css";
import { MenuBar } from "./menuBar/MenuBar";
import { ModeSwitch } from "./ModeSwitch";
import { QuickOpenButton } from "./QuickOpenButton";
import "./WorkspaceHeader.css";

export function Header() {
  const t = useTranslation();

  return (
    <header className="header-bar workspace-header">
      <div className="workspace-header-start">
        <button
          className="workspace-header-logo"
          aria-label={t.header.reloadTitle}
          onClick={() => location.reload()}
          {...tooltip(t.header.reloadTitle)}
        >
          <img src={SiteLink.ICON} alt="" draggable={false} />
        </button>

        <MenuBar />
      </div>

      <QuickOpenButton />
      <ModeSwitch />
    </header>
  );
}
