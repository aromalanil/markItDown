import { useMemo, useRef, useState } from "react";
import styled from "@emotion/styled";
import Split from "react-split";
import MarkdownEdit, { MarkdownEditActions } from "../MarkdownEdit/MarkdownEdit";
import MarkdownPreview, {
  MarkdownPreviewActions,
} from "../MarkdownPreview/MarkdownPreview";
import { useIsMobile } from "../../hooks/useIsMobile";
import { useMarkdownEditActions } from "../../hooks/useMarkdownEditActions";
import { useWorkspaceRhinoState } from "../../store/workspaceStore";
import { downloadFile } from "../../utils/downloadFile";
import {
  buildExportHtml,
  sanitizeMarkdownToHtml,
} from "../../utils/markdown";
import {
  getActiveFile,
  getExportFileBaseName,
  updateFileContentInWorkspace,
} from "../../utils/workspace";

type CompactTab = "editor" | "preview";

/** Main workspace rendering side-by-side split panes on desktop and rectilinear Markdown/Preview tabs below 900px. */
function WorkArea() {
  const isCompact = useIsMobile();
  const [workspace, setWorkspace] = useWorkspaceRhinoState("workspace");
  const [activeTab, setActiveTab] = useState<CompactTab>("editor");
  const editorRef = useRef<HTMLTextAreaElement>(null);

  const activeFile = getActiveFile(workspace);
  const markDown = activeFile.content;

  const handleContentChange = (nextContent: string) => {
    setWorkspace((prev) =>
      updateFileContentInWorkspace(prev, activeFile.id, nextContent)
    );
  };

  const sanitizedHtml = useMemo(
    () => sanitizeMarkdownToHtml(markDown),
    [markDown]
  );

  const editActions = useMarkdownEditActions({
    content: markDown,
    fileName: activeFile.name,
    changeContent: handleContentChange,
    editorRef,
  });

  const handleDownloadHtml = () => {
    const baseName = getExportFileBaseName(activeFile.name);
    downloadFile(
      buildExportHtml(sanitizedHtml, activeFile.name),
      `${baseName}.html`,
      "text/html;charset=utf-8"
    );
  };

  const handleTabChange = (nextTab: CompactTab) => {
    if (nextTab === "preview" && activeTab === "editor") {
      editorRef.current?.blur();
    }
    setActiveTab(nextTab);
  };

  if (isCompact) {
    return (
      <WorkAreaContainer>
        <CompactWorkspace>
          <CompactTabBar>
            <TabTrack role="tablist" aria-label="Editor views">
              <TabButton
                type="button"
                role="tab"
                id="tab-editor"
                aria-selected={activeTab === "editor"}
                aria-controls="panel-editor"
                isSelected={activeTab === "editor"}
                hasRightBorder={true}
                onClick={() => handleTabChange("editor")}
              >
                Markdown
              </TabButton>
              <TabButton
                type="button"
                role="tab"
                id="tab-preview"
                aria-selected={activeTab === "preview"}
                aria-controls="panel-preview"
                isSelected={activeTab === "preview"}
                hasRightBorder={false}
                onClick={() => handleTabChange("preview")}
              >
                Preview
              </TabButton>
            </TabTrack>

            <CompactActionGroup>
              {activeTab === "editor" ? (
                <MarkdownEditActions
                  hasContent={editActions.hasContent}
                  onDownload={editActions.handleDownloadClick}
                  onCopy={editActions.handleCopyClick}
                  onClear={editActions.handleClearClick}
                  surface="toolbar"
                />
              ) : (
                <MarkdownPreviewActions
                  onDownloadHtml={handleDownloadHtml}
                  showFullScreen={false}
                  surface="toolbar"
                />
              )}
            </CompactActionGroup>
          </CompactTabBar>

          <CompactTabPanels>
            <CompactTabPanel
              id="panel-editor"
              role="tabpanel"
              aria-labelledby="tab-editor"
              isActive={activeTab === "editor"}
              aria-hidden={activeTab !== "editor"}
              inert={activeTab !== "editor"}
            >
              <MarkdownEdit
                content={markDown}
                changeContent={handleContentChange}
                editorRef={editorRef}
                hideHeader={true}
                actions={editActions}
              />
            </CompactTabPanel>

            <CompactTabPanel
              id="panel-preview"
              role="tabpanel"
              aria-labelledby="tab-preview"
              isActive={activeTab === "preview"}
              aria-hidden={activeTab !== "preview"}
              inert={activeTab !== "preview"}
            >
              <MarkdownPreview
                html={sanitizedHtml}
                onDownloadHtml={handleDownloadHtml}
                hideHeader={true}
              />
            </CompactTabPanel>
          </CompactTabPanels>
        </CompactWorkspace>
      </WorkAreaContainer>
    );
  }

  return (
    <WorkAreaContainer>
      <StyledSplit
        sizes={[50, 50]}
        minSize={280}
        expandToMin={true}
        gutterAlign="center"
        direction="horizontal"
      >
        <MarkdownEdit
          content={markDown}
          changeContent={handleContentChange}
          editorRef={editorRef}
          actions={editActions}
        />
        <MarkdownPreview
          html={sanitizedHtml}
          onDownloadHtml={handleDownloadHtml}
        />
      </StyledSplit>
    </WorkAreaContainer>
  );
}

const WorkAreaContainer = styled.main`
  flex: 1;
  min-width: 0;
  height: 100%;
  min-height: 0;
  display: flex;
  align-items: stretch;
  justify-content: center;
  overflow: hidden;
`;

const StyledSplit = styled(Split)`
  width: 100%;
  min-width: 0;
  height: 100%;
  display: flex;
`;

const CompactWorkspace = styled.div`
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
`;

const CompactTabBar = styled.div`
  width: 100%;
  min-width: 0;
  min-height: 3.375rem;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.375rem 1.5rem;
  background-color: var(--body-accent-color);
  border-bottom: 1px solid var(--table-border-color);
  transition:
    background-color var(--color-transition),
    border-color var(--color-transition);

  @media screen and (max-width: 639.95px) {
    padding: 0.375rem 1rem;
  }
`;

const TabTrack = styled.div`
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--table-border-color);
  border-radius: 6px;
  overflow: hidden;
  transition: border-color var(--color-transition);
`;

const TabButton = styled("button", {
  shouldForwardProp: (prop) =>
    prop !== "isSelected" && prop !== "hasRightBorder",
})<{ isSelected: boolean; hasRightBorder: boolean }>`
  min-height: 38px;
  padding: 0 0.875rem;
  border: none;
  border-right: ${({ hasRightBorder }) =>
    hasRightBorder ? "1px solid var(--table-border-color)" : "none"};
  font-family: inherit;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  color: ${({ isSelected }) =>
    isSelected ? "var(--primary-text-color)" : "var(--muted-text-color)"};
  background-color: ${({ isSelected }) =>
    isSelected ? "var(--body-color)" : "transparent"};
  transition:
    background-color var(--color-transition),
    color 150ms ease,
    border-color var(--color-transition);

  &:hover:not([aria-selected="true"]) {
    color: var(--primary-text-color);
  }

  &:focus-visible {
    outline: 2px solid var(--link-color);
    outline-offset: -2px;
  }

  @media screen and (max-width: 399.95px) {
    padding: 0 0.6875rem;
  }
`;

const CompactActionGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

const CompactTabPanels = styled.div`
  position: relative;
  width: 100%;
  min-width: 0;
  flex: 1;
  min-height: 0;
  overflow: hidden;
`;

const CompactTabPanel = styled("div", {
  shouldForwardProp: (prop) => prop !== "isActive",
})<{ isActive: boolean }>`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  visibility: ${({ isActive }) => (isActive ? "visible" : "hidden")};
  pointer-events: ${({ isActive }) => (isActive ? "auto" : "none")};
`;

export default WorkArea;
