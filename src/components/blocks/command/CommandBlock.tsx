import { CssClass } from "@/common/constants/css";
import {
  CodeModelScope,
  COMMAND_PROMPT_PREFIX,
  DEFAULT_COMMAND_LANGUAGE,
} from "@/common/editorConfig";
import { BlockType, ClampSurface, CodeLanguage } from "@/common/enums";
import type { CommandBlock as CommandBlockData } from "@/common/types";
import { ClampToggle } from "@/components/common/codeEditor/ClampToggle";
import {
  CodeEditor,
  type CodeEditorHandle,
} from "@/components/common/codeEditor/CodeEditor";
import { CodeLanguageSelect } from "@/components/common/codeEditor/CodeLanguageSelect";
import type { RichTooltipControls } from "@/components/common/tooltip/richTooltip";
import { useScopedTab } from "@/components/tabs/tabScope";
import { TabUnresolvedTooltip } from "@/components/tabs/TabUnresolvedTooltip";
import { useClampSurface, useClampSurfaceStyle } from "@/hooks/useClampSurface";
import { useEditorActions } from "@/hooks/useEditorActions";
import { useVariableLinks } from "@/hooks/useVariableLinks";
import { useTranslation } from "@/i18n";
import { useStore, useStoreActions } from "@/store/store";
import type { BlankFill, VariableMap } from "@/utils/resolution";
import { classNames, countLines } from "@/utils/string";
import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { flushSync } from "react-dom";

import { EditorToggle } from "../EditorToggle";
import { CompletionsContext } from "../listContext";
import "./CommandBlock.css";
import { CommandPreview } from "./CommandPreview";

function BlockUnresolvedTooltip({
  blockId,
  tip,
}: {
  blockId: string;
  tip: RichTooltipControls;
}) {
  const tab = useScopedTab();
  return tab && <TabUnresolvedTooltip tab={tab} tip={tip} blockId={blockId} />;
}

interface Props {
  block: CommandBlockData;
  variableMap: VariableMap;
  secretKeys: ReadonlySet<string>;
}

export function CommandBlock({ block, variableMap, secretKeys }: Props) {
  const t = useTranslation();
  const blockId = block.id;
  const blockText = block.text;
  const isEditorCollapsed = block.editorCollapsed === true;
  const toggleEditorLabel = isEditorCollapsed
    ? t.command.showEditor
    : t.command.hideEditor;

  const promptEnabled = useStore((state) => state.commandPromptEnabled);
  const { updateBlock, consumeBlockFocus } = useStoreActions();
  const pendingFocus = useStore(
    (state) => state.pendingFocusBlockId === blockId,
  );

  const rootRef = useRef<HTMLDivElement>(null);
  const clampStyle = useClampSurfaceStyle();
  const editorRef = useRef<CodeEditorHandle>(null);
  const completions = useContext(CompletionsContext);
  const actions = useEditorActions();
  const variableLinks = useVariableLinks();
  const editorLines = useMemo(() => countLines(blockText), [blockText]);
  const editor = useClampSurface(
    blockId,
    ClampSurface.EDITOR,
    editorLines,
    rootRef,
  );

  const handleChange = useCallback(
    (value: string) => updateBlock(blockId, BlockType.COMMAND, { text: value }),
    [updateBlock, blockId],
  );

  const previewActions = useMemo(
    () => (
      <EditorToggle
        collapsed={isEditorCollapsed}
        label={toggleEditorLabel}
        onToggle={() =>
          updateBlock(blockId, BlockType.COMMAND, {
            editorCollapsed: !isEditorCollapsed,
          })
        }
      />
    ),
    [isEditorCollapsed, toggleEditorLabel, updateBlock, blockId],
  );

  const handleFillBlank = useCallback(
    ({ at, insert, caret }: BlankFill) => {
      if (isEditorCollapsed) {
        // Show the editor to take focus
        flushSync(() =>
          updateBlock(blockId, BlockType.COMMAND, { editorCollapsed: false }),
        );
      }

      editorRef.current?.insertText(at, insert, caret);
    },
    [isEditorCollapsed, updateBlock, blockId],
  );

  const renderUnresolved = useCallback(
    (tip: RichTooltipControls) => (
      <BlockUnresolvedTooltip blockId={blockId} tip={tip} />
    ),
    [blockId],
  );

  const handleLanguageChange = useCallback(
    (language: CodeLanguage) =>
      updateBlock(blockId, BlockType.COMMAND, { language }),
    [updateBlock, blockId],
  );

  useEffect(() => {
    if (pendingFocus) {
      editorRef.current?.focus();
      consumeBlockFocus();
    }
  }, [pendingFocus, consumeBlockFocus]);

  return (
    <div
      ref={rootRef}
      className={classNames(
        CssClass.BLOCK_CARD,
        CssClass.COMMAND_CARD,
        CssClass.BLOCK_SURFACE,
        CssClass.CLAMP_SURFACE,
      )}
      style={clampStyle}
    >
      <CommandPreview
        clampId={blockId}
        text={blockText}
        variableMap={variableMap}
        secretKeys={secretKeys}
        surfaceRef={rootRef}
        onFillBlank={handleFillBlank}
        renderUnresolved={renderUnresolved}
        actions={previewActions}
      />

      <CodeEditor
        ref={editorRef}
        modelId={`${CodeModelScope.COMMAND}/${blockId}`}
        className={classNames(
          "command-block-editor",
          isEditorCollapsed && CssClass.COLLAPSED,
        )}
        value={blockText}
        language={block.language}
        onChange={handleChange}
        onFocus={editor.onFocus}
        onBlur={editor.onBlur}
        placeholder={t.command.placeholder}
        completions={completions}
        variableLinks={variableLinks}
        actions={actions}
        promptPrefix={promptEnabled ? COMMAND_PROMPT_PREFIX : undefined}
        clamped={editor.clamped}
        header={
          <CodeLanguageSelect
            language={block.language ?? DEFAULT_COMMAND_LANGUAGE}
            onChange={handleLanguageChange}
          />
        }
        footer={
          editor.overflows && (
            <ClampToggle expanded={editor.expanded} onToggle={editor.toggle} />
          )
        }
      />
    </div>
  );
}
