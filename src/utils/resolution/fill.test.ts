import { runbook, secret, type VariableSpec } from "@/test";
import { describe, expect, it } from "vitest";

import { blankFill, type BlankOccurrence } from "./fill";
import { getVariableMap } from "./variables";

const CARET = "▮";

/** `text` once filled, the caret drawn where it lands. */
function filled(
  text: string,
  index: number,
  source: string,
  occurrence?: BlankOccurrence,
): string | null {
  const fill = blankFill(text, index, source, occurrence);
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

  describe("through the hovered span's occurrence", () => {
    const ARCHIVE_RUNBOOK = {
      date: "{;date_value}",
      project: "commandpad",
      ARCHIVE: "{;name}_{;year}_{;month}.zip",
    };
    const ARCHIVE_COMMAND =
      "{ARCHIVE;name={project};year={date|slice(;4)};month={date|slice(5;7)}}";

    function at(spec: VariableSpec, index: number): BlankOccurrence {
      const { variables, secrets } = runbook(spec);
      return {
        index,
        variableMap: getVariableMap(variables),
        secretKeys: secrets,
      };
    }

    it.each<[VariableSpec, string, string, number, string | null]>([
      [
        ARCHIVE_RUNBOOK,
        ARCHIVE_COMMAND,
        "date;date_value",
        0,
        "{ARCHIVE;name={project};year={date;date_value=▮|slice(;4)};month={date|slice(5;7)}}",
      ],
      [
        ARCHIVE_RUNBOOK,
        ARCHIVE_COMMAND,
        "date;date_value",
        1,
        "{ARCHIVE;name={project};year={date|slice(;4)};month={date;date_value=▮|slice(5;7)}}",
      ],
      [ARCHIVE_RUNBOOK, ARCHIVE_COMMAND, "date;date_value", 2, null],
      [
        ARCHIVE_RUNBOOK,
        "{\n\tARCHIVE;\n\tname = {project};\n\tyear = { date |slice(;4)};\n\tmonth = {date|slice(5;7)}\n}",
        "date;date_value",
        0,
        "{\n\tARCHIVE;\n\tname = {project};\n\tyear = { date ;date_value=▮|slice(;4)};\n\tmonth = {date|slice(5;7)}\n}",
      ],

      // The order is the value's, not the order the params are written in
      [
        { D: "{;v}", T: "{;m}_{;y}" },
        "{T;y={D};m={D}}",
        "D;v",
        0,
        "{T;y={D};m={D;v=▮}}",
      ],

      // A blank written inside a value has no reference to fill it
      [{ D: "{;v}", W: "{D}-{;p}" }, "{W;p={D}}", "D;v", 0, null],
      [{ D: "{;v}", W: "{D}-{;p}" }, "{W;p={D}}", "D;v", 1, "{W;p={D;v=▮}}"],

      // Holes two fills placed side by side are told apart
      [
        { D: "{;v}", T: "{;y}{;m}" },
        "{T;y={D};m={D}}",
        "D;v",
        0,
        "{T;y={D;v=▮};m={D}}",
      ],
      [
        { D: "{;v}", T: "{;y}{;m}" },
        "{T;y={D};m={D}}",
        "D;v",
        1,
        "{T;y={D};m={D;v=▮}}",
      ],
      [
        { D: "{;v}", X: "{;a}", T: "{;y}{;m}" },
        "{T;y={X;a={D}};m={X;a={D}}}",
        "D;v",
        1,
        "{T;y={X;a={D}};m={X;a={D;v=▮}}}",
      ],

      // A candidate filling another of the key's own blanks
      [{ K: "{;u}{;v}" }, "{K;u={K}}", "K;v", 0, "{K;u={K;v=▮}}"],
      [{ K: "{;u}{;v}" }, "{K;u={K}}", "K;v", 1, "{K;u={K};v=▮}"],

      // Neighbors one param value wrote can't be told apart
      [{ D: "{;v}", T: "{;y}" }, "{T;y={D}{D}}", "D;v", 0, null],

      // A secret's blank is never masked
      [
        { D: secret("{;v}"), T: "{;m}_{;y}" },
        "{T;y={D};m={D}}",
        "D;v",
        0,
        "{T;y={D};m={D;v=▮}}",
      ],
    ])("%j: %s at %s #%i", (spec, text, source, index, expected) => {
      expect(filled(text, 0, source, at(spec, index))).toBe(expected);
    });
  });
});
