import { ReferenceSurface } from "@/common/enums";
import type { Variable } from "@/common/types";

import { getTemplateParamNames } from "./params";
import { resolveReference } from "./reference";
import { hasUnresolvedSpans } from "./spans";
import type { ReferenceMatch } from "./token";
import { scanReferences, splitReferenceBody } from "./token";
import type { VariableMap } from "./types";
import {
  cachedPerVariables,
  getTabVariableMap,
  getVariableKey,
  getVariableMap,
} from "./variables";

/** Computes `compute` on the first call and hands back the same value after. */
function lazy<T>(compute: () => T): () => T {
  let computed = false;
  let value: T;

  return () => {
    if (!computed) {
      value = compute();
      computed = true;
    }

    return value;
  };
}

interface InlineScope {
  variableMap: () => VariableMap;
  /** The variable map without secrets. */
  visibleMap: () => VariableMap;
  /** The raw values of the variables that aren't secret. */
  rawValues: () => Map<string, string>;
}

const inlineScope = cachedPerVariables<InlineScope>((variables) => {
  const visible = lazy(() => variables.filter((variable) => !variable.secret));

  return {
    variableMap: () => getTabVariableMap(variables),
    visibleMap: lazy(() => getVariableMap(visible())),
    rawValues: lazy(
      () =>
        new Map(
          visible().map((variable) => [
            getVariableKey(variable),
            variable.value,
          ]),
        ),
    ),
  };
});

function resolvedText(
  match: ReferenceMatch,
  variableMap: VariableMap,
): string | null {
  const reference = resolveReference(match.token, match.raw, {
    surface: ReferenceSurface.VALUE,
    lookup: (key) =>
      Object.hasOwn(variableMap, key) ? variableMap[key] : undefined,
  });

  return reference.key &&
    reference.resolved &&
    !hasUnresolvedSpans(reference.spans)
    ? reference.text
    : null;
}

function inlineMatching(
  text: string,
  variables: Variable[],
  surface: ReferenceSurface,
  inlines: (key: string) => boolean,
): string {
  const scope = inlineScope(variables);
  let result = "";
  let lastEnd = 0;

  for (const match of scanReferences(text, surface)) {
    const [keyChunk, ...rest] = splitReferenceBody(match.raw);
    const key = keyChunk.text.trim();

    if (!inlines(key) || resolvedText(match, scope.variableMap()) === null) {
      continue;
    }

    const raw = scope.rawValues().get(key);
    const content =
      raw !== undefined &&
      rest.length === 0 &&
      getTemplateParamNames(raw).length === 0
        ? raw
        : resolvedText(match, scope.visibleMap());

    if (content !== null) {
      result += text.slice(lastEnd, match.start) + content;
      lastEnd = match.end;
    }
  }

  return result + text.slice(lastEnd);
}

/** Replaces every named reference in `text` that fully resolves with its content. */
export function inlineReferences(text: string, variables: Variable[]): string {
  return inlineMatching(text, variables, ReferenceSurface.COMMAND, () => true);
}

/** Replaces the references to `key` written at the top level of `text`. */
export function inlineKeyReferences(
  text: string,
  key: string,
  variables: Variable[],
  surface: ReferenceSurface,
): string {
  return key && text.includes(key)
    ? inlineMatching(text, variables, surface, (other) => other === key)
    : text;
}
