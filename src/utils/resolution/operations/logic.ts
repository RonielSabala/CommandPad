import { OperationValue } from "@/common/enums";
import { LogicSyntax } from "@/common/variableSyntax";

import { readBooleans, writeBoolean } from "./boolean";
import { defineCallOperation, type CallBuilder } from "./call";
import type { OperationDefinition } from "./types";

type Combine = (values: boolean[]) => boolean;

function logicBuilder(combine: Combine): CallBuilder {
  return (args) => {
    if (args.length === 0) {
      return null;
    }

    const values = readBooleans(args);
    return values && (() => writeBoolean(combine(values)));
  };
}

export const LOGIC_OPERATION: OperationDefinition = defineCallOperation({
  arity: LogicSyntax.ARITY,
  negatable: true,
  signature: {
    accepts: null,
    parameters: [{ type: OperationValue.BOOLEAN, repeats: true }],
    returns: OperationValue.BOOLEAN,
  },
  builders: {
    [LogicSyntax.AND]: logicBuilder((values) => values.every(Boolean)),
    [LogicSyntax.OR]: logicBuilder((values) => values.some(Boolean)),
    [LogicSyntax.XOR]: logicBuilder((values) =>
      values.reduce((odd, value) => odd !== value, false),
    ),
  },
});

export const NOT_OPERATION: OperationDefinition = defineCallOperation({
  arity: LogicSyntax.NOT_ARITY,
  negatable: true,
  signature: {
    accepts: null,
    parameters: [{ type: OperationValue.BOOLEAN }],
    returns: OperationValue.BOOLEAN,
  },
  builders: {
    [LogicSyntax.NOT]: logicBuilder(([value]) => !value),
  },
});
