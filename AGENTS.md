# AGENTS.md

Client-side React + TypeScript Markdown editor with live preview, themes, and offline PWA caching.

> Keep this file concise (~100 lines max). Update it in the same change whenever commands, stack versions, file layout, or conventions change—only add non-obvious rules, not full tutorials or file inventories.

## Stack & Environment

- **Runtime:** Node `>= 20` (`engines.node` in `package.json`).
- **Core Stack:** React 19, strict TypeScript (`allowJs` disabled), Vite 8 (`dist/` output), `vite-plugin-pwa`, Emotion (`@emotion/react`, `@emotion/styled`), `@mui/material`, `marked`, `dompurify`, `prismjs`, Vitest (`jsdom`) + Testing Library.
- **Scope Guardrail:** Prefer minimal, focused changes; do not introduce Sass, CRA conventions, or `any` types.

## Commands

Run all checks after code changes:

- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run typecheck` — TypeScript check (`tsc -b --pretty`)
- `npm run lint` — ESLint (`eslint .`)
- `npm run test` — Run tests once (`vitest run`)
- `npm run build` — Typecheck + production bundle to `dist/` (`tsc -b && vite build`)

## Architecture & State

- **Entry & Shell:** `src/main.tsx` -> `src/App.tsx` (`NavBar` + `WorkArea`).
- **Editor & Split State:** `src/components/WorkArea/WorkArea.tsx` owns `markDown` state (initialized from `localStorage` or `src/data/placeholder.ts`) and responsive split orientation (`< 600px` switches to vertical).
- **Persistence & Validation:** `src/hooks/useLocalStorage.ts` supports validator predicates. Keep `isValidTheme` in `ThemeToggle` and `isBoolean` in `DarkModeToggle` — unvalidated/legacy `localStorage` values previously broke CSS variables (`--primary-color: undefined`).
- **Theme & Dark Mode:**
  - `src/components/ThemeToggle/ThemeToggle.tsx` applies `src/data/theme.ts` presets by setting CSS custom properties on `document.body.style`.
  - `src/components/DarkModeToggle/DarkModeToggle.tsx` toggles `body.dark` (`"isDarkMode"`) and swaps `<link id="code-stylesheet">` (`index.html`) between `/styles/light.css` and `/styles/dark.css` (`"codeDarkMode"`).
- **Markdown Pipeline:** `MarkdownPreview` parses with `marked.parse(markdown, { async: false })`, sanitizes with `DOMPurify.sanitize`, highlights code via `Prism.highlightAllUnder` + `src/utils/prism-imports.ts`, and exports blobs via `src/utils/downloadFile.ts`.

## Styling Conventions

- **Global CSS (`src/styles/global.css`):** CSS reset, `body` CSS custom properties (`--primary-color`, `--accent-color`, `--link-color`, etc.), `.dark` overrides, `.gutter`, and global `@media` base font sizing.
- **Component CSS:** Use `@emotion/styled` **colocated at the bottom of each component `.tsx` file**. Do not re-add `.scss` or separate `*.styles.ts` files.
- **Shared Primitives:** Wrap shared styled primitives in exported React components (see `PaneContainer` in `src/components/common/PaneHeader.tsx`) to satisfy `eslint-plugin-react-refresh`.
- **Emotion Props:** Filter custom style-only props with `shouldForwardProp` so they do not leak to DOM elements.

## PWA & Static Assets

- `vite.config.ts` sets `manifest: false` to preserve `public/manifest.json` and precaches `public/styles/{light,dark}.css` and icons via Workbox (`dist/sw.js`).
- `public/_redirects` configures Netlify routing; production publish directory is `dist/`.

## Testing

- Tests live alongside source (`src/hooks/useLocalStorage.test.ts`, `src/App.test.tsx`) with setup in `src/setupTests.ts`.
- Add or update Vitest tests when changing hooks, storage validation, sanitization, or core editor/theme behavior.
