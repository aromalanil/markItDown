import { useEffect, useMemo, useRef } from "react";
import { marked } from "marked";
import Prism from "prismjs"; // CSS for Prism is loaded via index.html / DarkModeToggle
import "../../utils/prism-imports";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import { CgSoftwareDownload as SaveIcon } from "react-icons/cg";
import { RiFullscreenFill as FullScreenIcon } from "react-icons/ri";
import DOMPurify from "dompurify";
import { PaneActionButton, PaneHeader } from "../common/PaneHeader";
import { downloadFile } from "../../utils/downloadFile";

interface MarkdownPreviewProps {
  content: string;
}

const getHtml = (markdown: string): string => {
  return marked.parse(markdown, { async: false });
};

function MarkdownPreview({ content }: MarkdownPreviewProps) {
  const html = useMemo(() => DOMPurify.sanitize(getHtml(content)), [content]);
  const handle = useFullScreenHandle();
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewRef.current) {
      Prism.highlightAllUnder(previewRef.current);
    }
  }, [html]);

  const handleFullScreen = () =>
    handle.active ? handle.exit() : handle.enter();

  const handleSaveClick = () => {
    downloadFile(html, "export.html", "text/html");
  };

  return (
    <div className="markdown-preview scroll">
      <PaneHeader title="Preview">
        <PaneActionButton
          title="Download HTML"
          onClick={handleSaveClick}
          icon={<SaveIcon />}
        />
        <PaneActionButton
          title="FullScreen"
          onClick={handleFullScreen}
          icon={<FullScreenIcon />}
        />
      </PaneHeader>
      <FullScreen handle={handle}>
        <div
          id="preview"
          ref={previewRef}
          className={`html-div ${handle.active ? "preview-fullscreen" : ""}`}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </FullScreen>
    </div>
  );
}

export default MarkdownPreview;
