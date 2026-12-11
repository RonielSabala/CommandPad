import { ReferenceConfig } from "@/common/config";
import type { ResolvedSpan, SpanOrigin } from "@/common/types";
import { nesting, runbook } from "@/test";
import { describe, expect, it } from "vitest";

import { sourcePath } from "./params";
import { maskSpans } from "./segments";
import { chainVia, viaRunsThrough } from "./spans";

function allSpans(
  book: ReturnType<typeof runbook>,
  command: string,
): ResolvedSpan[] {
  return book.segments(command).flatMap((segment) => segment.spans ?? []);
}

function spans(book: ReturnType<typeof runbook>, command: string) {
  return nesting(allSpans(book, command));
}

/** An origin's path through `keys`. */
function keyChain(...keys: string[]): string {
  return keys.join(ReferenceConfig.CHAIN_SEPARATOR);
}

describe("nesting depth", () => {
  const book = runbook({
    NAME: "api",
    SERVICE: "svc-{NAME}",
    HOST: "{SERVICE}.example.com",
    DEEP: "a-{HOST}-z",
    GREETING: "Hi {;name=Sam}",
    LOUD: "{NAME|uppercase}",
    ROUTE: "my/{;route}/path {NAME}",
  });

  it("puts a variable's own value at the first level", () => {
    expect(spans(book, "{NAME}")).toEqual([
      { text: "api", depth: 1, source: "NAME" },
    ]);
  });

  it("puts a reference inside that value one level deeper", () => {
    expect(spans(book, "{SERVICE}")).toEqual([
      { text: "svc-", depth: 1, source: "SERVICE" },
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("keeps counting through a third level", () => {
    expect(spans(book, "{HOST}")).toEqual([
      { text: "svc-", depth: 2, source: "SERVICE" },
      { text: "api", depth: 3, source: "NAME" },
      { text: ".example.com", depth: 1, source: "HOST" },
    ]);
  });

  it("clamps past the deepest level the palette colors", () => {
    const deepest = Math.max(
      ...spans(book, "{DEEP}").map((span) => span.depth),
    );
    expect(deepest).toBe(ReferenceConfig.MAX_NESTING_DEPTH);
  });

  it("keeps the neighbours the clamp lands on one level apart by source", () => {
    expect(spans(book, "{DEEP}")).toEqual([
      { text: "a-", depth: 1, source: "DEEP" },
      { text: "svc-", depth: 3, source: "SERVICE" },
      { text: "api", depth: 3, source: "NAME" },
      { text: ".example.com", depth: 2, source: "HOST" },
      { text: "-z", depth: 1, source: "DEEP" },
    ]);
  });

  it("sits the text that filled a blank one level under the template", () => {
    expect(spans(book, "{GREETING;name=Ada}")).toEqual([
      { text: "Hi ", depth: 1, source: "GREETING" },
      { text: "Ada", depth: 2, source: "GREETING;name" },
    ]);
  });

  it("keeps the levels around a filled blank", () => {
    expect(spans(book, "{ROUTE;route=fav}")).toEqual([
      { text: "my/", depth: 1, source: "ROUTE" },
      { text: "fav", depth: 2, source: "ROUTE;route" },
      { text: "/path ", depth: 1, source: "ROUTE" },
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("sinks a reference written inside a param one level further", () => {
    expect(spans(book, "{ROUTE;route=v-{NAME}}")).toEqual([
      { text: "my/", depth: 1, source: "ROUTE" },
      { text: "v-", depth: 2, source: "ROUTE;route" },
      { text: "api", depth: 3, source: "NAME" },
      { text: "/path ", depth: 1, source: "ROUTE" },
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("nests a template a forwarded blank filled like any value", () => {
    const forwarding = runbook({ T: "a {;x}", B: "{T;x={;b}}" });

    expect(spans(forwarding, "{B;b=z}")).toEqual([
      { text: "a ", depth: 2, source: "T" },
      { text: "z", depth: 3, source: "T;x" },
    ]);
  });

  it("flattens a reference an operation transformed", () => {
    expect(spans(book, "{SERVICE|uppercase}")).toEqual([
      {
        text: "SVC-API",
        depth: 1,
        source: "SERVICE",
        derivedFrom: [{ path: "NAME" }],
        operations: "|uppercase",
      },
    ]);
  });

  it("spells a chain as written, so no value it read shows", () => {
    expect(spans(book, "{ NAME | uppercase | replace(A;{SERVICE}) }")).toEqual([
      {
        text: "svc-apiPI",
        depth: 1,
        source: "NAME",
        derivedFrom: [
          { path: keyChain("NAME|replace", "SERVICE") },
          { path: keyChain("NAME|replace", "SERVICE", "NAME") },
        ],
        operations: "|uppercase|replace(A;{SERVICE})",
      },
    ]);
  });

  it("spells a blank's chain as written", () => {
    const blanks = runbook({ ARCHIVE: "{;name|snakecase}" });

    expect(spans(blanks, "{ARCHIVE;name=backup.zip}")).toEqual([
      {
        text: "backup_zip",
        depth: 2,
        source: "ARCHIVE;name",
        operations: "|snakecase",
      },
    ]);
  });

  it("drops a blank's chain that read another key, and answers for it", () => {
    const blanks = runbook({
      KEEP: "{;name|replace(a;{SERVICE})}",
      LOUD: "{;name|uppercase}",
      SERVICE: "svc",
    });

    expect(spans(blanks, "{KEEP;name=abc}")).toEqual([
      {
        text: "svcbc",
        depth: 2,
        source: "KEEP;name",
        derivedFrom: [{ path: keyChain("KEEP;name|replace", "SERVICE") }],
      },
    ]);
    expect(spans(blanks, "{LOUD;name={SERVICE}}")).toEqual([
      {
        text: "SVC",
        depth: 2,
        source: "LOUD;name",
        operations: "|uppercase",
        derivedFrom: [{ path: "SERVICE" }],
      },
    ]);
  });

  it("spells a blank's chain whose default read another key", () => {
    const blanks = runbook({
      LOUD: "{;name={SERVICE}|uppercase}",
      SERVICE: "svc",
    });

    expect(spans(blanks, "{LOUD}")).toEqual([
      {
        text: "SVC",
        depth: 2,
        source: "LOUD;name",
        operations: "|uppercase",
        derivedFrom: [{ path: "SERVICE" }],
      },
    ]);
  });

  it("keeps the level a transformed nested reference sits at", () => {
    expect(spans(book, "{LOUD}")).toEqual([
      { text: "API", depth: 2, source: "NAME", operations: "|uppercase" },
    ]);
  });

  it("counts a reference that failed at its own level", () => {
    expect(spans(book, "{MISSING}")).toEqual([
      { text: "{MISSING}", depth: 1, source: "MISSING", unresolved: true },
    ]);
  });

  it("paints a reference inside a failed one one level deeper", () => {
    expect(spans(book, "{NAME|slice({MISSING};)}")).toEqual([
      { text: "{NAME|slice(", depth: 1, source: "NAME", unresolved: true },
      { text: "{MISSING}", depth: 2, source: "MISSING", unresolved: true },
      { text: ";)}", depth: 1, source: "NAME", unresolved: true },
    ]);
  });

  it("paints each argument of a failed call at its own level", () => {
    expect(spans(book, "{|IF(\n\t{COND};\n\t{A};\n\t{B}\n)}")).toEqual([
      { text: "{|IF(\n\t", depth: 1, unresolved: true },
      { text: "{COND}", depth: 2, source: "COND", unresolved: true },
      { text: ";\n\t", depth: 1, unresolved: true },
      { text: "{A}", depth: 2, source: "A", unresolved: true },
      { text: ";\n\t", depth: 1, unresolved: true },
      { text: "{B}", depth: 2, source: "B", unresolved: true },
      { text: "\n)}", depth: 1, unresolved: true },
    ]);
  });

  it("shows what a resolved reference inside a failed one resolved to", () => {
    expect(spans(book, "{|IF({MISSING};{NAME};x)}")).toEqual([
      { text: "{|IF(", depth: 1, unresolved: true },
      { text: "{MISSING}", depth: 2, source: "MISSING", unresolved: true },
      { text: ";", depth: 1, unresolved: true },
      { text: "api", depth: 2, source: "NAME" },
      { text: ";x)}", depth: 1, unresolved: true },
    ]);
  });

  it("shows what a chain produced before the operation that failed", () => {
    expect(spans(book, "{|calc(1 + 2)|round(a)}")).toEqual([
      { text: "{", depth: 1, unresolved: true },
      { text: "3", depth: 1, operations: "|calc(1 + 2)" },
      { text: "|round(a)}", depth: 1, unresolved: true },
    ]);
  });

  it("names the reference as the source of what its chain produced", () => {
    const loud = runbook({ VAR: "HI" });

    expect(spans(loud, "{VAR|snakecase|round(hi)}")).toEqual([
      { text: "{", depth: 1, source: "VAR", unresolved: true },
      { text: "hi", depth: 1, source: "VAR", operations: "|snakecase" },
      { text: "|round(hi)}", depth: 1, source: "VAR", unresolved: true },
    ]);
  });

  it("keeps an empty variable's broken chain as written, its key red one level in", () => {
    const empty = runbook({ NAME: "" });

    expect(spans(empty, "{NAME|uppercase|slice}")).toEqual([
      { text: "{", depth: 1, source: "NAME", unresolved: true },
      { text: "NAME", depth: 2, source: "NAME", unresolved: true },
      { text: "|uppercase|slice}", depth: 1, source: "NAME", unresolved: true },
    ]);
  });

  it("keeps a chain that emptied the value as written, its key green one level in", () => {
    expect(spans(book, "{NAME|slice(0;0)|round(a)}")).toEqual([
      { text: "{", depth: 1, source: "NAME", unresolved: true },
      { text: "NAME", depth: 2, source: "NAME" },
      {
        text: "|slice(0;0)|round(a)}",
        depth: 1,
        source: "NAME",
        unresolved: true,
      },
    ]);
  });

  it("shows a value an operation could not read as far as it resolved", () => {
    const holed = runbook({ NAME: "x{;param}" });

    expect(spans(holed, "{NAME|uppercase}")).toEqual([
      { text: "{", depth: 1, source: "NAME", unresolved: true },
      { text: "x", depth: 1, source: "NAME" },
      { text: "{;param}", depth: 2, source: "NAME;param", unresolved: true },
      { text: "|uppercase}", depth: 1, source: "NAME", unresolved: true },
    ]);
  });

  it("keeps the nesting of a branch the chain took before failing", () => {
    expect(spans(book, "{|IF(true;{NAME};x)|round(a)}")).toEqual([
      { text: "{", depth: 1, unresolved: true },
      { text: "api", depth: 2, source: "NAME" },
      { text: "|round(a)}", depth: 1, unresolved: true },
    ]);
  });

  it("paints a reference inside the failed operation one level deeper", () => {
    expect(spans(book, "{NAME|uppercase|slice({MISSING})}")).toEqual([
      { text: "{", depth: 1, source: "NAME", unresolved: true },
      { text: "API", depth: 1, source: "NAME", operations: "|uppercase" },
      { text: "|slice(", depth: 1, source: "NAME", unresolved: true },
      { text: "{MISSING}", depth: 2, source: "MISSING", unresolved: true },
      { text: ")}", depth: 1, source: "NAME", unresolved: true },
    ]);
  });

  it("leaves a blank inside a failed reference to whoever wrote it", () => {
    expect(spans(book, "{MISSING;x={;p}}")).toEqual([
      { text: "{MISSING;x=", depth: 1, source: "MISSING", unresolved: true },
      { text: "{;p}", depth: 1, unresolved: true },
      { text: "}", depth: 1, source: "MISSING", unresolved: true },
    ]);
  });

  it("keeps a reference written in a key as written", () => {
    expect(spans(book, "{{NAME}}")).toEqual([
      { text: "{{NAME}}", depth: 1, source: "{NAME}", unresolved: true },
    ]);
  });

  it("keeps counting into a reference nested inside a failed argument", () => {
    expect(spans(book, "{NAME|slice({MISSING|slice({DEEPER};)};)}")).toEqual([
      { text: "{NAME|slice(", depth: 1, source: "NAME", unresolved: true },
      {
        text: "{MISSING|slice(",
        depth: 2,
        source: "MISSING",
        unresolved: true,
      },
      { text: "{DEEPER}", depth: 3, source: "DEEPER", unresolved: true },
      { text: ";)}", depth: 2, source: "MISSING", unresolved: true },
      { text: ";)}", depth: 1, source: "NAME", unresolved: true },
    ]);
  });
});

describe("nesting through an IF branch", () => {
  const book = runbook({
    NAME: "api",
    SERVICE: "svc-{NAME}",
    ENV: "prod",
  });

  it("keeps the nesting of the branch it took", () => {
    expect(spans(book, "{|IF(true;{SERVICE};{NAME})}")).toEqual([
      { text: "svc-", depth: 2, source: "SERVICE" },
      { text: "api", depth: 3, source: "NAME" },
    ]);
  });

  it("keeps the nesting of the branch it did not skip", () => {
    expect(spans(book, "{|IF(false;{SERVICE};{NAME})}")).toEqual([
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("leaves a literal branch at the first level", () => {
    expect(spans(book, "{|IF(false;{SERVICE};plain)}")).toEqual([
      { text: "plain", depth: 1 },
    ]);
  });

  it("keeps a branch mixing literal text and a reference apart", () => {
    expect(spans(book, "{|IF(true;run {NAME};skip)}")).toEqual([
      { text: "run ", depth: 1 },
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("names the reference itself as the source of a literal branch", () => {
    expect(spans(book, "{ENV|IF(true;plain;no)}")).toEqual([
      { text: "plain", depth: 1, source: "ENV" },
    ]);
  });

  it("drops the whitespace the branch was spaced out with", () => {
    expect(spans(book, "{|IF(true; {NAME} ;no)}")).toEqual([
      { text: "api", depth: 2, source: "NAME" },
    ]);
  });

  it("gives an empty else branch no spans", () => {
    expect(spans(book, "{|IF(false;{NAME})}")).toEqual([]);
  });

  it("flattens a branch a later operation transformed", () => {
    expect(spans(book, "{|IF(true;{SERVICE};{NAME})|uppercase}")).toEqual([
      {
        text: "SVC-API",
        depth: 1,
        derivedFrom: [
          { path: keyChain("|IF", "SERVICE") },
          { path: keyChain("|IF", "SERVICE", "NAME") },
        ],
        operations: "|IF(true;{SERVICE};{NAME})|uppercase",
      },
    ]);
  });

  it("paints a reference the branch could not resolve on its own ramp", () => {
    expect(spans(book, "{|IF(true;{NAME} {MISSING};x)}")).toEqual([
      { text: "api", depth: 2, source: "NAME" },
      { text: " ", depth: 1 },
      { text: "{MISSING}", depth: 2, source: "MISSING", unresolved: true },
    ]);
  });

  it("names the variable behind a reference the branch broke", () => {
    expect(spans(book, "{|IF(true;{NAME|round};x)}")).toEqual([
      { text: "{NAME|round}", depth: 2, source: "NAME", unresolved: true },
    ]);
  });
});

describe("nesting an unresolved reference", () => {
  const book = runbook({
    BROKEN: "hi {MISSING}",
    SHELL: "find {} +",
    BLANK: "hi {;name}",
    PASSED: "{BLANK}",
    INNER: "{MISSING}",
    MID: "{INNER}",
    DEEP: "{MID}",
  });

  it("puts a reference a value could not resolve one level under it", () => {
    expect(spans(book, "{BROKEN}")).toEqual([
      { text: "hi ", depth: 1, source: "BROKEN" },
      { text: "{MISSING}", depth: 2, source: "MISSING", unresolved: true },
    ]);
  });

  it("keeps braces that spell no reference as the value's own text", () => {
    expect(spans(book, "{SHELL}")).toEqual([
      { text: "find {} +", depth: 1, source: "SHELL" },
    ]);
  });

  it("keeps the level a filled blank sits at", () => {
    expect(spans(book, "{BLANK;name=Ada}")).toEqual([
      { text: "hi ", depth: 1, source: "BLANK" },
      { text: "Ada", depth: 2, source: "BLANK;name" },
    ]);
  });

  it("names the blank's own variable when another value passed it along", () => {
    expect(spans(book, "{PASSED}")).toEqual([
      { text: "hi ", depth: 2, source: "BLANK" },
      { text: "{;name}", depth: 3, source: "BLANK;name", unresolved: true },
    ]);
  });

  it("clamps past the deepest level the palette colors", () => {
    expect(spans(book, "{DEEP}")).toEqual([
      { text: "{MISSING}", depth: 3, source: "MISSING", unresolved: true },
    ]);
  });
});

describe("source paths", () => {
  const book = runbook({
    NAME: "api",
    SERVICE: "svc-{NAME}",
    HOST: "{SERVICE}.example.com",
    DEEP: "a-{HOST}-z",
    LOUD: "{NAME|uppercase}",
    N: "x",
    D: "{;v}",
    X: "{;a}",
    T: "{;y}{;m}",
    TWICE: "{;y}{;y}",
    HALF: "cp {MISSING}",
    FOLDER: "~/{;name}",
    LOUD_FOLDER: "~/{;name|uppercase}",
    FULL: "{LOUD_FOLDER;name={HALF}}/src",
    SUM: "n {|calc(1 + 1)}",
    BAD: "n {|unk}",
    PICK: "{|IF(true;plain)}",
    HOLD_SUM: "{SUM}",
    HOLD_BAD: "{BAD}",
    HOLD_PICK: "{PICK}",
  });

  /** Each span's text and path. */
  function paths(command: string): [string, string[]][] {
    return allSpans(book, command).map((span) => [span.text, sourcePath(span)]);
  }

  it("names every variable a span came through", () => {
    expect(paths("{HOST}")).toEqual([
      ["svc-", ["HOST", "SERVICE"]],
      ["api", ["HOST", "SERVICE", "NAME"]],
      [".example.com", ["HOST"]],
    ]);
  });

  it("keeps the whole path past the deepest level the palette colors", () => {
    expect(paths("{DEEP}")[2]).toEqual([
      "api",
      ["DEEP", "HOST", "SERVICE", "NAME"],
    ]);
  });

  it("names a variable that an operation read inside another", () => {
    expect(paths("{LOUD}")).toEqual([["API", ["LOUD", "NAME"]]]);
  });

  it("leads to an unnamed reference through the key that holds it", () => {
    expect(paths("{HOLD_SUM}")).toEqual([
      ["n ", ["HOLD_SUM", "SUM"]],
      ["2", ["HOLD_SUM", "SUM", ""]],
    ]);
    expect(paths("{FOLDER;name={|calc(1 + 1)}}")[1]).toEqual([
      "2",
      ["FOLDER;name", ""],
    ]);
  });

  it("ends at the key that holds an unnamed reference with no operations to show", () => {
    expect(paths("{HOLD_BAD}")).toEqual([
      ["n ", ["HOLD_BAD", "BAD"]],
      ["{|unk}", ["HOLD_BAD", "BAD"]],
    ]);
    expect(paths("{HOLD_PICK}")).toEqual([["plain", ["HOLD_PICK", "PICK"]]]);
  });

  it("names a blank once, under its own key", () => {
    expect(paths("{D}")).toEqual([["{;v}", ["D;v"]]]);
  });

  it("keeps holes two fills placed side by side apart", () => {
    expect(paths("{T;y={D};m={D}}")).toEqual([
      ["{;v}", ["T;y", "D;v"]],
      ["{;v}", ["T;m", "D;v"]],
    ]);
  });

  it("goes through every blank a fill went through", () => {
    expect(paths("{T;y={X;a={D}};m={X;a={D}}}")).toEqual([
      ["{;v}", ["T;y", "X;a", "D;v"]],
      ["{;v}", ["T;m", "X;a", "D;v"]],
    ]);
  });

  it("joins what one fill placed twice", () => {
    expect(paths("{TWICE;y={D}}")).toEqual([["{;v}{;v}", ["TWICE;y", "D;v"]]]);
  });

  it("keeps text two fills placed side by side apart", () => {
    expect(paths("{T;y={N};m={N}}")).toEqual([
      ["x", ["T;y", "N"]],
      ["x", ["T;m", "N"]],
    ]);
  });

  it("keeps the path of a fill that holds a red reference", () => {
    expect(paths("{FOLDER;name={HALF}}")).toEqual([
      ["~/", ["FOLDER"]],
      ["cp ", ["FOLDER;name", "HALF"]],
      ["{MISSING}", ["FOLDER;name", "HALF", "MISSING"]],
    ]);
  });

  it("runs no blank operation over a fill that holds a red reference", () => {
    expect(paths("{FULL}")).toEqual([
      ["~/", ["FULL", "LOUD_FOLDER"]],
      ["{", ["FULL", "LOUD_FOLDER;name"]],
      ["cp ", ["FULL", "LOUD_FOLDER;name", "HALF"]],
      ["{MISSING}", ["FULL", "LOUD_FOLDER;name", "HALF", "MISSING"]],
      ["|uppercase}", ["FULL", "LOUD_FOLDER;name"]],
      ["/src", ["FULL"]],
    ]);
  });
});

describe("derived from", () => {
  const book = runbook({
    MISSING: "beta",
    PROJECT: "commandpad {MISSING}",
    REGION: "eu",
    HOLDER: "{MISSING} {REGION}",
    INNER: "x{PROJECT}",
    WRAP: "{MISSING}",
    LOUD: "{;name|uppercase}",
    QUIET: "{PROJECT|lowercase}",
    OUTER: "{QUIET}",
    SLOT: "<{;slot}>",
    FILLED: "{SLOT;slot={WRAP}}",
    FALLBACK: "<{;slot={WRAP}}>",
    SWAP: "{;name|replace(a;{REGION})}",
    YES: "true",
    CHOICE: "{|IF(true;{REGION};{MISSING})}",
    SIZE: "2",
    COUNT: "{|calc({SIZE} + 1)}",
  });

  function derived(command: string): readonly SpanOrigin[] | undefined {
    const [span, ...rest] = allSpans(book, command);
    expect(rest).toEqual([]);

    return span.derivedFrom;
  }

  function paths(...chains: string[][]): SpanOrigin[] {
    return chains.map((keys) => ({ path: keyChain(...keys) }));
  }

  it("names a key read inside another through it", () => {
    expect(derived("{LOUD;name={PROJECT}}")).toEqual(
      paths(["PROJECT"], ["PROJECT", "MISSING"]),
    );
  });

  it("tells a key read inside another from one beside it", () => {
    expect(derived("{LOUD;name={PROJECT}-{MISSING}}")).toEqual(
      paths(["PROJECT"], ["PROJECT", "MISSING"], ["MISSING"]),
    );
  });

  it("follows a key read inside another at any depth", () => {
    expect(derived("{LOUD;name={INNER}}")).toEqual(
      paths(["INNER"], ["INNER", "PROJECT"], ["INNER", "PROJECT", "MISSING"]),
    );
  });

  it("gives each key a key holds its own path", () => {
    expect(derived("{LOUD;name={HOLDER}}")).toEqual(
      paths(["HOLDER", "MISSING"], ["HOLDER"], ["HOLDER", "REGION"]),
    );
  });

  it("names a key that only passed another's text on", () => {
    expect(derived("{LOUD;name={WRAP}}")).toEqual(paths(["WRAP", "MISSING"]));
  });

  it("starts below the key the operation ran on", () => {
    expect(derived("{PROJECT|uppercase}")).toEqual(paths(["MISSING"]));
  });

  it("keeps what a fill was itself derived from under it", () => {
    expect(derived("{LOUD;name={PROJECT|lowercase}}")).toEqual([
      {
        path: "PROJECT",
        operations: "|lowercase",
        derivedFrom: paths(["MISSING"]),
      },
    ]);
  });

  it("keeps the operations a key inside ran, and what they read", () => {
    expect(derived("{OUTER|uppercase}")).toEqual([
      {
        path: keyChain("QUIET", "PROJECT"),
        operations: "|lowercase",
        derivedFrom: paths(["MISSING"]),
      },
    ]);
  });

  it("names the blank a fill came through", () => {
    expect(derived("{FILLED|uppercase}")).toEqual(
      paths(["SLOT"], ["SLOT;slot", "WRAP", "MISSING"]),
    );
  });

  it("names the blank a default came through", () => {
    expect(derived("{FALLBACK|uppercase}")).toEqual(
      paths(["FALLBACK;slot", "WRAP", "MISSING"]),
    );
  });

  it("tells a key an operation's argument read from one inside the value", () => {
    expect(derived("{HOLDER|replace(e;{INNER})}")).toEqual(
      paths(
        ["MISSING"],
        ["REGION"],
        ["HOLDER|replace", "INNER"],
        ["HOLDER|replace", "INNER", "PROJECT"],
        ["HOLDER|replace", "INNER", "PROJECT", "MISSING"],
      ),
    );
  });

  it("names the operation of a blank's chain whose argument read a key", () => {
    expect(derived("{SWAP;name=abc}")).toEqual(
      paths(["SWAP;name|replace", "REGION"]),
    );
  });

  it("leaves out the value an operation never read", () => {
    expect(derived("{PROJECT|calc(1 + 2)}")).toBeUndefined();
    expect(derived("{PROJECT|key}")).toBeUndefined();
    expect(derived("{PROJECT|uppercase|EQUALS({REGION};eu)}")).toEqual(
      paths(["PROJECT|EQUALS", "REGION"]),
    );
  });

  it("names an IF's condition and the branch it took, never the other", () => {
    expect(derived("{|IF({YES};{REGION};{MISSING})|uppercase}")).toEqual(
      paths(["|IF", "YES"], ["|IF", "REGION"]),
    );
  });

  it("names an unnamed reference by its operations", () => {
    expect(derived("{CHOICE|uppercase}")).toEqual(
      paths(["|IF(true;{REGION};{MISSING})", "REGION"]),
    );
    expect(derived("{COUNT|uppercase}")).toEqual([
      {
        path: "",
        operations: "|calc({SIZE} + 1)",
        derivedFrom: paths(["|calc", "SIZE"]),
      },
    ]);
  });

  it("names the reference and its IF a branch's text came through", () => {
    const [span] = allSpans(book, "{PROJECT|IF(true;{REGION};x)}");
    expect(sourcePath(span)).toEqual(["PROJECT|IF(true;{REGION};x)", "REGION"]);

    const [unnamed] = allSpans(book, "{|IF(true;{REGION};x)}");
    expect(sourcePath(unnamed)).toEqual(["|IF(true;{REGION};x)", "REGION"]);
  });

  it("keeps an unnamed reference a blank carried into an argument", () => {
    const carried = runbook({
      NAME: "abc",
      SWAP: "{NAME|replace(a;{;x})}",
    });

    for (const command of [
      "{NAME|replace(a;{|calc(1 + 1)})}",
      "{SWAP;x={|calc(1 + 1)}}",
    ]) {
      const [span] = allSpans(carried, command);
      expect(span.derivedFrom).toEqual([
        { path: keyChain("NAME|replace", ""), operations: "|calc(1 + 1)" },
      ]);
    }
  });

  it("leaves out an unnamed reference with nothing to name", () => {
    const literal = runbook({ PICK: "{|IF(true;plain)}" });
    const [span] = allSpans(literal, "{PICK|uppercase}");

    expect(span.derivedFrom).toBeUndefined();
  });

  it("masks what an unnamed reference wrote inside a secret", () => {
    const secrets = runbook({
      PIN: "{|calc(6 * 7)}",
      PASS: "{|IF(true;hunter2)}",
      URL: "{PIN}{PASS}",
      HOST: "abc",
      SWAP: "{HOST|replace(a;{;x})}",
    });
    const keys = new Set(["PIN", "PASS"]);

    for (const command of [
      "{URL}",
      "{URL|uppercase}",
      "{SWAP;x={PIN}}",
      "{SWAP;x={PASS}}",
    ]) {
      const shown = maskSpans(allSpans(secrets, command), keys);
      expect(shown.every((span) => span === null)).toBe(true);
    }
  });

  it("masks what anything at any depth derived from a secret", () => {
    for (const [command, secret] of [
      ["{OUTER|uppercase}", "MISSING"],
      ["{COUNT|uppercase}", "SIZE"],
      ["{REGION|replace(e;{FILLED})}", "MISSING"],
    ]) {
      expect(maskSpans(allSpans(book, command), new Set([secret]))).toEqual([
        null,
      ]);
    }
  });
});

describe("viaRunsThrough", () => {
  const chain = chainVia("A", "B") ?? "";

  it("holds for the chain and anything past it", () => {
    expect(viaRunsThrough(chain, chain)).toBe(true);
    expect(viaRunsThrough(chainVia(chain, "C"), chain)).toBe(true);
  });

  it("fails for a key that only starts like the chain's last one", () => {
    expect(viaRunsThrough(chainVia("A", "BC"), chain)).toBe(false);
    expect(viaRunsThrough("A", chain)).toBe(false);
    expect(viaRunsThrough(undefined, chain)).toBe(false);
  });
});
