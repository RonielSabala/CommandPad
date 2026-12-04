import { DocsSectionId } from "@/common/constants/docs";
import type { ComponentType } from "react";

import { AiAgentDocs } from "./sections/AiAgentSection";
import {
  BlocksDocs,
  CommandBlockDocs,
  DividerBlockDocs,
  ImageBlockDocs,
  NoteBlockDocs,
} from "./sections/BlocksSection";
import {
  CloudExportDocs,
  CloudFileManagementDocs,
  CloudLinkedSyncDocs,
  ExportDocs,
} from "./sections/ExportSection";
import { GettingStartedDocs } from "./sections/GettingStartedSection";
import { MultiSelectDocs } from "./sections/MultiSelectSection";
import { QaDocs } from "./sections/QaSection";
import { ReadModeDocs } from "./sections/ReadModeSection";
import {
  EmbeddingRunbooksDocs,
  RunbookBlockDocs,
} from "./sections/RunbookBlockSection";
import { RunbookLibraryDocs } from "./sections/RunbookLibrarySection";
import { SettingsDocs } from "./sections/SettingsSection";
import { KeyboardShortcutsDocs } from "./sections/ShortcutsSection";
import { TabsDocs } from "./sections/TabsSection";
import {
  EscapingBracesDocs,
  MultilineReferencesDocs,
  ParameterizedPlaceholdersDocs,
  PlaceholderDefaultsDocs,
  SecretEncryptionDocs,
  SecretVariablesDocs,
  TracingNestedValuesDocs,
  TransformedPlaceholdersDocs,
  UnnamedReferencesDocs,
  VariableBooleanDocs,
  VariableCalcDocs,
  VariableCaseDocs,
  VariableConditionalDocs,
  VariableCountDocs,
  VariableDateDocs,
  VariableFillDocs,
  VariableHashDocs,
  VariableInsertDocs,
  VariableKeyDocs,
  VariableLenDocs,
  VariableLogicDocs,
  VariableOperationsDocs,
  VariableReferencesDocs,
  VariableReplaceDocs,
  VariablesDocs,
  VariableSlicingDocs,
  VariableStripDocs,
} from "./sections/VariablesSection";
import {
  HeaderDocs,
  MainPanelDocs,
  SidebarDocs,
  WorkspaceDocs,
} from "./sections/WorkspaceSection";

export const DOCS_SECTION_CONTENT: Record<DocsSectionId, ComponentType> = {
  [DocsSectionId.GETTING_STARTED]: GettingStartedDocs,
  [DocsSectionId.WORKSPACE]: WorkspaceDocs,
  [DocsSectionId.HEADER]: HeaderDocs,
  [DocsSectionId.SIDEBAR]: SidebarDocs,
  [DocsSectionId.MAIN_PANEL]: MainPanelDocs,
  [DocsSectionId.BLOCKS]: BlocksDocs,
  [DocsSectionId.COMMAND_BLOCK]: CommandBlockDocs,
  [DocsSectionId.NOTE_BLOCK]: NoteBlockDocs,
  [DocsSectionId.IMAGE_BLOCK]: ImageBlockDocs,
  [DocsSectionId.DIVIDER_BLOCK]: DividerBlockDocs,
  [DocsSectionId.RUNBOOK_BLOCK]: RunbookBlockDocs,
  [DocsSectionId.EMBEDDING_RUNBOOKS]: EmbeddingRunbooksDocs,
  [DocsSectionId.VARIABLES]: VariablesDocs,
  [DocsSectionId.SECRET_VARIABLES]: SecretVariablesDocs,
  [DocsSectionId.SECRET_ENCRYPTION]: SecretEncryptionDocs,
  [DocsSectionId.VARIABLE_REFERENCES]: VariableReferencesDocs,
  [DocsSectionId.PARAMETERIZED_PLACEHOLDERS]: ParameterizedPlaceholdersDocs,
  [DocsSectionId.PLACEHOLDER_DEFAULTS]: PlaceholderDefaultsDocs,
  [DocsSectionId.VARIABLE_OPERATIONS]: VariableOperationsDocs,
  [DocsSectionId.VARIABLE_CASE]: VariableCaseDocs,
  [DocsSectionId.VARIABLE_SLICING]: VariableSlicingDocs,
  [DocsSectionId.VARIABLE_LEN]: VariableLenDocs,
  [DocsSectionId.VARIABLE_COUNT]: VariableCountDocs,
  [DocsSectionId.VARIABLE_KEY]: VariableKeyDocs,
  [DocsSectionId.VARIABLE_HASH]: VariableHashDocs,
  [DocsSectionId.VARIABLE_STRIP]: VariableStripDocs,
  [DocsSectionId.VARIABLE_FILL]: VariableFillDocs,
  [DocsSectionId.VARIABLE_REPLACE]: VariableReplaceDocs,
  [DocsSectionId.VARIABLE_INSERT]: VariableInsertDocs,
  [DocsSectionId.TRANSFORMED_PLACEHOLDERS]: TransformedPlaceholdersDocs,
  [DocsSectionId.UNNAMED_REFERENCES]: UnnamedReferencesDocs,
  [DocsSectionId.VARIABLE_DATE]: VariableDateDocs,
  [DocsSectionId.VARIABLE_CALC]: VariableCalcDocs,
  [DocsSectionId.VARIABLE_BOOLEAN]: VariableBooleanDocs,
  [DocsSectionId.VARIABLE_LOGIC]: VariableLogicDocs,
  [DocsSectionId.VARIABLE_CONDITIONAL]: VariableConditionalDocs,
  [DocsSectionId.TRACING_NESTED_VALUES]: TracingNestedValuesDocs,
  [DocsSectionId.MULTILINE_REFERENCES]: MultilineReferencesDocs,
  [DocsSectionId.ESCAPING_BRACES]: EscapingBracesDocs,
  [DocsSectionId.TABS]: TabsDocs,
  [DocsSectionId.MULTI_SELECT]: MultiSelectDocs,
  [DocsSectionId.RUNBOOK_LIBRARY]: RunbookLibraryDocs,
  [DocsSectionId.READ_MODE]: ReadModeDocs,
  [DocsSectionId.EXPORT]: ExportDocs,
  [DocsSectionId.CLOUD_EXPORT]: CloudExportDocs,
  [DocsSectionId.CLOUD_LINKED_SYNC]: CloudLinkedSyncDocs,
  [DocsSectionId.CLOUD_FILE_MANAGEMENT]: CloudFileManagementDocs,
  [DocsSectionId.AI_AGENT]: AiAgentDocs,
  [DocsSectionId.SETTINGS]: SettingsDocs,
  [DocsSectionId.KEYBOARD_SHORTCUTS]: KeyboardShortcutsDocs,
  [DocsSectionId.QA]: QaDocs,
};
