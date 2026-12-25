import { SignatureText } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { Anchor, ButtonType } from "@/common/constants/dom";
import { AppRoute } from "@/common/constants/routes";
import { OperationHintConfig } from "@/common/editorConfig";
import { FramedSection } from "@/components/common/FramedSection";
import { ReferenceName } from "@/components/common/VariableSourceName";
import { tooltip } from "@/components/common/tooltip/tooltip";
import { useTranslation } from "@/i18n";
import type { OperationHint as Hint } from "@/monaco/operationHint";
import { useStore, useStoreActions } from "@/store/store";
import {
  operationDetails,
  type OperationDetails,
  type OperationExample,
} from "@/utils/operationHelp";
import {
  activeParameter,
  signatureLines,
  signatureParameters,
  signatureText,
  type SignaturePart,
} from "@/utils/operationSignature";
import { classNames } from "@/utils/string";
import { useLayoutEffect, type CSSProperties, type MouseEvent } from "react";
import { ChevronDown, ChevronUp, XLg } from "react-bootstrap-icons";
import { Link } from "react-router-dom";

import "./OperationHint.css";

const keepFocus = (event: MouseEvent) => event.preventDefault();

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

interface SplitSignatureProps {
  lines: readonly SignaturePart[][];
  active: number;
}

/** A signature on one line, or on all of `lines` when it doesn't fit. */
function SplitSignature({ lines, active }: SplitSignatureProps) {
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

interface ExampleProps {
  example: OperationExample;
  argument: number;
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
  details: OperationDetails;
  /** The argument being written, and the parameter it fills. */
  argument: number;
  parameter: number;
}

function Details({ keyword, details, argument, parameter }: DetailsProps) {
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

interface Props {
  hint: Hint;
}

export function OperationHint({ hint }: Props) {
  const t = useTranslation();
  const { operations } = t;
  const { keyword, argument, compact, layout, close } = hint;

  const collapsed = useStore((state) => state.operationHintCollapsed);
  const { toggleOperationHint } = useStoreActions();

  // Its size changed
  useLayoutEffect(layout);

  const details = operationDetails(keyword, t);
  if (!details) {
    return null;
  }

  const parameter = activeParameter(details.signature, argument);
  const toggleLabel = collapsed
    ? operations.showDetails
    : operations.hideDetails;
  const ToggleIcon = collapsed ? ChevronDown : ChevronUp;

  return (
    <div className="operation-hint-card" onMouseDown={keepFocus}>
      <div className="operation-hint-header">
        <SplitSignature
          lines={signatureLines(keyword, details.signature, t)}
          active={parameter}
        />

        {!compact && (
          <button
            type={ButtonType.BUTTON}
            className={classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON)}
            aria-label={toggleLabel}
            aria-expanded={!collapsed}
            tabIndex={-1}
            onClick={toggleOperationHint}
            {...tooltip(toggleLabel)}
          >
            <ToggleIcon
              className={classNames(CssClass.ICON_SM, CssClass.ICON_SEMIBOLD)}
            />
          </button>
        )}

        <button
          type={ButtonType.BUTTON}
          className={classNames(CssClass.BTN, CssClass.BTN_FLAT_ICON)}
          aria-label={t.common.close}
          tabIndex={-1}
          onClick={close}
          {...tooltip(t.common.close)}
        >
          <XLg
            className={classNames(CssClass.ICON_SM, CssClass.ICON_SEMIBOLD)}
          />
        </button>
      </div>

      {!compact && !collapsed && (
        <Details
          keyword={keyword}
          details={details}
          argument={argument}
          parameter={parameter}
        />
      )}
    </div>
  );
}
