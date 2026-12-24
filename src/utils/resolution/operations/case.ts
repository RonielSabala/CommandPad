import { OperationValue } from "@/common/enums";
import { CaseSyntax } from "@/common/variableSyntax";
import {
  capitalizeText,
  swapCase,
  toCamelCase,
  toKebabCase,
  toPascalCase,
  toSnakeCase,
  toTitleCase,
} from "@/utils/stringCase";

import {
  bareKeywords,
  type OperationDefinition,
  type OperationTransform,
} from "./types";

const CASE_TRANSFORMS: Record<string, OperationTransform | undefined> = {
  [CaseSyntax.SNAKE]: toSnakeCase,
  [CaseSyntax.KEBAB]: toKebabCase,
  [CaseSyntax.CAMEL]: toCamelCase,
  [CaseSyntax.PASCAL]: toPascalCase,
  [CaseSyntax.CAPITALIZE]: capitalizeText,
  [CaseSyntax.TITLE]: toTitleCase,
  [CaseSyntax.LOWER]: (text) => text.toLowerCase(),
  [CaseSyntax.UPPER]: (text) => text.toUpperCase(),
  [CaseSyntax.SWAP]: swapCase,
};

export const CASE_OPERATION: OperationDefinition = {
  keywords: bareKeywords(Object.keys(CASE_TRANSFORMS)),
  signature: {
    accepts: OperationValue.TEXT,
    parameters: [],
    returns: OperationValue.TEXT,
  },
  parse: (operation) => CASE_TRANSFORMS[operation.text.trim()] ?? null,
};
