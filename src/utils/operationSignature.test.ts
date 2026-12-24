import { getMessages } from "@/i18n/messages";
import { Language } from "@/i18n/types";
import { describe, expect, it } from "vitest";

import {
  describeOperation,
  parameterRanges,
  signatureArguments,
  signatureCall,
  signatureFlow,
  signatureLine,
  signatureText,
} from "./operationSignature";
import { getOperationKeywords, operationSignature } from "./resolution";

const EN = getMessages(Language.EN);
const ES = getMessages(Language.ES);

describe("signatureCall", () => {
  it.each([
    ["uppercase", "uppercase", ""],
    ["strip", "strip(text?)", "(text?)"],
    ["ljust", "ljust(text; width: number)", "(text; width)"],
    ["contains", "contains(text; \u2026)", "(text; \u2026)"],
    [
      "IF",
      "IF(condition: boolean; then: text; else?: text)",
      "(condition; then; else?)",
    ],
  ])("writes %s", (keyword, call, names) => {
    const signature = operationSignature(keyword)!;
    expect(signatureText(signatureCall(keyword, signature, EN))).toBe(call);
    expect(signatureText(signatureArguments(signature, EN))).toBe(names);
  });
});

describe("parameterRanges", () => {
  it.each(getOperationKeywords())(
    "finds each parameter of $keyword",
    ({ keyword, definition: { signature } }) => {
      const line = signatureLine(keyword, signature, ES);
      const call = signatureText(signatureCall(keyword, signature, ES));
      const found = parameterRanges(line).map(([start, end]) =>
        signatureText(line).slice(start, end),
      );

      const written = call.slice(keyword.length + 1, -1).split("; ");
      expect(found).toHaveLength(signature.parameters.length);
      expect(found).toEqual(written.slice(0, found.length));
    },
  );
});

describe("signatureFlow", () => {
  it("leaves out a value the operation never reads", () => {
    expect(signatureText(signatureFlow(operationSignature("len")!, EN))).toBe(
      "text -> number",
    );
    expect(signatureText(signatureFlow(operationSignature("calc")!, EN))).toBe(
      "-> number",
    );
  });
});

describe("signatureLine", () => {
  it.each([
    ["round", "round(decimals?: number) \u00b7 number -> number"],
    ["date", "date(format?: text) -> text"],
  ])("sets the flow of %s after its call", (keyword, line) => {
    const signature = operationSignature(keyword)!;
    expect(signatureText(signatureLine(keyword, signature, EN))).toBe(line);
  });
});

describe("describeOperation", () => {
  it("says what an operation accepts and returns", () => {
    expect(describeOperation("round", EN)).toBe(
      "round(decimals?: number)\nAccepts: number\nReturns: number",
    );
    expect(describeOperation("date", ES)).toBe(
      "date(formato?: texto)\nAcepta: ningún valor\nDevuelve: texto",
    );
  });

  it("knows nothing of another word", () => {
    expect(describeOperation("nope", EN)).toBeUndefined();
  });
});
