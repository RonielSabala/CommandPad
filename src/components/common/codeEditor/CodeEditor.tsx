import { CARRIAGE_RETURN, LINE_BREAK, SECRET_MASK } from "@/common/config";
import { CssClass } from "@/common/constants/css";
import { MonacoSelector } from "@/common/constants/dom";
import { Key } from "@/common/constants/events";
import {
  CodeEditorProperty,
  CodeMetricProperty,
  EditorLanguage,
  MonacoEditSource,
  MonacoLayout,
} from "@/common/editorConfig";
import { CodeLanguage, CodeRendering, PanelSide } from "@/common/enums";
import { KeyBinding, matchesKeybinding } from "@/common/keybindings";
import {
  useDomScrollTarget,
  type ScrollTarget,
} from "@/components/common/scrollTarget";
import { StickyScrollbar } from "@/components/common/StickyScrollbar";
import { registerEditorActions, type EditorAction } from "@/monaco/actions";
import {
  completionModelKey,
  modelChoices,
  modelCompletions,
  modelVariableLinks,
  type ChoiceSource,
  type CompletionSource,
  type VariableLinks,
} from "@/monaco/completions";
import {
  bindContextMenuChord,
  isContextMenuOpen,
  whenContextMenuCloses,
} from "@/monaco/contextMenu";
import { bindDefinitionLink } from "@/monaco/definitionLink";
import { bindDragScrolling } from "@/monaco/dragScroll";
import { getFindController, isFindRevealed } from "@/monaco/findWidget";
import { bindHintChord } from "@/monaco/hintChord";
import { getCodeMetrics, lineNumberChars } from "@/monaco/metrics";
import { modelPath } from "@/monaco/modelPath";
import { boundedEditorOptions, flowingEditorOptions } from "@/monaco/options";
import { bindPopupPlacement } from "@/monaco/popupPlacement";
import { bindReferenceColors } from "@/monaco/referenceColors";
import { bindRevealScrolling, revealCaret } from "@/monaco/revealScroll";
import { bindScrollingMark } from "@/monaco/scrollingMark";
import { bindStickyWidgets } from "@/monaco/stickyWidgets";
import { hasFocusedSuggestion, triggerSuggest } from "@/monaco/suggest";
import { ensureMonacoTheme, monacoThemeName } from "@/monaco/theme";
import { validateModel } from "@/monaco/validation";
import { getAppliedTheme, useStore } from "@/store/store";
import { getTextCaretAtPoint, toPx, whenElementSettles } from "@/utils/dom";
import { classNames, countLines, joinLines } from "@/utils/string";
import Editor, { type BeforeMount, type OnMount } from "@monaco-editor/react";
import type { editor } from "monaco-editor";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react";

import "./CodeEditor.css";
import { useCodeRendering } from "./codeRendering";
import { monacoScrollTarget } from "./monacoScrollTarget";
import { StaticCodeView } from "./StaticCodeView";
import { useLazyMount } from "./useLazyMount";

export interface CodeEditorHandle {
  focus(): void;
  setScrollTop(value: number): void;
  suggest(): void;
  insertText(at: number, text: string, caret: number): void;
}

interface Props {
  value: string;
  onChange: (value: string) => void;
  modelId: string;
  language?: CodeLanguage | EditorLanguage;
  placeholder?: string;
  className?: string;
  promptPrefix?: string;
  bounded?: boolean;
  hasError?: boolean;
  clamped?: boolean;
  folding?: boolean;
  gutter?: boolean;
  readOnly?: boolean;
  masked?: boolean;
  minimapSide?: PanelSide | null;
  header?: ReactNode;
  footer?: ReactNode;
  completions?: CompletionSource;
  choices?: ChoiceSource;
  variableLinks?: VariableLinks;
  /** Enter commits instead of breaking the line. */
  singleLine?: boolean;
  actions?: EditorAction[];
  autoFocus?: boolean;
  onSubmit?: () => void;
  onFocus?: () => void;
  onBlur?: () => void;
  onScrollChange?: (scrollTop: number) => void;
}

const PROMPT_DECORATION: editor.IModelDeltaDecoration = {
  range: {
    startLineNumber: MonacoLayout.FIRST_LINE,
    startColumn: MonacoLayout.FIRST_COLUMN,
    endLineNumber: MonacoLayout.FIRST_LINE,
    endColumn: MonacoLayout.FIRST_COLUMN,
  },
  options: { lineNumberClassName: CssClass.CODE_EDITOR_PROMPT },
};

function estimateContentHeight(lineCount: number, compact: boolean): number {
  const { lineHeightBase, lineHeightMedium } = getCodeMetrics();
  return lineCount * (compact ? lineHeightMedium : lineHeightBase);
}

/** Nothing else claimed focus while the menu was up. */
function focusIsAdrift(): boolean {
  return !document.activeElement || document.activeElement === document.body;
}

/** Whether the editor is still being worked in, having lost its *text* focus. */
function editorIsInUse(instance: editor.IStandaloneCodeEditor): boolean {
  const node = instance.getDomNode();
  if (node?.contains(document.activeElement)) {
    return true;
  }

  return isFindRevealed(instance) && focusIsAdrift();
}

// One function per prompt
const PROMPT_LINE_NUMBERS = new Map<string, (line: number) => string>();

function promptLineNumbers(prompt: string): (line: number) => string {
  let lineNumbers = PROMPT_LINE_NUMBERS.get(prompt);
  if (!lineNumbers) {
    lineNumbers = (line) =>
      line === MonacoLayout.FIRST_LINE ? prompt : String(line);

    PROMPT_LINE_NUMBERS.set(prompt, lineNumbers);
  }

  return lineNumbers;
}

function gutterOptions(
  gutter: boolean,
  promptPrefix?: string,
): editor.IStandaloneEditorConstructionOptions {
  if (!gutter) {
    return { lineNumbers: "off", lineDecorationsWidth: 0 };
  }

  return {
    lineNumbers: promptPrefix ? promptLineNumbers(promptPrefix) : "on",
  };
}

function toSingleLine(text: string): string {
  return text.replaceAll(CARRIAGE_RETURN, "").replaceAll(LINE_BREAK, "");
}

/** Files `entries` under the editor's model for as long as it is mounted. */
function useModelEntries<T>(
  registry: Map<string, T>,
  modelId: string,
  entries: T | undefined,
): void {
  useEffect(() => {
    if (!entries) {
      return;
    }

    const key = completionModelKey(modelPath(modelId));
    registry.set(key, entries);

    return () => void registry.delete(key);
  }, [registry, modelId, entries]);
}

export const CodeEditor = forwardRef<CodeEditorHandle, Props>(
  function CodeEditor(props, forwardedRef) {
    const rendering = useCodeRendering();
    if (rendering === CodeRendering.STATIC) {
      return <StaticCodeView {...props} />;
    }

    return <MonacoCodeEditor {...props} ref={forwardedRef} />;
  },
);

const MonacoCodeEditor = forwardRef<CodeEditorHandle, Props>(
  function MonacoCodeEditor(
    {
      value,
      onChange,
      modelId,
      language = CodeLanguage.PLAIN,
      placeholder,
      className,
      promptPrefix,
      bounded = false,
      hasError = false,
      clamped = false,
      folding = false,
      gutter = true,
      readOnly = false,
      masked = false,
      minimapSide = null,
      header,
      footer,
      completions,
      choices,
      variableLinks,
      singleLine = false,
      actions,
      autoFocus = false,
      onSubmit,
      onFocus,
      onBlur,
      onScrollChange,
    },
    forwardedRef,
  ) {
    const theme = useStore(getAppliedTheme);
    const themeName = monacoThemeName(theme);

    const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
    const [mounted, setMounted] = useState<editor.IStandaloneCodeEditor | null>(
      null,
    );
    const rootRef = useRef<HTMLDivElement>(null);
    const pendingFocusRef = useRef(false);
    const overlayRef = useRef<HTMLDivElement>(null);
    const pendingCaretRef = useRef<number | undefined>(undefined);
    const pendingRevealRef = useRef(false);
    const pendingScrollTopRef = useRef<number | null>(null);
    const cancelSuggestRef = useRef<(() => void) | null>(null);
    const openingContextMenuRef = useRef(false);
    const awaitingMenuCloseRef = useRef(false);

    const overlayScrollTarget = useDomScrollTarget(overlayRef);
    const [scrollTarget, setScrollTarget] = useState<ScrollTarget | null>(null);
    const [contentHeight, setContentHeight] = useState(() =>
      estimateContentHeight(countLines(value), singleLine),
    );

    const callbacks = useRef({ onSubmit, onFocus, onBlur, onScrollChange });
    callbacks.current = { onSubmit, onFocus, onBlur, onScrollChange };

    const latest = useRef({ value, onChange });
    latest.current = { value, onChange };

    const gutterRef = useRef(gutter);
    gutterRef.current = gutter;

    const promptRef = useRef(promptPrefix);
    promptRef.current = promptPrefix;
    const markPromptRef = useRef<(() => void) | null>(null);

    const inputElement = useCallback(
      () =>
        editorRef.current
          ?.getDomNode()
          ?.querySelector<HTMLTextAreaElement>(MonacoSelector.INPUT) ?? null,
      [],
    );

    // A flowing editor mounts Monaco once it shows or is used
    const [live, wake] = useLazyMount(rootRef, bounded || autoFocus);
    const [painted, setPainted] = useState(false);

    const showMask = masked && value.length > 0;

    const focus = useCallback(() => {
      const input = inputElement();
      if (input) {
        input.focus({ preventScroll: true });
      } else {
        pendingFocusRef.current = true;
        wake();
      }
    }, [inputElement, wake]);

    const focusAtPointer = (event: ReactPointerEvent) => {
      event.preventDefault();

      // The overlay holds the value's text where Monaco will draw it
      const text = value && !showMask ? overlayRef.current?.firstChild : null;
      if (text) {
        pendingCaretRef.current = getTextCaretAtPoint(
          text,
          event.clientX,
          event.clientY,
        );
      }

      focus();
    };

    const setScrollTop = useCallback((next: number) => {
      if (editorRef.current) {
        editorRef.current.setScrollTop(next);
      } else {
        pendingScrollTopRef.current = next;
      }
    }, []);

    const suggest = useCallback(() => {
      const instance = editorRef.current;
      const node = instance?.getDomNode();
      if (!instance || !node) {
        return;
      }

      cancelSuggestRef.current?.();
      cancelSuggestRef.current = whenElementSettles(node, () => {
        cancelSuggestRef.current = null;

        if (instance.hasTextFocus()) {
          triggerSuggest(instance);
        }
      });
    }, []);

    useEffect(() => () => cancelSuggestRef.current?.(), []);

    const insertText = useCallback(
      (at: number, text: string, caret: number) => {
        focus();

        const instance = editorRef.current;
        const model = instance?.getModel();

        if (!instance || !model) {
          // Monaco picks the text, caret and reveal up as it mounts
          const current = latest.current.value;
          latest.current.onChange(
            current.slice(0, at) + text + current.slice(at),
          );

          pendingCaretRef.current = caret;
          pendingRevealRef.current = true;
          return;
        }

        const { lineNumber, column } = model.getPositionAt(at);
        instance.executeEdits(MonacoEditSource.INSERT, [
          {
            range: {
              startLineNumber: lineNumber,
              startColumn: column,
              endLineNumber: lineNumber,
              endColumn: column,
            },
            text,
          },
        ]);

        instance.setPosition(model.getPositionAt(caret));
        revealCaret(instance);
      },
      [focus],
    );

    useImperativeHandle(
      forwardedRef,
      () => ({ focus, setScrollTop, suggest, insertText }),
      [focus, setScrollTop, suggest, insertText],
    );

    useLayoutEffect(() => editorRef.current?.layout(), [contentHeight]);

    const measuredLength = useRef(value.length);
    useLayoutEffect(() => {
      const grew = value.length > measuredLength.current;
      measuredLength.current = value.length;

      if (grew && !bounded && editorRef.current?.hasTextFocus()) {
        editorRef.current.layout();
      }
    }, [bounded, value]);

    useModelEntries(modelCompletions, modelId, completions);
    useModelEntries(modelChoices, modelId, choices);
    useModelEntries(modelVariableLinks, modelId, variableLinks);

    useEffect(() => {
      const model = mounted?.getModel();
      if (model) {
        validateModel(model);
      }
    }, [mounted, value, language]);

    useEffect(() => {
      if (mounted && completions && language === CodeLanguage.COMMANDPAD) {
        return bindReferenceColors(mounted, completions);
      }
    }, [mounted, completions, language]);

    // A label is fixed at registration and has to follow the UI language
    useEffect(() => {
      if (!mounted || !actions) {
        return;
      }

      const registered = registerEditorActions(mounted, actions);
      return () => registered.forEach((action) => action.dispose());
    }, [mounted, actions]);

    const publishGutterWidth = (instance: editor.ICodeEditor) => {
      const { contentLeft } = instance.getLayoutInfo();
      const { gutterPadStart, gutterGapAfter } = getCodeMetrics();
      const width = gutterRef.current
        ? gutterPadStart + contentLeft - gutterGapAfter
        : 0;

      rootRef.current?.style.setProperty(
        CodeEditorProperty.GUTTER_WIDTH,
        toPx(width),
      );
    };

    const pinPrompt = (instance: editor.ICodeEditor) => {
      const prompt = instance.createDecorationsCollection();
      const mark = () => {
        if (!promptRef.current) {
          prompt.clear();
          return;
        }

        // Setting it on every edit would nest a run of them until it overflows
        const inPlace = prompt
          .getRange(0)
          ?.equalsRange(PROMPT_DECORATION.range);

        if (!inPlace) {
          prompt.set([PROMPT_DECORATION]);
        }
      };

      instance.onDidChangeModel(mark);
      instance.onDidChangeModelContent(mark);
      return mark;
    };

    // The prompt can be switched on or off after creation
    useEffect(() => {
      if (!mounted || (!promptPrefix && !markPromptRef.current)) {
        return;
      }

      markPromptRef.current ??= pinPrompt(mounted);
      markPromptRef.current();
    }, [mounted, promptPrefix]);

    const handleBeforeMount: BeforeMount = (api) => {
      const created = api.editor.onDidCreateEditor(
        (instance: editor.ICodeEditor) => {
          created.dispose();

          publishGutterWidth(instance);
          instance.onDidLayoutChange(() => publishGutterWidth(instance));

          if (promptPrefix) {
            markPromptRef.current = pinPrompt(instance);
          }
        },
      );
    };

    const handleMount: OnMount = (instance) => {
      editorRef.current = instance;
      setMounted(instance);
      ensureMonacoTheme(theme);

      if (!bounded) {
        const applyHeight = () => setContentHeight(instance.getContentHeight());

        applyHeight();
        instance.onDidContentSizeChange(applyHeight);
        instance.onDidLayoutChange(applyHeight);
        setScrollTarget(monacoScrollTarget(instance));

        if (!singleLine) {
          bindDragScrolling(instance);
          bindRevealScrolling(instance);
          bindStickyWidgets(instance);
        }
      } else {
        instance.onDidScrollChange((event) =>
          callbacks.current.onScrollChange?.(event.scrollTop),
        );

        bindScrollingMark(instance);
      }

      instance.onKeyDown((event) => {
        if (
          singleLine &&
          event.browserEvent.key === Key.ENTER &&
          !hasFocusedSuggestion(instance)
        ) {
          event.preventDefault();
          event.stopPropagation();
          inputElement()?.blur();
          return;
        }

        if (
          !callbacks.current.onSubmit ||
          !matchesKeybinding(event.browserEvent, KeyBinding.SUBMIT_EDITOR)
        ) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        callbacks.current.onSubmit();
      });

      bindContextMenuChord(instance);
      bindHintChord(instance);
      bindPopupPlacement(instance);
      bindDefinitionLink(instance);

      instance.onMouseDown((event) => {
        openingContextMenuRef.current = event.event.rightButton;
      });

      const restoreAfterContextMenu = () => {
        awaitingMenuCloseRef.current = false;

        if (focusIsAdrift()) {
          focus();
        } else {
          maybeBlur();
        }
      };

      const maybeBlur = () =>
        requestAnimationFrame(() => {
          const model = instance.getModel();
          if (!model || instance.hasTextFocus() || editorIsInUse(instance)) {
            return;
          }

          if (awaitingMenuCloseRef.current) {
            return;
          }

          if (openingContextMenuRef.current || isContextMenuOpen()) {
            openingContextMenuRef.current = false;
            awaitingMenuCloseRef.current = true;
            whenContextMenuCloses(() =>
              requestAnimationFrame(restoreAfterContextMenu),
            );
            return;
          }

          const selection = instance.getSelection();
          if (selection && !selection.isEmpty()) {
            instance.setPosition(selection.getStartPosition());
          }

          callbacks.current.onBlur?.();
        });

      instance.onDidFocusEditorText(() => callbacks.current.onFocus?.());
      instance.onDidBlurEditorText(maybeBlur);
      instance.onDidBlurEditorWidget(maybeBlur);

      const findState = getFindController(instance)?.getState();
      findState?.onFindReplaceStateChange(() => {
        if (!findState.isRevealed) {
          maybeBlur();
        }
      });

      // Monaco draws its lines a frame later
      requestAnimationFrame(() => setPainted(true));

      // Ready to type on
      const model = instance.getModel();
      const caret = pendingCaretRef.current;
      pendingCaretRef.current = undefined;

      if (model && caret !== undefined) {
        instance.setPosition(model.getPositionAt(caret));
      } else if (autoFocus && model) {
        instance.setPosition(model.getFullModelRange().getEndPosition());
      }

      if (autoFocus || pendingFocusRef.current) {
        pendingFocusRef.current = false;
        inputElement()?.focus({ preventScroll: true });
      }

      if (pendingRevealRef.current) {
        pendingRevealRef.current = false;
        revealCaret(instance);
      }

      if (pendingScrollTopRef.current !== null) {
        const pending = pendingScrollTopRef.current;
        pendingScrollTopRef.current = null;
        requestAnimationFrame(() => instance.setScrollTop(pending));
      }
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === Key.ESCAPE) {
        inputElement()?.blur();
      }
    };

    // Until Monaco mounts, the value's lines size the editor and its gutter
    const pendingLines = mounted ? 0 : countLines(value);
    const height = mounted
      ? contentHeight
      : estimateContentHeight(pendingLines, singleLine);

    // The text until Monaco paints it
    let overlay: ReactNode = null;
    let scrollbarTarget = painted ? scrollTarget : null;

    if (showMask) {
      overlay = joinLines(Array(countLines(value)).fill(SECRET_MASK));
    } else if (!painted && !bounded && (value || placeholder)) {
      overlay = value || (
        <span className="code-editor-static-placeholder">{placeholder}</span>
      );

      if (value) {
        scrollbarTarget = overlayScrollTarget;
      }
    }

    const shownPlaceholder = value ? undefined : placeholder;
    const options = useMemo<editor.IStandaloneEditorConstructionOptions>(
      () => ({
        ...(bounded
          ? boundedEditorOptions(folding, minimapSide)
          : flowingEditorOptions(folding, singleLine, masked)),
        placeholder: shownPlaceholder,
        readOnly,
        ...gutterOptions(gutter, promptPrefix),
      }),
      [
        bounded,
        folding,
        singleLine,
        masked,
        minimapSide,
        shownPlaceholder,
        readOnly,
        gutter,
        promptPrefix,
      ],
    );

    const editor = (
      <div
        className={classNames(
          CssClass.CODE_EDITOR,
          "code-editor-live",
          painted && "code-editor-painted",
          !gutter && "no-gutter",
          showMask && "is-masked",
          singleLine && "code-editor-single-line",
          !bounded && className,
          clamped && CssClass.CLAMPED,
        )}
        // Monaco sizes its gutter once mounted; reserve it until then
        style={
          mounted || !gutter
            ? undefined
            : ({
                [CodeMetricProperty.LINE_NUMBER_CHARS]:
                  lineNumberChars(pendingLines),
              } as CSSProperties)
        }
        onKeyDown={handleKeyDown}
        ref={rootRef}
      >
        {header && (
          <div
            className={`${CssClass.CODE_EDITOR_HEADER} ${CssClass.SELECT_KEY_INERT_CHILDREN}`}
          >
            {header}
          </div>
        )}

        <div
          className={classNames(
            CssClass.CODE_EDITOR_SURFACE,
            CssClass.SELECT_KEY_INERT,
          )}
          data-value={value}
        >
          {live ? (
            <Editor
              path={modelPath(modelId)}
              language={language}
              theme={themeName}
              value={value}
              onChange={(next) =>
                onChange(singleLine ? toSingleLine(next ?? "") : (next ?? ""))
              }
              height={bounded ? MonacoLayout.FULL_HEIGHT : height}
              options={options}
              beforeMount={handleBeforeMount}
              onMount={handleMount}
              loading={null}
              wrapperProps={{ className: "code-editor-monaco" }}
            />
          ) : (
            <div
              className="code-editor-monaco code-editor-pending"
              style={{ height }}
              tabIndex={0}
              onFocus={focus}
              onPointerDown={focusAtPointer}
            />
          )}

          {overlay !== null && (
            <div
              className={classNames(
                "code-editor-overlay",
                CssClass.NO_LIGATURES,
              )}
              aria-hidden={true}
              ref={overlayRef}
            >
              {overlay}
            </div>
          )}
        </div>

        {footer}
        <StickyScrollbar target={scrollbarTarget} deps={[value]} />
      </div>
    );

    if (!bounded) {
      return editor;
    }

    return (
      <div
        className={classNames(
          className,
          CssClass.CODE_EDITOR_BOUNDED,
          hasError && CssClass.HAS_ERROR,
        )}
      >
        {editor}
      </div>
    );
  },
);
