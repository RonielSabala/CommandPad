import { CssClass } from "@/common/constants/css";
import type { DocsSectionId } from "@/common/constants/docs";
import { AriaRole } from "@/common/constants/dom";
import { useTranslation } from "@/i18n";
import type { CSSProperties, Ref } from "react";

import { DocsFooter } from "./DocsFooter";
import { DocsPageLink } from "./DocsPageLink";
import "./DocsPageNav.css";

interface Props {
  previousId: DocsSectionId | null;
  nextId: DocsSectionId | null;
  position: number;
  total: number;
  onNavigate: (id: DocsSectionId) => void;
  barRef: Ref<HTMLDivElement>;
}

export function DocsPageNav({
  previousId,
  nextId,
  position,
  total,
  onNavigate,
  barRef,
}: Props) {
  const t = useTranslation();
  const progress = `${(position / total) * 100}%`;

  return (
    <div ref={barRef} id="docs-page-bar" className={CssClass.NO_USER_SELECT}>
      <div
        className="docs-page-progress"
        style={{ "--docs-page-progress": progress } as CSSProperties}
        role={AriaRole.PROGRESSBAR}
        aria-valuenow={position}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={t.docs.meta.pageProgress(position, total)}
      />

      <nav id="docs-page-nav">
        {previousId ? (
          <DocsPageLink id={previousId} onNavigate={onNavigate} />
        ) : (
          <span />
        )}

        <span className="docs-page-nav-count">
          {t.docs.meta.pageProgress(position, total)}
        </span>

        {nextId ? (
          <DocsPageLink id={nextId} next onNavigate={onNavigate} />
        ) : (
          <span />
        )}

        <DocsFooter />
      </nav>
    </div>
  );
}
