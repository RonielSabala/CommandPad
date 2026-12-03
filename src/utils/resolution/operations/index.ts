import type { ResolvedSpan } from "@/common/types";
import { CallGroup, OperationKeywordRegex } from "@/common/variableSyntax";
import { isString } from "@/utils/typeGuards";

import { spansText } from "../spans";
import { negateTransform, readNegation } from "./boolean";
import { CALC_OPERATION } from "./calc";
import { CASE_OPERATION } from "./case";
import { COMPARE_OPERATION } from "./compare";
import { IF_OPERATION } from "./conditional";
import { COUNT_OPERATION } from "./count";
import { DATE_OPERATION } from "./date";
import { FILL_OPERATION } from "./fill";
import { HASH_OPERATION } from "./hash";
import { INDEX_OPERATION } from "./indexOf";
import { INSERT_OPERATION } from "./insert";
import { JUST_OPERATION } from "./just";
import { KEY_OPERATION } from "./key";
import { LEN_OPERATION } from "./len";
import { LOGIC_OPERATION } from "./logic";
import { MATCH_OPERATION } from "./match";
import { REMOVE_OPERATION } from "./remove";
import { REPLACE_OPERATION } from "./replace";
import { ROUND_OPERATION } from "./round";
import { SLICE_OPERATION } from "./slice";
import { STRIP_OPERATION } from "./strip";
import { TEST_OPERATION } from "./test";
import type {
  OperationChunk,
  OperationContext,
  OperationDefinition,
  OperationKeyword,
  OperationTransform,
} from "./types";

const OPERATION_DEFINITIONS: readonly OperationDefinition[] = [
  SLICE_OPERATION,
  LEN_OPERATION,
  COUNT_OPERATION,
  KEY_OPERATION,
  HASH_OPERATION,
  DATE_OPERATION,
  CALC_OPERATION,
  ROUND_OPERATION,
  CASE_OPERATION,
  STRIP_OPERATION,
  FILL_OPERATION,
  JUST_OPERATION,
  REPLACE_OPERATION,
  REMOVE_OPERATION,
  INDEX_OPERATION,
  INSERT_OPERATION,
  TEST_OPERATION,
  MATCH_OPERATION,
  LOGIC_OPERATION,
  COMPARE_OPERATION,
  IF_OPERATION,
];

export { readNegation } from "./boolean";
export type { OperationChunk } from "./types";

export function getOperationKeywords(): readonly OperationKeyword[] {
  return OPERATION_DEFINITIONS.flatMap((definition) => definition.keywords);
}

export function getCaseOperationKeywords(): readonly string[] {
  return CASE_OPERATION.keywords.map((keyword) => keyword.keyword).sort();
}

/** Text a chain's result depends on. */
export interface ChainRead {
  at?: number;
  spans?: readonly ResolvedSpan[];
}

/** What a chain produced. */
type AppliedOperations = ({ ok: true } | { ok: false; failedAt: number }) & {
  text: string;
  spans?: ResolvedSpan[];
  passedAt?: number;
  read: ChainRead[];
};

const DEFINITIONS_BY_KEYWORD = new Map(
  OPERATION_DEFINITIONS.flatMap((definition) =>
    definition.keywords.map(({ keyword }) => [keyword, definition] as const),
  ),
);

function withoutNegation(operation: OperationChunk): OperationChunk | null {
  const negation = readNegation(operation.text);
  if (!negation) {
    return null;
  }

  const text =
    " ".repeat(negation.length) + operation.text.slice(negation.length);
  return { ...operation, text };
}

/** An operation's keyword as written, negation mark included. */
export function operationKeyword(text: string): string {
  const negation = readNegation(text);
  const rest = negation ? text.slice(negation.length) : text;
  const keyword = OperationKeywordRegex.exec(rest)?.groups?.[CallGroup.KEYWORD];

  return keyword ? (negation?.trim() ?? "") + keyword : text.trim();
}

interface ParsedOperation {
  transform: OperationTransform;
  ignoresInput: boolean;
}

function parseOperation(operation: OperationChunk): ParsedOperation | null {
  const negated = withoutNegation(operation);
  const chunk = negated ?? operation;
  const keyword = OperationKeywordRegex.exec(chunk.text)?.groups?.[
    CallGroup.KEYWORD
  ];

  const definition = keyword && DEFINITIONS_BY_KEYWORD.get(keyword);
  if (!definition || (negated && !definition.negatable)) {
    return null;
  }

  const transform = definition.parse(chunk);
  return (
    transform && {
      transform: negated ? negateTransform(transform) : transform,
      ignoresInput: !!definition.ignoresInput,
    }
  );
}

/** Runs a token's operations left to right. */
export function applyOperations(
  text: string,
  operations: readonly OperationChunk[],
  context: OperationContext,
): AppliedOperations {
  let result = text;
  let read: ChainRead[] = [{}];
  let passed: { at: number; spans: ResolvedSpan[] } | undefined;

  for (const [index, operation] of operations.entries()) {
    const parsed = parseOperation(operation);
    const output = parsed && parsed.transform(result, context);

    if (!parsed || output === null) {
      return {
        text: result,
        ok: false,
        spans: passed?.spans,
        passedAt: passed?.at,
        read,
        failedAt: index,
      };
    }

    if (parsed.ignoresInput) {
      read = [];
    } else if (passed) {
      read.push(passed);
    }

    passed = undefined;

    if (isString(output)) {
      result = output;
      read.push({ at: index, spans: operation.spans });
      continue;
    }

    result = output.text;
    read.push({ at: index, spans: output.read });

    if (spansText(output.spans) === output.text) {
      passed = { at: index, spans: output.spans };
    } else {
      read.push({ at: index, spans: output.spans });
    }
  }

  return {
    text: result,
    ok: true,
    spans: passed?.spans,
    passedAt: passed?.at,
    read,
  };
}
