import { ReferenceSurface } from "@/common/enums";
import type { ResolvedSpan } from "@/common/types";
import {
  CallGroup,
  CallOperationRegex,
  CallSyntax,
  OperationKeywordRegex,
  VariableSyntax,
} from "@/common/variableSyntax";
import { isString } from "@/utils/typeGuards";

import { spansText } from "../spans";
import { openReferencesAt, scanReferences, splitReferenceBody } from "../token";
import { negateTransform, readNegation } from "./boolean";
import { CALC_OPERATION } from "./calc";
import { splitArguments } from "./call";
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
import { LOGIC_OPERATION, NOT_OPERATION } from "./logic";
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
  OperationSignature,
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
  NOT_OPERATION,
  COMPARE_OPERATION,
  IF_OPERATION,
];

export { readNegation } from "./boolean";
export type { OperationChunk } from "./types";

interface OperationEntry {
  keyword: string;
  arity: number;
  definition: OperationDefinition;
}

const OPERATION_ENTRIES: readonly OperationEntry[] =
  OPERATION_DEFINITIONS.flatMap((definition) =>
    definition.keywords.map((keyword) => ({ ...keyword, definition })),
  );

const OPERATIONS_BY_KEYWORD = new Map(
  OPERATION_ENTRIES.map((entry) => [entry.keyword, entry]),
);

export function getOperationKeywords(): readonly OperationEntry[] {
  return OPERATION_ENTRIES;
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

/** What `keyword` accepts and returns. */
export function operationSignature(
  keyword: string,
): OperationSignature | undefined {
  return OPERATIONS_BY_KEYWORD.get(keyword)?.definition.signature;
}

function splitNegation(text: string): { negation?: string; rest: string } {
  const negation = readNegation(text);
  return negation
    ? { negation: negation.trim(), rest: text.slice(negation.length) }
    : { rest: text };
}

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
  const { negation = "", rest } = splitNegation(text);
  const keyword = OperationKeywordRegex.exec(rest)?.groups?.[CallGroup.KEYWORD];

  return keyword ? negation + keyword : text.trim();
}

interface OperationCall {
  negation?: string;
  keyword: string;
  args?: string[];
}

/** Tells the characters `raw` writes itself from those inside a reference. */
function writtenIn(raw: string): (index: number) => boolean {
  const references = scanReferences(raw, ReferenceSurface.COMMAND);
  return (index) =>
    !references.some(({ start, end }) => start <= index && index < end);
}

/** Splits `text` where the call would split its arguments. */
export function operationCall(text: string): OperationCall | null {
  const { negation, rest } = splitNegation(text);
  const groups = CallOperationRegex.exec(rest)?.groups;
  const keyword = groups?.[CallGroup.KEYWORD];
  const arity = keyword ? OPERATIONS_BY_KEYWORD.get(keyword)?.arity : undefined;

  if (!groups || !keyword || arity === undefined) {
    return null;
  }

  const call: OperationCall = negation ? { negation, keyword } : { keyword };

  const raw = groups[CallGroup.ARGUMENTS];
  if (raw !== undefined) {
    call.args = raw
      ? splitArguments(raw, arity, writtenIn(raw)).map((arg) => arg.text)
      : [];
  }

  return call;
}

/** A call still being written. */
export interface OpenCall {
  keyword: string;
  argument: number;
}

/** Whether `raw`, all that follows a call's opening parenthesis, closes it. */
function closesCall(raw: string, written: (index: number) => boolean): boolean {
  let depth = 1;

  for (let i = 0; i < raw.length && depth > 0; i += 1) {
    if (raw[i] === CallSyntax.ARGUMENT_OPEN && written(i)) {
      depth += 1;
    } else if (raw[i] === CallSyntax.ARGUMENT_CLOSE && written(i)) {
      depth -= 1;
    }
  }

  return depth === 0;
}

/** The call whose parentheses `text` leaves open. */
function openCall(text: string): OpenCall | null {
  const { rest } = splitNegation(text);
  const open = rest.indexOf(CallSyntax.ARGUMENT_OPEN);

  if (open === -1) {
    return null;
  }

  const keyword = rest.slice(0, open).trim();
  const arity = OPERATIONS_BY_KEYWORD.get(keyword)?.arity;

  if (!arity) {
    return null;
  }

  const raw = rest.slice(open + CallSyntax.ARGUMENT_OPEN.length);
  const written = writtenIn(raw);

  return closesCall(raw, written)
    ? null
    : { keyword, argument: splitArguments(raw, arity, written).length - 1 };
}

/** The innermost call still open at `index`. */
export function openCallAt(text: string, index: number): OpenCall | null {
  for (const { raw } of openReferencesAt(
    text,
    index,
    ReferenceSurface.COMMAND,
  )) {
    const last = splitReferenceBody(raw).at(-1);
    const call =
      last?.separator === VariableSyntax.OPERATION_SEPARATOR
        ? openCall(last.text)
        : null;

    if (call) {
      return call;
    }
  }

  return null;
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

  const definition = keyword && OPERATIONS_BY_KEYWORD.get(keyword)?.definition;
  if (!definition || (negated && !definition.negatable)) {
    return null;
  }

  const transform = definition.parse(chunk);
  return (
    transform && {
      transform: negated ? negateTransform(transform) : transform,
      ignoresInput: definition.signature.accepts === null,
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
