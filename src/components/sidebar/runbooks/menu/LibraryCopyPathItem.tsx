import { CssClass } from "@/common/constants/css";
import { ContextMenuItem } from "@/components/common/contextMenu/ContextMenu";
import { useTranslation } from "@/i18n";
import { useStoreApi } from "@/store/store";
import { folderNames, libraryPath } from "@/utils/libraryTree";
import { Clipboard } from "react-bootstrap-icons";

interface Props {
  folderId: string | null | undefined;
  /** A runbook's shown name. */
  name?: string;
}

export function LibraryCopyPathItem({ folderId, name }: Props) {
  const t = useTranslation();
  const store = useStoreApi();

  const copyPath = () => {
    const names = folderNames(store.getState().libraryFolders, folderId, t);
    const path = libraryPath(name === undefined ? names : [...names, name]);
    void navigator.clipboard.writeText(path);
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
