import { CloudProvider } from "@/common/enums";
import type {
  Block,
  LibraryRunbook,
  RunbookContent,
  RunbookStats,
  RunbookSync,
  Tab,
} from "@/common/types";
import type { CloudFileLocation } from "@/services/cloud";
import { holdsSecrets } from "@/services/vault";
import { localSourceKey } from "@/utils/embeddedRunbook";
import { generateId } from "@/utils/id";
import type { SearchField } from "@/utils/librarySearch";
import { buildDuplicateName } from "@/utils/string";

import type { StoreKit } from "@/store/kit";
import { getTabByRunbookId } from "@/store/selectors";
import { contentCopy, tabContent } from "@/store/tabState";
import type { EmbedState } from "./embeds";
import type { SyncService } from "./sync";
import type { VaultRecords } from "./vault";

export function createContentService(
  kit: StoreKit,
  deps: SyncService & EmbedState & VaultRecords,
) {
  const { get, contentDb } = kit;
  const {
    forgetSyncState,
    trackCloudChanges,
    invalidateEmbed,
    markRunbookSecured,
  } = deps;

  const tabStats = new WeakMap<Tab, RunbookStats>();
  const storedStats = new Map<string, Promise<RunbookStats | null>>();
  const storedRunbookBlocks = new Map<string, Promise<Block[] | null>>();
  const storedSearchFields = new Map<string, Promise<SearchField[] | null>>();

  const storedCaches = [storedStats, storedRunbookBlocks, storedSearchFields];

  const forgetStored = (runbookId: string) =>
    storedCaches.forEach((cache) => cache.delete(runbookId));

  const forgetAllStored = () => storedCaches.forEach((cache) => cache.clear());

  const writeRunbookContent = async (
    runbookId: string,
    content: RunbookContent,
  ) => {
    await contentDb.put(runbookId, content);

    markRunbookSecured(runbookId, holdsSecrets(content));
    forgetStored(runbookId);
    invalidateEmbed(localSourceKey(runbookId));
  };

  const deleteRunbookContent = async (runbookId: string) => {
    await contentDb.delete(runbookId);

    forgetStored(runbookId);
    forgetSyncState(runbookId);
  };

  const cloudFileSync = (
    provider: CloudProvider,
    { file, folderId }: CloudFileLocation,
  ): RunbookSync => ({ provider, filename: file.name, folderId });

  const runbookLinkedTo = (link: RunbookSync) =>
    get().libraryRunbooks.find(
      (item) =>
        item.sync?.provider === link.provider &&
        item.sync.filename === link.filename &&
        item.sync.folderId === link.folderId,
    )?.id;

  /** Derives from a closed runbook's stored content, once per write. */
  const readStored = <T>(
    cache: Map<string, Promise<T | null>>,
    runbookId: string,
    derive: (content: RunbookContent) => T,
  ): Promise<T | null> => {
    let derived = cache.get(runbookId);
    if (derived) {
      return derived;
    }

    derived = contentDb
      .get(runbookId)
      .then((content) => (content ? derive(content) : null))
      .catch((error) => {
        cache.delete(runbookId);
        console.warn("Failed to read runbook:", runbookId, error);

        return null;
      });

    cache.set(runbookId, derived);
    return derived;
  };

  /** The runbook's content as the tab holds it, else as the DB holds it. */
  const readRunbookContent = async (runbookId: string) => {
    const openTab = getTabByRunbookId(get(), runbookId);
    return openTab ? tabContent(openTab) : await contentDb.get(runbookId);
  };

  /** Stores a fresh-id copy of `source`'s content, returning the copy's entry. */
  const writeRunbookCopy = async (
    source: LibraryRunbook,
    stored: RunbookContent,
    { label, folderId }: Pick<LibraryRunbook, "label" | "folderId">,
    takenFilenames: Set<string>,
  ): Promise<LibraryRunbook> => {
    const filename = source.filename
      ? buildDuplicateName(source.filename, (candidate) =>
          takenFilenames.has(candidate),
        )
      : "";

    takenFilenames.add(filename);

    const id = generateId();
    const copy = contentCopy(stored);
    await writeRunbookContent(id, copy);

    return {
      id,
      label,
      filename,
      named: source.named,
      folderId,
      secured: holdsSecrets(copy),
    };
  };

  /** Writes a tab's content outside the debounced save, in the background. */
  const persistTabContent = (runbookId: string, tab: Tab) => {
    const content = tabContent(tab);
    writeRunbookContent(runbookId, content).catch((error) =>
      console.warn("Failed to persist runbook content:", error),
    );

    trackCloudChanges(runbookId, content);
  };

  return {
    storedStats,
    storedRunbookBlocks,
    storedSearchFields,
    tabStats,
    readStored,
    forgetAllStored,
    writeRunbookContent,
    deleteRunbookContent,
    persistTabContent,
    cloudFileSync,
    runbookLinkedTo,
    readRunbookContent,
    writeRunbookCopy,
  };
}

export type ContentService = ReturnType<typeof createContentService>;
