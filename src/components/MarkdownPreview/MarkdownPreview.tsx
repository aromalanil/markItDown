import { useEffect, useMemo, useRef } from "react";
import styled from "@emotion/styled";
import { marked } from "marked";
import Prism from "prismjs"; // CSS for Prism is loaded via index.html / DarkModeToggle
import "../../utils/prism-imports";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import { CgSoftwareDownload as SaveIcon } from "react-icons/cg";
import { RiFullscreenFill as FullScreenIcon } from "react-icons/ri";
import DOMPurify from "dompurify";
import {
  PaneActionButton,
  PaneContainer,
  PaneHeader,
} from "../common/PaneHeader";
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
    <PreviewContainer>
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
        <HtmlContent
          id="preview"
          ref={previewRef}
          isFullScreen={handle.active}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </FullScreen>
    </PreviewContainer>
  );
}

const PreviewContainer = styled(PaneContainer)`
  .fullscreen {
    width: 100%;
    min-width: 0;
    max-width: 100%;
    max-height: 100%;
    margin-top: 2rem;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }
`;

const HtmlContent = styled("div", {
  shouldForwardProp: (prop) => prop !== "isFullScreen",
})<{ isFullScreen: boolean }>`
  background-color: transparent;
  transition: color var(--color-transition);
  overflow-y: auto;
  overflow-x: auto;
  max-height: 100%;
  ${({ isFullScreen }) =>
    isFullScreen &&
    `
    background-color: var(--body-color);
    padding: 1rem;
    margin-top: 0;
    height: 100%;
  `}

  p {
    margin: 0 0 1rem;
    line-height: 1.5;
  }

  a {
    color: var(--link-color);
    transition:
      color var(--color-transition),
      filter 150ms ease;

    &:hover {
      filter: brightness(1.2);
    }
  }

  hr {
    border: none;
    height: 0.187rem;
    margin: 1.5rem 0;
    background-color: var(--body-accent-color);
    transition: background-color var(--color-transition);
  }

  pre {
    transition:
      background-color var(--color-transition),
      color var(--color-transition);
    line-height: 1.45;
    border-radius: 6px;
    font-size: 0.9em;
    padding: 1rem;
    width: 100%;
    overflow: auto;
    margin-top: 0;
    margin-bottom: 1rem;
  }

  :not(pre) > code {
    font-size: 85%;
    border-radius: 0.3em;
    padding: 0.2em 0.4em;
    margin: 0;
    transition:
      color var(--color-transition),
      background-color var(--color-transition);
  }

  code {
    font-family: var(--source-code-font);
  }

  li + li {
    margin-top: 0.25em;
  }

  blockquote {
    border-left: 0.312em solid var(--body-accent-color);
    transition: border-color var(--color-transition);
    padding-left: 1rem;
  }

  img {
    max-width: 100%;
  }

  h1,
  h2 {
    margin: 1.5rem 0 1rem;
    line-height: 1.33;
    padding-bottom: 0.3em;
    border-bottom: 1px solid var(--body-accent-color);
    transition: border-color var(--color-transition);
  }

  h3,
  h4 {
    margin: 1.5rem 0 1rem;
    line-height: 1.33;
  }

  table {
    border-collapse: collapse;
    margin: 1.5rem 0.5rem;
  }

  th,
  td {
    border: 0.08rem solid var(--table-border-color);
    transition:
      border-color var(--color-transition),
      color var(--color-transition);
    text-align: center;
    padding: 0.5rem 1.25rem;
  }

  tr:nth-of-type(even) {
    background-color: var(--alternate-table-color);
    transition: background-color var(--color-transition);
  }

  th {
    background-color: var(--primary-color);
    transition: background-color var(--color-transition);
    color: white;
  }

  summary:focus {
    outline: none;
  }
`;

export default MarkdownPreview;
