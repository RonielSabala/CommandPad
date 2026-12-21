import {
  BlockJsonField,
  CODE_LANGUAGE_ORDER,
  DEFAULT_COMMAND_LANGUAGE,
  isCodeLanguage,
  JsonSchemaType,
} from "@/common/editorConfig";
import { BlockType } from "@/common/enums";
import { MarkdownSyntax } from "@/common/markdownSyntax";
import { joinLines } from "@/utils/string";
import { isBoolean, isString } from "@/utils/typeGuards";
import type { BlockDefinition } from "./types";

export const commandBlockDefinition: BlockDefinition<typeof BlockType.COMMAND> =
  {
    type: BlockType.COMMAND,
    jsonSchema: {
      properties: {
        [BlockJsonField.TEXT]: { type: JsonSchemaType.STRING },
        [BlockJsonField.LANGUAGE]: { enum: [...CODE_LANGUAGE_ORDER] },
        [BlockJsonField.EDITOR_COLLAPSED]: { type: JsonSchemaType.BOOLEAN },
      },
      required: [BlockJsonField.TEXT],
    },

    create: (id) => ({
      id,
      type: BlockType.COMMAND,
      text: "",
      language: DEFAULT_COMMAND_LANGUAGE,
    }),

    normalize: (block) => ({
      ...block,
      text: isString(block.text) ? block.text : "",
      language: isCodeLanguage(block.language)
        ? block.language
        : DEFAULT_COMMAND_LANGUAGE,
      editorCollapsed: isBoolean(block.editorCollapsed)
        ? block.editorCollapsed
        : false,
    }),

    toMarkdown: (block, { resolve }) =>
      block.text
        ? joinLines([
            MarkdownSyntax.CODE_FENCE,
            resolve(block.text),
            MarkdownSyntax.CODE_FENCE_END,
          ])
        : null,

    searchTexts: (block) => [block.text],

    commandTexts: {
      get: (block) => [block.text],
      map: (block, transform) => {
        const text = transform(block.text);
        return text === block.text ? block : { ...block, text };
      },
    },

    folding: {
      isFolded: (block) => block.editorCollapsed === true,
      setFolded: (block, editorCollapsed) => ({ ...block, editorCollapsed }),
    },
  };
