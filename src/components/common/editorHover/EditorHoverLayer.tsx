import { editorHover } from "@/monaco/editorHover";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { EditorHover } from "./EditorHover";

export function EditorHoverLayer() {
  const hover = useSyncExternalStore(editorHover.subscribe, editorHover.get);

  return hover && createPortal(<EditorHover hover={hover} />, hover.container);
}
