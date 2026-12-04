import { createElement, type ComponentProps } from "react";

import type { VariableTooltipEditor } from "./VariableTooltipEditor";

let Editor: typeof VariableTooltipEditor | undefined;
let loading: Promise<void> | undefined;

/** Loads the editor once. Open it only after this settles. */
export function loadVariableTooltipEditor(): Promise<void> {
  loading ??= import("./VariableTooltipEditor").then(
    (module) => {
      Editor = module.VariableTooltipEditor;
    },
    (error: unknown) => {
      loading = undefined;
      throw error;
    },
  );

  return loading;
}

export const preloadVariableTooltipEditor = () =>
  void loadVariableTooltipEditor().catch(() => {});

export function LazyVariableTooltipEditor(
  props: ComponentProps<typeof VariableTooltipEditor>,
) {
  return Editor ? createElement(Editor, props) : null;
}
