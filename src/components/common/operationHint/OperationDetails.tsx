import { SignatureText } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { Anchor } from "@/common/constants/dom";
import { AppRoute } from "@/common/constants/routes";
import { OperationHintConfig } from "@/common/editorConfig";
import { FramedSection } from "@/components/common/FramedSection";
import { ReferenceName } from "@/components/common/VariableSourceName";
import { useTranslation } from "@/i18n";
import type {
  OperationDetails as Details,
  OperationExample,
} from "@/utils/operationHelp";
import {
  signatureLines,
  signatureParameters,
  signatureText,
  type SignaturePart,
} from "@/utils/operationSignature";
import { classNames } from "@/utils/string";
import type { CSSProperties, ReactNode } from "react";
import { Link } from "react-router-dom";

import "./OperationDetails.css";

interface SignatureProps {
  parts: readonly SignaturePart[];
  /** The parameter to mark. */
  active?: number;
}

function Signature({ parts, active }: SignatureProps) {
  return parts.map(({ text, token, parameter }, i) => (
    <span
      key={i}
      className={classNames(
        token,
        parameter !== undefined && parameter === active && "is-active",
      )}
    >
      {text}
    </span>
  ));
}

interface OperationSignatureProps {
  lines: readonly SignaturePart[][];
  active?: number;
}

/** A signature on one line, or on all of `lines` when it doesn't fit. */
function OperationSignature({ lines, active }: OperationSignatureProps) {
  const { length } = signatureText(lines.flat());

  return (
    <div
      className="operation-hint-signature"
      style={{ [OperationHintConfig.LENGTH_PROPERTY]: length } as CSSProperties}
    >
      {lines.map((parts, i) => (
        <div key={i}>
          <Signature parts={parts} active={active} />
        </div>
      ))}
    </div>
  );
}

interface HeaderProps {
  keyword: string;
  details: Details;
  /** The parameter to mark. */
  active?: number;
  children?: ReactNode;
}

/** An operation's signature. */
export function OperationHeader({
  keyword,
  details,
  active,
  children,
}: HeaderProps) {
  const t = useTranslation();

  return (
    <div className="operation-hint-header">
      <OperationSignature
        lines={signatureLines(keyword, details.signature, t)}
        active={active}
      />

      {children}
    </div>
  );
}

interface ExampleProps {
  example: OperationExample;
  argument?: number;
}

function Example({ example, argument }: ExampleProps) {
  const { variable, body, result } = example;

  return (
    <div className="operation-hint-example">
      {variable && (
        <span className="operation-hint-variable">
          {variable.key} {SignatureText.ASSIGN} {variable.value}
        </span>
      )}

      <span>
        <ReferenceName body={body} activeArgument={argument} />{" "}
        <span className="operation-hint-arrow">{SignatureText.RETURNS}</span>{" "}
        <span className="operation-hint-result">{result}</span>
      </span>
    </div>
  );
}

interface DetailsProps {
  keyword: string;
  details: Details;
  /** The argument being written, and the parameter it fills. */
  argument?: number;
  parameter?: number;
}

/** What an operation does, with an example and its parameters. */
export function OperationDetails({
  keyword,
  details,
  argument,
  parameter,
}: DetailsProps) {
  const t = useTranslation();
  const { operations } = t;

  return (
    <div className="operation-hint-body">
      <h3>{operations.description}</h3>
      <div>{details.description}</div>

      <h3>{operations.example}</h3>
      <Example example={details.example} argument={argument} />

      <FramedSection>
        <table>
          <tbody>
            {signatureParameters(details.signature, t).map((parts, i) => (
              <tr
                key={i}
                className={classNames(
                  CssClass.FRAMED_ROW,
                  i === parameter && "is-active",
                )}
              >
                <th scope="row">
                  <Signature parts={parts} />
                </th>

                <td>{details.arguments[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </FramedSection>

      <Link
        className={CssClass.TOOLTIP_LINK}
        to={{ pathname: AppRoute.DOCS, hash: details.section }}
        target={Anchor.TARGET_BLANK}
        tabIndex={-1}
      >
        {operations.moreAbout(keyword)}
      </Link>
    </div>
  );
}
