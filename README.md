# Pairing atlas

A phone-first cooking companion. It reads your own PDF copy of *The Flavor Bible* on your device, then lets you look up what goes with an ingredient, combine several, and write your own recipes with suggestions drawn from the same pairings.

**None of the book is in this repository or on the site.** The app opens the PDF you choose, keeps it in that browser, and sends it nowhere. Recipes, history, lists and photos stay in the same browser. *Settings* saves them to a file, or keeps your devices in step through a private GitHub repository of your own: the app talks to it directly, with a key that stays on the device.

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
| `amounts.js` | Reads recipes, amounts and times out of plain text, scales and adds them |
| `french.js` | French names of ingredients, tied to the book's own |
| `notes.js` | Recipes, history, plans, lists, favourites and backups |
| `pics.js` | Photos: resized and stored on the device |
| `hub.js` | The free sync through a private GitHub repository |
| `reader.js` | The page-by-page reader and the self-check |
| `core.js` | Pieces every screen shares: sheets, messages, search, moving between screens |
| `home.js` | Home: what to cook today, your best dishes, what is in season |
| `find.js` | Search, filters, ingredient pages and the chefs' dishes |
| `combine.js` | The pot: how several ingredients get on, and what to add |
| `recipes.js` | The recipe box, the paste import and the ideas for a recipe |
| `cooking.js` | Step-by-step cooking, timers and the verdict at the end |
| `kitchen.js` | Shopping list, week, history and settings |
| `app.js` | Which screen to show, and the slide to go back |
| `sw.js` | Lets the app open offline |

`lib/` holds [PDF.js](https://github.com/mozilla/pdf.js), © Mozilla Foundation, under the Apache License 2.0.
