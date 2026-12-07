import {
  getOutlineLevel,
  isSectionFolded,
  isSectionSeparator,
  opensSection,
  setSectionFolded,
} from "@/blocks";
import type { Block } from "@/common/types";

export interface BlockOutline {
  /** The blocks folded sections hide, each with the sections hiding it. */
  hidden: ReadonlyMap<string, readonly string[]>;
  /** How many blocks each block that opens a section holds. */
  sizes: ReadonlyMap<string, number>;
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

  const levels = closingLevels(blocks);
  const open: OpenSection[] = [];

  blocks.forEach((block, index) => {
    const level = levels[index];
    if (level !== null) {
      while (open.length > 0 && open[open.length - 1].level >= level) {
        open.pop();
      }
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

  return { hidden, sizes };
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
