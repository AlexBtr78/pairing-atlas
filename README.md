# Pairing atlas

A phone-first cooking companion. It reads your own PDF copy of *The Flavor Bible* on your device, then lets you look up what goes with an ingredient, combine several, and write your own recipes with suggestions drawn from the same pairings.

**None of the book is in this repository or on the site.** The app opens the PDF you choose, keeps it in that browser, and sends it nowhere. Recipes, notes and favourites stay in the same browser; *Recipes → Backup* saves them to a file and restores them on another device.

## Run it

It is a static site with no build step: serve this folder with any web server, for example `python3 -m http.server`, and open it in a browser.

## Files

| File | What it does |
| --- | --- |
| `read.js` | Opens the PDF and stores it on the device |
| `parser.js` | Turns the PDF's text layer into charts, pairings and prose |
| `families.js` | The app's own sorting of ingredients into 18 families |
| `kit.js` | Cooking techniques (from the PDF) and the tools they need (the app's own list) |
| `model.js` | Links the charts together, and rates and combines ingredients |
| `wheel.js` | Draws the two wheels |
| `notes.js` | Recipes, notes, favourites and backups |
| `reader.js` | The page-by-page reader and the self-check |
| `app.js` | The screens |
| `sw.js` | Lets the app open offline |

`lib/` holds [PDF.js](https://github.com/mozilla/pdf.js), © Mozilla Foundation, under the Apache License 2.0.
