import { useRef, useState, type RefObject } from "react";
import { downloadFile } from "../utils/downloadFile";
import { getExportFileBaseName } from "../utils/workspace";

interface UseMarkdownEditActionsParams {
  content: string;
  fileName: string;
  changeContent: (value: string) => void;
  editorRef: RefObject<HTMLTextAreaElement | null>;
}

const copyToClipBoard = async (
  text: string,
  textarea: HTMLTextAreaElement | null
): Promise<boolean> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to selection-based copy when Clipboard API is unavailable
    }
  }

  if (!textarea) {
    return false;
  }

  textarea.select();
  const copied = document.execCommand("copy");
  window.getSelection()?.removeAllRanges();
  return copied;
};

/** Manages Markdown editor toolbar actions (copy, download, clear + undo) and toast feedback state. */
export function useMarkdownEditActions({
  content,
  fileName,
  changeContent,
  editorRef,
}: UseMarkdownEditActionsParams) {
  const [copyToastOpen, setCopyToastOpen] = useState(false);
  const [undoToastOpen, setUndoToastOpen] = useState(false);
  const clearedContentRef = useRef<string>("");

  const hasContent = content.length > 0;

  const handleDownloadClick = () => {
    if (!hasContent) {
      return;
    }
    const baseName = getExportFileBaseName(fileName);
    downloadFile(content, `${baseName}.md`, "text/markdown;charset=utf-8");
  };

  const handleCopyClick = async () => {
    if (!hasContent) {
      return;
    }
    const copied = await copyToClipBoard(content, editorRef.current);
    if (copied) {
      setCopyToastOpen(true);
    }
  };

  const handleClearClick = () => {
    if (hasContent) {
      clearedContentRef.current = content;
      setUndoToastOpen(true);
    }
    changeContent("");
    editorRef.current?.focus();
  };

  const handleUndoClear = () => {
    if (clearedContentRef.current) {
      changeContent(clearedContentRef.current);
      clearedContentRef.current = "";
    }
    setUndoToastOpen(false);
    editorRef.current?.focus();
  };

  const handleCloseCopyToast = () => {
    setCopyToastOpen(false);
  };

  const handleCloseUndoToast = () => {
    setUndoToastOpen(false);
  };

  return {
    hasContent,
    copyToastOpen,
    undoToastOpen,
    handleDownloadClick,
    handleCopyClick,
    handleClearClick,
    handleUndoClear,
    handleCloseCopyToast,
    handleCloseUndoToast,
  };
}
