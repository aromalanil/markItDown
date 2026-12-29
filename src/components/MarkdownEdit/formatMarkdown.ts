const inlineFormats = {
  bold: ["**", "bold text"],
  italic: ["*", "italic text"],
  strike: ["~~", "strikethrough"],
  code: ["`", "code"],
} as const;

const lineFormats = { heading: "## ", quote: "> ", list: "- " };

export type MarkdownFormat =
  | keyof typeof inlineFormats
  | keyof typeof lineFormats
  | "link";

/** Apply a format to the current selection, keeping the edited text ready to type over. */
export function formatMarkdown(editor: HTMLTextAreaElement, format: MarkdownFormat) {
  const { value, selectionStart: start, selectionEnd: end } = editor;

  if (format === "heading" || format === "quote" || format === "list") {
    const prefix = lineFormats[format];
    const from = value.slice(0, start).lastIndexOf("\n") + 1;
    // A selection ending at the start of a line doesn't include that line.
    const newline = value.indexOf("\n", end > start ? end - 1 : end);
    const to = newline === -1 ? value.length : newline;
    const lines = value.slice(from, to).split("\n");
    const remove = lines.every((line) => line.startsWith(prefix));
    const replacement = lines
      .map((line) => (remove ? line.slice(prefix.length) : prefix + line))
      .join("\n");
    editor.setRangeText(replacement, from, to, "select");
    if (start === end) {
      const caret = remove
        ? Math.max(from, start - prefix.length)
        : start + prefix.length;
      editor.setSelectionRange(caret, caret);
    }
    return;
  }

  const selection = value.slice(start, end);
  const selected = selection.trim();
  const from = start + selection.indexOf(selected);
  const to = from + selected.length;

  if (format === "link") {
    const label = selected || "link text";
    const url = "https://";
    editor.setRangeText(`[${label}](${url})`, from, to);
    const offset = selected ? from + label.length + 3 : from + 1;
    editor.setSelectionRange(offset, offset + (selected ? url : label).length);
    return;
  }

  const [token, placeholder] = inlineFormats[format];
  const text = selected || placeholder;
  let marker: string = token;
  if (format === "code") {
    // Use a delimiter longer than any run of backticks in the selection.
    for (const [run] of text.matchAll(/`+/g)) {
      if (run.length >= marker.length) marker = run + "`";
    }
  }
  const padding = format === "code" && /^`|`$/.test(text) ? " " : "";
  const before = marker + padding;
  const after = padding + marker;
  const left = value.slice(0, from);
  const right = value.slice(to);
  // A pair of bold delimiters alone must not count as italic delimiters.
  const boldOnly = format === "italic" && /^\*{2}(?!\*)/.test(right);
  if (selected && !boldOnly && left.endsWith(before) && right.startsWith(after)) {
    editor.setRangeText(text, from - before.length, to + after.length, "select");
  } else {
    editor.setRangeText(before + text + after, from, to);
    const offset = from + before.length;
    editor.setSelectionRange(offset, offset + text.length);
  }
}
