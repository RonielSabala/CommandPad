import { CssClass } from "@/common/constants/css";
import {
  SectionFoldCount,
  SectionFoldToggle,
} from "@/components/common/SectionFold";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import type { ReactNode } from "react";

import "./NoteLine.css";

export interface HeadingFold {
  size: number;
  folded: boolean;
  onToggle: () => void;
}

interface Props {
  fold?: HeadingFold;
  children: ReactNode;
}

/** A note's text between its fold controls. */
export function NoteLine({ fold, children }: Props) {
  const t = useTranslation();

  return (
    <div className={classNames(CssClass.NOTE_LINE, fold && "has-fold")}>
      {fold && (
        <SectionFoldToggle collapsed={fold.folded} onToggle={fold.onToggle} />
      )}

      {children}

      {fold?.folded && (
        <SectionFoldCount onToggle={fold.onToggle}>
          {t.note.sectionCount(fold.size)}
        </SectionFoldCount>
      )}
    </div>
  );
}
