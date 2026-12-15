import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import styled from "@emotion/styled";
import {
  LuExternalLink,
  LuFilePlus,
  LuFileUp,
  LuFolderPlus,
  LuGithub,
  LuShieldCheck,
  LuX,
} from "react-icons/lu";
import { useThemeRhinoState } from "../../store/themeStore";
import { useWorkspaceRhinoState } from "../../store/workspaceStore";
import {
  createFileInWorkspace,
  createFolderInWorkspace,
  deleteNodeFromWorkspace,
  duplicateFileInWorkspace,
  getSortedChildren,
  importFilesInWorkspace,
  moveNodeInWorkspace,
  renameNodeInWorkspace,
  toggleFolderInWorkspace,
  type WorkspaceState,
} from "../../utils/workspace";
import MarkDownLogo from "../Logo/Logo";
import ThemeSwatches from "../ThemeSelector/ThemeSwatches";
import DarkModeToggle from "../DarkModeToggle/DarkModeToggle";
import { Toast } from "../common/Toast";
import { FileTreeRow } from "./FileTreeRow";

interface SidebarContentProps {
  showDrawerHeader?: boolean;
  stableViewportHeight?: number | null;
  onRequestClose?: () => void;
}

const THEME_DISPLAY_NAMES: Record<string, string> = {
  Old_Default: "Teal",
  lightGreen: "Green",
};

/** Unified Explorer tree, file import, theme appearance controls, and footer links. */
export function SidebarContent({
  showDrawerHeader = false,
  stableViewportHeight = null,
  onRequestClose,
}: SidebarContentProps) {
  const [workspace, setWorkspace] = useWorkspaceRhinoState("workspace");
  const [activeTheme] = useThemeRhinoState("activeTheme");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);
  const [undoDeleteOpen, setUndoDeleteOpen] = useState(false);
  const [deletedLabel, setDeletedLabel] = useState("");
  const [measuredBodyHeight, setMeasuredBodyHeight] = useState<number | null>(
    null
  );
  const deletedSnapshotRef = useRef<WorkspaceState | null>(null);
  const draggedNodeIdRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stableViewportHeight == null || typeof window === "undefined") {
      return;
    }

    const measure = () => {
      const surface = surfaceRef.current;
      if (!surface) {
        return;
      }
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      const isKeyboardShrunk =
        window.innerHeight < stableViewportHeight - 10;

      if (!isKeyboardShrunk && surface.clientHeight > 0) {
        setMeasuredBodyHeight(Math.max(0, surface.clientHeight - headerHeight));
      } else if (isKeyboardShrunk) {
        setMeasuredBodyHeight(
          (prev) => prev ?? Math.max(0, stableViewportHeight - headerHeight)
        );
      }
    };

    const frameId = window.requestAnimationFrame(measure);
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.cancelAnimationFrame(frameId);
        window.removeEventListener("resize", measure);
      };
    }

    const observer = new ResizeObserver(measure);
    if (surfaceRef.current) {
      observer.observe(surfaceRef.current);
    }
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [stableViewportHeight]);

  const bodyMinHeight =
    stableViewportHeight != null ? measuredBodyHeight : null;

  const displayThemeName =
    THEME_DISPLAY_NAMES[activeTheme.name] ?? activeTheme.name;
  const rootChildren = getSortedChildren(workspace.nodes, null);

  const handleCreateFile = (parentId: string | null = null) => {
    const nextState = createFileInWorkspace(workspace, parentId);
    setWorkspace(nextState);
    setRenamingId(nextState.activeFileId);
  };

  const handleCreateFolder = (parentId: string | null = null) => {
    const { nextState, folderId } = createFolderInWorkspace(workspace, parentId);
    setWorkspace(nextState);
    setRenamingId(folderId);
  };

  const handleSelectFile = (fileId: string) => {
    setWorkspace((prev) => ({
      ...prev,
      activeFileId: fileId,
    }));
    if (showDrawerHeader) {
      onRequestClose?.();
    }
  };

  const handleToggleFolder = (folderId: string) => {
    setWorkspace((prev) => toggleFolderInWorkspace(prev, folderId));
  };

  const handleCommitRename = (nodeId: string, newName: string) => {
    setWorkspace((prev) => renameNodeInWorkspace(prev, nodeId, newName));
    setRenamingId(null);
  };

  const handleDuplicateFile = (fileId: string) => {
    setWorkspace((prev) => duplicateFileInWorkspace(prev, fileId));
  };

  const handleDeleteNode = (nodeId: string) => {
    const target = workspace.nodes[nodeId];
    if (!target) {
      return;
    }
    deletedSnapshotRef.current = workspace;
    setDeletedLabel(`Deleted ${target.name}`);
    setUndoDeleteOpen(true);
    setWorkspace((prev) => deleteNodeFromWorkspace(prev, nodeId));
  };

  const handleUndoDelete = () => {
    if (deletedSnapshotRef.current) {
      setWorkspace(deletedSnapshotRef.current);
      deletedSnapshotRef.current = null;
    }
    setUndoDeleteOpen(false);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFilesChange = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) {
      return;
    }
    const imported = await Promise.all(
      files.map(async (file) => ({
        name: file.name,
        content: await file.text(),
      }))
    );
    setWorkspace((prev) => importFilesInWorkspace(prev, imported, null));
    if (showDrawerHeader) {
      onRequestClose?.();
    }
  };

  const handleDragStartNode = (nodeId: string, event: DragEvent) => {
    draggedNodeIdRef.current = nodeId;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", nodeId);
  };

  const handleDragOverFolder = (folderId: string | null, event: DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    if (dragOverFolderId !== folderId) {
      setDragOverFolderId(folderId);
    }
  };

  const handleDropOnFolder = (folderId: string | null, event: DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const draggedId =
      draggedNodeIdRef.current || event.dataTransfer.getData("text/plain");
    draggedNodeIdRef.current = null;
    setDragOverFolderId(null);

    if (draggedId) {
      setWorkspace((prev) => moveNodeInWorkspace(prev, draggedId, folderId));
    }
  };

  return (
    <SidebarSurface ref={surfaceRef}>
      {showDrawerHeader && (
        <DrawerHeader ref={headerRef}>
          <DrawerBrand>
            <MarkDownLogo />
            <DrawerBrandTitle>markItDown</DrawerBrandTitle>
          </DrawerBrand>
          <DrawerCloseButton
            type="button"
            onClick={onRequestClose}
            aria-label="Close navigation menu"
          >
            <LuX aria-hidden="true" />
          </DrawerCloseButton>
        </DrawerHeader>
      )}

      <SidebarBody minHeight={bodyMinHeight} data-testid="sidebar-body">
        <ExplorerSection aria-label="Workspace files">
        <ExplorerHeader>
          <SectionLabel>Files</SectionLabel>
          <ExplorerToolbar>
            <ToolbarIconBtn
              type="button"
              title="New Markdown file"
              aria-label="New Markdown file"
              onClick={() => handleCreateFile(null)}
            >
              <LuFilePlus aria-hidden="true" />
            </ToolbarIconBtn>
            <ToolbarIconBtn
              type="button"
              title="New folder"
              aria-label="New folder"
              onClick={() => handleCreateFolder(null)}
            >
              <LuFolderPlus aria-hidden="true" />
            </ToolbarIconBtn>
            <ToolbarIconBtn
              type="button"
              title="Import Markdown file"
              aria-label="Import Markdown file"
              onClick={handleImportClick}
            >
              <LuFileUp aria-hidden="true" />
            </ToolbarIconBtn>
            <HiddenFileInput
              ref={fileInputRef}
              type="file"
              accept=".md,.markdown,.txt,text/markdown,text/plain"
              multiple
              onChange={(e) => void handleImportFilesChange(e)}
            />
          </ExplorerToolbar>
        </ExplorerHeader>

        <TreeScrollArea
          onDragOver={(e) => handleDragOverFolder(null, e)}
          onDrop={(e) => handleDropOnFolder(null, e)}
          onDragLeave={() => setDragOverFolderId(null)}
        >
          <TreeRootList role="tree" aria-label="Markdown workspace tree">
            {rootChildren.map((node) => (
              <FileTreeRow
                key={node.id}
                node={node}
                nodes={workspace.nodes}
                depth={0}
                activeFileId={workspace.activeFileId}
                renamingId={renamingId}
                dragOverFolderId={dragOverFolderId}
                onSelectFile={handleSelectFile}
                onToggleFolder={handleToggleFolder}
                onCreateFile={(parentId) => handleCreateFile(parentId)}
                onStartRename={setRenamingId}
                onCommitRename={handleCommitRename}
                onCancelRename={() => setRenamingId(null)}
                onDuplicateFile={handleDuplicateFile}
                onDeleteNode={handleDeleteNode}
                onDragStartNode={handleDragStartNode}
                onDragOverFolder={handleDragOverFolder}
                onDropOnFolder={handleDropOnFolder}
              />
            ))}
          </TreeRootList>
        </TreeScrollArea>
      </ExplorerSection>

      <SidebarFooter>
        <AppearanceGroup>
          <SectionHeaderRow>
            <SectionLabel>Theme</SectionLabel>
            <ThemeNameTag>{displayThemeName}</ThemeNameTag>
          </SectionHeaderRow>
          <ThemeSwatches />
          <DarkModeToggle showHints={false} />
        </AppearanceGroup>

        <FooterDivider />

        <FooterLinks>
          <SidebarFooterLink href="/privacy.html" aria-label="Privacy policy">
            <LinkContent>
              <LuShieldCheck aria-hidden="true" />
              <span>Privacy Policy</span>
            </LinkContent>
          </SidebarFooterLink>
        </FooterLinks>
        <SidebarFooterLink
            href="https://github.com/aromalanil/markItDown"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub repository"
          >
            <LinkContent>
              <LuGithub aria-hidden="true" />
              <span>GitHub Repository</span>
            </LinkContent>
            <LuExternalLink aria-hidden="true" />
          </SidebarFooterLink>
      </SidebarFooter>
      </SidebarBody>

      <Toast
        open={undoDeleteOpen}
        message={deletedLabel}
        onClose={() => setUndoDeleteOpen(false)}
        autoHideDuration={5000}
        tone="neutral"
        actionLabel="Undo"
        onAction={handleUndoDelete}
      />
    </SidebarSurface>
  );
}

const SidebarSurface = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  height: 100%;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  scrollbar-width: thin;
  scrollbar-color: var(--table-border-color) transparent;
  background-color: var(--body-accent-color);
  color: var(--primary-text-color);
  transition:
    background-color var(--color-transition),
    color var(--color-transition);
`;

const DrawerHeader = styled.div`
  position: sticky;
  top: 0;
  z-index: 2;
  height: 3.75rem;
  flex-shrink: 0;
  border-top: 3px solid var(--primary-color);
  background-color: var(--body-accent-color);
  border-bottom: 1px solid var(--table-border-color);
  color: var(--primary-text-color);
  padding: 0 1.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;

  @media screen and (max-width: 639.95px) {
    height: 3.5rem;
    padding: 0 1rem;
  }
`;

const DrawerBrand = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const DrawerBrandTitle = styled.span`
  font-size: 1.125rem;
  font-weight: 600;
  letter-spacing: -0.01em;
`;

const DrawerCloseButton = styled.button`
  background-color: var(--body-color);
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  color: var(--muted-text-color);
  min-width: 40px;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;

  &:hover {
    color: var(--primary-text-color);
    border-color: var(--muted-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const SidebarBody = styled("div", {
  shouldForwardProp: (prop) => prop !== "minHeight",
})<{ minHeight: number | null }>`
  flex: 1 0 0%;
  min-height: ${({ minHeight }) =>
    minHeight !== null && minHeight > 0 ? `${minHeight}px` : "0"};
  display: flex;
  flex-direction: column;
`;

const ExplorerSection = styled.section`
  flex: 1 1 0%;
  min-height: 10.5rem;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ExplorerHeader = styled.div`
  height: 2.5rem;
  flex-shrink: 0;
  padding: 0 0.75rem 0 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid var(--table-border-color);
`;

const ExplorerToolbar = styled.div`
  display: flex;
  align-items: center;
  gap: 0.25rem;
`;

const ToolbarIconBtn = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 5px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted-text-color);
  font-size: 0.95rem;
  cursor: pointer;
  transition:
    background-color 120ms ease,
    border-color 120ms ease,
    color 120ms ease;

  &:hover {
    background-color: var(--body-color);
    border-color: var(--table-border-color);
    color: var(--primary-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 1px;
  }

  @media screen and (max-width: 899.95px) {
    width: 2.125rem;
    height: 2.125rem;
    font-size: 1.05rem;
  }
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const TreeScrollArea = styled.div`
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.5rem 0.375rem;
  scrollbar-width: thin;
  scrollbar-color: var(--table-border-color) transparent;
`;

const TreeRootList = styled.ul`
  margin: 0;
  padding: 0;
`;

const SidebarFooter = styled.div`
  flex-shrink: 0;
  border-top: 1px solid var(--table-border-color);
  padding: 0.875rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const AppearanceGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
`;

const SectionHeaderRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const SectionLabel = styled.h4`
  margin: 0;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted-text-color);
`;

const ThemeNameTag = styled.span`
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--muted-text-color);
`;

const FooterDivider = styled.hr`
  width: 100%;
  border: none;
  border-top: 1px solid var(--table-border-color);
  margin: 0;
`;

const FooterLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
`;

const SidebarFooterLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 2.5rem;
  padding: 0.375rem 0.625rem;
  margin: 0 -0.375rem;
  border-radius: 6px;
  color: var(--primary-text-color);
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  transition: background-color 150ms ease;

  &:hover {
    background-color: var(--body-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: 2px;
  }
`;

const LinkContent = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
`;
