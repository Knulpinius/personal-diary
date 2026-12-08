# Daybook — Personal Diary

A small React diary app for keeping one illustrated entry per day. Entries are stored in the browser with `localStorage`.

## Run locally

```bash
npm install
npm run dev
```

## Features

- Create an entry with a title, date, image URL, and written content
- Require every field and allow only one entry per date
- Save entries in `localStorage` and restore them when the app opens
- Show entries as newest-first cards and open each card for its full details
- Built with React, Vite, and Tailwind CSS

Render is configured as a static site in `render.yaml`. The build command is `npm ci && npm run build`, and the publish directory is `dist`.

## How the app works

- `App` owns the entries and modal state, then passes entry data and click handlers to the cards and modals.
- The first `useEffect` loads the saved array from `localStorage` when the app opens. A second `useEffect` saves updates.
- `useMemo` creates a newest-first view without changing the original entries array.
- The form uses required browser fields, trims text, and checks for an existing entry with the same date before saving.
- `EntryCard` opens the selected entry in `EntryDetailModal`; `AddEntryModal` creates new entries.

## Render settings

Create a Static Site from the public GitHub repository, or let Render use the `render.yaml` Blueprint. Set the build command to `npm ci && npm run build` and the publish directory to `dist`.
