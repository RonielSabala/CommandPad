import { CssClass } from "@/common/constants/css";
import {
  getDocsSectionNumbers,
  isDocsSectionId,
} from "@/common/constants/docs";
import { EventType } from "@/common/constants/events";
import { PanelId } from "@/common/enums";
import { EditorSetup } from "@/components/common/codeEditor/EditorSetup";
import { PanelShell } from "@/components/common/panel/PanelShell";
import { NoticeHostContext } from "@/components/workspace/noticeHost";
import { useTranslation } from "@/i18n";
import { useEffect, useRef, useState } from "react";

import { DocsHeader } from "./DocsHeader";
import "./DocsPage.css";
import { DocsPageBack } from "./DocsPageBack";
import { DocsPageNav } from "./DocsPageNav";
import { DocsSection } from "./DocsSection";
import { DOCS_SECTION_CONTENT } from "./docsSections";
import { DocsToc } from "./DocsToc";
import { useDocsCollapse } from "./useDocsCollapse";
import { useDocsPagination } from "./useDocsPagination";

const SECTION_NUMBERS = getDocsSectionNumbers();

export function DocsPage() {
  const t = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const collapse = useDocsCollapse();
  const [pageBar, setPageBar] = useState<HTMLDivElement | null>(null);

  const { entry, previousId, nextId, position, total, goTo } =
    useDocsPagination(scrollRef);

  const { id, level } = entry;

  const Content = DOCS_SECTION_CONTENT[id];

  useEffect(() => {
    const followHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isDocsSectionId(hash)) {
        goTo(hash);
      }
    };

    window.addEventListener(EventType.HASH_CHANGE, followHash);
    return () => window.removeEventListener(EventType.HASH_CHANGE, followHash);
  }, [goTo]);

  return (
    <>
      <EditorSetup />

      <PanelShell panelId={PanelId.DOCS_TOC} id="docs-shell">
        <DocsHeader />

        <DocsToc pageId={id} collapse={collapse} onNavigate={goTo} />

        <main id="docs-main" className={CssClass.PANEL_CARD}>
          <div ref={scrollRef} id="docs-scroll">
            <article id="docs-article">
              {previousId && <DocsPageBack id={previousId} onNavigate={goTo} />}

              <NoticeHostContext.Provider value={pageBar}>
                <DocsSection
                  id={id}
                  level={level}
                  number={SECTION_NUMBERS[id]}
                  title={t.docs.toc[id]}
                >
                  <Content />
                </DocsSection>
              </NoticeHostContext.Provider>
            </article>
          </div>

          <DocsPageNav
            previousId={previousId}
            nextId={nextId}
            position={position}
            total={total}
            onNavigate={goTo}
            barRef={setPageBar}
          />
        </main>
      </PanelShell>
    </>
  );
}
