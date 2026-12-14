import { useEffect, useState, useRef, type ChangeEvent } from "react";
import styled from "@emotion/styled";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import placeholder from "../../data/placeholder";
import { CgSoftwareDownload as SaveIcon } from "react-icons/cg";
import {
  MdContentCopy as CopyIcon,
  MdDelete as CleanIcon,
} from "react-icons/md";
import {
  PaneActionButton,
  PaneContainer,
  PaneHeader,
} from "../common/PaneHeader";
import { downloadFile } from "../../utils/downloadFile";

interface MarkdownEditProps {
  content: string;
  changeContent: (value: string) => void;
}

const copyToClipBoard = async (
  text: string,
  textarea: HTMLTextAreaElement | null
): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall back to selection-based copy when Clipboard API is unavailable
    }
  }

  if (!textarea) {
    return;
  }

  textarea.select();
  document.execCommand("copy");
  window.getSelection()?.removeAllRanges();
};

function MarkdownEdit({ content, changeContent }: MarkdownEditProps) {
  const [open, setOpen] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (content === "") {
      localStorage.setItem("markdown", placeholder);
    } else {
      localStorage.setItem("markdown", content);
    }
  }, [content]);

  const handleEditorChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    event.preventDefault();
    changeContent(event.target.value);
  };

  const handleClearClick = () => {
    changeContent("");
    editorRef.current?.focus();
  };

  const handleDownloadClick = () => {
    downloadFile(content, "markdown.md", "text/plain");
  };

  const handleCopyClick = async () => {
    await copyToClipBoard(content, editorRef.current);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <PaneContainer>
      <PaneHeader title="Markdown">
        <PaneActionButton
          title="Download Markdown"
          onClick={handleDownloadClick}
          icon={<SaveIcon />}
        />
        <PaneActionButton
          title="Copy to Clipboard"
          onClick={handleCopyClick}
          icon={<CopyIcon />}
        />
        <PaneActionButton
          title="Clean"
          onClick={handleClearClick}
          icon={<CleanIcon />}
        />
      </PaneHeader>

      <EditorTextarea
        value={content}
        onChange={handleEditorChange}
        id="editor"
        aria-label="Markdown editor"
        ref={editorRef}
      />

      <Snackbar open={open} autoHideDuration={2000} onClose={handleClose}>
        <Alert
          onClose={handleClose}
          severity="success"
          elevation={6}
          variant="filled"
        >
          <AlertTitle>Copied</AlertTitle>
          The markdown is copied to your clipboard
        </Alert>
      </Snackbar>
    </PaneContainer>
  );
}

const EditorTextarea = styled.textarea`
  color: var(--primary-text-color);
  border: none;
  background-color: var(--body-color);
  transition: background-color var(--color-transition);
  font-size: 1rem;
  font-weight: 400;
  margin-top: 2rem;
  font-family: var(--source-code-font);
  width: 100%;
  resize: none;
  height: 100%;

  &:focus {
    outline: none;
  }
`;

export default MarkdownEdit;
