<div align="center">
  <img src="./art/github_preview.webp" alt="markItDown dark mode workspace showing file explorer, Markdown editor, and live preview" />
  <h1>✍️ markItDown</h1>
  <p>
    <strong>Local-first, offline-ready Markdown workbench for developers and technical writers.</strong><br />
    Zero accounts. Zero telemetry. Built with React 19, TypeScript, and Vite.
  </p>

  <p>
    <a href="https://markitdown.aromalanil.in">
      <img alt="Launch Web App" src="https://img.shields.io/badge/Web_App-Launch_markItDown-3f51b5?style=for-the-badge&logo=markdown&logoColor=white" />
    </a>&nbsp;
    <a href="https://play.google.com/store/apps/details?id=in.aromalanil.markitdown.twa">
      <img alt="Get it on Google Play" src="https://img.shields.io/badge/Google_Play-Get_it_on_Google_Play-1a73e8?style=for-the-badge&logo=google-play&logoColor=white" />
    </a>
  </p>

  <p>
    <a href="https://github.com/aromalanil/markItDown/issues"><img alt="GitHub issues" src="https://img.shields.io/github/issues/aromalanil/markItDown?style=flat-square" /></a>
    <a href="https://github.com/aromalanil/markItDown/blob/master/LICENSE"><img alt="MIT License" src="https://img.shields.io/github/license/aromalanil/markItDown?style=flat-square" /></a>
    <a href="https://github.com/aromalanil/markItDown/stargazers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/aromalanil/markItDown?style=flat-square" /></a>
    <a href="https://github.com/aromalanil/markItDown"><img alt="Repo size" src="https://img.shields.io/github/repo-size/aromalanil/markItDown?style=flat-square" /></a>
    <a href="https://app.netlify.com/sites/markitdown/deploys"><img alt="Netlify Build" src="https://api.netlify.com/api/v1/badges/281d5586-42a8-4ddf-8daf-50279fcd9148/deploy-status" /></a>
  </p>
</div>

---

## Why markItDown?

Most Markdown tools force a trade-off: heavy desktop/vault setups when you just want to draft a `README.md`, or ad-filled web converters that ship your text to remote servers.

**markItDown** stays focused and client-side:

- **100% client-side & offline-first:** Parsing, sanitization, syntax highlighting, and storage run locally on your device—backed by a PWA service worker (`vite-plugin-pwa`).
- **Multi-file workspace in IndexedDB:** Create, rename, duplicate, drag-and-drop, and nest `.md` files and folders locally with `300ms` debounced persistence (`localStorage` fallback) and `pagehide` flush.
- **Sanitized live HTML preview:** Parses Markdown synchronously via `marked`, strips unsafe markup with `DOMPurify` (enforcing `target="_blank" rel="noopener noreferrer"` on external links), and highlights fenced code blocks with `PrismJS`.
- **Developer-friendly ergonomics:** Resizable split-pane workspace on desktop, tabbed `Markdown` / `Preview` view on mobile (`< 900px`), fullscreen reader mode, and undoable delete/clear actions.
- **Markdown formatting toolbar:** Select text to apply bold, italic, strikethrough, inline code, or a link. Apply a heading, quote, or bulleted list to the current line or selected lines. Use `Shift+Tab` from the editor, arrow keys to choose a tool, and `Enter` to apply it.
- **Clean import & export:** Import `.md`, `.markdown`, or `.txt` files, copy raw Markdown in one click, or export `.md` and standalone UTF-8 `.html` documents.
- **Themeable UI & code blocks:** 7 built-in color palettes (*Indigo, Teal, Dessert, Purple, Orange, GitHub, Green*) plus independent **Dark Mode** and **Code Dark Mode** toggles.

---

## Architecture & Stack

| Layer | Technology |
| :--- | :--- |
| **UI & Styling** | React 19, strict TypeScript, Emotion (`@emotion/styled`), MUI `Drawer`, `react-icons/lu` |
| **State & Storage** | `react-rhino` v3, IndexedDB workspace persistence (`localStorage` fallback) |
| **Markdown Pipeline** | `marked` + `dompurify` + `prismjs` |
| **Layout** | `react-split` (desktop), responsive tabbed layout + `react-full-screen` |
| **Build & PWA** | Vite 8, `vite-plugin-pwa` (Workbox precaching + prompt-based updates), optional TWA Digital Asset Links |
| **Testing & Quality** | Vitest (`jsdom`), Testing Library, ESLint, `tsc -b` |

---

## Local Development

### Prerequisites

- **Node.js** `>= 20`
- **npm**

### Setup

```bash
git clone https://github.com/aromalanil/markItDown.git
cd markItDown
npm install
```

### Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server at `http://localhost:5173` |
| `npm run typecheck` | Run strict TypeScript checks (`tsc -b --pretty`) |
| `npm run lint` | Lint codebase with ESLint |
| `npm run test` | Run Vitest suite once |
| `npm run build` | Typecheck and output production bundle + service worker to `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

### Optional: Android TWA Digital Asset Links

When deploying the PWA for an Android Trusted Web Activity (TWA), copy `.env.sample` and set `TWA_PACKAGE_NAME` and `TWA_SHA256_FINGERPRINTS` in your build environment so `vite build` emits `dist/.well-known/assetlinks.json` automatically.

---

## License

Licensed under the [MIT License](./LICENSE) — Copyright © 2020 Aromal Anil.

---

<p align="center">
  Built by <a href="https://aromalanil.in">Aromal Anil</a>
</p>
