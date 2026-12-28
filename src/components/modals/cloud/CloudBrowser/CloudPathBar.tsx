import { CloudSyncConfig } from "@/common/config";
import { SEMIBOLD_ICON_CLASS } from "@/common/constants/css";
import { HistoryDirection } from "@/common/enums";
import { IconButton, IconButtonLook } from "@/components/common/IconButton";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { Fragment } from "react";
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  FolderPlus,
} from "react-bootstrap-icons";

import "./CloudPathBar.css";

interface CloudPathBarProps {
  creatingFolder: boolean;
  onStartNewFolder: () => void;
}

export function CloudPathBar({
  creatingFolder,
  onStartNewFolder,
}: CloudPathBarProps) {
  const t = useTranslation();
  const path = useStore((state) => state.cloudPath);
  const historyIndex = useStore((state) => state.cloudHistoryIndex);
  const historyLength = useStore((state) => state.cloudHistory.length);
  const loading = useStore((state) => state.cloudLoading);
  const { navigateCloudHistory, navigateCloudToDepth, refreshCloudEntries } =
    useStoreActions();

  return (
    <div className="cloud-browser-path-bar">
      <IconButton
        look={IconButtonLook.FLAT}
        label={t.cloudModal.navigateBack}
        onClick={() => navigateCloudHistory(HistoryDirection.BACK)}
        disabled={historyIndex === 0}
      >
        <ArrowLeft className={SEMIBOLD_ICON_CLASS} />
      </IconButton>

      <IconButton
        look={IconButtonLook.FLAT}
        label={t.cloudModal.navigateForward}
        onClick={() => navigateCloudHistory(HistoryDirection.FORWARD)}
        disabled={historyIndex >= historyLength - 1}
      >
        <ArrowRight className={SEMIBOLD_ICON_CLASS} />
      </IconButton>

      <nav className="cloud-browser-path">
        <button
          className="cloud-browser-crumb"
          onClick={() => navigateCloudToDepth(0)}
          disabled={path.length === 0}
          {...tooltip(
            t.cloudModal.openFolderAction(CloudSyncConfig.APP_FOLDER_NAME),
          )}
        >
          {CloudSyncConfig.APP_FOLDER_NAME}
        </button>

        {path.map((folder, index) => (
          <Fragment key={folder.id}>
            <ChevronRight className="cloud-browser-crumb-separator" />
            <button
              className="cloud-browser-crumb"
              onClick={() => navigateCloudToDepth(index + 1)}
              disabled={index === path.length - 1}
              {...tooltip(t.cloudModal.openFolderAction(folder.name))}
            >
              {folder.name}
            </button>
          </Fragment>
        ))}
      </nav>

      <IconButton
        look={IconButtonLook.FLAT}
        label={t.cloudModal.newFolder}
        onClick={onStartNewFolder}
        disabled={loading || creatingFolder}
      >
        <FolderPlus className={SEMIBOLD_ICON_CLASS} />
      </IconButton>

      <IconButton
        look={IconButtonLook.FLAT}
        label={t.cloudModal.refresh}
        onClick={() => void refreshCloudEntries()}
        disabled={loading}
      >
        <ArrowClockwise
          id="refresh-cloud-files-icon"
          className={SEMIBOLD_ICON_CLASS}
        />
      </IconButton>
    </div>
  );
}
