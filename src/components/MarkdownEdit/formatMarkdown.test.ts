import { formatMarkdown, type MarkdownFormat } from "./formatMarkdown";

function format(value: string, action: MarkdownFormat, start = 0, end = value.length) {
  const editor = document.createElement("textarea");
  editor.value = value;
  editor.setSelectionRange(start, end);
  formatMarkdown(editor, action);
  return editor;
}

describe("Markdown formatting", () => {
  it.each([
    ["bold", " bold ", " **bold** "],
    ["italic", "emphasis", "*emphasis*"],
    ["strike", "old", "~~old~~"],
    ["code", "a`b", "``a`b``"],
    ["code", "`x`", "`` `x` ``"],
    ["heading", "Title", "## Title"],
    ["quote", "first\nsecond", "> first\n> second"],
    ["list", "first\nsecond", "- first\n- second"],
  ] as const)("toggles %s on %s", (action, value, formatted) => {
    const editor = format(value, action);
    expect(editor.value).toBe(formatted);
    formatMarkdown(editor, action);
    expect(editor.value).toBe(value);
  });

  it("allows italic and bold together", () => {
    const editor = format("**both**", "italic", 2, 6);
    expect(editor.value).toBe("***both***");
    formatMarkdown(editor, "italic");
    expect(editor.value).toBe("**both**");
  });

  it("selects the URL for a link or the label when no text is selected", () => {
    const link = format("Read docs", "link", 5, 9);
    expect(link.value).toBe("Read [docs](https://)");
    expect(link.value.slice(link.selectionStart, link.selectionEnd)).toBe("https://");

    const empty = format("", "link");
    expect(empty.value).toBe("[link text](https://)");
    expect(empty.value.slice(empty.selectionStart, empty.selectionEnd)).toBe("link text");
  });

  it("keeps the caret on the original line when toggling a block format", () => {
    const editor = format("before\ntext\nafter", "quote", 9, 9);
    expect(editor.value).toBe("before\n> text\nafter");
    expect([editor.selectionStart, editor.selectionEnd]).toEqual([11, 11]);
    formatMarkdown(editor, "quote");
    expect([editor.selectionStart, editor.selectionEnd]).toEqual([9, 9]);
  });
});
