import Prism from "prismjs";
import "./prism-imports";
import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadFile } from "./downloadFile";
import { buildExportHtml, sanitizeMarkdownToHtml } from "./markdown";

describe("markdown utilities and download helper", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("enforces target=_blank and rel=noopener noreferrer on external links while keeping #anchors local", () => {
    const html = sanitizeMarkdownToHtml(
      "[External](https://example.com) and [Section](#heading)"
    );
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;

    const links = wrapper.querySelectorAll("a");
    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("target", "_blank");
    expect(links[0]).toHaveAttribute("rel", "noopener noreferrer");
    expect(links[1]).not.toHaveAttribute("target");
  });

  it("wraps exported HTML in a standalone UTF-8 document with escaped title", () => {
    const doc = buildExportHtml("<h1>Hello</h1>", 'notes & <draft>.md');
    expect(doc).toContain("<!DOCTYPE html>");
    expect(doc).toContain('<meta charset="utf-8" />');
    expect(doc).toContain("<title>notes &amp; &lt;draft&gt;.md</title>");
    expect(doc).toContain("<h1>Hello</h1>");
  });

  it("revokes object URL after 10 seconds instead of immediately", () => {
    vi.useFakeTimers();
    const createObjectURL = vi
      .spyOn(window.URL, "createObjectURL")
      .mockReturnValue("blob:mock-url");
    const revokeObjectURL = vi
      .spyOn(window.URL, "revokeObjectURL")
      .mockImplementation(() => {});
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    downloadFile("# hi", "markdown.md", "text/markdown;charset=utf-8");

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.advanceTimersByTime(9_999);
    expect(revokeObjectURL).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-url");
  });

  it("registers and tokenizes popular Prism language grammars including tsx and dependent languages", () => {
    const requiredLanguages = [
      "tsx",
      "typescript",
      "jsx",
      "json5",
      "less",
      "handlebars",
      "rust",
      "zig",
      "ruby",
      "php",
      "scala",
      "groovy",
      "objectivec",
      "elixir",
      "erlang",
      "haskell",
      "clojure",
      "lua",
      "r",
      "solidity",
      "wasm",
      "yaml",
      "toml",
      "ini",
      "properties",
      "ignore",
      "docker",
      "diff",
      "powershell",
      "batch",
      "makefile",
      "nginx",
      "hcl",
      "http",
      "regex",
      "csv",
      "protobuf",
      "shell-session",
      "latex",
      "mermaid",
    ];

    for (const lang of requiredLanguages) {
      expect(Prism.languages[lang], `missing Prism grammar: ${lang}`).toBeDefined();
    }

    const highlightedTsx = Prism.highlight(
      'const App: React.FC = () => <button onClick={() => {}}>Hi</button>;',
      Prism.languages.tsx,
      "tsx"
    );
    expect(highlightedTsx).toContain('class="token tag"');
    expect(highlightedTsx).toContain('class="token keyword"');
  });
});
