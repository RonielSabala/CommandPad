import type { VariableSection } from "@/common/types";
import { describe, expect, it } from "vitest";

import { pinnedVariableSections } from "./variableSections";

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
