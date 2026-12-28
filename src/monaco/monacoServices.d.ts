/**
 * Types for the standalone service locator, the layout service, the editor
 * contribution registry, the widgets of the argument hint, suggestions and hover,
 * and the gesture behind a link.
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

declare module "monaco-editor/esm/vs/editor/contrib/hover/browser/hoverTypes.js" {
  import type { editor, Range } from "monaco-editor";

  export interface HoverAnchor {
    readonly range: Range;
  }

  export interface HoverPart {
    readonly owner: HoverParticipant;
    readonly range: Range;
    isValidForHoverAnchor(anchor: HoverAnchor): boolean;
  }

  export interface HoverRenderContext {
    readonly fragment: DocumentFragment;
    onContentsChanged(): void;
    hide(): void;
  }

  interface Disposable {
    dispose(): void;
  }

  interface RenderedHoverPart<T> extends Disposable {
    hoverPart: T;
    hoverElement: HTMLElement;
  }

  export interface HoverParticipant<T extends HoverPart = HoverPart> {
    readonly hoverOrdinal: number;
    computeSync(anchor: HoverAnchor): T[];
    renderHoverParts(
      context: HoverRenderContext,
      parts: T[],
    ): Disposable & { renderedHoverParts: RenderedHoverPart<T>[] };
    handleHide?(): void;
  }

  export const HoverParticipantRegistry: {
    register(
      participant: new (instance: editor.ICodeEditor) => HoverParticipant,
    ): void;
  };
}

declare module "monaco-editor/esm/vs/editor/contrib/hover/browser/contentHoverController.js" {
  export class ContentHoverController {
    readonly _contentWidget?: {
      readonly _hoverOperation: { cancel(): void };
      containsNode(node: EventTarget | null): boolean;
    };
    _cancelScheduler(): void;
    _onEditorMouseLeave(mouseEvent: {
      readonly event: { readonly browserEvent: MouseEvent };
    }): void;
  }
}

declare module "monaco-editor/esm/vs/editor/contrib/hover/browser/contentHoverWidget.js" {
  import type { IDimension, IPosition } from "monaco-editor";

  export class ContentHoverWidget {
    readonly _renderedHover?: { readonly showAtPosition: IPosition };
    readonly _resizableNode: {
      maxSize: IDimension;
      layout(height: number, width: number): void;
    };
    _updateMaxDimensions(): void;
    _removeConstraintsRenderNormally(): void;
    _setHoverWidgetMaxDimensions(width: number, height: number): void;
    _availableVerticalSpaceAbove(position: IPosition): number | undefined;
    _availableVerticalSpaceBelow(position: IPosition): number | undefined;
  }
}

declare module "monaco-editor/esm/vs/editor/contrib/gotoSymbol/browser/link/clickLinkGesture.js" {
  import type { editor, IDisposable, IEvent } from "monaco-editor";

  export interface ClickLinkMouseEvent {
    readonly target: editor.IMouseTarget;
    readonly isLeftClick: boolean;
    readonly isNoneOrSingleMouseDown: boolean;
    readonly hasTriggerModifier: boolean;
  }

  export interface ClickLinkKeyboardEvent {
    readonly keyCodeIsTriggerKey: boolean;
  }

  export class ClickLinkGesture implements IDisposable {
    constructor(instance: editor.ICodeEditor);
    readonly onMouseMoveOrRelevantKeyDown: IEvent<
      [ClickLinkMouseEvent, ClickLinkKeyboardEvent | null]
    >;
    readonly onExecute: IEvent<ClickLinkMouseEvent>;
    readonly onCancel: IEvent<void>;
    dispose(): void;
  }
}
