import { describe, expect, it } from "vitest";

import { blankFill } from "./fill";

const CARET = "▮";

/** `text` once filled, the caret drawn where it lands. */
function filled(text: string, index: number, source: string): string | null {
  const fill = blankFill(text, index, source);
  if (!fill) {
    return null;
  }

  const result = text.slice(0, fill.at) + fill.insert + text.slice(fill.at);
  return result.slice(0, fill.caret) + CARET + result.slice(fill.caret);
}

describe("blankFill", () => {
  it.each([
    ["ls {DIR}", 0, "DIR;name", "ls {DIR;name=▮}"],
    ["ls {DIR;a=1}", 0, "DIR;name", "ls {DIR;a=1;name=▮}"],
    ["ls {DIR|uppercase}", 0, "DIR;name", "ls {DIR;name=▮|uppercase}"],
    [
      "ls {DIR;a=1|slice(0;2)}",
      0,
      "DIR;name",
      "ls {DIR;a=1;name=▮|slice(0;2)}",
    ],
    ["ls { DIR }", 0, "DIR;name", "ls { DIR ;name=▮}"],

    // The reference picked is the one asked for
    ["{DIR} {DIR}", 1, "DIR;name", "{DIR} {DIR;name=▮}"],
    ["\\{DIR} {DIR}", 0, "DIR;name", "\\{DIR} {DIR;name=▮}"],

    // A param already written only needs its value
    ["{DIR;name}", 0, "DIR;name", "{DIR;name=▮}"],
    ["{DIR;name= }", 0, "DIR;name", "{DIR;name=▮ }"],

    // A blank that came through a reference nested in this one
    ["{A;p={B}}", 0, "B;q", "{A;p={B;q=▮}}"],
    ["{\r\n\tA;\r\n\tp={B}\r\n}", 0, "B;q", "{\r\n\tA;\r\n\tp={B;q=▮}\r\n}"],
    ["{A;p={B;r={C}}}", 0, "C;q", "{A;p={B;r={C;q=▮}}}"],
    ["{A;p={B;q}}", 0, "B;q", "{A;p={B;q=▮}}"],
    ["{A;p={B|uppercase}}", 0, "B;q", "{A;p={B;q=▮|uppercase}}"],
    ["{A|replace(x;{B})}", 0, "B;q", "{A|replace(x;{B;q=▮})}"],
    ["{A;p={B;q=1};r={B}}", 0, "B;q", "{A;p={B;q=1};r={B;q=▮}}"],
    ["{A;p={B}}", 0, "A;q", "{A;p={B};q=▮}"],
  ])("%s", (text, index, source, expected) => {
    expect(filled(text, index, source)).toBe(expected);
  });

  it.each([
    ["{OUTER}", 0, "INNER;name"],
    ["{DIR}", 0, "DIR"],
    ["{DIR}", 1, "DIR;name"],

    // Filled already, so the blank isn't this reference's
    ["{DIR;name=x}", 0, "DIR;name"],

    // Two candidates can't tell which one the blank came through
    ["{A;p={B};r={B}}", 0, "B;q"],

    // The key is never resolved
    ["{{B}}", 0, "B;q"],
  ])("%s can't fill %s", (text, index, source) => {
    expect(blankFill(text, index, source)).toBeNull();
  });
});
