import { CssClass } from "@/common/constants/css";
import { IconButton } from "@/components/common/IconButton";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { XIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { formatCloudPath } from "@/utils/format";
import { classNames } from "@/utils/string";
import { FileEarmark, FolderFill } from "react-bootstrap-icons";

import { TooltipVariant } from "@/common/enums";
import "./CloudSelectionPills.css";

interface Props {
  listedIds: Set<string>;
}

export function CloudSelectionPills({ listedIds }: Props) {
  const t = useTranslation();
  const selectedEntries = useStore((state) => state.cloudSelectedEntries);
  const { toggleCloudSelected, clearCloudSelection } = useStoreActions();

  const allListed = [...selectedEntries.values()].every(({ entry }) =>
    listedIds.has(entry.id),
  );

  if (selectedEntries.size === 0 || allListed) {
    return null;
  }

  return (
    <div className="cloud-selection-pills">
      {[...selectedEntries.values()].map(({ entry, path }) => {
        const EntryIcon = entry.isFolder ? FolderFill : FileEarmark;
        const dropTitle = t.cloudModal.deselectRow(entry.name);

        return (
          <span
            className="cloud-selection-pill"
            key={entry.id}
            {...tooltip(formatCloudPath(path, entry.name), TooltipVariant.CODE)}
          >
            <EntryIcon
              className={classNames(
                "cloud-selection-pill-icon",
                CssClass.ICON_SM,
              )}
            />

            <span className="cloud-selection-pill-name">{entry.name}</span>

            <IconButton
              className="cloud-selection-pill-drop"
              label={dropTitle}
              onClick={() => toggleCloudSelected(entry)}
            >
              <XIcon
                className={classNames(CssClass.ICON_SM, CssClass.ICON_BOLD)}
              />
            </IconButton>
          </span>
        );
      })}

      <button className="cloud-selection-clear" onClick={clearCloudSelection}>
        {t.cloudModal.clearSelection}
      </button>
    </div>
  );
}
