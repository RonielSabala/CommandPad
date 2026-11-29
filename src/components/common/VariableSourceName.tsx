import { VariableSyntax } from "@/common/variableSyntax";
import { chainOperations, sourceKey, sourceParam } from "@/utils/resolution";
import { Fragment } from "react";

import "./VariableSourceName.css";

interface Props {
  source: string;
  operations?: string;
}

/**
 * A span's `source`, with a blank's name and the operations that produced it
 * told apart from the key.
 */
export function VariableSourceName({ source, operations }: Props) {
  const param = sourceParam(source);

  return (
    <>
      {param === undefined ? (
        source
      ) : (
        <>
          {sourceKey(source)}

          <span className="variable-source-separator">
            {VariableSyntax.PARAM_SEPARATOR}
          </span>
          <span className="variable-source-param">{param}</span>
        </>
      )}

      {operations &&
        chainOperations(operations).map((operation, i) => (
          <Fragment key={i}>
            <span className="variable-source-separator">
              {VariableSyntax.OPERATION_SEPARATOR}
            </span>
            <span className="variable-source-operation">{operation}</span>
          </Fragment>
        ))}
    </>
  );
}
