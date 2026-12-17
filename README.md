# Noel Dinner 2026 🎄

A Christmas dinner invitation site: 25 December 2026, from 9 PM (Europe/Berlin), hosted by Can & Vatsal.

Plain HTML, CSS and JavaScript. No build step, no backend and no paid services.

## Features

- Wax-sealed envelope intro (once per browser session, skippable, and Esc closes it)
- Hero with a real Christmas tree photo standing in front of the title, a blurred foreground bauble, glass cards and a subtle scroll parallax
- Live countdown to 25 Dec 2026, 21:00 CET
- Christmas Food Challenge with a real gingerbread house, judging sheet, a cracker-pull idea generator and a mystery present that never reveals the prize
- **Santa's Present Rush**: a 30-second canvas mini-game. Catch gifts (+1), cookies (+2) and stars (+3), and dodge coal (−3). Your best score is kept in the browser.
- Secret Santa, Drinks and Save-the-date sections
- Add to calendar (a Google Calendar link and a downloadable `.ics` file)
- Share button (Web Share API, with copy-link as the fallback)
- Snowfall toggle that remembers your choice
- Respects `prefers-reduced-motion`
- Fully responsive

## Files

```
index.html            markup and inline SVG illustrations
styles.css            styling
script.js             interactions and the game
assets/favicon.svg
assets/photos/*.webp  web-optimised photos (used by the site)
assets/photos/*.png   original 1280px downloads
.nojekyll
```

All paths are relative, so the site works at `https://<user>.github.io/noel-dinner/`.

## Photo credits

The photos are cut-outs from [Pixabay](https://pixabay.com), used under the [Pixabay Content License](https://pixabay.com/service/license-summary/), which requires no attribution:

- Christmas tree with red star: pixabay.com/photos/christmas-tree-christmas-1085566
- Christmas tree with gold and white baubles: pixabay.com/photos/christmas-christmas-tree-3841937
- Gingerbread house: pixabay.com/photos/gingerbread-house-marzipan-figures-3011148
- Santa Claus figure: pixabay.com/photos/santa-claus-nicholas-santa-clauses-1031820
- Sack of gifts: pixabay.com/photos/isolated-christmas-sack-gifts-1007767
- Glass bauble: pixabay.com/photos/christmas-balls-christmas-ornament-1084697

## Run locally

Open `index.html` in a browser, or serve the folder with any static server.

## Deploy to GitHub Pages

```bash
gh repo create noel-dinner --public --source . --push
gh api -X POST repos/{owner}/noel-dinner/pages -f "source[branch]=main" -f "source[path]=/"
```

Or in the browser: open **Settings → Pages**, choose *Deploy from a branch*, select `main` and `/ (root)`, then save.

## Editing

- Event time: `EVENT_START` and `EVENT_END` in `script.js` (both in UTC)
- Address: `LOCATION` in `script.js`, plus the "Where" fact and the Save-the-date card in `index.html`
- Dish ideas, present teases and game scoring: arrays near the top of each feature in `script.js`
- Colours and fonts: CSS variables at the top of `styles.css`

Merry Christmas, you filthy animals!
