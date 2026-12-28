import { OPERATION_HELP } from "@/common/operationHelp";
import { getMessages } from "@/i18n/messages";
import { Language, LANGUAGE_ORDER } from "@/i18n/types";
import { describe, expect, it } from "vitest";

import { operationDetails, summarizeOperation } from "./operationHelp";
import {
  braceToken,
  getOperationKeywords,
  getVariableMap,
  hasUnresolvedTokens,
  operationCall,
} from "./resolution";

const EN = getMessages(Language.EN);
const OPERATIONS = getOperationKeywords();

describe("operationDetails", () => {
  it("covers every operation and nothing else", () => {
    expect(Object.keys(OPERATION_HELP).sort()).toEqual(
      OPERATIONS.map(({ keyword }) => keyword).sort(),
    );
  });

  it.each(OPERATIONS)(
    "explains each argument of $keyword",
    ({ keyword, definition }) => {
      for (const language of LANGUAGE_ORDER) {
        const details = operationDetails(keyword, getMessages(language))!;

        expect(details.arguments).toHaveLength(
          definition.signature.parameters.length,
        );
      }
    },
  );

  it.each(OPERATIONS)(
    "shows $keyword working with every argument it requires",
    ({ keyword, definition }) => {
      const { example } = operationDetails(keyword, EN)!;
      const { variable, body } = example;
      const variables = variable ? [{ id: variable.key, ...variable }] : [];

      expect(
        hasUnresolvedTokens(braceToken(body), getVariableMap(variables)),
      ).toBe(false);

      const call = operationCall(body.slice(body.indexOf("|") + 1))!;
      expect(call.keyword).toBe(keyword);
      expect(call.args?.length ?? 0).toBeGreaterThanOrEqual(
        definition.signature.parameters.filter(({ optional }) => !optional)
          .length,
      );
    },
  );

  it("knows nothing of another word", () => {
    expect(operationDetails("nope", EN)).toBeUndefined();
  });
});

describe("summarizeOperation", () => {
  it.each([
    [
      "len",
      "Counts the characters in the value.\n\nWORD = hello\n{WORD|len} -> 5",
    ],
    [
      "OR",
      "True when at least one answer is true.\n\n{|OR(true; false)} -> true",
    ],
  ])("sums up %s", (keyword, summary) => {
    expect(summarizeOperation(keyword, EN)).toBe(summary);
  });
});
