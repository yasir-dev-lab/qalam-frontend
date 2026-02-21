# Qalam ✒️

A minimal, elegant note-taking app with a "Liquid Ink & Paper" design aesthetic. Write in Markdown, organise with tags, and search instantly.

---

## Features

- **Full-page Markdown editor** — distraction-free writing experience with a live formatting toolbar
- **Markdown rendering** — notes render with full GFM support (tables, strikethrough, code blocks, etc.)
- **Tag system** — create colour-coded tags and attach them to notes; filter the home feed by tag
- **Instant search** — fuzzy search across all notes with keyboard navigation (`Ctrl+K` to open)
- **UTC-safe timestamps** — all dates from the API are parsed as UTC and displayed in the user's local timezone
- **Unsaved-changes protection** — amber dot indicator + `beforeunload` warning prevents accidental data loss
- **Keyboard shortcuts** — `Ctrl+S` / `Ctrl+Enter` to save, `Ctrl+K` for search, `Escape` to close overlays
- **Toast notifications** — non-blocking feedback for every action (save, delete, error)
- **Confirm dialogs** — custom promise-based dialogs replace native `confirm()` for destructive actions
- **Responsive** — works on desktop, tablet, and mobile with an adaptive floating toolbar

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [React 19](https://react.dev) |
| Build tool | [Vite 7](https://vite.dev) |
| Routing | [React Router DOM v7](https://reactrouter.com) |
| Markdown | [marked](https://marked.js.org) |
| Styling | Vanilla CSS with custom design tokens |
| Fonts | Inter (body), Playfair Display / Libre Baskerville (headings), JetBrains Mono (code) |

---

## Project Structure

```
src/
├── api/
│   └── client.js          # All API calls (notes, tags, search)
├── components/
│   ├── ConfirmDialog.jsx  # Promise-based custom confirm dialog
│   ├── NoteCard.jsx       # Note card used in the home grid
│   ├── SearchBar.jsx      # Overlay search with keyboard navigation
│   ├── TagBadge.jsx       # Coloured tag pill (with optional remove)
│   ├── TagManager.jsx     # Full tag CRUD panel
│   ├── Toast.jsx          # Toast notification system
│   └── Toolbar.jsx        # Floating capsule toolbar (nav + markdown modes)
├── pages/
│   ├── Home.jsx           # Note grid with tag filters + skeleton loading
│   ├── NoteEditorPage.jsx # Full-page note editor (/new, /edit/:id)
│   └── NoteView.jsx       # Rendered Markdown note view (/note/:id)
├── utils/
│   └── time.js            # UTC-safe date parsing, timeAgo, formatDate
├── App.jsx                # Routes, global shortcuts, toolbar wiring
├── index.css              # Design tokens + global styles
└── main.jsx               # App entry point
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- A running instance of the [Qalam backend](https://qalam-backend.leapcell.app/api) (or set `VITE_API_BASE_URL` to your own)

### Installation

```bash
npm install
```

### Environment

Create a `.env.local` file in the project root if you want to point to a local backend:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

The default points to the hosted backend at `https://qalam-backend.leapcell.app/api`.

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
npm run preview   # preview the built output locally
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+K` | Open / close search |
| `Ctrl+S` | Save current note |
| `Ctrl+Enter` | Save current note |
| `Escape` | Close search / overlays |

---

## Design System

All visual tokens are defined as CSS custom properties in `src/index.css`:

- **Colours** — `--ink-*`, `--parchment-*`, `--accent-*`
- **Typography** — `--font-display`, `--font-body`, `--font-mono`
- **Spacing / radius** — `--radius-sm` through `--radius-pill`
- **Shadows** — `--shadow-sm` through `--shadow-xl`, `--shadow-glow`
- **Motion** — `--duration-fast`, `--duration-normal`, `--ease-out-expo`, `--ease-spring`
