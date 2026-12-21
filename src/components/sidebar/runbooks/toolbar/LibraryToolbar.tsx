import { CssClass } from "@/common/constants/css";
import { AppMode, LibraryView } from "@/common/enums";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import type { Ref } from "react";
import { FileEarmarkPlus, FolderPlus } from "react-bootstrap-icons";

import { LibraryImportMenu } from "./LibraryImportMenu";
import "./LibraryToolbar.css";
import { LibraryToolbarButton } from "./LibraryToolbarButton";
import { LibraryViewSwitch } from "./LibraryViewSwitch";

interface Props {
  ref?: Ref<HTMLDivElement>;
}

/** The library section's buttons, above whichever view it shows. */
export function LibraryToolbar({ ref }: Props) {
  const t = useTranslation();
  const isReadMode = useStore((state) => state.mode === AppMode.READ);
  const showsTree = useStore(
    (state) => state.libraryView === LibraryView.RUNBOOKS,
  );
  const { createNewTab, createLibraryFolder } = useStoreActions();

  return (
    <div ref={ref} className="library-toolbar">
      <div className="library-toolbar-group">
        <LibraryViewSwitch />
      </div>

      {!isReadMode && (
        <div className="library-toolbar-group">
          {showsTree && (
            <>
              <LibraryToolbarButton
                label={t.runbooks.newRunbook}
                icon={<FileEarmarkPlus className={CssClass.ICON_MD} />}
                onClick={() => void createNewTab()}
              />

              <LibraryToolbarButton
                label={t.runbooks.newFolder}
                icon={<FolderPlus className={CssClass.ICON_MD} />}
                onClick={() => createLibraryFolder(null)}
              />
            </>
          )}

          <LibraryImportMenu />
        </div>
      )}
    </div>
  );
}
