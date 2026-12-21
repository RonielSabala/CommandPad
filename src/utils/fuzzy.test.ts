import { describe, expect, it } from "vitest";

import { fuzzyMatcher, rangesWithin } from "./fuzzy";

const fuzzyMatch = (query: string, text: string) => fuzzyMatcher(query)(text);

/** The matched parts of `text`. */
const matched = (query: string, text: string) => {
  const match = fuzzyMatch(query, text);
  return match && match.ranges.map(({ start, end }) => text.slice(start, end));
};

const score = (query: string, text: string) =>
  fuzzyMatch(query, text)?.score ?? -Infinity;

describe("fuzzyMatch", () => {
  it("matches the query's characters in order, ignoring case", () => {
    expect(matched("prs", "persistence")).toEqual(["p", "rs"]);
    expect(matched("DPL", "deploy")).toEqual(["d", "pl"]);
    expect(matched("np", "pen")).toBeNull();
    expect(matched("deploys", "deploy")).toBeNull();
  });

  it("matches anything with an empty query", () => {
    expect(fuzzyMatch("", "deploy")).toEqual({ score: 0, ranges: [] });
    expect(fuzzyMatch("  ", "")).toEqual({ score: 0, ranges: [] });
  });

  it("ignores the query's whitespace", () => {
    expect(matched("run check", "Run a check")).toEqual(["Run", "check"]);
  });

  it("prefers word starts and consecutive runs", () => {
    expect(matched("dep", "add deploy")).toEqual(["dep"]);
    expect(matched("op", "QuickOpenModal")).toEqual(["Op"]);
    expect(matched("qom", "QuickOpenModal")).toEqual(["Q", "O", "M"]);
    expect(matched("ops/dep", "~/ops/deploy")).toEqual(["ops/dep"]);
  });

  it("ranks closer matches higher", () => {
    expect(score("a", "A")).toBeGreaterThan(score("a", "Api keys"));
    expect(score("api", "Api keys")).toBeGreaterThan(score("api", "a pic"));
    expect(score("dep", "deploy")).toBeGreaterThan(score("dep", "add expo"));
    expect(score("rc", "Run check")).toBeGreaterThan(score("rc", "source"));
  });

  it("keeps indices on text whose case change alters its length", () => {
    expect(matched("x", "İx")).toEqual(["x"]);
  });
});

describe("rangesWithin", () => {
  it("keeps the parts inside the window, measured from its start", () => {
    const ranges = [
      { start: 0, end: 2 },
      { start: 3, end: 7 },
      { start: 9, end: 10 },
    ];

    expect(rangesWithin(ranges, 4, 9)).toEqual([{ start: 0, end: 3 }]);
    expect(rangesWithin(ranges, 0, 3)).toEqual([{ start: 0, end: 2 }]);
  });
});
