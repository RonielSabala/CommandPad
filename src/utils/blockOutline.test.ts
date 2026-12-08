import { BlockType, NoteStyle } from "@/common/enums";
import type { Block } from "@/common/types";
import { describe, expect, it } from "vitest";

import {
  foldsHeadings,
  foldsSubsections,
  getBlockOutline,
  keepVisible,
  pinnedSections,
  revealBlocks,
  toggleHeadings,
  toggleSubsections,
  visibleBlocks,
  withFoldedSections,
} from "./blockOutline";

function note(id: string, style: NoteStyle, collapsed?: boolean): Block {
  return { id, type: BlockType.NOTE, text: id, style, collapsed };
}

function heading(id: string, collapsed?: boolean): Block {
  return note(id, NoteStyle.HEADING, collapsed);
}

function subheading(id: string, collapsed?: boolean): Block {
  return note(id, NoteStyle.SUBHEADING, collapsed);
}

function body(id: string, collapsed?: boolean): Block {
  return note(id, NoteStyle.BODY, collapsed);
}

function command(id: string): Block {
  return { id, type: BlockType.COMMAND, text: id };
}

function divider(id: string): Block {
  return { id, type: BlockType.DIVIDER };
}

const ids = (blocks: readonly Block[]) => blocks.map((block) => block.id);

describe("getBlockOutline", () => {
  it("folds a heading past dividers inside its section", () => {
    const blocks = [
      heading("H", true),
      command("a"),
      divider("d"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden.keys()]).toEqual(["a", "d", "b"]);
    expect(outline.sizes.get("H")).toBe(3);
    expect(ids(visibleBlocks(blocks, outline))).toEqual(["H"]);
  });

  it("leaves the dividers right before the next heading outside", () => {
    const blocks = [
      heading("H1", true),
      command("a"),
      divider("d1"),
      divider("d2"),
      heading("H2"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden.keys()]).toEqual(["a"]);
    expect(outline.sizes.get("H1")).toBe(1);
    expect(ids(visibleBlocks(blocks, outline))).toEqual([
      "H1",
      "d1",
      "d2",
      "H2",
      "b",
    ]);
  });

  it("keeps a divider before a subheading in the heading's section", () => {
    const blocks = [
      heading("H"),
      subheading("S1", true),
      command("a"),
      divider("d"),
      subheading("S2"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden.keys()]).toEqual(["a"]);
    expect(outline.sizes.get("S1")).toBe(1);
    expect(outline.sizes.get("H")).toBe(5);
  });

  it("leaves the dividers ending the runbook outside", () => {
    const blocks = [heading("H", true), command("a"), divider("d")];
    expect([...getBlockOutline(blocks).hidden.keys()]).toEqual(["a"]);
  });

  it("ends a heading's section at the next heading", () => {
    const blocks = [
      heading("H1", true),
      command("a"),
      heading("H2"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden.keys()]).toEqual(["a"]);
    expect(outline.sizes.get("H1")).toBe(1);
    expect(outline.sizes.get("H2")).toBe(1);
  });

  it("keeps subheadings inside their heading's section", () => {
    const blocks = [
      heading("H", true),
      subheading("S1"),
      command("a"),
      subheading("S2"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden.keys()]).toEqual(["S1", "a", "S2", "b"]);
    expect(outline.sizes.get("H")).toBe(4);
    expect(outline.sizes.get("S1")).toBe(1);
  });

  it("ends a subheading's section at the next subheading or heading", () => {
    const blocks = [
      subheading("S1", true),
      command("a"),
      subheading("S2", true),
      command("b"),
      heading("H"),
      command("c"),
    ];

    expect([...getBlockOutline(blocks).hidden.keys()]).toEqual(["a", "b"]);
  });

  it("never lets body notes open a section", () => {
    const blocks = [body("n", true), command("a")];
    const outline = getBlockOutline(blocks);

    expect(outline.hidden.size).toBe(0);
    expect(outline.sizes.has("n")).toBe(false);
  });

  it("sizes an empty section as zero", () => {
    const blocks = [heading("H", true), divider("d")];
    expect(getBlockOutline(blocks).sizes.get("H")).toBe(0);
  });

  it("lists only the folded sections around a hidden block", () => {
    const blocks = [
      heading("H1", true),
      subheading("S1"),
      subheading("S2", true),
      command("a"),
      heading("H2", true),
      command("b"),
    ];

    expect(getBlockOutline(blocks).hidden.get("a")).toEqual(["H1", "S2"]);
  });

  it("reads the folds it is given, for embeds", () => {
    const blocks = [heading("H"), command("a")];
    const outline = getBlockOutline(blocks, (block) => block.id === "H");

    expect([...outline.hidden.keys()]).toEqual(["a"]);
  });
});

describe("revealBlocks", () => {
  it("unfolds every section hiding a block", () => {
    const blocks = [heading("H", true), subheading("S", true), command("a")];
    const revealed = revealBlocks(blocks, ["a"]);

    expect(getBlockOutline(revealed).hidden.size).toBe(0);
  });

  it("leaves the blocks alone when nothing hides them", () => {
    const blocks = [
      heading("H1", true),
      command("a"),
      heading("H2"),
      command("b"),
    ];
    expect(revealBlocks(blocks, ["b", "H1"])).toBe(blocks);
  });
});

describe("toggleSubsections", () => {
  const runbook = (headingFolded: boolean, first: boolean, second: boolean) => [
    heading("H", headingFolded),
    command("a"),
    subheading("S1", first),
    command("b"),
    subheading("S2", second),
    command("c"),
    subheading("empty"),
    heading("H2"),
    subheading("S3"),
    command("d"),
  ];
  const folded = (blocks: Block[]) =>
    ids(blocks.filter((block) => "collapsed" in block && block.collapsed));

  it("folds them all while any is open, only under that heading", () => {
    const blocks = runbook(false, true, false);

    expect(foldsSubsections(blocks, "H")).toBe(true);
    expect(folded(toggleSubsections(blocks, "H"))).toEqual(["S1", "S2"]);
  });

  it("unfolds them once all are folded", () => {
    const blocks = runbook(false, true, true);

    expect(foldsSubsections(blocks, "H")).toBe(false);
    expect(folded(toggleSubsections(blocks, "H"))).toEqual([]);
  });

  it("unfolds the heading to show them", () => {
    expect(folded(toggleSubsections(runbook(true, false, false), "H"))).toEqual(
      ["S1", "S2"],
    );
  });

  it("has nothing to toggle without subheadings that hold blocks", () => {
    const blocks = [heading("H"), command("a"), subheading("empty")];

    expect(foldsSubsections(blocks, "H")).toBeNull();
    expect(foldsSubsections(blocks, "empty")).toBeNull();
    expect(foldsSubsections(blocks, "a")).toBeNull();
    expect(toggleSubsections(blocks, "H")).toBe(blocks);
  });
});

describe("toggleHeadings", () => {
  const runbook = (headingFolded: boolean, subheadingFolded: boolean) => [
    heading("H", headingFolded),
    command("a"),
    subheading("S", subheadingFolded),
    command("b"),
    heading("empty"),
  ];
  const folded = (blocks: Block[]) =>
    ids(blocks.filter((block) => "collapsed" in block && block.collapsed));

  it("folds every heading and subheading that holds blocks", () => {
    expect(folded(toggleHeadings(runbook(false, true)))).toEqual(["H", "S"]);
  });

  it("unfolds them all once every heading showing is folded", () => {
    const blocks = runbook(true, false);

    expect(foldsHeadings(blocks)).toBe(false);
    expect(folded(toggleHeadings(blocks))).toEqual([]);
    expect(folded(toggleHeadings(runbook(true, true)))).toEqual([]);
  });

  it("has nothing to toggle without headings that hold blocks", () => {
    const blocks = [command("a"), heading("empty")];

    expect(foldsHeadings(blocks)).toBeNull();
    expect(toggleHeadings(blocks)).toBe(blocks);
  });
});

describe("keepVisible", () => {
  const blocks = [
    heading("H1", true),
    command("a"),
    heading("H2"),
    command("b"),
  ];
  const shownAfter = (edited: Block[], placed?: string[]) => {
    const kept = keepVisible(blocks, edited, placed);
    return ids(visibleBlocks(kept, getBlockOutline(kept)));
  };

  it("unfolds a section that takes in a block that was showing", () => {
    expect(shownAfter(blocks.filter((block) => block.id !== "H2"))).toEqual([
      "H1",
      "a",
      "b",
    ]);
    expect(
      shownAfter(
        blocks.map((block) => (block.id === "H2" ? subheading("H2") : block)),
      ),
    ).toEqual(["H1", "a", "H2", "b"]);
  });

  it("unfolds a section a block is placed in", () => {
    const edited = [blocks[0], command("new"), ...blocks.slice(1)];

    expect(shownAfter(edited, ["new"])).toEqual(["H1", "new", "a", "H2", "b"]);
  });

  it("leaves the blocks alone when only hidden ones stay hidden", () => {
    const edited = blocks.filter((block) => block.id !== "b");
    expect(keepVisible(blocks, edited)).toBe(edited);
  });
});

describe("withFoldedSections", () => {
  it("carries what a folded heading hides", () => {
    const blocks = [
      heading("H", true),
      command("a"),
      divider("d1"),
      command("b"),
      divider("d2"),
      heading("H2"),
      command("c"),
    ];
    expect(ids(withFoldedSections(blocks, ["c", "H"]))).toEqual([
      "H",
      "a",
      "d1",
      "b",
      "c",
    ]);
  });

  it("carries nothing for an unfolded heading", () => {
    const blocks = [heading("H"), command("a")];
    expect(ids(withFoldedSections(blocks, ["H"]))).toEqual(["H"]);
  });
});

describe("pinnedSections", () => {
  const pins = (blocks: Block[], count: number) => {
    const outline = getBlockOutline(blocks);
    return pinnedSections(visibleBlocks(blocks, outline), outline, count);
  };

  const spans = (blocks: Block[], count = 2) =>
    pins(blocks, count).map(({ block, slot, start, end }) => [
      block.id,
      slot,
      start,
      end,
    ]);

  it("spans nested sections and leaves out a trailing divider", () => {
    expect(
      spans([
        body("intro"),
        heading("H"),
        command("a"),
        subheading("S"),
        command("b"),
        divider("d"),
        heading("H2"),
        command("c"),
      ]),
    ).toEqual([
      ["S", 1, 3, 5],
      ["H", 0, 1, 5],
      ["H2", 0, 6, 8],
    ]);
  });

  it("counts visible rows and skips folded and empty sections", () => {
    expect(
      spans([
        heading("H"),
        subheading("S", true),
        command("a"),
        command("b"),
        subheading("S2"),
        command("c"),
        heading("F", true),
        command("d"),
        heading("E"),
      ]),
    ).toEqual([
      ["S2", 1, 2, 4],
      ["H", 0, 0, 4],
    ]);
  });

  it("gives the only place to the innermost heading", () => {
    const blocks = [
      heading("H"),
      command("a"),
      subheading("S"),
      command("b"),
      subheading("S2"),
      command("c"),
      subheading("F", true),
      command("d"),
      heading("H2"),
      command("e"),
    ];

    expect(spans(blocks, 1)).toEqual([
      ["H", 0, 0, 2],
      ["H", 0, 4, 7],
      ["S", 0, 2, 4],
      ["S2", 0, 4, 6],
      ["H2", 0, 7, 9],
    ]);
    expect(pins(blocks, 1)[1].startId).toBe("S2");
  });

  it("knows which spans end at a heading", () => {
    const blocks = [
      heading("H"),
      command("a"),
      subheading("S"),
      command("b"),
      divider("d"),
      subheading("S2"),
      command("c"),
    ];

    expect(
      pins(blocks, 1).map(({ block, end, meetsSection }) => [
        block.id,
        end,
        meetsSection,
      ]),
    ).toEqual([
      ["H", 2, true],
      ["H", 5, true],
      ["S", 4, false],
      ["S2", 7, false],
    ]);
  });

  it("pins nothing when none may", () => {
    expect(spans([heading("H"), command("a")], 0)).toEqual([]);
  });
});
