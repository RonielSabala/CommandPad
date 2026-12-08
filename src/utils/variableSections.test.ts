import type { VariableSection } from "@/common/types";
import { describe, expect, it } from "vitest";

import {
  foldsVariableSections,
  hiddenVariableIds,
  pinnedVariableSections,
  toggleVariableSections,
} from "./variableSections";

function section(
  id: string,
  start: number,
  collapsed?: boolean,
): VariableSection {
  return { id, name: id, start, collapsed };
}

describe("pinnedVariableSections", () => {
  const pins = (sections: VariableSection[], total: number) =>
    pinnedVariableSections(sections, total).map(
      ({ section: { id }, count, start, end, meetsSection }) => [
        id,
        count,
        start,
        end,
        meetsSection,
      ],
    );

  it("spans each section's rows, after the variables outside any", () => {
    expect(pins([section("A", 2), section("B", 5)], 6)).toEqual([
      ["A", 3, 2, 6, true],
      ["B", 1, 6, 8, false],
    ]);
  });

  it("counts visible rows and skips folded and empty sections", () => {
    expect(
      pins(
        [
          section("folded", 0, true),
          section("A", 3),
          section("empty", 5),
          section("B", 5),
        ],
        7,
      ),
    ).toEqual([
      ["A", 2, 1, 4, true],
      ["B", 2, 5, 8, false],
    ]);
  });

  it("pins nothing without sections", () => {
    expect(pins([], 3)).toEqual([]);
  });
});

describe("toggleVariableSections", () => {
  const layout = (...variableSections: VariableSection[]) => ({
    variables: ["a", "b", "c"].map((id) => ({ id, key: id, value: "" })),
    variableSections,
  });

  const folded = (sections: VariableSection[]) =>
    sections.filter((each) => each.collapsed).map((each) => each.id);

  it("folds every section that holds a variable while any is open", () => {
    const before = layout(
      section("A", 1, true),
      section("B", 2),
      section("empty", 3),
    );
    const after = toggleVariableSections(before);

    expect(foldsVariableSections(before)).toBe(true);
    expect(folded(after)).toEqual(["A", "B"]);
    expect(after[0]).toBe(before.variableSections[0]);
    expect([...hiddenVariableIds(layout(...after))]).toEqual(["b", "c"]);
  });

  it("unfolds them once all are folded", () => {
    const before = layout(section("A", 1, true), section("empty", 3));

    expect(foldsVariableSections(before)).toBe(false);
    expect(folded(toggleVariableSections(before))).toEqual([]);
  });

  it("has nothing to toggle without sections that hold variables", () => {
    const before = layout(section("empty", 3));

    expect(foldsVariableSections(before)).toBeNull();
    expect(toggleVariableSections(before)).toBe(before.variableSections);
  });
});
