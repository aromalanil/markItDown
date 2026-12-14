import { useEffect, useRef } from "react";
import styled from "@emotion/styled";
import Prism from "prismjs"; // CSS for Prism is loaded via index.html / DarkModeToggle
import "../../utils/prism-imports";
import { FullScreen, useFullScreenHandle } from "react-full-screen";
import { LuDownload, LuMaximize2 } from "react-icons/lu";
import {
  PaneActionButton,
  PaneContainer,
  PaneHeader,
} from "../common/PaneHeader";

interface MarkdownPreviewActionsProps {
  onDownloadHtml: () => void;
  onFullScreen?: () => void;
  showFullScreen?: boolean;
  surface?: "header" | "toolbar";
}

/** Shared action buttons for the Markdown preview toolbar. */
export function MarkdownPreviewActions({
  onDownloadHtml,
  onFullScreen,
  showFullScreen = true,
  surface = "header",
}: MarkdownPreviewActionsProps) {
  return (
    <>
      <PaneActionButton
        title="Download HTML"
        onClick={onDownloadHtml}
        icon={<LuDownload aria-hidden="true" />}
        label={surface === "toolbar" ? "Export" : undefined}
        surface={surface}
      />
      {showFullScreen && onFullScreen && (
        <PaneActionButton
          title="FullScreen"
          onClick={onFullScreen}
          icon={<LuMaximize2 aria-hidden="true" />}
          surface={surface}
        />
      )}
    </>
  );
}

interface MarkdownPreviewProps {
  html: string;
  onDownloadHtml: () => void;
  hideHeader?: boolean;
}

/** Live sanitized HTML preview pane with Prism syntax highlighting and fullscreen mode. */
function MarkdownPreview({
  html,
  onDownloadHtml,
  hideHeader = false,
}: MarkdownPreviewProps) {
  const handle = useFullScreenHandle();
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (previewRef.current) {
      Prism.highlightAllUnder(previewRef.current);
    }
  }, [html]);

  const handleFullScreen = () =>
    handle.active ? handle.exit() : handle.enter();

  return (
    <PreviewContainer>
      {!hideHeader && (
        <PaneHeader title="Preview">
          <MarkdownPreviewActions
            onDownloadHtml={onDownloadHtml}
            onFullScreen={handleFullScreen}
          />
        </PaneHeader>
      )}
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
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
`;

const HtmlContent = styled("div", {
  shouldForwardProp: (prop) => prop !== "isFullScreen",
})<{ isFullScreen: boolean }>`
  flex: 1;
  width: 100%;
  min-height: 0;
  background-color: transparent;
  transition: color var(--color-transition);
  overflow-y: auto;
  overflow-x: auto;
  padding: 1.5rem 2rem;
  scrollbar-width: thin;
  scrollbar-color: var(--table-border-color) transparent;

  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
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
  }

  ${({ isFullScreen }) =>
    isFullScreen &&
    `
    background-color: var(--body-color);
    padding-block: 1.5rem;
    padding-inline: max(1.5rem, calc((100% - 48rem) / 2));
    height: 100%;
  `}

  p {
    margin: 0 0 1rem;
    line-height: 1.65;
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
    height: 0.125rem;
    margin: 1.5rem 0;
    background-color: var(--table-border-color);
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
    border-left: 0.25rem solid var(--table-border-color);
    transition: border-color var(--color-transition);
    color: var(--muted-text-color);
    margin: 1rem 0;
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
    border-bottom: 1px solid var(--table-border-color);
    transition: border-color var(--color-transition);
  }

  h3,
  h4 {
    margin: 1.5rem 0 1rem;
    line-height: 1.33;
  }

  table {
    display: block;
    width: max-content;
    max-width: 100%;
    overflow-x: auto;
    border-collapse: collapse;
    margin: 1.5rem 0;
  }

  th,
  td {
    border: 1px solid var(--table-border-color);
    transition:
      border-color var(--color-transition),
      color var(--color-transition);
    padding: 0.5rem 1.25rem;
  }

  th:not([align]),
  td:not([align]) {
    text-align: left;
  }

  tr:nth-of-type(even) {
    background-color: var(--alternate-table-color);
    transition: background-color var(--color-transition);
  }

  th {
    background-color: var(--body-accent-color);
    transition: background-color var(--color-transition);
    color: var(--primary-text-color);
    font-weight: 600;
  }

  summary:focus {
    outline: none;
  }
`;

export default MarkdownPreview;
