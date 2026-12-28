import { MonacoHover } from "@/common/editorConfig";
import type { editor } from "monaco-editor";
import {
  ClickLinkGesture,
  type ClickLinkMouseEvent,
} from "monaco-editor/esm/vs/editor/contrib/gotoSymbol/browser/link/clickLinkGesture.js";

import { hoveredNameAt } from "./hoveredName";
import { monaco } from "./setup";

/** Makes each variable a link to its definition while Ctrl is held. */
export function bindDefinitionLink(
  instance: editor.IStandaloneCodeEditor,
): void {
  const link = instance.createDecorationsCollection();
  const gesture = new ClickLinkGesture(instance);

  const definitionAt = ({ target }: ClickLinkMouseEvent) => {
    const name =
      target.type === monaco.editor.MouseTargetType.CONTENT_TEXT &&
      hoveredNameAt(instance, target.range.getStartPosition());

    return name && name.variable && name.goToDefinition ? name : null;
  };

  gesture.onMouseMoveOrRelevantKeyDown(([mouse, key]) => {
    const definition =
      mouse.hasTriggerModifier || key?.keyCodeIsTriggerKey
        ? definitionAt(mouse)
        : null;

    if (!definition) {
      link.clear();
      return;
    }

    if (!link.getRange(0)?.equalsRange(definition.range)) {
      link.set([
        {
          range: definition.range,
          options: { inlineClassName: MonacoHover.LINK_CLASS },
        },
      ]);
    }
  });

  gesture.onExecute((mouse) => {
    if (mouse.isLeftClick && mouse.isNoneOrSingleMouseDown) {
      link.clear();
      definitionAt(mouse)?.goToDefinition?.();
    }
  });

  gesture.onCancel(() => link.clear());
  instance.onDidDispose(() => gesture.dispose());
}
