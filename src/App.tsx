import { AppRoute } from "@/common/constants/routes";
import { PageSpinner } from "@/components/common/PageSpinner";
import { TooltipLayer } from "@/components/common/tooltip/TooltipLayer";
import { useDocumentLanguage, useThemeClass } from "@/hooks/useBodyClasses";
import { useRoutePrefetch, type RouteLoader } from "@/hooks/useRoutePrefetch";
import { useSystemTheme } from "@/hooks/useSystemTheme";
import { useTabSize } from "@/hooks/useTabSize";
import { useStore, useStoreActions } from "@/store/store";
import { lazy, Suspense, useDeferredValue, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import "./App.css";

const loadWorkspace = () => import("./components/workspace/WorkspacePage");
const loadDocs = () => import("./components/docs/DocsPage");
const loadHome = () => import("./components/home/HomePage");
const loadHomeDemo = () => import("./components/home/HomeDemo");
const loadPrivacy = () => import("./components/legal/PrivacyPage");
const loadTerms = () => import("./components/legal/TermsPage");

const WorkspacePage = lazy(async () => ({
  default: (await loadWorkspace()).WorkspacePage,
}));
const DocsPage = lazy(async () => ({ default: (await loadDocs()).DocsPage }));
const HomePage = lazy(async () => ({ default: (await loadHome()).HomePage }));
const PrivacyPage = lazy(async () => ({
  default: (await loadPrivacy()).PrivacyPage,
}));
const TermsPage = lazy(async () => ({
  default: (await loadTerms()).TermsPage,
}));

const ROUTE_LOADERS: readonly RouteLoader[] = [
  loadWorkspace,
  loadDocs,
  loadHome,
  loadHomeDemo,
  loadPrivacy,
  loadTerms,
];

/** Mounts once the page being opened shows. */
function RoutePrefetch() {
  useRoutePrefetch(ROUTE_LOADERS);
  return null;
}

export default function App() {
  const { bootstrap } = useStoreActions();
  const isInitialized = useStore((state) => state.initialized);
  const isPageOpening = useDeferredValue(false, true);

  useSystemTheme();
  useThemeClass();
  useDocumentLanguage();
  useTabSize();

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    if (isInitialized) {
      requestAnimationFrame(() => document.body.classList.add("app-ready"));
    }
  }, [isInitialized]);

  return (
    <>
      <TooltipLayer />
      <Suspense fallback={<PageSpinner />}>
        {isPageOpening ? (
          <PageSpinner />
        ) : (
          <>
            <Routes>
              <Route path={AppRoute.HOME} element={<HomePage />} />
              <Route path={AppRoute.WORKSPACE} element={<WorkspacePage />} />
              <Route path={AppRoute.DOCS} element={<DocsPage />} />
              <Route path={AppRoute.PRIVACY} element={<PrivacyPage />} />
              <Route path={AppRoute.TERMS} element={<TermsPage />} />
              <Route
                path="*"
                element={<Navigate to={AppRoute.WORKSPACE} replace />}
              />
            </Routes>

            {isInitialized && <RoutePrefetch />}
          </>
        )}
      </Suspense>
    </>
  );
}
