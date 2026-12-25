/**
 * Types for the standalone service locator, the layout service, the editor
 * contribution registry and the widgets of the argument hint and suggestions.
 */

declare module "monaco-editor/esm/vs/platform/layout/browser/layoutService.js" {
  export const ILayoutService: unknown;
}

declare module "monaco-editor/esm/vs/editor/standalone/browser/standaloneServices.js" {
  export const StandaloneServices: {
    get<T>(serviceId: unknown): T;
  };
}

declare module "monaco-editor/esm/vs/editor/browser/editorExtensions.js" {
  export const EditorExtensionsRegistry: {
    getEditorContributions: () => { id: string }[];
  };
}

declare module "monaco-editor/esm/vs/editor/contrib/parameterHints/browser/parameterHintsWidget.js" {
  import type { editor, languages } from "monaco-editor";

  export class ParameterHintsWidget implements editor.IContentWidget {
    readonly editor: editor.ICodeEditor;
    readonly model: { cancel(): void };
    readonly visible: boolean;
    updateMaxHeight(): void;
    render(hints: languages.SignatureHelp): void;
    hide(): void;
    getId(): string;
    getDomNode(): HTMLElement;
    getPosition(): editor.IContentWidgetPosition | null;
    afterRender(
      position: editor.ContentWidgetPositionPreference | null,
      coordinate: editor.IContentWidgetRenderedCoordinate | null,
    ): void;
  }
}

declare module "monaco-editor/esm/vs/editor/contrib/suggest/browser/suggestWidget.js" {
  import type { editor, IDimension } from "monaco-editor";

  export class SuggestContentWidget implements editor.IContentWidget {
    readonly _editor: editor.ICodeEditor;
    show(): void;
    hide(): void;
    getId(): string;
    getDomNode(): HTMLElement;
    getPosition(): editor.IContentWidgetPosition | null;
    afterRender(
      position: editor.ContentWidgetPositionPreference | null,
      coordinate: editor.IContentWidgetRenderedCoordinate | null,
    ): void;
  }

  export class SuggestWidget {
    readonly _state: number;
    readonly _persistedSize: { restore(): IDimension | undefined };
    readonly _storageService: {
      getBoolean(key: string, scope: number, fallback: boolean): boolean;
    };
    _layout(size: IDimension | undefined): void;
    _isDetailsVisible(): boolean;
    _positionDetails(): void;
    getFocusedItem():
      | { item: { completion: languages.CompletionItem } }
      | undefined;
  }
}
