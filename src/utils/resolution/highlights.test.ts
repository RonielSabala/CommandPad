import { ReferenceHighlight } from "@/common/enums";
import { describe, expect, it } from "vitest";

import { referenceHighlights } from "./highlights";

const { VARIABLE, CONSTANT, PARAM, OPERATION, ARGUMENT, PUNCTUATION } =
  ReferenceHighlight;

const DEFINED = new Set(["A", "B", "name"]);

/** `text` with `^` before each character of punctuation. */
function mark(text: string): string {
  const found = new Set(
    referenceHighlights(text, DEFINED)
      .filter(({ highlight }) => highlight === PUNCTUATION)
      .map(({ start }) => start),
  );

  return [...text]
    .map((char, i) => (found.has(i) ? `^${char}` : char))
    .join("");
}

describe("referenceHighlights", () => {
  it.each([
    ["ssh {name}@{A}", [VARIABLE, "name"], [CONSTANT, "A"]],
    ["{ A | len }", [CONSTANT, "A"], [OPERATION, "len"]],
    ["{A|!isempty}", [CONSTANT, "A"], [OPERATION, "!isempty"]],
    [
      "{A;x={name|len}}",
      [CONSTANT, "A"],
      [VARIABLE, "name"],
      [OPERATION, "len"],
      [PARAM, "x"],
    ],
    [
      "{A|slice(0; 2)}",
      [CONSTANT, "A"],
      [OPERATION, "slice"],
      [ARGUMENT, "0"],
      [ARGUMENT, " 2"],
    ],
    ["{A|slice(;2)}", [CONSTANT, "A"], [OPERATION, "slice"], [ARGUMENT, "2"]],
    [
      "{A|strip(a;b)}",
      [CONSTANT, "A"],
      [OPERATION, "strip"],
      [ARGUMENT, "a;b"],
    ],
    ["{A|date()}", [CONSTANT, "A"], [OPERATION, "date"]],
    ["{|NOT({A})}", [CONSTANT, "A"], [OPERATION, "NOT"], [ARGUMENT, "{A}"]],
    ["{A|nope(x)}", [CONSTANT, "A"]],
    ["{NOPE|len}", [OPERATION, "len"]],
    ["{A|nope}", [CONSTANT, "A"]],
    ["{A; x = 1 ;y}", [CONSTANT, "A"], [PARAM, "x"], [PARAM, "y"]],
    ["{A;=1}", [CONSTANT, "A"]],
    ["{;name|len}", [PARAM, "name"], [OPERATION, "len"]],
    ["{;a={;b=c}}", [PARAM, "b"], [PARAM, "a"]],
    ["{NOPE;x=1}"],
    ["awk '{;a;b}'"],
    ["{NOPE}"],
    [String.raw`\{A}`],
    ["A|len"],
  ])("names what %j writes", (text, ...expected) => {
    const names = referenceHighlights(text, DEFINED)
      .filter(({ highlight }) => highlight !== PUNCTUATION)
      .map(({ highlight, start, end }) => [highlight, text.slice(start, end)]);

    expect(names).toEqual(expected);
  });

  it.each([
    "{A^;x^=1}",
    "{A^;x^=a=b}",
    "{A ^; x ^= 1 ^; y ^= 2}",
    "{A^;x^={B^;y^=2}}",
    "{A^;x}",
    "{A^|len}",
    "{A^|slice(0^; 2)^|uppercase}",
    "{A^|!isempty}",
    "{A ^| !contains(x^; y)}",
    "{^|IF({A^|contains(x)}^; b^; c)}",
    "{NOPE^|len}",
    "{^;name}",
    "{^;name^=default^|len}",
    String.raw`^\{A} {B^|len}`,
    String.raw`{A^;x^=^\{B}}`,
    "{\n  A\n  ^|len\n}",
  ])("marks %j", (marked) => {
    expect(mark(marked.replaceAll("^", ""))).toBe(marked);
  });

  it("leaves a separator past the arity as content", () => {
    expect(mark("{A|strip(a;b)}")).toBe("{A^|strip(a;b)}");
    expect(mark("{A|replace(a;b;c)}")).toBe("{A^|replace(a^;b;c)}");
  });

  it.each([
    "a=1; b=2 | c",
    "{A}; x = 1 | {B}",
    "{NOPE;x=1}",
    "{A|nope(a;b)}",
    "awk '{;a;b}'",
    "{ a; b=1 }",
    "{A;x=1",
    String.raw`C:\dir`,
  ])("marks nothing in %j", (text) => {
    expect(mark(text)).toBe(text);
  });
});
