import { LibraryFolderConfig, RunbookConfig } from "@/common/config";
import { CloudProvider, EmbeddedRunbookStatus } from "@/common/enums";
import type { RunbookBlock } from "@/common/types";
import { describe, expect, it } from "vitest";

import {
  cloudSourceKey,
  embeddedRunbookId,
  localSourceKey,
  resolveEmbedSource,
  resolveLocalRunbook,
  type EmbedLibrary,
} from "./embeddedRunbook";

const library: EmbedLibrary = {
  libraryRunbooks: [
    { id: "deploy", label: "Deploy", filename: "deploy.json" },
    { id: "backup", label: "Backup", filename: "backup.json" },
    { id: "deploy-copy", label: "Deploy", filename: "deploy (1).json" },
    { id: "rollback", label: "Rollback", filename: "", folderId: "ops" },
    {
      id: "untitled",
      label: RunbookConfig.DEFAULT_LABEL,
      filename: "",
      folderId: "new",
    },
  ],
  libraryFolders: [
    { id: "ops", name: "Ops", parentId: null },
    { id: "new", name: LibraryFolderConfig.DEFAULT_NAME, parentId: "ops" },
  ],
};

function block(fields: Partial<RunbookBlock>): RunbookBlock {
  return { id: "block", type: "runbook", label: "", ...fields };
}

describe("resolveLocalRunbook", () => {
  it("finds a runbook by its label, first match winning", () => {
    expect(resolveLocalRunbook(library, block({ label: "Deploy" }))?.id).toBe(
      "deploy",
    );
  });

  it("ignores the whitespace around a label", () => {
    expect(
      resolveLocalRunbook(library, block({ label: "  Backup " }))?.id,
    ).toBe("backup");
  });

  it("prefers the stored id over the label, so a relabeled runbook is still found", () => {
    expect(
      resolveLocalRunbook(
        library,
        block({ label: "Old name", runbookId: "backup" }),
      )?.id,
    ).toBe("backup");
  });

  it("falls back to the label when the stored id is gone", () => {
    expect(
      resolveLocalRunbook(
        library,
        block({ label: "Backup", runbookId: "deleted" }),
      )?.id,
    ).toBe("backup");
  });

  it("finds nothing for an unknown or empty label", () => {
    expect(resolveLocalRunbook(library, block({ label: "Nope" }))).toBeNull();
    expect(resolveLocalRunbook(library, block({ label: "   " }))).toBeNull();
  });
});

describe("resolveLocalRunbook by path", () => {
  const resolved = (label: string) =>
    resolveLocalRunbook(library, block({ label }))?.id;

  it("finds a runbook by its path, the leading ~/ optional", () => {
    expect(resolved("~/Ops/Rollback")).toBe("rollback");
    expect(resolved("Ops/Rollback")).toBe("rollback");
    expect(resolved(" ~/Ops/Rollback ")).toBe("rollback");
    expect(resolved("~/Deploy")).toBe("deploy");
  });

  it("reads default names as any language shows them", () => {
    expect(resolved("~/Ops/New folder/Untitled runbook")).toBe("untitled");
    expect(resolved("~/Ops/Nueva carpeta/Libro sin título")).toBe("untitled");
  });

  it("never looks past the folder a rooted path names", () => {
    expect(resolved("~/Rollback")).toBeUndefined();
    expect(resolved("~/Ops/Deploy")).toBeUndefined();
    expect(resolved("~/Ops/")).toBeUndefined();
  });

  it("falls back to the label when a bare text only looks like a path", () => {
    expect(resolved("Ops/Missing")).toBeUndefined();
    expect(resolved("Rollback")).toBe("rollback");
  });
});

describe("resolveEmbedSource", () => {
  it("keys a library runbook by its id", () => {
    expect(resolveEmbedSource(library, block({ label: "Backup" }))).toEqual({
      key: localSourceKey("backup"),
      local: library.libraryRunbooks[1],
    });
  });

  it("keys a cloud runbook by its normalized path", () => {
    const cloud = {
      provider: CloudProvider.ONEDRIVE,
      path: "/ ops / deploy.json ",
    };

    expect(resolveEmbedSource(library, block({ cloud }))?.key).toBe(
      cloudSourceKey({
        provider: CloudProvider.ONEDRIVE,
        path: "ops/deploy.json",
      }),
    );
  });

  it("has no source when the block points at nothing", () => {
    expect(resolveEmbedSource(library, block({ label: "Nope" }))).toBeNull();
    expect(
      resolveEmbedSource(
        library,
        block({ cloud: { provider: CloudProvider.ONEDRIVE, path: " / " } }),
      ),
    ).toBeNull();
  });
});

describe("embeddedRunbookId", () => {
  const cloud = { provider: CloudProvider.ONEDRIVE, path: "ops/backup.json" };

  it("names a library runbook embedded by id or by label", () => {
    expect(
      embeddedRunbookId(
        block({ label: "Old name", runbookId: "backup" }),
        library,
        {},
      ),
    ).toBe("backup");
    expect(embeddedRunbookId(block({ label: "Deploy" }), library, {})).toBe(
      "deploy",
    );
    expect(
      embeddedRunbookId(block({ label: "Missing" }), library, {}),
    ).toBeUndefined();
  });

  it("names the runbook synced with an embedded cloud file", () => {
    const embeddedRunbooks = {
      [cloudSourceKey(cloud)]: {
        status: EmbeddedRunbookStatus.READY,
        content: null,
        runbookId: "backup",
      },
    };

    expect(embeddedRunbookId(block({ cloud }), library, embeddedRunbooks)).toBe(
      "backup",
    );
    expect(embeddedRunbookId(block({ cloud }), library, {})).toBeUndefined();
  });

  it("ignores blocks of other types", () => {
    expect(
      embeddedRunbookId(
        { id: "note", type: "note", text: "Deploy" },
        library,
        {},
      ),
    ).toBeUndefined();
  });
});
