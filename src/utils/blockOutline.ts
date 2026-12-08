import {
  getOutlineLevel,
  isSectionFolded,
  isSectionSeparator,
  opensSection,
  setSectionFolded,
} from "@/blocks";
import type { Block, PinnedPlace } from "@/common/types";

export interface BlockOutline {
  /** The blocks folded sections hide, each with the sections hiding it. */
  hidden: ReadonlyMap<string, readonly string[]>;
  /** How many blocks each block that opens a section holds. */
  sizes: ReadonlyMap<string, number>;
  /** How many sections each block is inside. */
  depths: ReadonlyMap<string, number>;
}

interface OpenSection {
  id: string;
  level: number;
  folded: boolean;
}

const END_LEVEL = Number.NEGATIVE_INFINITY;

/** The level each block closes sections at. */
function closingLevels(blocks: readonly Block[]): (number | null)[] {
  const levels = new Array<number | null>(blocks.length);
  let next: number | null = END_LEVEL;

  for (let index = blocks.length - 1; index >= 0; index--) {
    const block = blocks[index];
    next = isSectionSeparator(block) ? next : getOutlineLevel(block);
    levels[index] = next;
  }

  return levels;
}

function buildOutline(
  blocks: readonly Block[],
  isFolded: (block: Block) => boolean,
): BlockOutline {
  const hidden = new Map<string, string[]>();
  const sizes = new Map<string, number>();
  const depths = new Map<string, number>();

  const levels = closingLevels(blocks);
  const open: OpenSection[] = [];

  blocks.forEach((block, index) => {
    const level = levels[index];
    if (level !== null) {
      while (open.length > 0 && open[open.length - 1].level >= level) {
        open.pop();
      }
    }

    if (open.length > 0) {
      depths.set(block.id, open.length);
    }

    for (const { id, folded } of open) {
      sizes.set(id, (sizes.get(id) ?? 0) + 1);

      if (folded) {
        const hiding = hidden.get(block.id);
        if (hiding) {
          hiding.push(id);
        } else {
          hidden.set(block.id, [id]);
        }
      }
    }

    if (level !== null && opensSection(block)) {
      sizes.set(block.id, 0);
      open.push({ id: block.id, level, folded: isFolded(block) });
    }
  });

  return { hidden, sizes, depths };
}

const OUTLINE_CACHE = new WeakMap<readonly Block[], BlockOutline>();

/** What each section holds and what folded ones hide. */
export function getBlockOutline(
  blocks: readonly Block[],
  isFolded?: (block: Block) => boolean,
): BlockOutline {
  if (isFolded) {
    return buildOutline(blocks, isFolded);
  }

  let outline = OUTLINE_CACHE.get(blocks);
  if (!outline) {
    outline = buildOutline(blocks, isSectionFolded);
    OUTLINE_CACHE.set(blocks, outline);
  }

  return outline;
}

/** The blocks no folded section hides. */
export function visibleBlocks(
  blocks: readonly Block[],
  outline: BlockOutline,
): readonly Block[] {
  return outline.hidden.size === 0
    ? blocks
    : blocks.filter((block) => !outline.hidden.has(block.id));
}

/** How many sections `block` is inside. */
export function sectionDepth(outline: BlockOutline, block: Block): number {
  return outline.depths.get(block.id) ?? 0;
}

interface ShownSection {
  block: Block;
  depth: number;
  start: number;
  end: number;
}

/** The sections with something showing among `rows`, the visible blocks. */
function shownSections(
  rows: readonly Block[],
  outline: BlockOutline,
): ShownSection[] {
  const depths = rows.map((block) => sectionDepth(outline, block));

  return rows.flatMap((block, start) => {
    const depth = depths[start];
    let end = start + 1;

    while (end < rows.length && depths[end] > depth) {
      end++;
    }

    return end > start + 1 ? [{ block, depth, start, end }] : [];
  });
}

interface PinnedBlock extends PinnedPlace {
  block: Block;
}

/** Where each section's heading pins when only the innermost `count` do. */
export function pinnedSections(
  rows: readonly Block[],
  outline: BlockOutline,
  count: number,
): PinnedBlock[] {
  const sections = count > 0 ? shownSections(rows, outline) : [];

  const pins = sections.flatMap(({ block, depth, start, end }, index) => {
    const slot = Math.min(depth, count - 1);
    const spans: PinnedBlock[] = [];

    // The last heading to hold the place
    let holder = { block, start, end: start };
    const pinUntil = (until: number) => {
      if (holder.end < until) {
        spans.push({
          block,
          slot,
          start: holder.start,
          end: until,
          startId: holder.block.id,
          meetsSection: until < rows.length && opensSection(rows[until]),
        });
      }
    };

    for (
      let next = index + 1;
      next < sections.length && sections[next].start < end;
      next++
    ) {
      const inner = sections[next];
      if (inner.depth === depth + count) {
        pinUntil(inner.start);
        holder = inner;
      }
    }

    pinUntil(end);
    return spans;
  });

  // The upper slots come last
  return pins.sort((a, b) => b.slot - a.slot);
}

/** Unfolds every section hiding one of `ids`. */
export function revealBlocks(blocks: Block[], ids: readonly string[]): Block[] {
  const { hidden } = getBlockOutline(blocks);
  const unfold = new Set(ids.flatMap((id) => hidden.get(id) ?? []));

  return unfold.size === 0
    ? blocks
    : blocks.map((block) =>
        unfold.has(block.id) ? setSectionFolded(block, false) : block,
      );
}

/** Whether toggling `sections` folds them. */
function foldsSections(sections: readonly Block[]): boolean | null {
  return sections.length > 0 ? !sections.every(isSectionFolded) : null;
}

/** The sections inside `sectionId`'s that hold something to fold. */
function foldableSubsections(
  blocks: readonly Block[],
  sectionId: string,
): Block[] {
  const { sizes } = getBlockOutline(blocks);
  const size = sizes.get(sectionId);
  if (!size) {
    return [];
  }

  const start = blocks.findIndex((block) => block.id === sectionId) + 1;
  return blocks.slice(start, start + size).filter(({ id }) => sizes.get(id));
}

/** Whether toggling a section's subsections folds them. */
export function foldsSubsections(
  blocks: readonly Block[],
  sectionId: string,
): boolean | null {
  return foldsSections(foldableSubsections(blocks, sectionId));
}

/** Folds or unfolds a section's subsections, unfolding it to show them. */
export function toggleSubsections(blocks: Block[], sectionId: string): Block[] {
  const subsections = foldableSubsections(blocks, sectionId);
  const folded = foldsSections(subsections);

  if (folded === null) {
    return blocks;
  }

  const toggled = new Set(subsections);
  return blocks.map((block) => {
    if (block.id === sectionId) {
      return setSectionFolded(block, false);
    }

    return toggled.has(block) ? setSectionFolded(block, folded) : block;
  });
}

/** Whether toggling every heading folds them. */
export function foldsHeadings(blocks: readonly Block[]): boolean | null {
  const outline = getBlockOutline(blocks);
  return foldsSections(
    visibleBlocks(blocks, outline).filter(({ id }) => outline.sizes.get(id)),
  );
}

/** Folds every heading that holds a block, or unfolds them if all showing are. */
export function toggleHeadings(blocks: Block[]): Block[] {
  const folded = foldsHeadings(blocks);
  if (folded === null) {
    return blocks;
  }

  const { sizes } = getBlockOutline(blocks);
  return blocks.map((block) =>
    sizes.get(block.id) ? setSectionFolded(block, folded) : block,
  );
}

/** `blocks` after an edit, still showing `placed` and all that `previous` did. */
export function keepVisible(
  previous: readonly Block[],
  blocks: Block[],
  placed: readonly string[] = [],
): Block[] {
  const shown = visibleBlocks(previous, getBlockOutline(previous));
  return revealBlocks(blocks, [...shown.map((block) => block.id), ...placed]);
}

/** The blocks in `ids` and what the folded sections among them hide. */
export function withFoldedSections(
  blocks: readonly Block[],
  ids: Iterable<string>,
): Block[] {
  const picked = new Set(ids);
  const { hidden } = getBlockOutline(blocks);

  return blocks.filter(
    ({ id }) =>
      picked.has(id) || hidden.get(id)?.some((section) => picked.has(section)),
  );
}
