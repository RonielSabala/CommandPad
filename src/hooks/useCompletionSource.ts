import type { Variable } from "@/common/types";
import {
  buildVariableCompletions,
  type VariableCompletion,
} from "@/monaco/completions";
import { recolorReferences } from "@/monaco/referenceColors";
import {
  getTabSecretKeys,
  getTabVariableMap,
  getVariableKey,
} from "@/utils/resolution";
import { useCallback, useLayoutEffect, useMemo, useRef } from "react";

function haveSameKeys(before: Variable[], after: Variable[]): boolean {
  return (
    before === after ||
    (before.length === after.length &&
      before.every(
        (variable, i) => getVariableKey(variable) === getVariableKey(after[i]),
      ))
  );
}

/** A list's completions, built once they are read. */
export function useCompletionSource(
  variables: Variable[],
  usedKeys: Set<string>,
): () => VariableCompletion[] {
  const build = useMemo(() => {
    let list: VariableCompletion[] | undefined;

    return () =>
      (list ??= buildVariableCompletions(
        getTabVariableMap(variables),
        getTabSecretKeys(variables),
        usedKeys,
      ));
  }, [variables, usedKeys]);

  const latest = useRef({ build, variables });

  useLayoutEffect(() => {
    const previous = latest.current.variables;
    latest.current = { build, variables };

    if (!haveSameKeys(previous, variables)) {
      recolorReferences();
    }
  }, [build, variables]);

  return useCallback(() => latest.current.build(), []);
}
