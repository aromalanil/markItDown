import placeholder from "../data/placeholder";

export const WORKSPACE_STORAGE_KEY = "markitdown:workspace:v1";

export type WorkspaceNodeKind = "file" | "folder";

export interface MarkdownFileNode {
  id: string;
  kind: "file";
  name: string;
  parentId: string | null;
  content: string;
  createdAt: number;
  updatedAt: number;
}

export interface FolderNode {
  id: string;
  kind: "folder";
  name: string;
  parentId: string | null;
  isOpen: boolean;
  createdAt: number;
  updatedAt: number;
}

export type WorkspaceNode = MarkdownFileNode | FolderNode;

export interface WorkspaceState {
  version: 1;
  nodes: Record<string, WorkspaceNode>;
  activeFileId: string;
}

let fallbackCounter = 0;

/** Generates a unique node identifier for workspace files and folders. */
export const createNodeId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  fallbackCounter += 1;
  return `node-${Date.now()}-${fallbackCounter}`;
};

/** Normalizes a Markdown filename, removing path separators and defaulting extension to .md. */
export const normalizeFileName = (rawName: string): string => {
  const cleaned = rawName
    .trim()
    .replace(/[\\/\0<>:"|?*]/g, "-")
    .replace(/\s+/g, " ");
  const base = cleaned || "untitled";
  if (/\.(md|markdown|txt)$/i.test(base)) {
    return base;
  }
  return `${base}.md`;
};

/** Normalizes a folder name, falling back to "New Folder" when blank. */
export const normalizeFolderName = (rawName: string): string => {
  const cleaned = rawName
    .trim()
    .replace(/[\\/\0<>:"|?*]/g, "-")
    .replace(/\s+/g, " ");
  return cleaned || "New Folder";
};

/** Returns a filename without its extension for clean export pairing. */
export const getExportFileBaseName = (fileName: string): string => {
  const stripped = fileName.replace(/\.(md|markdown|txt)$/i, "").trim();
  return stripped || "markdown";
};

/** Deduplicates sibling node names inside the target parent folder. */
export const ensureUniqueName = (
  nodes: Record<string, WorkspaceNode>,
  parentId: string | null,
  kind: WorkspaceNodeKind,
  desiredName: string,
  excludeId?: string
): string => {
  const siblingNames = new Set(
    Object.values(nodes)
      .filter(
        (node) =>
          node.parentId === parentId &&
          node.kind === kind &&
          node.id !== excludeId
      )
      .map((node) => node.name.toLowerCase())
  );

  if (!siblingNames.has(desiredName.toLowerCase())) {
    return desiredName;
  }

  const extMatch = kind === "file" ? desiredName.match(/(\.[^.]+)$/) : null;
  const ext = extMatch ? extMatch[1] : "";
  const stem = ext ? desiredName.slice(0, -ext.length) : desiredName;

  let index = 2;
  let candidate = `${stem} (${index})${ext}`;
  while (siblingNames.has(candidate.toLowerCase())) {
    index += 1;
    candidate = `${stem} (${index})${ext}`;
  }
  return candidate;
};

/** Builds the initial single-file workspace seeded with the given content or default placeholder. */
export const createDefaultWorkspace = (
  initialContent?: string
): WorkspaceState => {
  const now = Date.now();
  const id = createNodeId();
  return {
    version: 1,
    activeFileId: id,
    nodes: {
      [id]: {
        id,
        kind: "file",
        name: "Welcome.md",
        parentId: null,
        content: initialContent ?? placeholder,
        createdAt: now,
        updatedAt: now,
      },
    },
  };
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  Boolean(value && typeof value === "object" && !Array.isArray(value));

const isValidWorkspaceNode = (key: string, value: unknown): value is WorkspaceNode => {
  if (!isPlainObject(value)) {
    return false;
  }
  if (
    value.id !== key ||
    typeof value.name !== "string" ||
    !(value.parentId === null || typeof value.parentId === "string") ||
    typeof value.createdAt !== "number" ||
    typeof value.updatedAt !== "number"
  ) {
    return false;
  }
  if (value.kind === "file") {
    return typeof value.content === "string";
  }
  if (value.kind === "folder") {
    return typeof value.isOpen === "boolean";
  }
  return false;
};

const sanitizeHierarchy = (
  rawNodes: Record<string, WorkspaceNode>
): Record<string, WorkspaceNode> => {
  const sanitized: Record<string, WorkspaceNode> = { ...rawNodes };

  for (const node of Object.values(sanitized)) {
    if (
      node.parentId !== null &&
      sanitized[node.parentId]?.kind !== "folder"
    ) {
      sanitized[node.id] = { ...node, parentId: null };
    }
  }

  for (const node of Object.values(sanitized)) {
    const visited = new Set<string>([node.id]);
    let currentParent = node.parentId;
    while (currentParent !== null) {
      if (visited.has(currentParent)) {
        sanitized[node.id] = { ...sanitized[node.id], parentId: null };
        break;
      }
      visited.add(currentParent);
      currentParent = sanitized[currentParent]?.parentId ?? null;
    }
  }

  return sanitized;
};

/** Validates persisted multi-file workspace state from storage. */
export const isValidWorkspaceState = (value: unknown): value is WorkspaceState => {
  if (!isPlainObject(value) || value.version !== 1 || !isPlainObject(value.nodes)) {
    return false;
  }
  if (typeof value.activeFileId !== "string") {
    return false;
  }

  for (const [key, node] of Object.entries(value.nodes)) {
    if (!isValidWorkspaceNode(key, node)) {
      return false;
    }
  }

  const activeNode = value.nodes[value.activeFileId];
  return isPlainObject(activeNode) && activeNode.kind === "file";
};

/** Validates and repairs parent references on a parsed workspace payload. */
export const normalizeWorkspaceState = (
  value: unknown
): WorkspaceState | null => {
  if (!isValidWorkspaceState(value)) {
    return null;
  }
  return {
    ...value,
    nodes: sanitizeHierarchy(value.nodes),
  };
};

/** Reads workspace fallback from localStorage when IndexedDB is unavailable. */
export const readFallbackWorkspace = (): WorkspaceState | null => {
  try {
    const raw = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (!raw) {
      return null;
    }
    return normalizeWorkspaceState(JSON.parse(raw));
  } catch {
    return null;
  }
};

/** Writes workspace fallback to localStorage when IndexedDB is unavailable. */
export const writeFallbackWorkspace = (state: WorkspaceState): void => {
  try {
    window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or restricted context failures
  }
};

/** Returns sorted direct children of a folder (folders first, then files alphabetically). */
export const getSortedChildren = (
  nodes: Record<string, WorkspaceNode>,
  parentId: string | null
): WorkspaceNode[] =>
  Object.values(nodes)
    .filter((node) => node.parentId === parentId)
    .sort((a, b) => {
      if (a.kind !== b.kind) {
        return a.kind === "folder" ? -1 : 1;
      }
      return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
    });

/** Returns ancestor folder names followed by the target file name. */
export const getBreadcrumbPath = (
  nodes: Record<string, WorkspaceNode>,
  nodeId: string
): string[] => {
  const parts: string[] = [];
  const visited = new Set<string>();
  let current: WorkspaceNode | undefined = nodes[nodeId];

  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    parts.unshift(current.name);
    current = current.parentId ? nodes[current.parentId] : undefined;
  }

  return parts;
};

/** Returns true if candidateDescendantId sits anywhere beneath ancestorId. */
export const isDescendantOf = (
  nodes: Record<string, WorkspaceNode>,
  ancestorId: string,
  candidateDescendantId: string | null
): boolean => {
  const visited = new Set<string>();
  let currentId = candidateDescendantId;

  while (currentId !== null && !visited.has(currentId)) {
    if (currentId === ancestorId) {
      return true;
    }
    visited.add(currentId);
    currentId = nodes[currentId]?.parentId ?? null;
  }

  return false;
};

/** Creates and activates a new Markdown file inside the specified parent folder. */
export const createFileInWorkspace = (
  state: WorkspaceState,
  parentId: string | null = null,
  desiredName = "untitled.md",
  initialContent = ""
): WorkspaceState => {
  const now = Date.now();
  const safeParent =
    parentId && state.nodes[parentId]?.kind === "folder" ? parentId : null;
  const normalized = normalizeFileName(desiredName);
  const name = ensureUniqueName(state.nodes, safeParent, "file", normalized);
  const id = createNodeId();

  const nextNodes: Record<string, WorkspaceNode> = {
    ...state.nodes,
    [id]: {
      id,
      kind: "file",
      name,
      parentId: safeParent,
      content: initialContent,
      createdAt: now,
      updatedAt: now,
    },
  };

  if (safeParent) {
    const parentFolder = nextNodes[safeParent];
    if (parentFolder?.kind === "folder") {
      nextNodes[safeParent] = { ...parentFolder, isOpen: true };
    }
  }

  return {
    ...state,
    nodes: nextNodes,
    activeFileId: id,
  };
};

/** Creates a new expanded folder inside the specified parent folder. */
export const createFolderInWorkspace = (
  state: WorkspaceState,
  parentId: string | null = null,
  desiredName = "New Folder"
): { nextState: WorkspaceState; folderId: string } => {
  const now = Date.now();
  const safeParent =
    parentId && state.nodes[parentId]?.kind === "folder" ? parentId : null;
  const normalized = normalizeFolderName(desiredName);
  const name = ensureUniqueName(state.nodes, safeParent, "folder", normalized);
  const id = createNodeId();

  const nextNodes: Record<string, WorkspaceNode> = {
    ...state.nodes,
    [id]: {
      id,
      kind: "folder",
      name,
      parentId: safeParent,
      isOpen: true,
      createdAt: now,
      updatedAt: now,
    },
  };

  if (safeParent) {
    const parentFolder = nextNodes[safeParent];
    if (parentFolder?.kind === "folder") {
      nextNodes[safeParent] = { ...parentFolder, isOpen: true };
    }
  }

  return {
    nextState: {
      ...state,
      nodes: nextNodes,
    },
    folderId: id,
  };
};

/** Updates the content of a file node. */
export const updateFileContentInWorkspace = (
  state: WorkspaceState,
  fileId: string,
  content: string
): WorkspaceState => {
  const target = state.nodes[fileId];
  if (!target || target.kind !== "file" || target.content === content) {
    return state;
  }

  return {
    ...state,
    nodes: {
      ...state.nodes,
      [fileId]: {
        ...target,
        content,
        updatedAt: Date.now(),
      },
    },
  };
};

/** Renames a file or folder with sibling deduplication. */
export const renameNodeInWorkspace = (
  state: WorkspaceState,
  nodeId: string,
  rawName: string
): WorkspaceState => {
  const target = state.nodes[nodeId];
  if (!target) {
    return state;
  }

  const normalized =
    target.kind === "file"
      ? normalizeFileName(rawName)
      : normalizeFolderName(rawName);
  const uniqueName = ensureUniqueName(
    state.nodes,
    target.parentId,
    target.kind,
    normalized,
    nodeId
  );

  if (uniqueName === target.name) {
    return state;
  }

  return {
    ...state,
    nodes: {
      ...state.nodes,
      [nodeId]: {
        ...target,
        name: uniqueName,
        updatedAt: Date.now(),
      },
    },
  };
};

/** Toggles a folder's expanded/collapsed state. */
export const toggleFolderInWorkspace = (
  state: WorkspaceState,
  folderId: string
): WorkspaceState => {
  const folder = state.nodes[folderId];
  if (!folder || folder.kind !== "folder") {
    return state;
  }

  return {
    ...state,
    nodes: {
      ...state.nodes,
      [folderId]: {
        ...folder,
        isOpen: !folder.isOpen,
      },
    },
  };
};

/** Duplicates a Markdown file in the same folder and activates the copy. */
export const duplicateFileInWorkspace = (
  state: WorkspaceState,
  fileId: string
): WorkspaceState => {
  const target = state.nodes[fileId];
  if (!target || target.kind !== "file") {
    return state;
  }

  const extMatch = target.name.match(/(\.[^.]+)$/);
  const ext = extMatch ? extMatch[1] : ".md";
  const stem = target.name.slice(0, -ext.length);
  return createFileInWorkspace(
    state,
    target.parentId,
    `${stem} copy${ext}`,
    target.content
  );
};

/** Moves a file or folder into another folder (or root when targetParentId is null). */
export const moveNodeInWorkspace = (
  state: WorkspaceState,
  nodeId: string,
  targetParentId: string | null
): WorkspaceState => {
  const node = state.nodes[nodeId];
  if (!node || node.parentId === targetParentId) {
    return state;
  }

  if (targetParentId !== null) {
    const targetFolder = state.nodes[targetParentId];
    if (!targetFolder || targetFolder.kind !== "folder") {
      return state;
    }
    if (
      node.kind === "folder" &&
      isDescendantOf(state.nodes, nodeId, targetParentId)
    ) {
      return state;
    }
  }

  const uniqueName = ensureUniqueName(
    state.nodes,
    targetParentId,
    node.kind,
    node.name,
    nodeId
  );

  const nextNodes: Record<string, WorkspaceNode> = {
    ...state.nodes,
    [nodeId]: {
      ...node,
      parentId: targetParentId,
      name: uniqueName,
      updatedAt: Date.now(),
    },
  };

  if (targetParentId !== null) {
    const targetFolder = nextNodes[targetParentId];
    if (targetFolder?.kind === "folder") {
      nextNodes[targetParentId] = { ...targetFolder, isOpen: true };
    }
  }

  return {
    ...state,
    nodes: nextNodes,
  };
};

const collectFirstFileId = (
  nodes: Record<string, WorkspaceNode>,
  parentId: string | null
): string | null => {
  const children = getSortedChildren(nodes, parentId);
  for (const child of children) {
    if (child.kind === "file") {
      return child.id;
    }
    const nested = collectFirstFileId(nodes, child.id);
    if (nested) {
      return nested;
    }
  }
  return null;
};

/** Deletes a file or folder subtree, ensuring a valid active file always remains. */
export const deleteNodeFromWorkspace = (
  state: WorkspaceState,
  nodeId: string
): WorkspaceState => {
  const target = state.nodes[nodeId];
  if (!target) {
    return state;
  }

  const toDelete = new Set<string>([nodeId]);
  if (target.kind === "folder") {
    let added = true;
    while (added) {
      added = false;
      for (const node of Object.values(state.nodes)) {
        if (
          node.parentId !== null &&
          toDelete.has(node.parentId) &&
          !toDelete.has(node.id)
        ) {
          toDelete.add(node.id);
          added = true;
        }
      }
    }
  }

  const remainingNodes: Record<string, WorkspaceNode> = {};
  for (const [id, node] of Object.entries(state.nodes)) {
    if (!toDelete.has(id)) {
      remainingNodes[id] = node;
    }
  }

  let nextActiveFileId = state.activeFileId;
  if (!remainingNodes[nextActiveFileId] || remainingNodes[nextActiveFileId].kind !== "file") {
    const fallbackFileId = collectFirstFileId(remainingNodes, null);
    if (fallbackFileId) {
      nextActiveFileId = fallbackFileId;
    } else {
      const now = Date.now();
      const freshId = createNodeId();
      remainingNodes[freshId] = {
        id: freshId,
        kind: "file",
        name: "untitled.md",
        parentId: null,
        content: "",
        createdAt: now,
        updatedAt: now,
      };
      nextActiveFileId = freshId;
    }
  }

  return {
    ...state,
    nodes: remainingNodes,
    activeFileId: nextActiveFileId,
  };
};

/** Imports one or more external Markdown files into the workspace and selects the last one. */
export const importFilesInWorkspace = (
  state: WorkspaceState,
  files: ReadonlyArray<{ name: string; content: string }>,
  parentId: string | null = null
): WorkspaceState => {
  let nextState = state;
  for (const file of files) {
    nextState = createFileInWorkspace(
      nextState,
      parentId,
      file.name,
      file.content
    );
  }
  return nextState;
};

/** Safely retrieves the active MarkdownFileNode from workspace state. */
export const getActiveFile = (state: WorkspaceState): MarkdownFileNode => {
  const node = state.nodes[state.activeFileId];
  if (node && node.kind === "file") {
    return node;
  }
  const fallback = Object.values(state.nodes).find(
    (item): item is MarkdownFileNode => item.kind === "file"
  );
  if (fallback) {
    return fallback;
  }
  const defaultWorkspace = createDefaultWorkspace();
  return defaultWorkspace.nodes[defaultWorkspace.activeFileId] as MarkdownFileNode;
};
