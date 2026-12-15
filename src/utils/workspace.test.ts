import { afterEach, describe, expect, it, vi } from "vitest";
import placeholder from "../data/placeholder";
import {
  createDefaultWorkspace,
  createFileInWorkspace,
  createFolderInWorkspace,
  deleteNodeFromWorkspace,
  duplicateFileInWorkspace,
  getActiveFile,
  getBreadcrumbPath,
  getExportFileBaseName,
  getSortedChildren,
  importFilesInWorkspace,
  isValidWorkspaceState,
  moveNodeInWorkspace,
  normalizeFileName,
  normalizeWorkspaceState,
  readFallbackWorkspace,
  renameNodeInWorkspace,
  toggleFolderInWorkspace,
  updateFileContentInWorkspace,
  WORKSPACE_STORAGE_KEY,
  writeFallbackWorkspace,
} from "./workspace";
import { readWorkspaceFromDb, writeWorkspaceToDb } from "./workspaceDb";

const installInMemoryIndexedDb = () => {
  const store = new Map<string, unknown>();

  const mockDb = {
    objectStoreNames: {
      contains: () => true,
    },
    createObjectStore: vi.fn(),
    close: vi.fn(),
    transaction: () => ({
      objectStore: () => ({
        get: (key: string) => {
          const req: { result?: unknown; onsuccess?: () => void } = {};
          queueMicrotask(() => {
            req.result = store.get(key);
            req.onsuccess?.();
          });
          return req;
        },
        put: (value: unknown, key: string) => {
          const req: { onsuccess?: () => void } = {};
          queueMicrotask(() => {
            store.set(key, value);
            req.onsuccess?.();
          });
          return req;
        },
      }),
    }),
  };

  Object.defineProperty(window, "indexedDB", {
    configurable: true,
    writable: true,
    value: {
      open: () => {
        const req: {
          result?: typeof mockDb;
          onupgradeneeded?: () => void;
          onsuccess?: () => void;
        } = { result: mockDb };
        queueMicrotask(() => {
          req.onupgradeneeded?.();
          req.onsuccess?.();
        });
        return req;
      },
    },
  });

  return store;
};

describe("workspace tree utilities and IndexedDB persistence", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    Object.defineProperty(window, "indexedDB", {
      configurable: true,
      writable: true,
      value: undefined,
    });
  });

  it("reads and writes workspace state via IndexedDB when available and falls back safely", async () => {
    installInMemoryIndexedDb();
    expect(await readWorkspaceFromDb()).toBeNull();

    const state = createDefaultWorkspace("# IDB Note");
    await writeWorkspaceToDb(state);

    const loaded = await readWorkspaceFromDb();
    expect(loaded).not.toBeNull();
    expect(getActiveFile(loaded!).content).toBe("# IDB Note");

    // When IndexedDB is absent, fallback uses localStorage safely
    Object.defineProperty(window, "indexedDB", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    await writeWorkspaceToDb(state);
    const fallbackLoaded = await readWorkspaceFromDb();
    expect(getActiveFile(fallbackLoaded!).content).toBe("# IDB Note");
  });

  it("validates workspace state and breaks invalid parent references cleanly", () => {
    const base = createDefaultWorkspace("# Hello");
    expect(getActiveFile(base).content).toBe("# Hello");
    expect(getActiveFile(createDefaultWorkspace()).content).toBe(placeholder);
    expect(isValidWorkspaceState(base)).toBe(true);
    expect(isValidWorkspaceState({ version: 2 })).toBe(false);

    const broken = {
      ...base,
      nodes: {
        ...base.nodes,
        [base.activeFileId]: {
          ...base.nodes[base.activeFileId],
          parentId: "missing-folder",
        },
      },
    };
    writeFallbackWorkspace(broken);
    expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).not.toBeNull();
    const recovered = readFallbackWorkspace();
    expect(recovered?.nodes[recovered.activeFileId].parentId).toBeNull();
    expect(normalizeWorkspaceState({ invalid: true })).toBeNull();
  });

  it("supports folder/file CRUD, unique naming, rename, duplicate, breadcrumbs, and sorting", () => {
    let state = createDefaultWorkspace("# Root");
    const rootId = state.activeFileId;

    const { nextState: withFolder, folderId } = createFolderInWorkspace(
      state,
      null,
      "docs"
    );
    state = withFolder;
    state = createFileInWorkspace(state, folderId, "guide", "# Guide");
    const guideId = state.activeFileId;

    expect(getBreadcrumbPath(state.nodes, guideId)).toEqual([
      "docs",
      "guide.md",
    ]);
    expect(getExportFileBaseName("guide.md")).toBe("guide");
    expect(normalizeFileName("  my/notes  ")).toBe("my-notes.md");

    state = duplicateFileInWorkspace(state, guideId);
    expect(getActiveFile(state).name).toBe("guide copy.md");

    state = renameNodeInWorkspace(state, guideId, "guide copy.md");
    expect(state.nodes[guideId].name).toBe("guide copy (2).md");

    const rootChildren = getSortedChildren(state.nodes, null);
    expect(rootChildren[0].kind).toBe("folder");
    expect(rootChildren[1].id).toBe(rootId);

    state = toggleFolderInWorkspace(state, folderId);
    const toggledFolder = state.nodes[folderId];
    expect(toggledFolder.kind === "folder" && toggledFolder.isOpen).toBe(false);
  });

  it("updates content, imports files, prevents circular folder moves, and protects last file on delete", () => {
    let state = createDefaultWorkspace("# Initial");
    const rootId = state.activeFileId;

    const f1 = createFolderInWorkspace(state, null, "Parent");
    state = f1.nextState;
    const f2 = createFolderInWorkspace(state, f1.folderId, "Child");
    state = f2.nextState;

    const circularAttempt = moveNodeInWorkspace(state, f1.folderId, f2.folderId);
    expect(circularAttempt.nodes[f1.folderId].parentId).toBeNull();

    state = moveNodeInWorkspace(state, rootId, f2.folderId);
    expect(state.nodes[rootId].parentId).toBe(f2.folderId);

    state = updateFileContentInWorkspace(state, rootId, "# Updated");
    expect(state.nodes[rootId].kind === "file" && state.nodes[rootId].content).toBe(
      "# Updated"
    );

    state = importFilesInWorkspace(state, [
      { name: "notes.md", content: "# Imported" },
    ]);
    expect(getActiveFile(state).name).toBe("notes.md");
    expect(getActiveFile(state).content).toBe("# Imported");

    state = deleteNodeFromWorkspace(state, f1.folderId);
    expect(state.nodes[f2.folderId]).toBeUndefined();
    expect(state.nodes[rootId]).toBeUndefined();

    state = deleteNodeFromWorkspace(state, state.activeFileId);
    expect(Object.keys(state.nodes)).toHaveLength(1);
    expect(getActiveFile(state).name).toBe("untitled.md");
  });
});
