import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { LibraryView } from "@/common/enums";
import { KeyBinding } from "@/common/keybindings";
import { SearchIcon } from "@/components/icons";
import { useBindingLabel } from "@/hooks/useBindingLabel";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import { Journals } from "react-bootstrap-icons";

import { LibraryToolbarButton } from "./LibraryToolbarButton";

export function LibraryViewSwitch() {
  const t = useTranslation();
  const shown = useStore((state) => state.libraryView);
  const searchShortcut = useBindingLabel(KeyBinding.SEARCH_LIBRARY);
  const { setLibraryView } = useStoreActions();

  return (
    <>
      <LibraryToolbarButton
        label={t.runbooks.show}
        icon={<Journals className={CssClass.ICON_MD} />}
        pressed={shown === LibraryView.RUNBOOKS}
        onClick={() => setLibraryView(LibraryView.RUNBOOKS)}
      />

      <LibraryToolbarButton
        label={t.librarySearch.show}
        shortcut={searchShortcut}
        icon={<SearchIcon className={STANDARD_ICON_CLASS} />}
        pressed={shown === LibraryView.SEARCH}
        onClick={() => setLibraryView(LibraryView.SEARCH)}
      />
    </>
  );
}
