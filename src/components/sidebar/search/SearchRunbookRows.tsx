import { CssClass, STANDARD_ICON_CLASS } from "@/common/constants/css";
import { SearchTargetKind } from "@/common/enums";
import type { LibraryRunbook } from "@/common/types";
import { getBlockIcon } from "@/components/blocks/blockViews";
import { MatchedText } from "@/components/common/MatchedText";
import { clippedTooltip, tooltip } from "@/components/common/tooltip/tooltip";
import {
  EditorToggleChevronIcon,
  EnumIcon,
  SectionIcon,
  VariableIcon,
} from "@/components/icons";
import { useTranslation } from "@/i18n";
import { useStoreActions } from "@/store/store";
import type { MatchedLine, SearchTarget } from "@/utils/librarySearch";
import { displayLabel } from "@/utils/runbook";
import { classNames } from "@/utils/string";
import { memo, type ComponentType } from "react";
import { FileEarmark } from "react-bootstrap-icons";

import "./SearchRunbookRows.css";

/** The line last opened. */
export interface PickedLine {
  runbookId: string;
  key: string;
}

function targetIcon(target: SearchTarget): ComponentType<{
  className?: string;
}> {
  switch (target.kind) {
    case SearchTargetKind.BLOCK:
      return getBlockIcon(target.blockType);
    case SearchTargetKind.VARIABLE:
      return target.isEnum ? EnumIcon : VariableIcon;
    case SearchTargetKind.SECTION:
      return SectionIcon;
  }
}

interface LineRowProps {
  runbookId: string;
  line: MatchedLine;
  picked: boolean;
  onPick: (picked: PickedLine) => void;
}

/** A line holding matches. */
const SearchLineRow = memo(function SearchLineRow({
  runbookId,
  line: { key, target, label, text, ranges },
  picked,
  onPick,
}: LineRowProps) {
  const { openSearchMatch } = useStoreActions();
  const Icon = targetIcon(target);

  return (
    <button
      className={classNames(
        "search-row search-line-row",
        picked && CssClass.IS_SELECTED,
      )}
      {...clippedTooltip(label ? `${label} ${text}` : text)}
      onClick={() => {
        onPick({ runbookId, key });
        void openSearchMatch(runbookId, target);
      }}
    >
      <Icon className={classNames("search-row-icon", STANDARD_ICON_CLASS)} />

      {label && <span className="search-line-label">{label}</span>}

      <span className="search-line-text">
        <MatchedText text={text} ranges={ranges} />
      </span>
    </button>
  );
});

interface Props {
  runbook: LibraryRunbook;
  /** The folders holding it. */
  path: string | null;
  lines: readonly MatchedLine[];
  count: number;
  folded: boolean;
  /** The line last opened. */
  pickedKey: string | null;
  onToggle: (runbookId: string) => void;
  onPick: (picked: PickedLine) => void;
}

/** A runbook that holds matches. */
export const SearchRunbookRows = memo(function SearchRunbookRows({
  runbook,
  path,
  lines,
  count,
  folded,
  pickedKey,
  onToggle,
  onPick,
}: Props) {
  const t = useTranslation();
  const name = displayLabel(runbook.label, t);

  return (
    <div className="search-runbook">
      <button
        className="search-row search-runbook-row"
        aria-expanded={!folded}
        {...clippedTooltip(path ? `${name} ${path}` : name)}
        onClick={() => onToggle(runbook.id)}
      >
        <EditorToggleChevronIcon
          className={classNames("search-runbook-chevron", CssClass.ICON_SM)}
        />

        <FileEarmark
          className={classNames("search-row-icon", CssClass.ICON_MD)}
        />

        <span className="search-runbook-name">{name}</span>
        {path && <span className="search-runbook-path">{path}</span>}

        <span
          className="search-runbook-count"
          {...tooltip(t.librarySearch.matchCount(count))}
        >
          {count}
        </span>
      </button>

      {!folded &&
        lines.map((line) => (
          <SearchLineRow
            key={line.key}
            runbookId={runbook.id}
            line={line}
            picked={line.key === pickedKey}
            onPick={onPick}
          />
        ))}
    </div>
  );
});
