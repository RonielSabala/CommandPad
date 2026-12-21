import { BlockJsonField, JsonSchemaType } from "@/common/editorConfig";
import { BlockType } from "@/common/enums";
import type { Block } from "@/common/types";
import { generateId } from "@/utils/id";
import { isEnumValue, isObject } from "@/utils/typeGuards";

import { commandBlockDefinition } from "./command";
import { dividerBlockDefinition } from "./divider";
import { imageBlockDefinition } from "./image";
import { noteBlockDefinition } from "./note";
import { runbookBlockDefinition } from "./runbook";
import type {
  AnyBlockDefinition,
  AnyBlockFolding,
  BlockDefinitions,
  BlockMarkdownContext,
} from "./types";
export type {
  BlockDefinition,
  BlockDefinitions,
  BlockMarkdownContext
} from "./types";

const BLOCK_DEFINITIONS: BlockDefinitions = {
  [BlockType.COMMAND]: commandBlockDefinition,
  [BlockType.NOTE]: noteBlockDefinition,
  [BlockType.IMAGE]: imageBlockDefinition,
  [BlockType.DIVIDER]: dividerBlockDefinition,
  [BlockType.RUNBOOK]: runbookBlockDefinition,
};

export const BLOCK_TYPE_ORDER: readonly BlockType[] = [
  BlockType.COMMAND,
  BlockType.NOTE,
  BlockType.IMAGE,
  BlockType.RUNBOOK,
  BlockType.DIVIDER,
];

function definitionFor(block: Block): AnyBlockDefinition {
  return BLOCK_DEFINITIONS[block.type];
}

export function createBlock(type: BlockType): Block {
  return BLOCK_DEFINITIONS[type].create(generateId());
}

/** Coerce an untrusted block into a valid one. */
export function normalizeBlock(raw: unknown): Block | null {
  if (!isObject(raw) || !isEnumValue(BlockType, raw.type)) {
    return null;
  }

  const block = { ...raw, id: raw.id || generateId() } as Block;
  return definitionFor(block).normalize(block);
}

export function blockToJson(block: Block): Record<string, unknown> {
  const { id, ...rest } = block;
  const runtimeFields = definitionFor(block).runtimeFields ?? [];

  return Object.fromEntries(
    Object.entries(rest).filter(([field]) => !runtimeFields.includes(field)),
  );
}

export function blockToMarkdown(
  block: Block,
  context: BlockMarkdownContext,
): string | null {
  return definitionFor(block).toMarkdown(block, context);
}

export function getBlockSearchTexts(block: Block): string[] {
  return definitionFor(block).searchTexts(block);
}

export function getBlockCommandTexts(block: Block): string[] {
  return definitionFor(block).commandTexts?.get(block) ?? [];
}

export function mapBlockCommandTexts(
  block: Block,
  transform: (text: string) => string,
): Block {
  return definitionFor(block).commandTexts?.map(block, transform) ?? block;
}

function withFolding(
  folding: AnyBlockFolding | undefined,
  block: Block,
  folded: boolean,
): Block {
  return folding && folding.isFolded(block) !== folded
    ? folding.setFolded(block, folded)
    : block;
}

export function isBlockFoldable(block: Block): boolean {
  return definitionFor(block).folding !== undefined;
}

export function isBlockFolded(block: Block): boolean {
  return definitionFor(block).folding?.isFolded(block) ?? false;
}

export function setBlockFolded(block: Block, folded: boolean): Block {
  return withFolding(definitionFor(block).folding, block, folded);
}

export function getOutlineLevel(block: Block): number | null {
  return definitionFor(block).outline?.level(block) ?? null;
}

/** Whether the block stays outside a section it trails. */
export function isSectionSeparator(block: Block): boolean {
  return definitionFor(block).outline?.separator ?? false;
}

/** Whether the block opens a section it can fold. */
export function opensSection(block: Block): boolean {
  const outline = definitionFor(block).outline;
  return !!outline?.folding && outline.level(block) !== null;
}

export function isSectionFolded(block: Block): boolean {
  return definitionFor(block).outline?.folding?.isFolded(block) ?? false;
}

export function setSectionFolded(block: Block, folded: boolean): Block {
  return withFolding(definitionFor(block).outline?.folding, block, folded);
}

export function getBlockLabelText(block: Block): string | null {
  return definitionFor(block).getLabelText?.(block) ?? null;
}

export function getBlockJsonSchemas(): unknown[] {
  return BLOCK_TYPE_ORDER.map((type) => {
    const { properties, required = [] } = BLOCK_DEFINITIONS[type].jsonSchema;

    return {
      type: JsonSchemaType.OBJECT,
      properties: {
        [BlockJsonField.TYPE]: { const: type },
        ...properties,
      },
      required: [BlockJsonField.TYPE, ...required],
    };
  });
}
