# Noel Dinner 2026 🎄

A single-page Christmas dinner invitation: 25 December 2026, from 9 PM (Europe/Berlin).

Plain HTML, CSS and JavaScript. No build step, no backend and no paid services.

## Features

- Wax-sealed envelope intro (shown once per browser session; skippable, and Esc closes it)
- Live countdown to 25 Dec 2026, 21:00 CET
- Animated snowfall on a canvas, with a toggle that remembers your choice
- String lights, swinging ornaments, sparkles and scroll reveals
- Christmas Food Challenge with judging sheet, a cracker-pull idea generator and a mystery present that never reveals the prize
- Add to calendar (Google Calendar link and a downloadable `.ics` for Apple and Outlook)
- Share button (Web Share API on mobile, copies the link elsewhere)
- Respects `prefers-reduced-motion`: snow is off by default, and animations and reveals are disabled
- No address or personal contact details are included

## Files

```
index.html        markup and inline SVG illustrations
styles.css        all styling
script.js         interactions
assets/favicon.svg
.nojekyll         serve files as-is on GitHub Pages
```

All paths are relative, so the site works at `https://<user>.github.io/noel-dinner/`.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Deploy to GitHub Pages

With the GitHub CLI:

```bash
gh repo create noel-dinner --public --source . --push
gh api -X POST repos/{owner}/noel-dinner/pages -f "source[branch]=main" -f "source[path]=/"
```

Or in the browser: open **Settings → Pages**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save.

After a minute or two the site is live at `https://<your-username>.github.io/noel-dinner/`.

## Editing

- Event time: change `EVENT_START` and `EVENT_END` in `script.js` (both are UTC) and the `<time>` elements in `index.html`.
- Dish ideas and present teases: edit the `ideas` and `teases` arrays in `script.js`.
- Colours and fonts: edit the CSS variables at the top of `styles.css`.

Merry Christmas, you filthy animals!
