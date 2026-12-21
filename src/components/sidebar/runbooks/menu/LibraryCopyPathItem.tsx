import { CssClass } from "@/common/constants/css";
import { CopiedContent } from "@/common/enums";
import type { LibraryRunbook } from "@/common/types";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import { useTranslation } from "@/i18n";
import { useStoreActions, useStoreApi } from "@/store/store";
import {
  folderNames,
  libraryPath,
  libraryRunbookPath,
} from "@/utils/libraryTree";
import { Clipboard } from "react-bootstrap-icons";

/** A folder's path, or a runbook's. */
type Props = { folderId: string } | { runbook: LibraryRunbook };

export function LibraryCopyPathItem(props: Props) {
  const t = useTranslation();
  const store = useStoreApi();
  const { copyToClipboard } = useStoreActions();

  const copyPath = () => {
    const folders = store.getState().libraryFolders;
    const path =
      "runbook" in props
        ? libraryRunbookPath(folders, props.runbook, t)
        : libraryPath(folderNames(folders, props.folderId, t));

    void copyToClipboard(path, CopiedContent.PATH);
  };

  return (
    <ContextMenuItem
      icon={<Clipboard className={CssClass.ICON_MD} />}
      onSelect={copyPath}
    >
      {t.runbooks.copyPath}
    </ContextMenuItem>
  );
}
