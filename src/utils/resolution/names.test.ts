import { ReferenceChunk } from "@/common/enums";
import { describe, expect, it } from "vitest";

import { referenceNameAt, referenceNames } from "./names";

const { KEY, OPERATION } = ReferenceChunk;

describe("referenceNameAt", () => {
  // `^` marks the character read
  it.each([
    ["ssh {^USER}@{HOST}", KEY, "USER"],
    ["ssh {USE^R}@{HOST}", KEY, "USER"],
    ["{  ^MY KEY  }", KEY, "MY KEY"],
    ["{^A;x=1|len}", KEY, "A"],
    ["{A|^len}", OPERATION, "len"],
    ["{A | ^len }", OPERATION, "len"],
    ["{A|!^isempty}", OPERATION, "isempty"],
    ["{A|uppercase|^slice(0; 2)}", OPERATION, "slice"],
    ["{|^IF({A|contains(x)}; b)}", OPERATION, "IF"],
    ["{;name|^lfill(0; 2)}", OPERATION, "lfill"],
    ["{|IF({^A|contains(x)}; b)}", KEY, "A"],
    ["{|IF({A|^contains(x)}; b)}", OPERATION, "contains"],
    ["{A;x={^B}}", KEY, "B"],
    ["{A\n  |^len\n}", OPERATION, "len"],
  ])("reads %s", (marked, chunk, text) => {
    const index = marked.indexOf("^");
    const written = marked.replace("^", "");
    const name = referenceNameAt(written, index);

    expect(name).toMatchObject({ chunk, text });
    expect(written.slice(name?.start, name?.end)).toBe(text);
  });

  it.each([
    "^ssh {USER}",
    "ssh ^{USER}",
    "ssh {USER^}",
    "ssh {USER}^ ",
    "{^ USER}",
    "{A^|len}",
    "{A|^!isempty}",
    "{A|^nope}",
    "{A|len^(x)}",
    "{A|slice(^0; 2)}",
    "{A;^x=1}",
    "{;^name}",
    "{^USER",
    String.raw`\{^USER}`,
  ])("reads nothing in %s", (marked) => {
    const index = marked.indexOf("^");
    expect(referenceNameAt(marked.replace("^", ""), index)).toBeNull();
  });
});

describe("referenceNames", () => {
  it.each([
    ["ssh {USER}@{HOST}", ["USER", "HOST"]],
    ["{ A | uppercase | !isempty }", ["A", "uppercase", "isempty"]],
    ["{A;x={B|len}}", ["A", "B", "len"]],
    ["{|IF({A|contains(x)}; b)}", ["A", "contains", "IF"]],
    ["{\n  A\n  |len\n}", ["A", "len"]],
    ["{A|nope}", ["A"]],
    ["{A} {B", ["A"]],
    [String.raw`\{A} {B}`, ["B"]],
    ["{;name|len}", ["len"]],
    ["{}", []],
    ["ls", []],
  ])("reads %j", (text, expected) => {
    const names = [...referenceNames(text)];

    expect(names.map((name) => name.text)).toEqual(expected);
    expect(names.map(({ start, end }) => text.slice(start, end))).toEqual(
      expected,
    );
  });
});
