import { useStore } from "@/store/store";
import { useLayoutEffect } from "react";

import { monaco } from "./setup";

/** Keep the tab width of the open editors in step with the setting. */
export function useMonacoTabSize(): void {
  const tabSize = useStore((state) => state.tabWidth);

  useLayoutEffect(() => {
    for (const model of monaco.editor.getModels()) {
      model.updateOptions({ tabSize });
    }
  }, [tabSize]);
}
