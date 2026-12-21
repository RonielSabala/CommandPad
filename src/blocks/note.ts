import { OutlineLevel } from "@/common/config";
import { BlockJsonField, JsonSchemaType } from "@/common/editorConfig";
import { BlockType, NoteStyle } from "@/common/enums";
import { MarkdownSyntax } from "@/common/markdownSyntax";
import type { NoteBlock } from "@/common/types";
import { isEnumValue, isString } from "@/utils/typeGuards";
import type { BlockDefinition } from "./types";

const MARKDOWN_PREFIX: Record<NoteStyle, string> = {
  [NoteStyle.HEADING]: `${MarkdownSyntax.HEADING} `,
  [NoteStyle.SUBHEADING]: `${MarkdownSyntax.SUBHEADING} `,
  [NoteStyle.BODY]: "",
};

const OUTLINE_LEVEL: Record<NoteStyle, number | null> = {
  [NoteStyle.HEADING]: OutlineLevel.HEADING,
  [NoteStyle.SUBHEADING]: OutlineLevel.SUBHEADING,
  [NoteStyle.BODY]: null,
};

function outlineLevel(block: NoteBlock): number | null {
  return OUTLINE_LEVEL[block.style ?? NoteStyle.BODY];
}

/** The note with its section folded or not. */
function withFolded(block: NoteBlock, folded: boolean): NoteBlock {
  const { collapsed, ...rest } = block;
  return folded && outlineLevel(block) !== null
    ? { ...rest, collapsed: true }
    : rest;
}

export const noteBlockDefinition: BlockDefinition<typeof BlockType.NOTE> = {
  type: BlockType.NOTE,
  jsonSchema: {
    properties: {
      [BlockJsonField.TEXT]: { type: JsonSchemaType.STRING },
      [BlockJsonField.STYLE]: { enum: Object.values(NoteStyle) },
      [BlockJsonField.COLLAPSED]: { type: JsonSchemaType.BOOLEAN },
    },
    required: [BlockJsonField.TEXT],
  },

  create: (id) => ({
    id,
    type: BlockType.NOTE,
    text: "",
    style: NoteStyle.BODY,
  }),

  normalize: (block) =>
    withFolded(
      {
        ...block,
        text: isString(block.text) ? block.text : "",
        style: isEnumValue(NoteStyle, block.style)
          ? block.style
          : NoteStyle.BODY,
      },
      block.collapsed === true,
    ),

  toMarkdown: (block) =>
    `${MARKDOWN_PREFIX[block.style ?? NoteStyle.BODY]}${block.text}`,

  searchTexts: (block) => [block.text],

  outline: {
    level: outlineLevel,
    folding: {
      isFolded: (block) => block.collapsed === true,
      setFolded: withFolded,
    },
  },

  getLabelText: (block) => block.text,
};
