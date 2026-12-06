import {
  getOutlineLevel,
  isSectionFolded,
  isSectionSeparator,
  opensSection,
  setSectionFolded,
} from "@/blocks";
import type { Block } from "@/common/types";

export interface BlockOutline {
  /** The blocks a folded section hides. */
  hidden: ReadonlySet<string>;
  /** How many blocks each block that opens a section holds. */
  sizes: ReadonlyMap<string, number>;
}

interface OpenSection {
  id: string;
  level: number;
  folded: boolean;
}

type IsFolded = (block: Block) => boolean;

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

/** Walks the blocks in order, handing each one the sections it sits in. */
function walkSections(
  blocks: readonly Block[],
  isFolded: IsFolded,
  visit: (block: Block, open: readonly OpenSection[]) => void,
): void {
  const open: OpenSection[] = [];
  const levels = closingLevels(blocks);

  blocks.forEach((block, index) => {
    const level = levels[index];
    if (level !== null) {
      while (open.length > 0 && open[open.length - 1].level >= level) {
        open.pop();
      }
    }

    visit(block, open);

    if (level !== null && opensSection(block)) {
      open.push({ id: block.id, level, folded: isFolded(block) });
    }
  });
}

const OUTLINE_CACHE = new WeakMap<readonly Block[], BlockOutline>();

/** What each section holds and what folded ones hide. */
export function getBlockOutline(
  blocks: readonly Block[],
  isFolded?: IsFolded,
): BlockOutline {
  const cached = isFolded ? undefined : OUTLINE_CACHE.get(blocks);
  if (cached) {
    return cached;
  }

  const hidden = new Set<string>();
  const sizes = new Map<string, number>();

  walkSections(blocks, isFolded ?? isSectionFolded, (block, open) => {
    for (const section of open) {
      sizes.set(section.id, (sizes.get(section.id) ?? 0) + 1);
    }

    if (open.some((section) => section.folded)) {
      hidden.add(block.id);
    }

    if (opensSection(block)) {
      sizes.set(block.id, sizes.get(block.id) ?? 0);
    }
  });

  const outline = { hidden, sizes };
  if (!isFolded) {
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

/** The folded sections hiding one of `ids`. */
export function sectionsHiding(
  blocks: readonly Block[],
  ids: Iterable<string>,
  isFolded: IsFolded = isSectionFolded,
): Set<string> {
  const targets = new Set(ids);
  const hiding = new Set<string>();

  walkSections(blocks, isFolded, (block, open) => {
    if (!targets.has(block.id)) {
      return;
    }

    for (const section of open) {
      if (section.folded) {
        hiding.add(section.id);
      }
    }
  });

  return hiding;
}

/** Unfolds every section hiding one of `ids`. */
export function revealBlocks(blocks: Block[], ids: Iterable<string>): Block[] {
  const unfold = sectionsHiding(blocks, ids);
  return unfold.size === 0
    ? blocks
    : blocks.map((block) =>
        unfold.has(block.id) ? setSectionFolded(block, false) : block,
      );
}

/** `ids` each folded section among them carrying the blocks it hides. */
export function withFoldedSections(
  blocks: readonly Block[],
  ids: Iterable<string>,
): string[] {
  const picked = new Set(ids);
  const taken = new Set<string>();

  walkSections(blocks, isSectionFolded, (block, open) => {
    if (
      picked.has(block.id) ||
      open.some((section) => section.folded && taken.has(section.id))
    ) {
      taken.add(block.id);
    }
  });

  return [...taken];
}
