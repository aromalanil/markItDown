// This is the default placeholder Markdown for the App

const placeholder = `# Welcome to markItDown ✍️

**Write cleanly. Preview live. Zero accounts.**

Whether you're drafting a \`README.md\`, organizing dev notes, or pasting a wall of Markdown from an AI chat so it's actually *readable*—you're in the right place.

> **Quick tip:** Edit anything here and watch the preview update live (on mobile, switch between **Markdown** and **Preview** above). Ready for a blank slate? Tap the **trash icon** to clear—there's an **Undo** button if you change your mind.

---

## 🧭 What You Can Do Here

Everything auto-saves locally on your device and works **offline**—in your browser or the Android app.

| Feature | Where to find it | Why it's handy |
| :--- | :---: | ---: |
| **Files & Folders** | Sidebar | Multi-doc notes, drag & drop, \`.md\` import |
| **Themes & Dark Mode** | Sidebar → Theme | 7 color palettes + separate Dark Code toggle |
| **Formatting** | Above the editor | Select text to style it or turn lines into a list |
| **Copy & Clear** | Editor toolbar | One-tap copy, or clear safely with Undo |
| **Export \`.md\` / \`.html\`** | Pane toolbars | Download raw Markdown or standalone HTML |

---

## ⚡ Live Markdown Cheat Sheet

### Text, Links & Lists
- Style words with **bold** (\`**bold**\`), *italic* (\`*italic*\`), and ~~strikethrough~~ (\`~~nope~~\`).
- Wrap \`inline code\` in backticks, or drop in [clickable links](https://github.com/aromalanil/markItDown).
- Nest ordered and bulleted steps effortlessly:
  1. Paste or write your Markdown
  2. Pick a theme that matches your mood
  3. Export when it's ready to ship

### Code Blocks
Add a language name after three backticks for syntax highlighting:

\`\`\`ts
type Vibe = "focused" | "caffeinated";

// Works offline, even when your Wi-Fi gives up
export function write(vibe: Vibe = "caffeinated"): string {
  return \`Mode: \${vibe}. Ready to ship.\`;
}
\`\`\`

---

*Crafted by [Aromal Anil](https://aromalanil.in) · Indie, open-source, and tracker-free.*
`;

export default placeholder;
