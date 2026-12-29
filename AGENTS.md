# AGENTS.md

Client-side React + TypeScript Markdown editor with live preview, themes, and offline PWA caching.

> Keep this file concise (~100 lines max). Update it in the same change whenever commands, stack versions, file layout, or conventions change—only add non-obvious rules, not full tutorials or file inventories.

## Stack & Environment

- **Runtime:** Node `>= 20` (`engines.node` in `package.json`).
- **Core Stack:** React 19, strict TypeScript (`allowJs` disabled), Vite 8 (`dist/` output), `vite-plugin-pwa`, `react-rhino` (`v3`), Emotion (`@emotion/react`, `@emotion/styled`), `@mui/material` (`Drawer`), `react-icons/lu`, `marked`, `dompurify`, `prismjs`, Vitest (`jsdom`) + Testing Library.
- **Scope Guardrail:** Prefer minimal, focused changes; do not introduce Sass, CRA conventions, or `any` types.

## Commands

Run all checks after code changes:

- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run typecheck` — TypeScript check (`tsc -b --pretty`)
- `npm run lint` — ESLint (`eslint .`)
- `npm run test` — Run tests once (`vitest run`)
- `npm run build` — Typecheck + production bundle to `dist/` (`tsc -b && vite build`)

## Architecture & State

- **Entry & Shell:** `src/main.tsx` -> `src/App.tsx` (`ThemeRhinoProvider` -> `WorkspaceRhinoProvider` -> `AppContent` with `useThemeSync`, `useWorkspaceSync`, `useLaunchQueue`, `NavBar`, `Sidebar`, `WorkArea`, `PwaUpdatePrompt`).
- **Workspace & Responsive Layout:** `src/store/workspaceStore.ts` (`createRhinoStore`) + `src/utils/workspace.ts` manage the normalized multi-file `.md` folder tree. `src/components/Sidebar/Sidebar.tsx` shares `SidebarContent` (file tree CRUD, drag/drop, import `.md`, themes, dark toggles, GitHub link) between a collapsible desktop rail (`>= 900px`) and a swipeable MUI `Drawer` (`< 900px`). `WorkArea.tsx` switches via `useIsMobile` (`< 900px`) between desktop `react-split` and `Markdown`/`Preview` tabs. Custom `ToggleSwitch` and `Toast` handle switches and feedback banners.
- **Persistence & Validation:** `src/store/themeStore.ts` (`activeTheme` -> `"theme"`, `isDarkMode`, `isCodeDark` -> `"codeDarkMode"`) and `src/store/workspaceStore.ts` (`desktopSidebarOpen` -> `"markitdown:sidebar"`) use `react-rhino` v3.2 built-in synchronous `persist` (`validate` / `normalize`); `mobileDrawerOpen` stays in memory. `src/hooks/useWorkspaceSync.ts` persists the multi-file `workspace` asynchronously to IndexedDB (`src/utils/workspaceDb.ts`, `300ms` debounce + `pagehide`/`visibilitychange` flush, `localStorage` fallback). `src/hooks/useLocalStorage.ts` remains available for validated storage hooks.
- **Theme & Dark Mode:**
  - `src/hooks/useThemeSync.ts` applies `src/data/theme.ts` presets on `document.body.style`, toggles `body.dark` (`"isDarkMode"`), swaps `<link id="code-stylesheet">` (`index.html`) between `/styles/light.css` and `/styles/dark.css` (`"codeDarkMode"`), and syncs `<meta name="theme-color">`.
- **Markdown Pipeline:** `src/utils/markdown.ts` parses with `marked.parse(markdown, { async: false })`, sanitizes with `DOMPurify.sanitize` (enforcing `target="_blank" rel="noopener noreferrer"` on `http(s):` links), highlights code via `Prism.highlightAllUnder` + `src/utils/prism-imports.ts`, wraps standalone HTML exports, and exports blobs via `src/utils/downloadFile.ts`.
- **Editor formatting:** Keep the formatting toolbar inside `MarkdownEdit` so both layouts share it. `formatMarkdown.ts` edits the textarea selection, then `MarkdownEdit` sends the result through the same `changeContent` callback as typing.

## Styling Conventions

- **Global CSS (`src/styles/global.css`):** CSS reset, `body` CSS custom properties (`--primary-color`, `--accent-color`, `--link-color`, etc.), `.dark` overrides, and `.gutter`.
- **Component CSS:** Use `@emotion/styled` **colocated at the bottom of each component `.tsx` file**. Do not re-add `.scss` or separate `*.styles.ts` files.
- **Shared Primitives:** Wrap shared styled primitives in exported React components (see `PaneContainer` in `src/components/common/PaneHeader.tsx`) to satisfy `eslint-plugin-react-refresh`.
- **Emotion Props:** Filter custom style-only props with `shouldForwardProp` so they do not leak to DOM elements.

## PWA & Static Assets

- `vite.config.ts` sets `manifest: false` to preserve `public/manifest.json`, uses `registerType: "prompt"` (`PwaUpdatePrompt`), runtime-caches Google Fonts, and excludes `.well-known/**` (and `/privacy` routes from navigation fallback while precaching `public/privacy.html`).
- `public/_redirects` and `public/_headers` configure Netlify routing/headers (including `/privacy` -> `/privacy.html`). Setting `TWA_PACKAGE_NAME` and `TWA_SHA256_FINGERPRINTS` (comma-separated, see `.env.sample`) emits `dist/.well-known/assetlinks.json` at build time; production publish directory is `dist/`.

## Testing

- Tests live alongside source (`src/hooks/useLocalStorage.test.ts`, `src/App.test.tsx`) with setup in `src/setupTests.ts`.
- Add or update Vitest tests when changing hooks, storage validation, sanitization, or core editor/theme behavior.
