import { useTranslation } from "@/i18n";
import { useLayoutEffect } from "react";

import { applyMonacoMessages } from "./messages";

export function useMonacoMessages(): void {
  const t = useTranslation();

  useLayoutEffect(() => applyMonacoMessages(t), [t]);
}
