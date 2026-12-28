import {
  OperationDetails,
  OperationHeader,
} from "@/components/common/operationHint/OperationDetails";
import { useTranslation } from "@/i18n";
import type { EditorHover as Hover } from "@/monaco/editorHover";
import { operationDetails } from "@/utils/operationHelp";
import { useLayoutEffect } from "react";

import "./EditorHover.css";
import { VariableHover } from "./VariableHover";

function OperationHover({ keyword }: { keyword: string }) {
  const t = useTranslation();
  const details = operationDetails(keyword, t);

  return (
    details && (
      <>
        <OperationHeader keyword={keyword} details={details} />
        <OperationDetails keyword={keyword} details={details} />
      </>
    )
  );
}

interface Props {
  hover: Hover;
}

export function EditorHover({ hover }: Props) {
  const { name, layout, close, anchor } = hover;

  useLayoutEffect(layout);

  if (!name.variable) {
    return <OperationHover keyword={name.keyword} />;
  }

  const { variable, edit, goToDefinition } = name;

  return (
    <VariableHover
      variable={variable}
      edit={
        edit &&
        (() => {
          close();
          edit(anchor());
        })
      }
      goToDefinition={
        goToDefinition &&
        (() => {
          close();
          goToDefinition();
        })
      }
    />
  );
}
