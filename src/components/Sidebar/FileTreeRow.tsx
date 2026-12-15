import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import styled from "@emotion/styled";
import {
  LuChevronDown,
  LuChevronRight,
  LuCopy,
  LuFilePlus,
  LuFileText,
  LuFolder,
  LuFolderOpen,
  LuPencil,
  LuTrash2,
} from "react-icons/lu";
import { getSortedChildren, type WorkspaceNode } from "../../utils/workspace";

interface FileTreeRowProps {
  node: WorkspaceNode;
  nodes: Record<string, WorkspaceNode>;
  depth: number;
  activeFileId: string;
  renamingId: string | null;
  dragOverFolderId: string | null;
  onSelectFile: (fileId: string) => void;
  onToggleFolder: (folderId: string) => void;
  onCreateFile: (parentId: string) => void;
  onStartRename: (nodeId: string) => void;
  onCommitRename: (nodeId: string, newName: string) => void;
  onCancelRename: () => void;
  onDuplicateFile: (fileId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onDragStartNode: (nodeId: string, event: DragEvent) => void;
  onDragOverFolder: (folderId: string | null, event: DragEvent) => void;
  onDropOnFolder: (folderId: string | null, event: DragEvent) => void;
}

interface RenameRowFormProps {
  initialName: string;
  kind: WorkspaceNode["kind"];
  onCommit: (nextName: string) => void;
  onCancel: () => void;
}

function RenameRowForm({
  initialName,
  kind,
  onCommit,
  onCancel,
}: RenameRowFormProps) {
  const [draftName, setDraftName] = useState(initialName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const scrollInputIntoView = () => {
      const input = inputRef.current;
      if (input && document.activeElement === input) {
        input.scrollIntoView?.({ block: "nearest" });
      }
    };

    const timer = window.setTimeout(() => {
      const input = inputRef.current;
      if (!input) {
        return;
      }
      input.focus();
      const dotIndex = kind === "file" ? initialName.lastIndexOf(".") : -1;
      input.setSelectionRange(0, dotIndex > 0 ? dotIndex : initialName.length);
      scrollInputIntoView();
    }, 0);

    window.addEventListener("resize", scrollInputIntoView);
    const visualViewport = window.visualViewport;
    visualViewport?.addEventListener("resize", scrollInputIntoView);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", scrollInputIntoView);
      visualViewport?.removeEventListener("resize", scrollInputIntoView);
    };
  }, [initialName, kind]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onCommit(draftName);
    } else if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  return (
    <RenameForm
      onSubmit={(e) => {
        e.preventDefault();
        onCommit(draftName);
      }}
    >
      <RowIcon aria-hidden="true">
        {kind === "folder" ? <LuFolderOpen /> : <LuFileText />}
      </RowIcon>
      <RenameInput
        ref={inputRef}
        value={draftName}
        onChange={(e) => setDraftName(e.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => onCommit(draftName)}
        aria-label={`Rename ${initialName}`}
      />
    </RenameForm>
  );
}

/** Recursive Explorer row rendering folders, files, inline rename, drag-and-drop, and row actions. */
export function FileTreeRow({
  node,
  nodes,
  depth,
  activeFileId,
  renamingId,
  dragOverFolderId,
  onSelectFile,
  onToggleFolder,
  onCreateFile,
  onStartRename,
  onCommitRename,
  onCancelRename,
  onDuplicateFile,
  onDeleteNode,
  onDragStartNode,
  onDragOverFolder,
  onDropOnFolder,
}: FileTreeRowProps) {
  const isRenaming = renamingId === node.id;
  const isActiveFile = node.kind === "file" && node.id === activeFileId;
  const isDropTarget = node.kind === "folder" && dragOverFolderId === node.id;

  const children =
    node.kind === "folder" && node.isOpen ? getSortedChildren(nodes, node.id) : [];

  const handleRowClick = () => {
    if (isRenaming) {
      return;
    }
    if (node.kind === "folder") {
      onToggleFolder(node.id);
    } else {
      onSelectFile(node.id);
    }
  };

  const stopAndRun =
    (fn: () => void) => (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      fn();
    };

  return (
    <TreeBranch>
      <RowContainer
        depth={depth}
        isActive={isActiveFile}
        isDropTarget={isDropTarget}
        draggable={!isRenaming}
        onDragStart={(e) => onDragStartNode(node.id, e)}
        onDragOver={(e) => {
          if (node.kind === "folder") {
            onDragOverFolder(node.id, e);
          }
        }}
        onDrop={(e) => {
          if (node.kind === "folder") {
            onDropOnFolder(node.id, e);
          }
        }}
      >
        {isRenaming ? (
          <RenameRowForm
            initialName={node.name}
            kind={node.kind}
            onCommit={(nextName) => onCommitRename(node.id, nextName)}
            onCancel={onCancelRename}
          />
        ) : (
          <RowMainButton
            type="button"
            onClick={handleRowClick}
            aria-current={isActiveFile ? "page" : undefined}
            aria-expanded={node.kind === "folder" ? node.isOpen : undefined}
          >
            {node.kind === "folder" ? (
              <>
                <ChevronIcon aria-hidden="true">
                  {node.isOpen ? <LuChevronDown /> : <LuChevronRight />}
                </ChevronIcon>
                <RowIcon aria-hidden="true">
                  {node.isOpen ? <LuFolderOpen /> : <LuFolder />}
                </RowIcon>
              </>
            ) : (
              <FileIconSlot aria-hidden="true">
                <LuFileText />
              </FileIconSlot>
            )}
            <NodeName isActive={isActiveFile} title={node.name}>
              {node.name}
            </NodeName>
          </RowMainButton>
        )}

        {!isRenaming && (
          <RowActions className="tree-row-actions" isActive={isActiveFile}>
            {node.kind === "folder" && (
              <RowActionBtn
                type="button"
                title={`New file in ${node.name}`}
                aria-label={`New file in ${node.name}`}
                onClick={stopAndRun(() => onCreateFile(node.id))}
              >
                <LuFilePlus aria-hidden="true" />
              </RowActionBtn>
            )}
            <RowActionBtn
              type="button"
              title={`Rename ${node.name}`}
              aria-label={`Rename ${node.name}`}
              onClick={stopAndRun(() => onStartRename(node.id))}
            >
              <LuPencil aria-hidden="true" />
            </RowActionBtn>
            {node.kind === "file" && (
              <RowActionBtn
                type="button"
                title={`Duplicate ${node.name}`}
                aria-label={`Duplicate ${node.name}`}
                onClick={stopAndRun(() => onDuplicateFile(node.id))}
              >
                <LuCopy aria-hidden="true" />
              </RowActionBtn>
            )}
            <RowActionBtn
              type="button"
              title={`Delete ${node.name}`}
              aria-label={`Delete ${node.name}`}
              tone="danger"
              onClick={stopAndRun(() => onDeleteNode(node.id))}
            >
              <LuTrash2 aria-hidden="true" />
            </RowActionBtn>
          </RowActions>
        )}
      </RowContainer>

      {children.length > 0 && (
        <NestedGroup role="group">
          {children.map((child) => (
            <FileTreeRow
              key={child.id}
              node={child}
              nodes={nodes}
              depth={depth + 1}
              activeFileId={activeFileId}
              renamingId={renamingId}
              dragOverFolderId={dragOverFolderId}
              onSelectFile={onSelectFile}
              onToggleFolder={onToggleFolder}
              onCreateFile={onCreateFile}
              onStartRename={onStartRename}
              onCommitRename={onCommitRename}
              onCancelRename={onCancelRename}
              onDuplicateFile={onDuplicateFile}
              onDeleteNode={onDeleteNode}
              onDragStartNode={onDragStartNode}
              onDragOverFolder={onDragOverFolder}
              onDropOnFolder={onDropOnFolder}
            />
          ))}
        </NestedGroup>
      )}
    </TreeBranch>
  );
}

const TreeBranch = styled.li`
  list-style: none;
`;

const NestedGroup = styled.ul`
  margin: 0;
  padding: 0;
`;

const RowContainer = styled("div", {
  shouldForwardProp: (prop) =>
    prop !== "depth" && prop !== "isActive" && prop !== "isDropTarget",
})<{ depth: number; isActive: boolean; isDropTarget: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem;
  min-height: 2.125rem;
  padding: 0.125rem 0.375rem 0.125rem ${({ depth }) => `${depth * 0.875 + 0.5}rem`};
  background-color: ${({ isActive, isDropTarget }) => {
    if (isDropTarget) {
      return "var(--elevated-surface-color)";
    }
    return isActive ? "var(--body-color)" : "transparent";
  }};
  border: 1px solid
    ${({ isActive, isDropTarget }) => {
      if (isDropTarget) {
        return "var(--link-color)";
      }
      return isActive ? "var(--table-border-color)" : "transparent";
    }};
  box-shadow: ${({ isActive }) =>
    isActive ? "inset 2px 0 0 var(--primary-color)" : "none"};
  transition:
    background-color 120ms ease,
    border-color 120ms ease;

  &:hover {
    background-color: ${({ isActive }) =>
      isActive ? "var(--body-color)" : "rgba(128, 128, 128, 0.08)"};
  }

  &:hover .tree-row-actions,
  &:focus-within .tree-row-actions {
    opacity: 1;
    pointer-events: auto;
  }

  @media screen and (max-width: 899.95px) {
    min-height: 2.5rem;
  }
`;

const RowMainButton = styled.button`
  flex: 1;
  min-width: 0;
  min-height: 1.875rem;
  border: none;
  background: transparent;
  padding: 0;
  display: flex;
  align-items: center;
  gap: 0.375rem;
  text-align: left;
  font-family: inherit;
  font-size: 0.84375rem;
  color: var(--primary-text-color);
  cursor: pointer;

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
    border-radius: 4px;
  }
`;

const ChevronIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.875rem;
  color: var(--muted-text-color);
  flex-shrink: 0;
`;

const RowIcon = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  color: var(--muted-text-color);
  flex-shrink: 0;
`;

const FileIconSlot = styled(RowIcon)`
  margin-left: 0.25rem;
`;

const NodeName = styled("span", {
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive: boolean }>`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: ${({ isActive }) => (isActive ? 600 : 400)};
`;

const RowActions = styled("div", {
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive: boolean }>`
  display: flex;
  align-items: center;
  gap: 0.125rem;
  flex-shrink: 0;
  opacity: ${({ isActive }) => (isActive ? 1 : 0)};
  pointer-events: ${({ isActive }) => (isActive ? "auto" : "none")};
  transition: opacity 120ms ease;

  @media (hover: none) {
    opacity: 1;
    pointer-events: auto;
  }
`;

const RowActionBtn = styled("button", {
  shouldForwardProp: (prop) => prop !== "tone",
})<{ tone?: "danger" }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.625rem;
  height: 1.625rem;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--muted-text-color);
  font-size: 0.85rem;
  cursor: pointer;

  &:hover {
    background-color: var(--body-accent-color);
    color: ${({ tone }) =>
      tone === "danger" ? "#d32f2f" : "var(--primary-text-color)"};
  }

  .dark &:hover {
    color: ${({ tone }) =>
      tone === "danger" ? "#f87171" : "var(--primary-text-color)"};
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 1px;
  }

  @media screen and (max-width: 899.95px) {
    width: 2rem;
    height: 2rem;
    font-size: 0.95rem;
  }
`;

const RenameForm = styled.form`
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

const RenameInput = styled.input`
  flex: 1;
  min-width: 0;
  height: 1.75rem;
  padding: 0 0.375rem;
  border-radius: 4px;
  border: 1px solid var(--link-color);
  background-color: var(--body-color);
  color: var(--primary-text-color);
  font-family: inherit;
  font-size: 0.84375rem;

  &:focus {
    outline: none;
  }
`;
