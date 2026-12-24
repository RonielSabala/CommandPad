import { OperationValue } from "@/common/enums";
import { RemoveSyntax } from "@/common/variableSyntax";
import { replaceOccurrences } from "@/utils/string";

import { defineCallOperation } from "./call";
import type { OperationDefinition } from "./types";

export const REMOVE_OPERATION: OperationDefinition = defineCallOperation({
  arity: RemoveSyntax.ARITY,
  signature: {
    accepts: OperationValue.TEXT,
    parameters: [{ type: OperationValue.TEXT }],
    returns: OperationValue.TEXT,
  },
  builders: {
    [RemoveSyntax.KEYWORD]: ([needle = ""]) =>
      needle ? (text) => replaceOccurrences(text, needle, "") : null,
  },
});
