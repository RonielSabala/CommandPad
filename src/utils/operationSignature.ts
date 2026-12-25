import { ELLIPSIS, LINE_BREAK, SignatureText } from "@/common/config";
import { SignatureToken, type OperationValue } from "@/common/enums";
import { CallSyntax, type OperationName } from "@/common/variableSyntax";
import type { Messages } from "@/i18n/types";

import {
  operationSignature,
  type OperationParameter,
  type OperationSignature,
} from "./resolution";

export interface SignaturePart {
  text: string;
  token: SignatureToken;
  /** The index of the parameter it belongs to. */
  parameter?: number;
}

function part(token: SignatureToken, text: string): SignaturePart {
  return { text, token };
}

function punctuation(text: string): SignaturePart {
  return part(SignatureToken.PUNCTUATION, text);
}

const SEPARATOR = punctuation(`${CallSyntax.ARGUMENT_SEPARATOR} `);
const TYPE_MARK = punctuation(SignatureText.TYPE);
const OPTIONAL_MARK = part(SignatureToken.OPTIONAL, SignatureText.OPTIONAL);
const OPTIONAL_TYPE_MARK = part(
  SignatureToken.OPTIONAL,
  SignatureText.OPTIONAL + SignatureText.TYPE,
);

function valueType(type: OperationValue, t: Messages): SignaturePart {
  return part(SignatureToken.TYPE, t.operations.values[type]);
}

export function signatureText(parts: readonly SignaturePart[]): string {
  return parts.map(({ text }) => text).join("");
}

/** A parameter's name and its type. */
function parameterParts(
  { name, type, optional }: OperationParameter,
  t: Messages,
  typed: boolean,
): SignaturePart[] {
  const value = valueType(type, t);
  const label = name
    ? part(SignatureToken.PARAMETER, t.operations.arguments[name])
    : value;

  if (!typed || !name) {
    return optional ? [label, OPTIONAL_MARK] : [label];
  }

  return [label, optional ? OPTIONAL_TYPE_MARK : TYPE_MARK, value];
}

/** The arguments in their parentheses, over the lines of a split call. */
function argumentLines(
  { parameters }: OperationSignature,
  t: Messages,
  typed: boolean,
): SignaturePart[][] {
  if (parameters.length === 0) {
    return [];
  }

  const written = parameters.map((parameter, index) => [
    ...parameterParts(parameter, t, typed).map((piece) => ({
      ...piece,
      parameter: index,
    })),
    ...(parameter.repeats ? [SEPARATOR, punctuation(ELLIPSIS)] : []),
    ...(index < parameters.length - 1 ? [SEPARATOR] : []),
  ]);

  return [
    [punctuation(CallSyntax.ARGUMENT_OPEN)],
    ...written,
    [punctuation(CallSyntax.ARGUMENT_CLOSE)],
  ];
}

/** The call with its arguments typed, over the lines of a split call. */
function callLines(
  keyword: string,
  signature: OperationSignature,
  t: Messages,
): SignaturePart[][] {
  const [open = [], ...rest] = argumentLines(signature, t, true);
  return [[part(SignatureToken.OPERATION, keyword), ...open], ...rest];
}

/** The names of an operation's arguments. */
export function signatureArguments(
  signature: OperationSignature,
  t: Messages,
): SignaturePart[] {
  return argumentLines(signature, t, false).flat();
}

/** The call with its arguments typed. */
export function signatureCall(
  keyword: string,
  signature: OperationSignature,
  t: Messages,
): SignaturePart[] {
  return callLines(keyword, signature, t).flat();
}

/** Each parameter's name. */
export function signatureParameters(
  { parameters }: OperationSignature,
  t: Messages,
): SignaturePart[][] {
  return parameters.map((parameter) => parameterParts(parameter, t, false));
}

/** The parameter the argument at `index` fills. */
export function activeParameter(
  { parameters }: OperationSignature,
  index: number,
): number {
  return Math.min(index, parameters.length - 1);
}

/** Where each parameter sits in the text of `parts`. */
export function parameterRanges(
  parts: readonly SignaturePart[],
): [start: number, end: number][] {
  const ranges: [start: number, end: number][] = [];
  let end = 0;

  for (const { text, parameter } of parts) {
    const start = end;
    end += text.length;

    if (parameter !== undefined) {
      ranges[parameter] = [ranges[parameter]?.[0] ?? start, end];
    }
  }

  return ranges;
}

function returnedValue(
  { returns }: OperationSignature,
  t: Messages,
): SignaturePart[] {
  return [punctuation(`${SignatureText.RETURNS} `), valueType(returns, t)];
}

/** The value it takes and the one it gives back. */
export function signatureFlow(
  signature: OperationSignature,
  t: Messages,
): SignaturePart[] {
  const { accepts } = signature;
  const returned = returnedValue(signature, t);

  return accepts
    ? [valueType(accepts, t), punctuation(" "), ...returned]
    : returned;
}

/** The call and the value it gives back, split with an argument per line. */
export function signatureLines(
  keyword: string,
  signature: OperationSignature,
  t: Messages,
): SignaturePart[][] {
  const lines = callLines(keyword, signature, t);
  lines[lines.length - 1].push(
    punctuation(" "),
    ...returnedValue(signature, t),
  );

  return lines;
}

/** The call and the value it gives back. */
export function signatureLine(
  keyword: string,
  signature: OperationSignature,
  t: Messages,
): SignaturePart[] {
  return signatureLines(keyword, signature, t).flat();
}

/** `signatureFlow` in words, a line each. */
function signatureDetails(
  { accepts, returns }: OperationSignature,
  t: Messages,
): string {
  const { values, acceptsNothing } = t.operations;

  return [
    accepts ? t.operations.accepts(values[accepts]) : acceptsNothing,
    t.operations.returns(values[returns]),
  ].join(LINE_BREAK);
}

/** What `keyword` does, accepts and returns. */
export function describeOperation(
  keyword: string,
  t: Messages,
): string | undefined {
  const signature = operationSignature(keyword);

  return (
    signature &&
    [
      signatureText(signatureCall(keyword, signature, t)),
      t.operations.help[keyword as OperationName].description,
      signatureDetails(signature, t),
    ].join(LINE_BREAK)
  );
}
