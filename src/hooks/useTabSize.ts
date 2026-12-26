import { publishTabSize } from "@/monaco/tabSize";
import { useStore } from "@/store/store";
import { useLayoutEffect } from "react";

/** Keep the tab width new editors and static code read in step with the setting. */
export function useTabSize(): void {
  const tabWidth = useStore((state) => state.tabWidth);

  useLayoutEffect(() => publishTabSize(tabWidth), [tabWidth]);
}
