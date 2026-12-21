import { ELLIPSIS, LibrarySearchConfig } from "@/common/config";
import { BlockType, NoteStyle, SearchTargetKind } from "@/common/enums";
import type { LibraryRunbook, RunbookContent } from "@/common/types";
import { describe, expect, it } from "vitest";

import {
  compileSearch,
  EMPTY_LIBRARY_SEARCH,
  findMatches,
  lineSnippet,
  matchFields,
  memoizedFieldMatcher,
  searchFields,
  searchLibrary,
  type LibrarySearch,
  type SearchPattern,
} from "./librarySearch";

function pattern(
  query: string,
  options: Partial<LibrarySearch> = {},
): SearchPattern {
  const compiled = compileSearch({
    ...EMPTY_LIBRARY_SEARCH,
    query,
    ...options,
  });

  if (!compiled || compiled instanceof SyntaxError) {
    throw new Error(`Not a search: ${query}`);
  }

  return compiled;
}

/** The matched parts of `text`. */
const found = (text: string, search: SearchPattern) =>
  findMatches(text, search, Infinity).map(({ start, end }) =>
    text.slice(start, end),
  );

function runbook(id: string): LibraryRunbook {
  return { id, label: id, filename: `${id}.json` };
}

const CONTENT_TARGET = {
  kind: SearchTargetKind.BLOCK,
  id: "t1",
  blockType: BlockType.NOTE,
};

const COMMAND = "ssh {USER}@{SERVER}\n  kubectl rollout restart deploy/api";

const CONTENT: RunbookContent = {
  blocks: [
    {
      id: "b1",
      type: BlockType.NOTE,
      text: "Deploy the api",
      style: NoteStyle.HEADING,
    },
    {
      id: "b2",
      type: BlockType.COMMAND,
      text: COMMAND,
      language: "shell",
    },
    { id: "b3", type: BlockType.DIVIDER },
    { id: "b4", type: BlockType.IMAGE, src: "data:image/png;base64,QUJD" },
  ],
  variables: [
    { id: "v1", key: "SERVER", value: "api.internal" },
    { id: "v2", key: "TOKEN", value: "api-secret", secret: true },
    { id: "v3", key: "ENV", value: "prod", options: ["prod", "staging"] },
  ],
  variableSections: [{ id: "s1", name: "Access", start: 1 }],
};

describe("compileSearch", () => {
  it("finds nothing for an empty query", () => {
    expect(compileSearch(EMPTY_LIBRARY_SEARCH)).toBeNull();
  });

  it("reports a regex that doesn't compile", () => {
    expect(
      compileSearch({ ...EMPTY_LIBRARY_SEARCH, query: "(", regex: true }),
    ).toBeInstanceOf(SyntaxError);
  });

  it("reads the query literally unless it is a regex", () => {
    expect(found("a.b axb", pattern("a.b"))).toEqual(["a.b"]);
    expect(found("a.b axb", pattern("a.b", { regex: true }))).toEqual([
      "a.b",
      "axb",
    ]);
  });

  it("ignores case unless asked", () => {
    expect(found("Deploy deploy", pattern("deploy"))).toEqual([
      "Deploy",
      "deploy",
    ]);
    expect(
      found("Deploy deploy", pattern("deploy", { matchCase: true })),
    ).toEqual(["deploy"]);
  });

  it("matches whole words only when asked", () => {
    const wholeWord = { wholeWord: true };
    expect(found("api apis my_api api-v2", pattern("api", wholeWord))).toEqual([
      "api",
      "api",
    ]);
    expect(found("deploy/api", pattern("/api", wholeWord))).toEqual(["/api"]);
  });

  it("anchors a regex to each line", () => {
    expect(found("one\ntwo", pattern("^\\w+$", { regex: true }))).toEqual([
      "one",
      "two",
    ]);
  });
});

describe("findMatches", () => {
  it("skips empty matches", () => {
    expect(found("ab", pattern("x*", { regex: true }))).toEqual([]);
  });

  it("stops at the limit", () => {
    expect(findMatches("aaaa", pattern("a"), 2)).toHaveLength(2);
  });
});

describe("searchFields", () => {
  it("reads blocks first, then variables and sections in their order", () => {
    expect(
      searchFields(CONTENT).map(({ target, text, label }) => [
        target.kind,
        target.id,
        text,
        label,
      ]),
    ).toEqual([
      [SearchTargetKind.BLOCK, "b1", "Deploy the api", undefined],
      [SearchTargetKind.BLOCK, "b2", COMMAND, undefined],
      [SearchTargetKind.VARIABLE, "v1", "SERVER", undefined],
      [SearchTargetKind.VARIABLE, "v1", "api.internal", "SERVER"],
      [SearchTargetKind.SECTION, "s1", "Access", undefined],
      [SearchTargetKind.VARIABLE, "v2", "TOKEN", undefined],
      [SearchTargetKind.VARIABLE, "v3", "ENV", undefined],
      [SearchTargetKind.VARIABLE, "v3", "prod", "ENV"],
      [SearchTargetKind.VARIABLE, "v3", "staging", "ENV"],
    ]);
  });
});

describe("lineSnippet", () => {
  it("drops the indentation", () => {
    expect(lineSnippet("    kubectl apply", [{ start: 4, end: 11 }])).toEqual({
      text: "kubectl apply",
      ranges: [{ start: 0, end: 7 }],
    });
  });

  it("cuts a long lead before the first match", () => {
    const { SNIPPET_LEAD } = LibrarySearchConfig;
    const lead = "x".repeat(SNIPPET_LEAD * 2);
    const { text, ranges } = lineSnippet(`${lead}match`, [
      { start: lead.length, end: lead.length + 5 },
    ]);

    expect(text).toBe(`${ELLIPSIS}${"x".repeat(SNIPPET_LEAD)}match`);
    expect(text.slice(ranges[0].start, ranges[0].end)).toBe("match");
  });

  it("drops matches past its end", () => {
    const { SNIPPET_MAX } = LibrarySearchConfig;
    const line = `a${"x".repeat(SNIPPET_MAX)}a`;
    const { ranges } = lineSnippet(line, [
      { start: 0, end: 1 },
      { start: line.length - 1, end: line.length },
    ]);

    expect(ranges).toEqual([{ start: 0, end: 1 }]);
  });
});

describe("searchLibrary", () => {
  const library = [
    {
      runbook: runbook("deploy"),
      folders: ["ops"],
      fields: searchFields(CONTENT),
    },
    {
      runbook: runbook("notes"),
      folders: [],
      fields: searchFields({
        blocks: [{ id: "n1", type: BlockType.NOTE, text: "nothing here" }],
        variables: [],
        variableSections: [],
      }),
    },
  ];

  it("groups the matching lines by runbook, never reading a secret", () => {
    const outcome = searchLibrary(library, pattern("api"));

    expect(outcome.count).toBe(3);
    expect(outcome.truncated).toBe(false);
    expect(outcome.runbooks.map(({ runbook }) => runbook.id)).toEqual([
      "deploy",
    ]);
    expect(
      outcome.runbooks[0].lines.map(({ target, text, label }) => [
        target.id,
        text,
        label,
      ]),
    ).toEqual([
      ["b1", "Deploy the api", undefined],
      ["b2", `${ELLIPSIS}rollout restart deploy/api`, undefined],
      ["v1", "api.internal", "SERVER"],
    ]);
  });

  it("puts every match on a line in one row", () => {
    const outcome = searchLibrary(library, pattern("deploy"));
    const [, line] = outcome.runbooks[0].lines;

    expect(outcome.count).toBe(2);
    expect(line.text.slice(line.ranges[0].start, line.ranges[0].end)).toBe(
      "deploy",
    );
  });

  it("stops at the limit", () => {
    const outcome = searchLibrary(library, pattern("e"), 3);

    expect(outcome.count).toBe(3);
    expect(outcome.truncated).toBe(true);
  });

  it("keys a line opening the text apart from the next one", () => {
    const fields = [{ target: CONTENT_TARGET, text: "\nnext" }];
    const search = pattern("\\n|next", { regex: true });
    const { lines } = matchFields(fields, search, Infinity);

    expect(lines.map(({ key, text }) => [key, text])).toEqual([
      ["t1:0:0", ""],
      ["t1:0:1", "next"],
    ]);
  });

  it("answers again from memory only while the answer stands", () => {
    const match = memoizedFieldMatcher();
    const search = pattern("e");
    const fields = library[0].fields;

    const full = match(fields, search, Infinity);
    expect(match(fields, search, full.count)).toBe(full);
    expect(match(fields, pattern("e"), full.count)).not.toBe(full);

    const cut = match(fields, search, 1);
    expect(cut.truncated).toBe(true);
    expect(match(fields, search, Infinity).count).toBe(full.count);
  });

  it("stops at the limit with a remembering matcher too", () => {
    const outcome = searchLibrary(
      library,
      pattern("e"),
      3,
      memoizedFieldMatcher(),
    );

    expect(outcome.count).toBe(3);
    expect(outcome.truncated).toBe(true);
  });
});
