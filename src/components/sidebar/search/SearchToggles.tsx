import { CssClass, SEMIBOLD_ICON_CLASS } from "@/common/constants/css";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { MatchCaseIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import type { LibrarySearch } from "@/utils/librarySearch";
import { classNames } from "@/utils/string";
import type { ComponentType } from "react";
import { Alphabet, Regex } from "react-bootstrap-icons";

import "./SearchToggles.css";

type SearchOption = keyof Omit<LibrarySearch, "query">;

const TOGGLES: readonly {
  option: SearchOption;
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
}[] = [
  { option: "matchCase", icon: MatchCaseIcon, iconClass: SEMIBOLD_ICON_CLASS },
  { option: "wholeWord", icon: Alphabet, iconClass: CssClass.ICON_MD },
  { option: "regex", icon: Regex, iconClass: CssClass.ICON_MD },
];

interface Props {
  search: LibrarySearch;
}

/** The buttons that change how the library search matches. */
export function SearchToggles({ search }: Props) {
  const t = useTranslation();
  const { setLibrarySearch } = useStoreActions();

  return TOGGLES.map(({ option, icon: Icon, iconClass }) => {
    const label = t.librarySearch[option];
    const pressed = search[option];

    return (
      <button
        key={option}
        className={classNames("search-toggle", CssClass.TOGGLE_BUTTON)}
        aria-label={label}
        aria-pressed={pressed}
        {...tooltip(label)}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setLibrarySearch({ [option]: !pressed })}
      >
        <Icon className={iconClass} />
      </button>
    );
  });
}
