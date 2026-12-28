import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { ActionsMenu } from "@/components/common/contextMenu/ActionsMenu";
import {
  ContextMenuAlign,
  ContextMenuItem,
} from "@/components/common/contextMenu/ContextMenu";
import { IconButtonLook } from "@/components/common/IconButton";
import { ClipIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import { FileEarmarkZip } from "react-bootstrap-icons";

export function LibraryImportMenu() {
  const t = useTranslation();
  const { beginZipImport, openPasteRunbookModal } = useStoreActions();

  return (
    <ActionsMenu
      title={t.runbooks.importOptions}
      className="library-import-menu"
      look={IconButtonLook.TOOL}
      align={ContextMenuAlign.END}
      horizontal
    >
      <ContextMenuItem
        icon={<FileEarmarkZip className={CssClass.ICON_MD} />}
        onSelect={beginZipImport}
      >
        {t.runbooks.importZip}
      </ContextMenuItem>

      <ContextMenuItem
        icon={<ClipIcon className={STANDARD_ICON_CLASS} />}
        onSelect={openPasteRunbookModal}
      >
        {t.runbooks.pasteTitle}
      </ContextMenuItem>
    </ActionsMenu>
  );
}
