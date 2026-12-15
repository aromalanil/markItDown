import DOMPurify from "dompurify";
import { marked } from "marked";

let hookRegistered = false;

const ensureSafeExternalLinksHook = (): void => {
  if (hookRegistered) {
    return;
  }

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href");
      if (href && /^https?:/i.test(href)) {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer");
      }
    }
  });

  hookRegistered = true;
};

/** Parses Markdown to HTML and sanitizes it with safe external link attributes. */
export const sanitizeMarkdownToHtml = (markdown: string): string => {
  ensureSafeExternalLinksHook();
  const rawHtml = marked.parse(markdown, { async: false });
  return DOMPurify.sanitize(rawHtml);
};

const escapeHtmlTitle = (title: string): string =>
  title
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/** Wraps rendered Markdown HTML inside a valid standalone UTF-8 HTML document. */
export const buildExportHtml = (
  bodyHtml: string,
  title = "markItDown Export"
): string => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtmlTitle(title)}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      line-height: 1.6;
      max-width: 780px;
      margin: 2rem auto;
      padding: 0 1rem;
      color: #24292e;
    }
    pre, code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    }
    pre {
      background: #f6f8fa;
      padding: 1rem;
      border-radius: 6px;
      overflow-x: auto;
    }
    blockquote {
      border-left: 4px solid #dfe2e5;
      margin: 1rem 0;
      padding-left: 1rem;
    }
    table {
      border-collapse: collapse;
    }
    th, td {
      border: 1px solid #dfe2e5;
      padding: 0.5rem 1rem;
    }
    img {
      max-width: 100%;
    }
  </style>
</head>
<body>
${bodyHtml}
</body>
</html>
`;
