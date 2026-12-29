import type { ChangeEvent, RefObject } from "react";
import styled from "@emotion/styled";
import { LuCopy, LuDownload, LuTrash2 } from "react-icons/lu";
import { PaneActionButton, PaneContainer, PaneHeader } from "../common/PaneHeader";
import { Toast } from "../common/Toast";
import { FormattingToolbar } from "./FormattingToolbar";
import { formatMarkdown, type MarkdownFormat } from "./formatMarkdown";

export interface MarkdownEditActionHandlers {
  hasContent: boolean;
  copyToastOpen: boolean;
  undoToastOpen: boolean;
  handleDownloadClick: () => void;
  handleCopyClick: () => void;
  handleClearClick: () => void;
  handleUndoClear: () => void;
  handleCloseCopyToast: () => void;
  handleCloseUndoToast: () => void;
}

interface MarkdownEditActionsProps {
  hasContent: boolean;
  onDownload: () => void;
  onCopy: () => void;
  onClear: () => void;
  surface?: "header" | "toolbar";
}

/** Shared action buttons for the Markdown editor toolbar. */
export function MarkdownEditActions({
  hasContent,
  onDownload,
  onCopy,
  onClear,
  surface = "header",
}: MarkdownEditActionsProps) {
  return (
    <>
      <PaneActionButton
        title="Copy to Clipboard"
        onClick={onCopy}
        icon={<LuCopy aria-hidden="true" />}
        label={surface === "toolbar" ? "Copy" : undefined}
        disabled={!hasContent}
        surface={surface}
      />
      <PaneActionButton
        title="Download Markdown"
        onClick={onDownload}
        icon={<LuDownload aria-hidden="true" />}
        disabled={!hasContent}
        surface={surface}
      />
      <PaneActionButton
        title="Clear editor"
        onClick={onClear}
        icon={<LuTrash2 aria-hidden="true" />}
        tone="danger"
        surface={surface}
      />
    </>
  );
}

interface MarkdownEditProps {
  content: string;
  changeContent: (value: string) => void;
  editorRef: RefObject<HTMLTextAreaElement | null>;
  hideHeader?: boolean;
  actions: MarkdownEditActionHandlers;
}

/** Markdown editor pane with toolbar actions, clipboard toast, and undoable clear notification. */
function MarkdownEdit({
  content,
  changeContent,
  editorRef,
  hideHeader = false,
  actions,
}: MarkdownEditProps) {
  const handleEditorChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    changeContent(event.target.value);
  };

  const handleFormat = (format: MarkdownFormat) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus({ preventScroll: true });
    formatMarkdown(editor, format);
    changeContent(editor.value);
  };

  return (
    <PaneContainer>
      {!hideHeader && (
        <PaneHeader title="Markdown">
          <MarkdownEditActions
            hasContent={actions.hasContent}
            onDownload={actions.handleDownloadClick}
            onCopy={actions.handleCopyClick}
            onClear={actions.handleClearClick}
          />
        </PaneHeader>
      )}

      <FormattingToolbar onFormat={handleFormat} />
      <EditorTextarea
        value={content}
        onChange={handleEditorChange}
        id="editor"
        aria-label="Markdown editor"
        placeholder="Start writing Markdown..."
        ref={editorRef}
      />

      <Toast
        open={actions.copyToastOpen}
        message="The markdown is copied to your clipboard"
        onClose={actions.handleCloseCopyToast}
        autoHideDuration={2200}
        tone="success"
      />

      <Toast
        open={actions.undoToastOpen}
        message="Editor cleared"
        onClose={actions.handleCloseUndoToast}
        autoHideDuration={5000}
        tone="neutral"
        actionLabel="Undo"
        onAction={actions.handleUndoClear}
      />
    </PaneContainer>
  );
}

const EditorTextarea = styled.textarea`
  flex: 1;
  min-height: 0;
  color: var(--primary-text-color);
  border: none;
  background-color: transparent;
  transition: color var(--color-transition);
  font-size: 1rem;
  font-weight: 400;
  line-height: 1.6;
  padding: 1.5rem 2rem;
  font-family: var(--source-code-font);
  width: 100%;
  resize: none;
  scrollbar-width: thin;
  scrollbar-color: var(--table-border-color) transparent;

  &:focus {
    outline: none;
  }

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: var(--table-border-color);
    border-radius: 999px;
  }

  @media screen and (max-width: 899.95px) {
    padding-block: 1.5rem;
    padding-inline: max(1.5rem, calc((100% - 46rem) / 2));
  }

  @media screen and (max-width: 639.95px) {
    padding: 1rem;
    font-size: max(16px, 1rem);
  }
`;

export default MarkdownEdit;
