import { AppMode } from "@/common/enums";
import { FoldMenuItem } from "@/components/common/contextMenu/FoldMenuItem";
import { SortMenuItems } from "@/components/common/contextMenu/SortMenuItems";
import { useTranslation } from "@/i18n";
import {
  hasLibraryFolderToSort,
  useStore,
  useStoreActions,
} from "@/store/store";
import { collapsesSubtree } from "@/utils/libraryTree";

interface Props {
  folderId: string | null;
}

function SubtreeToggleItem({ folderId }: Props) {
  const t = useTranslation();
  const folders = useStore((state) => state.libraryFolders);
  const { toggleLibrarySubtree } = useStoreActions();

  return (
    <FoldMenuItem
      folds={collapsesSubtree(folders, folderId)}
      collapseLabel={t.runbooks.collapseAll}
      expandLabel={t.runbooks.expandAll}
      onSelect={() => toggleLibrarySubtree(folderId)}
      disabled={folderId === null && folders.length === 0}
    />
  );
}

/** What a folder's menu offers over its contents. */
export function LibraryLevelItems({ folderId }: Props) {
  const t = useTranslation();
  const isReadMode = useStore((state) => state.mode === AppMode.READ);
  const { sortLibraryFolder } = useStoreActions();

  return (
    <>
      {!isReadMode && (
        <SortMenuItems
          labels={t.runbooks.sortContents}
          canSort={(state, direction) =>
            hasLibraryFolderToSort(state, folderId, direction)
          }
          onSort={(direction) => sortLibraryFolder(folderId, direction)}
        />
      )}

      <SubtreeToggleItem folderId={folderId} />
    </>
  );
}
