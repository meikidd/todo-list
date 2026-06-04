# Todo List

A zero-dependency todo list web app built with plain HTML / CSS / JavaScript. Data is saved in the browser's `localStorage`, so it survives page reloads.

## Features

- Add todos (press Enter or click "Add")
- Toggle complete / active
- Inline edit by double-clicking the text (Enter to save, Esc to cancel, empty text deletes it)
- Delete a single todo (the × button appears on hover)
- Filter: All / Active / Completed
- Clear completed with one click
- Toggle all complete / active (the ❯ button on the left)
- Footer shows the number of remaining items
- Responsive layout with automatic dark mode based on system preference

## Run

Just open `index.html` in your browser.

Or serve it locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## File structure

- `index.html` — page structure
- `styles.css` — styling (card UI, dark mode, responsive)
- `app.js` — state management and localStorage persistence
