import { RunbookBlockConfig } from "@/common/config";
import {
  BlockType,
  CloudProvider,
  EmbeddedRunbookStatus,
} from "@/common/enums";
import type {
  Block,
  CloudRunbookRef,
  EmbeddedRunbook,
  LibraryFolder,
  LibraryRunbook,
  RunbookBlock,
  Tab,
  Variable,
} from "@/common/types";

import { isLibraryPath, readLibraryPath, runbookAtPath } from "./libraryTree";
import { joinPath, splitPath } from "./path";
import { findTabByRunbookId } from "./tabs";
import { isEnumValue, isObject, isString } from "./typeGuards";

/** What a runbook block points at, and the key its content is cached under. */
export type EmbedSource = { key: string } & (
  | { local: LibraryRunbook; cloud?: never }
  | { cloud: CloudRunbookRef; local?: never }
);

/** The library a runbook block resolves against. */
export interface EmbedLibrary {
  libraryFolders: readonly LibraryFolder[];
  libraryRunbooks: readonly LibraryRunbook[];
}

export function isCloudRunbookRef(value: unknown): value is CloudRunbookRef {
  return (
    isObject(value) &&
    isEnumValue(CloudProvider, value.provider) &&
    isString(value.path)
  );
}

export function localSourceKey(runbookId: string): string {
  return [RunbookBlockConfig.LOCAL_SOURCE, runbookId].join(
    RunbookBlockConfig.KEY_SEPARATOR,
  );
}

export function cloudSourceKey(ref: CloudRunbookRef): string {
  return [
    RunbookBlockConfig.CLOUD_SOURCE,
    ref.provider,
    joinPath(splitPath(ref.path)),
  ].join(RunbookBlockConfig.KEY_SEPARATOR);
}

/** By stored id, else by path, else by label anywhere. */
export function resolveLocalRunbook(
  { libraryFolders, libraryRunbooks }: EmbedLibrary,
  block: Pick<RunbookBlock, "label" | "runbookId">,
): LibraryRunbook | null {
  const { runbookId } = block;
  const byId = runbookId && libraryRunbooks.find(({ id }) => id === runbookId);
  if (byId) {
    return byId;
  }

  const label = block.label.trim();
  if (!label) {
    return null;
  }

  const path = readLibraryPath(libraryFolders, label);
  if (isLibraryPath(path)) {
    const found = runbookAtPath(libraryRunbooks, path);
    if (found || path.rooted) {
      return found ?? null;
    }
  }

  return (
    libraryRunbooks.find((runbook) => runbook.label.trim() === label) ?? null
  );
}

export function resolveEmbedSource(
  library: EmbedLibrary,
  block: RunbookBlock,
): EmbedSource | null {
  const { cloud } = block;
  if (cloud) {
    return splitPath(cloud.path).length
      ? { key: cloudSourceKey(cloud), cloud }
      : null;
  }

  const local = resolveLocalRunbook(library, block);
  return local ? { key: localSourceKey(local.id), local } : null;
}

export function isEmbedUnresolved(
  block: RunbookBlock,
  source: EmbedSource | null,
  status: EmbeddedRunbookStatus | undefined,
): boolean {
  return block.cloud
    ? status === EmbeddedRunbookStatus.MISSING
    : !source && !!block.label.trim();
}

/** Each block's last source. */
const blockSources = new WeakMap<
  RunbookBlock,
  EmbedLibrary & { source: EmbedSource | null }
>();

function cachedEmbedSource(
  { libraryFolders, libraryRunbooks }: EmbedLibrary,
  block: RunbookBlock,
): EmbedSource | null {
  const cached = blockSources.get(block);
  if (
    cached?.libraryRunbooks === libraryRunbooks &&
    cached.libraryFolders === libraryFolders
  ) {
    return cached.source;
  }

  const library = { libraryRunbooks, libraryFolders };
  const source = resolveEmbedSource(library, block);
  blockSources.set(block, { ...library, source });

  return source;
}

export function isEmbedBlockUnresolved(
  block: RunbookBlock,
  library: EmbedLibrary,
  embeddedRunbooks: Readonly<Record<string, EmbeddedRunbook>>,
): boolean {
  const source = cachedEmbedSource(library, block);
  const status = source ? embeddedRunbooks[source.key]?.status : undefined;

  return isEmbedUnresolved(block, source, status);
}

export function hasUnresolvedEmbeds(
  blocks: readonly RunbookBlock[],
  library: EmbedLibrary,
  embeddedRunbooks: Readonly<Record<string, EmbeddedRunbook>>,
): boolean {
  return blocks.some((block) =>
    isEmbedBlockUnresolved(block, library, embeddedRunbooks),
  );
}

/** The library runbook `block` embeds. */
export function embeddedRunbookId(
  block: Block,
  library: EmbedLibrary,
  embeddedRunbooks: Readonly<Record<string, EmbeddedRunbook>>,
): string | undefined {
  if (block.type !== BlockType.RUNBOOK) {
    return undefined;
  }

  const source = cachedEmbedSource(library, block);
  return source?.cloud
    ? embeddedRunbooks[source.key]?.runbookId
    : source?.local.id;
}

export interface EmbedLookup extends EmbedLibrary {
  embeddedRunbooks: Readonly<Record<string, EmbeddedRunbook>>;
  tabs: readonly Tab[];
}

/** The embedded runbook's variables. */
export function embeddedVariables(
  block: RunbookBlock,
  lookup: EmbedLookup,
): Variable[] | null {
  const source = cachedEmbedSource(lookup, block);
  if (!source) {
    return null;
  }

  const entry = lookup.embeddedRunbooks[source.key];
  const runbookId = source.local?.id ?? entry?.runbookId;
  const openTab = runbookId
    ? findTabByRunbookId(lookup.tabs, runbookId)
    : undefined;

  return openTab?.variables ?? entry?.content?.variables ?? null;
}

export function embedScopeId(scopeId: string, id: string): string {
  return [scopeId, id].join(RunbookBlockConfig.SCOPE_SEPARATOR);
}
