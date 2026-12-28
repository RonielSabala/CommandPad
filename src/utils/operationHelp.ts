import { LINE_BREAK, SignatureText } from "@/common/config";
import type { DocsSectionId } from "@/common/constants/docs";
import { OPERATION_HELP } from "@/common/operationHelp";
import { VariableSyntax, type OperationName } from "@/common/variableSyntax";
import type { Messages, OperationText } from "@/i18n/types";

import {
  braceToken,
  getVariableMap,
  operationSignature,
  resolveCommandToString,
  type OperationSignature,
} from "./resolution";

export interface OperationExample {
  variable?: { key: string; value: string };
  /** The reference, without its braces. */
  body: string;
  result: string;
}

export interface OperationDetails extends OperationText {
  signature: OperationSignature;
  section: DocsSectionId;
  example: OperationExample;
}

function operationExample(name: OperationName): OperationExample {
  const { variable, call, unnamed } = OPERATION_HELP[name].sample;

  const key = unnamed ? "" : (variable?.key ?? "");
  const body = key + VariableSyntax.OPERATION_SEPARATOR + call;
  const variables = variable ? [{ id: variable.key, ...variable }] : [];

  return {
    variable,
    body,
    result: resolveCommandToString(braceToken(body), getVariableMap(variables)),
  };
}

/** Everything there is to say about `keyword`. */
export function operationDetails(
  keyword: string,
  t: Messages,
): OperationDetails | undefined {
  const signature = operationSignature(keyword);
  if (!signature) {
    return undefined;
  }

  const name = keyword as OperationName;

  return {
    ...t.operations.help[name],
    signature,
    section: OPERATION_HELP[name].section,
    example: operationExample(name),
  };
}

function exampleText({ variable, body, result }: OperationExample): string {
  const { ASSIGN, RETURNS } = SignatureText;
  const reference = `${braceToken(body)} ${RETURNS} ${result}`;

  return variable
    ? `${variable.key} ${ASSIGN} ${variable.value}${LINE_BREAK}${reference}`
    : reference;
}

/** What `keyword` does, with an example. */
export function summarizeOperation(
  keyword: string,
  t: Messages,
): string | undefined {
  const details = operationDetails(keyword, t);

  return (
    details &&
    [details.description, exampleText(details.example)].join(
      LINE_BREAK + LINE_BREAK,
    )
  );
}
