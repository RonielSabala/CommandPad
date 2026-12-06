import { CssClass } from "@/common/constants/css";
import {
  SectionFoldCount,
  SectionFoldToggle,
} from "@/components/common/SectionFold";
import { useTranslation } from "@/i18n";
import { classNames } from "@/utils/string";
import type { MouseEventHandler, ReactNode, Ref } from "react";

import "./VariableSectionHeader.css";

interface Props {
  children: ReactNode;
  collapsed: boolean;
  count: number;
  onToggle: () => void;
  className?: string;
  ref?: Ref<HTMLDivElement>;
  onClick?: MouseEventHandler<HTMLDivElement>;
}

export function VariableSectionHeader({
  children,
  collapsed,
  count,
  onToggle,
  className,
  ref,
  onClick,
}: Props) {
  const t = useTranslation();
  const foldable = count > 0;

  return (
    <div
      ref={ref}
      className={classNames(
        "variable-section-header",
        collapsed && CssClass.COLLAPSED,
        className,
      )}
      onClick={onClick}
    >
      {foldable && (
        <SectionFoldToggle
          collapsed={collapsed}
          onToggle={onToggle}
          className="variable-section-fold"
        />
      )}

      {children}

      {foldable && (
        <SectionFoldCount onToggle={onToggle} className="variable-section-fold">
          {t.variables.sectionCount(count)}
        </SectionFoldCount>
      )}
    </div>
  );
}
