import {
  BooleanSyntax,
  CallSyntax,
  CaseSyntax,
  OperationSyntax,
  SliceSyntax,
} from "@/common/variableSyntax";
import { RAW, checkResolution, checkValues, partial } from "@/test";
import { describe, expect, it } from "vitest";

import {
  applyOperations,
  getOperationKeywords,
  openCallAt,
  operationCall,
} from ".";
import type { OperationContext } from "./types";

const { TRUE, FALSE } = BooleanSyntax;

const CONTEXT: OperationContext = { key: "HOST" };

describe("getOperationKeywords", () => {
  it("gives every keyword to exactly one operation", () => {
    const keywords = getOperationKeywords().map(({ keyword }) => keyword);
    expect(new Set(keywords).size).toBe(keywords.length);
  });

  it.each(getOperationKeywords())(
    "signs $keyword with as many parameters as it takes",
    ({ arity, definition }) => {
      const { parameters } = definition.signature;
      const variadic = parameters.some(({ repeats }) => repeats);
      expect(variadic ? CallSyntax.VARIADIC : parameters.length).toBe(arity);
    },
  );
});

describe("openCallAt", () => {
  // `^` marks the caret
  it.each([
    ["{A|ljust(^)}", { keyword: "ljust", argument: 0 }],
    ["{A|ljust(.; ^6)}", { keyword: "ljust", argument: 1 }],
    ["{A|len|!startswith(a;b;c^)}", { keyword: "startswith", argument: 2 }],
    // Past the last argument a separator is content
    ["{A|replace(a;b;c^)}", { keyword: "replace", argument: 1 }],
    // Parentheses inside an argument
    ["{|calc((1 + 2) * ^3)}", { keyword: "calc", argument: 0 }],
    ["{A|slice((1 + 2);^)}", { keyword: "slice", argument: 1 }],
    // A reference inside an argument
    ["{|IF({A|contains(^)};b)}", { keyword: "contains", argument: 0 }],
    ["{|IF({A|contains(x)};^)}", { keyword: "IF", argument: 1 }],
    ["{|IF({A;x=1;y=2};^)}", { keyword: "IF", argument: 1 }],
    ["{|IF({A^", { keyword: "IF", argument: 0 }],
    // Braces that are text
    [String.raw`{A|contains(\{x^\})}`, { keyword: "contains", argument: 0 }],
    [String.raw`{A|replace(\{x;^\})}`, { keyword: "replace", argument: 1 }],
    [String.raw`\{A|contains(^)}`, null],
    // In a blank
    ["{;name|lfill(^)}", { keyword: "lfill", argument: 0 }],
    // Outside every call
    ["{A|ljust^(.; 6)}", null],
    ["{A|ljust(.; 6)^}", null],
    ["{A|ljust(.; 6)}^", null],
    ["{A|nope(^)}", null],
    ["{A|uppercase(^)}", null],
    ["{A;x=ljust(^)}", null],
    ["ljust(^)", null],
  ])("reads %s", (marked, call) => {
    const index = marked.indexOf("^");
    expect(openCallAt(marked.replace("^", ""), index)).toEqual(call);
  });
});

describe("operationCall", () => {
  it.each([
    ["uppercase", { keyword: "uppercase" }],
    ["!isempty", { negation: "!", keyword: "isempty" }],
    ["date()", { keyword: "date", args: [] }],
    [
      "replace(staging;{STAGE})",
      { keyword: "replace", args: ["staging", "{STAGE}"] },
    ],
    ["calc({CORES} + 1)", { keyword: "calc", args: ["{CORES} + 1"] }],
    // A separator inside a reference, or past the arity, is content
    ["IF({A;x=1};y;z)", { keyword: "IF", args: ["{A;x=1}", "y", "z"] }],
    ["replace(a;b;c)", { keyword: "replace", args: ["a", "b;c"] }],
    [
      "!startswith(a;b)",
      { negation: "!", keyword: "startswith", args: ["a", "b"] },
    ],
  ])("splits %s", (text, call) => {
    expect(operationCall(text)).toEqual(call);
  });

  it("leaves an unknown keyword whole", () => {
    expect(operationCall("nope(a;b)")).toBeNull();
  });
});

describe("applyOperations", () => {
  it("dispatches a call written with whitespace around its keyword", () => {
    expect(
      applyOperations(
        "abc",
        [{ text: `  ${SliceSyntax.KEYWORD} (1;)  ` }],
        CONTEXT,
      ),
    ).toMatchObject({ text: "bc", ok: true });
  });

  it("passes the text through when there is nothing to apply", () => {
    expect(applyOperations("abc", [], CONTEXT)).toMatchObject({
      text: "abc",
      ok: true,
    });
  });

  it("runs the operations left to right", () => {
    expect(
      applyOperations(
        "payment gateway",
        [{ text: CaseSyntax.UPPER }, { text: `${SliceSyntax.KEYWORD}(0;7)` }],
        CONTEXT,
      ),
    ).toMatchObject({ text: "PAYMENT", ok: true });
  });

  it("hands each operation the reference's own key", () => {
    expect(
      applyOperations("anything", [{ text: OperationSyntax.KEY }], CONTEXT),
    ).toMatchObject({
      text: "HOST",
      ok: true,
    });
  });

  it("fails the chain on an operation nobody recognizes", () => {
    expect(
      applyOperations(
        "abc",
        [{ text: CaseSyntax.UPPER }, { text: "nope" }],
        CONTEXT,
      ),
    ).toMatchObject({
      text: "ABC",
      ok: false,
      failedAt: 1,
    });
  });

  it("reports what the operations before a failure produced", () => {
    expect(
      applyOperations(
        "abc",
        [{ text: CaseSyntax.UPPER }, { text: `${SliceSyntax.KEYWORD}()` }],
        CONTEXT,
      ),
    ).toMatchObject({
      text: "ABC",
      ok: false,
      failedAt: 1,
    });
  });

  it("reports the untouched text when the first operation fails", () => {
    expect(applyOperations("abc", [{ text: "nope" }], CONTEXT)).toMatchObject({
      text: "abc",
      ok: false,
      failedAt: 0,
    });
  });
});

checkResolution("a chain that breaks shows what applied before it", {
  variables: { VAR: "HI", NAME: "api", ESCAPED: "\\{A}", EMPTY: "" },
  cases: [
    ["{EMPTY|uppercase|slice}", partial("{EMPTY|uppercase|slice}")],
    ["{NAME|slice(0;0)|round(a)}", partial("{NAME|slice(0;0)|round(a)}")],
    ["{|calc(1 + 2)|round(a)}", partial("{3|round(a)}")],
    ["{VAR|snakecase|round(hi)}", partial("{hi|round(hi)}")],
    ["{VAR|lowercase|uppercase|nope|len}", partial("{HI|nope|len}")],
    ["{VAR|lowercase|slice({MISSING})}", partial("{hi|slice({MISSING})}")],
    ["{VAR|lowercase|round({NAME})}", partial("{hi|round(api)}")],
    ["{ESCAPED|lowercase|round(a)}", partial("{{a}|round(a)}")],
    // Nothing applied
    ["{VAR|round(a)}", RAW],
    ["{|round(a)}", RAW],
  ],
});

checkValues("a value whose chain breaks keeps what applied before it", {
  variables: {
    ESCAPED: "\\{A}",
    SUM: "{|calc(1 + 2)|round(a)}",
    LOWER: "{ESCAPED|lowercase|round(a)}",
  },
  expected: {
    SUM: "{3|round(a)}",
    LOWER: "{\\{a}|round(a)}",
  },
});

checkResolution("a leading ! flips a boolean operation's answer", {
  variables: { PORT: "8080", FILE: "backup.tar.gz", EMPTY: "" },
  cases: [
    ["{EMPTY|!isempty}", FALSE],
    ["{FILE|!isempty}", TRUE],
    ["{PORT|!isdigit}", FALSE],
    ["{FILE|!endswith(.zip)}", TRUE],
    ["{FILE|!endswith(.zip; .tar.gz)}", FALSE],
    ["{|!AND(true;false)}", TRUE],
    ["{|!NOT(true)}", TRUE],
    ["{|!EQUALS(prod;dev)}", TRUE],
    // Whitespace around the keyword
    ["{PORT| ! isdigit }", FALSE],
    ["{FILE| !endswith( .zip ) }", TRUE],
    // A reference that did not resolve still fails the call
    ["{|!EQUALS({MISSING};dev)}", RAW],
  ],
});

checkResolution("only a boolean operation may be negated", {
  variables: { PORT: "8080" },
  cases: [
    ["{PORT|!uppercase}", RAW],
    ["{PORT|!len}", RAW],
    ["{PORT|!slice(0;2)}", RAW],
    ["{|!IF(true;a;b)}", RAW],
    ["{|!date()}", RAW],
    ["{PORT|!nope}", RAW],
    ["{PORT|!!isdigit}", RAW],
  ],
});
