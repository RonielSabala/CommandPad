import type { BlockType } from "@/common/enums";
import type { Block, BlockOfType, RunbookBlock } from "@/common/types";

export interface BlockJsonSchema {
  properties: Record<string, unknown>;
  required?: string[];
}

export interface BlockDefinition<T extends BlockType = BlockType> {
  type: T;
  jsonSchema: BlockJsonSchema;
  runtimeFields?: readonly string[];

  create(id: string): BlockOfType<T>;

  /** Coerce a block that came from storage or an import into a valid one. */
  normalize(block: BlockOfType<T>): BlockOfType<T> | null;

  toMarkdown(
    block: BlockOfType<T>,
    context: BlockMarkdownContext,
  ): string | null;

  commandTexts?: BlockCommandTexts<T>;
  folding?: BlockFolding<T>;
  outline?: BlockOutline<T>;
  getLabelText?(block: BlockOfType<T>): string | null;
}

export interface BlockOutline<T extends BlockType> {
  /** The block's `OutlineLevel`. */
  level(block: BlockOfType<T>): number | null;
  separator?: boolean;
  folding?: BlockFolding<T>;
}

export interface BlockMarkdownContext {
  /** Resolve variable references in command-grammar text. */
  resolve(text: string): string;
  /** The embedded runbook's own markdown. */
  embedded(block: RunbookBlock): string | null;
}

export interface BlockCommandTexts<T extends BlockType> {
  get(block: BlockOfType<T>): string[];
  map(
    block: BlockOfType<T>,
    transform: (text: string) => string,
  ): BlockOfType<T>;
}

export interface BlockFolding<T extends BlockType> {
  isFolded(block: BlockOfType<T>): boolean;
  setFolded(block: BlockOfType<T>, folded: boolean): BlockOfType<T>;
}

export type BlockDefinitions = {
  [T in BlockType]: BlockDefinition<T>;
};

export interface AnyBlockDefinition {
  type: BlockType;
  runtimeFields?: readonly string[];
  create(id: string): Block;
  normalize(block: Block): Block | null;
  toMarkdown(block: Block, context: BlockMarkdownContext): string | null;
  commandTexts?: {
    get(block: Block): string[];
    map(block: Block, transform: (text: string) => string): Block;
  };
  folding?: {
    isFolded(block: Block): boolean;
    setFolded(block: Block, folded: boolean): Block;
  };
  outline?: {
    level(block: Block): number | null;
    separator?: boolean;
    folding?: {
      isFolded(block: Block): boolean;
      setFolded(block: Block, folded: boolean): Block;
    };
  };
  getLabelText?(block: Block): string | null;
}
