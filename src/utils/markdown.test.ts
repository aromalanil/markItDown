import { afterEach, describe, expect, it, vi } from "vitest";
import { downloadFile } from "./downloadFile";
import {
  buildExportHtml,
  MARKDOWN_STORAGE_KEY,
  readStoredMarkdown,
  sanitizeMarkdownToHtml,
  writeStoredMarkdown,
} from "./markdown";
import placeholder from "../data/placeholder";

describe("markdown utilities and download helper", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    localStorage.clear();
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

  it("wraps exported HTML in a standalone UTF-8 document", () => {
    const doc = buildExportHtml("<h1>Hello</h1>");
    expect(doc).toContain("<!DOCTYPE html>");
    expect(doc).toContain('<meta charset="utf-8" />');
    expect(doc).toContain("<h1>Hello</h1>");
  });

  it("preserves empty string in localStorage and falls back safely on errors", () => {
    expect(readStoredMarkdown()).toBe(placeholder);

    writeStoredMarkdown("");
    expect(readStoredMarkdown()).toBe("");

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    expect(readStoredMarkdown()).toBe(placeholder);

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(() => writeStoredMarkdown("test")).not.toThrow();
    expect(MARKDOWN_STORAGE_KEY).toBe("markdown");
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
});
