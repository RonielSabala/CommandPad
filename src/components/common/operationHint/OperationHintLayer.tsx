import {
  getOperationHint,
  subscribeOperationHint,
} from "@/monaco/operationHint";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { OperationHint } from "./OperationHint";

/** Draws the hint of the call being written. */
export function OperationHintLayer() {
  const hint = useSyncExternalStore(subscribeOperationHint, getOperationHint);

  return hint && createPortal(<OperationHint hint={hint} />, hint.container);
}
