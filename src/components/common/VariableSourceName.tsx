import { CssClass, SourceClass } from "@/common/constants/css";
import { ReferenceSurface } from "@/common/enums";
import { CallSyntax, VariableSyntax } from "@/common/variableSyntax";
import { useTranslation } from "@/i18n";
import { describeOperation } from "@/utils/operationSignature";
import {
  chainOperations,
  isConstantVariableKey,
  operationCall,
  scanReferences,
  sourceKey,
  sourceParam,
  splitReferenceBody,
} from "@/utils/resolution";
import { classNames } from "@/utils/string";
import { Fragment, memo, type ReactNode } from "react";

import "./VariableSourceName.css";

interface SeparatorProps {
  text: string;
  decorative?: boolean;
}

export function SourceSeparator({ text, decorative }: SeparatorProps) {
  return (
    <span className="variable-source-separator" aria-hidden={decorative}>
      {text}
    </span>
  );
}

/** A variable's name. */
export function SourceKey({ name }: { name: string }) {
  return (
    <span
      className={classNames(
        "variable-source-key",
        isConstantVariableKey(name) && CssClass.IS_CONSTANT,
      )}
    >
      {name}
    </span>
  );
}

/** Text as written, each reference in it told apart from the rest. */
function WrittenText({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let at = 0;

  const literal = (end: number) => {
    if (end > at) {
      parts.push(
        <span key={parts.length} className="variable-source-argument">
          {text.slice(at, end)}
        </span>,
      );
    }
  };

  for (const reference of scanReferences(text, ReferenceSurface.COMMAND)) {
    literal(reference.start);
    parts.push(<ReferenceName key={parts.length} body={reference.raw} />);
    at = reference.end;
  }

  literal(text.length);
  return parts;
}

function ActiveArgument({ text }: { text: string }) {
  const argument = text.trimStart();

  return (
    <>
      {text.slice(0, text.length - argument.length)}

      <mark className="active-argument">
        <WrittenText text={argument} />
      </mark>
    </>
  );
}

/** The blank it names, then the value it fills it with. */
function ParamName({ text }: { text: string }) {
  const at = text.indexOf(VariableSyntax.PARAM_ASSIGNMENT);
  if (at === -1) {
    return <span className={SourceClass.PARAM}>{text}</span>;
  }

  return (
    <>
      <span className={SourceClass.PARAM}>{text.slice(0, at)}</span>
      <SourceSeparator text={VariableSyntax.PARAM_ASSIGNMENT} />
      <WrittenText
        text={text.slice(at + VariableSyntax.PARAM_ASSIGNMENT.length)}
      />
    </>
  );
}

interface ReferenceProps {
  body: string;
  activeArgument?: number;
}

/** A reference as written, its parts told apart. */
export function ReferenceName({ body, activeArgument }: ReferenceProps) {
  const [key, ...chunks] = splitReferenceBody(body);

  return (
    <>
      <SourceSeparator text={VariableSyntax.BRACE_OPEN} />
      <SourceKey name={key.text} />

      {chunks.map(({ separator, text }, i) => (
        <Fragment key={i}>
          <SourceSeparator text={separator} />

          {separator === VariableSyntax.OPERATION_SEPARATOR ? (
            <OperationName text={text} activeArgument={activeArgument} />
          ) : (
            <ParamName text={text} />
          )}
        </Fragment>
      ))}

      <SourceSeparator text={VariableSyntax.BRACE_CLOSE} />
    </>
  );
}

interface OperationProps {
  text: string;
  activeArgument?: number;
}

/** One operation, its keyword told apart from its arguments. */
function OperationName({ text, activeArgument }: OperationProps) {
  const t = useTranslation();
  const call = operationCall(text);
  if (!call) {
    return <span className={SourceClass.OPERATION}>{text}</span>;
  }

  return (
    <span
      title={
        activeArgument === undefined
          ? describeOperation(call.keyword, t)
          : undefined
      }
    >
      {call.negation && (
        <span className="variable-source-negation">{call.negation}</span>
      )}

      <span className={SourceClass.OPERATION}>{call.keyword}</span>

      {call.args && (
        <>
          <SourceSeparator text={CallSyntax.ARGUMENT_OPEN} />

          {call.args.map((arg, i) => (
            <Fragment key={i}>
              {i > 0 && (
                <SourceSeparator text={CallSyntax.ARGUMENT_SEPARATOR} />
              )}

              {i === activeArgument ? (
                <ActiveArgument text={arg} />
              ) : (
                <WrittenText text={arg} />
              )}
            </Fragment>
          ))}

          <SourceSeparator text={CallSyntax.ARGUMENT_CLOSE} />
        </>
      )}
    </span>
  );
}

interface Props {
  source: string;
  operations?: string;
}

/**
 * A span's `source`, with a blank's name and the operations that produced it
 * told apart from the key.
 */
export const VariableSourceName = memo(function VariableSourceName({
  source,
  operations,
}: Props) {
  const param = sourceParam(source);

  return (
    <>
      <SourceKey name={sourceKey(source)} />

      {param !== undefined && (
        <>
          <SourceSeparator text={VariableSyntax.PARAM_SEPARATOR} />
          <span className={SourceClass.PARAM}>{param}</span>
        </>
      )}

      {operations &&
        chainOperations(operations).map((operation, i) => (
          <Fragment key={i}>
            <SourceSeparator text={VariableSyntax.OPERATION_SEPARATOR} />
            <OperationName text={operation} />
          </Fragment>
        ))}
    </>
  );
});
