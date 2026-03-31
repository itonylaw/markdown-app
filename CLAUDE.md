# CLAUDE.md — AI Assistant Guide for markdown-app

## Project Overview

A lightweight, zero-dependency Markdown editor and previewer that runs entirely in the browser. Built with vanilla HTML/CSS/JavaScript — no build tools, no npm, no framework.

**Live language**: UI text and code comments are in Traditional Chinese (zh-TW). Variable/function names are in English.

---

## Repository Structure

```
markdown-app/
├── index.html   # App shell — DOM structure, CDN script/style links
├── style.css    # All styles — desktop layout, mobile responsive, print
├── app.js       # All application logic — events, state, PDF/HTML export
└── CLAUDE.md    # This file
```

There is no `package.json`, no `node_modules`, no build step, and no test suite.

---

## Architecture

### Technology Stack

| Concern       | Solution                                         |
|---------------|--------------------------------------------------|
| Markdown parse | [marked.js v5.5.0](https://marked.js.org/) via jsDelivr CDN |
| PDF export    | [html2pdf.js v0.10.1](https://ekoopmans.github.io/html2pdf.js/) via Cloudflare CDN |
| Markdown CSS  | [github-markdown-css v5.5.0](https://github.com/sindresorhus/github-markdown-css) via Cloudflare CDN |

All external libraries are loaded from CDN at runtime. There are no locally installed packages.

### Data Flow

```
User types in #editor (textarea)
  → input event fires
  → updatePreview() calls marked.parse() → sets preview.innerHTML
  → localStorage.setItem('md_draft', ...) auto-saves
```

State is persisted exclusively in `localStorage` under the key `md_draft`. There is no backend, no server, no database.

### Layout

- **Desktop (> 768px)**: Side-by-side flex row — editor on left, preview on right.
- **Mobile (≤ 768px)**: Stacked flex column — editor on top, preview below, with a draggable `#resizer` bar between them.

The resizer supports both mouse and touch events. `passive: false` is used on `touchmove` to allow `preventDefault()` and block native scroll while dragging.

---

## Key Files in Detail

### `index.html`
- Sets `lang="zh-TW"`.
- Loads all CDN dependencies in `<head>`.
- DOM structure: `#editor-container` → `#resizer` → `#preview-container`.
- `app.js` is loaded at the bottom of `<body>` (after the DOM is ready).

### `style.css`
- Sections: screen styles → mobile `@media (max-width: 768px)` → button styles → print `@media print`.
- `#resizer` is `display: none` by default and becomes `display: block` only inside the mobile media query.
- Print styles hide `#editor-container` and all `.btn` elements so only the rendered preview prints.
- Buttons use `position: absolute` within their parent container (`position: relative`).

### `app.js`
Organized in numbered sections (comments in Traditional Chinese):

| Section | Lines   | Responsibility |
|---------|---------|----------------|
| 1       | 1–8     | Cache all DOM element references |
| Resize  | 10–42   | Draggable resizer (mouse + touch) |
| 2       | 44–51   | Load saved draft from localStorage on init |
| 3       | 53–57   | `updatePreview()` — renders markdown to HTML |
| 4       | 59–63   | `input` event → preview update + auto-save |
| 5       | 65–72   | Clear button — `confirm()` dialog, clears localStorage |
| 6       | 74–85   | Copy HTML button — copies `preview.innerHTML` to clipboard |
| 7       | 87–114  | Export PDF button — async html2pdf with loading/disabled UX state |

---

## Naming Conventions

- **JS variables/functions**: `camelCase` — `editorContainer`, `updatePreview`, `doResize`
- **HTML IDs**: `kebab-case` — `#editor-container`, `#copy-btn`, `#clear-btn`, `#pdf-btn`
- **CSS classes**: `kebab-case` — `.btn`, `.markdown-body`
- **JS comments**: Traditional Chinese
- **Default draft text**: Traditional Chinese

---

## Development Workflow

### Running the App

No build step. Just open `index.html` in a browser:

```bash
# Using Python's built-in server (avoids clipboard API restrictions on file://)
python3 -m http.server 8080
# Then open http://localhost:8080
```

Or use any static file server (VS Code Live Server, `npx serve`, etc.).

> **Note**: The Clipboard API (`navigator.clipboard`) requires either `localhost` or HTTPS. Opening `index.html` directly as `file://` will cause the "Copy HTML" button to fail.

### Making Changes

1. Edit the relevant file (`index.html`, `style.css`, or `app.js`).
2. Refresh the browser — there is no hot reload or watcher.
3. No compilation, no linting, no type-checking steps required.

### Testing

There is no automated test suite. Test manually by:
- Typing markdown and verifying the live preview.
- Resizing the window to test responsive/mobile layout.
- Dragging the resizer on mobile viewport.
- Testing Clear, Copy HTML, and Export PDF buttons.
- Refreshing the page to confirm auto-save persistence.

---

## Git Conventions

- Commit messages are short and descriptive (e.g., `"add phone screen"`, `"adjust window"`).
- The main branch is the default deployment branch.
- Feature/task branches follow the pattern `claude/<description>-<id>`.

---

## Constraints & Things to Watch Out For

1. **No module system** — There are no `import`/`export` statements. All code runs in a single global scope. Do not introduce ES modules without adding `type="module"` to the `<script>` tag.

2. **CDN dependencies** — Changing library versions requires updating the CDN URLs in `index.html` only.

3. **No sanitization** — `preview.innerHTML = marked.parse(...)` renders raw HTML. This is intentional for a local-use tool, but do not expose this to untrusted multi-user environments without adding DOMPurify or equivalent sanitization.

4. **localStorage only** — All persistence is in the browser. Clearing browser data will delete the draft.

5. **PDF filename** — The default export filename is hardcoded in `app.js` line 95 as `'我的Markdown筆記.pdf'`. Update it there if needed.

6. **Resizer only works on mobile** — The `#resizer` element is hidden on desktop via CSS (`display: none`) and only shown in the `@media (max-width: 768px)` block.

7. **Button positioning** — Buttons use `position: absolute` relative to their container. Adding new buttons requires careful `right`/`left` offset values to avoid overlap (see `#pdf-btn` at `right: 140px` and `#copy-btn` at `right: 20px`).
