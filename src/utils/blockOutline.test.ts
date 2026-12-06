import { BlockType, NoteStyle } from "@/common/enums";
import type { Block } from "@/common/types";
import { describe, expect, it } from "vitest";

import {
  getBlockOutline,
  revealBlocks,
  sectionsHiding,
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

    expect([...outline.hidden]).toEqual(["a", "d", "b"]);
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

    expect([...outline.hidden]).toEqual(["a"]);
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

    expect([...outline.hidden]).toEqual(["a"]);
    expect(outline.sizes.get("S1")).toBe(1);
    expect(outline.sizes.get("H")).toBe(5);
  });

  it("leaves the dividers ending the runbook outside", () => {
    const blocks = [heading("H", true), command("a"), divider("d")];
    expect([...getBlockOutline(blocks).hidden]).toEqual(["a"]);
  });

  it("ends a heading's section at the next heading", () => {
    const blocks = [
      heading("H1", true),
      command("a"),
      heading("H2"),
      command("b"),
    ];
    const outline = getBlockOutline(blocks);

    expect([...outline.hidden]).toEqual(["a"]);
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

    expect([...outline.hidden]).toEqual(["S1", "a", "S2", "b"]);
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

    expect([...getBlockOutline(blocks).hidden]).toEqual(["a", "b"]);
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

  it("reads the folds it is given, for embeds", () => {
    const blocks = [heading("H"), command("a")];
    const outline = getBlockOutline(blocks, (block) => block.id === "H");

    expect([...outline.hidden]).toEqual(["a"]);
  });
});

describe("sectionsHiding", () => {
  it("lists only the folded sections around a block", () => {
    const blocks = [
      heading("H1", true),
      subheading("S1"),
      subheading("S2", true),
      command("a"),
      heading("H2", true),
      command("b"),
    ];

    expect([...sectionsHiding(blocks, ["a"])]).toEqual(["H1", "S2"]);
  });

  it("reads the folds it is given, for embeds", () => {
    const blocks = [heading("H", true), subheading("S"), command("a")];
    const hiding = sectionsHiding(blocks, ["a"], (block) => block.id === "S");

    expect([...hiding]).toEqual(["S"]);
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
    expect(withFoldedSections(blocks, ["c", "H"])).toEqual([
      "H",
      "a",
      "d1",
      "b",
      "c",
    ]);
  });

  it("carries nothing for an unfolded heading", () => {
    const blocks = [heading("H"), command("a")];
    expect(withFoldedSections(blocks, ["H"])).toEqual(["H"]);
  });
});
