import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { AutoComplete, InputType } from "@/common/constants/dom";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { SearchIcon, XIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import type { ReactNode, Ref } from "react";

import "./SearchInput.css";

interface Props {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  className?: string;
  autoFocus?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  invalid?: boolean;
  actions?: ReactNode;
}

export function SearchInput({
  value,
  placeholder,
  onChange,
  className,
  autoFocus,
  inputRef,
  invalid,
  actions,
}: Props) {
  const t = useTranslation();
  return (
    <div className={classNames("search-input-wrapper", className)}>
      <input
        ref={inputRef}
        aria-invalid={invalid || undefined}
        className={classNames("search-input", CssClass.NO_LIGATURES)}
        type={InputType.TEXT}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete={AutoComplete.OFF}
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
      />
      <SearchIcon
        className={classNames("search-input-icon", STANDARD_ICON_CLASS)}
      />
      <div className="search-input-end">
        {value && (
          <button
            className="search-input-clear-btn"
            aria-label={t.common.clearSearch}
            {...tooltip(t.common.clearSearch)}
            onClick={() => onChange("")}
          >
            <XIcon
              className={classNames(CssClass.ICON_SM, CssClass.ICON_BOLD)}
            />
          </button>
        )}
        {actions}
      </div>
    </div>
  );
}
