import { createContext } from "react";

export interface EditVariableRequest {
  variableId: string;
  /** What the tooltip points at. */
  anchor: HTMLElement;
  canGoTo: boolean;
}

/** Edits a variable in a tooltip. */
export const EditVariableContext = createContext<
  ((request: EditVariableRequest) => void) | null
>(null);
