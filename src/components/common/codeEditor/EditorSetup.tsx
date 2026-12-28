import { EditorHoverLayer } from "@/components/common/editorHover/EditorHoverLayer";
import { OperationHintLayer } from "@/components/common/operationHint/OperationHintLayer";
import { useMonacoBootstrap } from "@/monaco/useMonacoBootstrap";
import { useMonacoMessages } from "@/monaco/useMonacoMessages";
import { useMonacoTabSize } from "@/monaco/useMonacoTabSize";
import { useMonacoTheme } from "@/monaco/useMonacoTheme";

/** What Monaco needs on a page with editors. */
export function EditorSetup() {
  useMonacoBootstrap();
  useMonacoTheme();
  useMonacoTabSize();
  useMonacoMessages();

  return (
    <>
      <OperationHintLayer />
      <EditorHoverLayer />
    </>
  );
}
