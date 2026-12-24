import { useLayoutEffect } from "react";

import { routeHoversToHoverLayer } from "./hoverLayer";
import { configureLanguages } from "./languages";
import { publishCodeMetrics } from "./metrics";
import { colorSignatures } from "./signatureColors";

export function useMonacoBootstrap(): void {
  useLayoutEffect(() => {
    publishCodeMetrics();
    configureLanguages();
    routeHoversToHoverLayer();
    colorSignatures();
  }, []);
}
