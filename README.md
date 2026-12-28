# Pairing atlas

A phone-first companion to *The Flavor Bible*. It reads your own PDF copy on your device, then follows one path in three steps:

1. **Search** an ingredient and see what goes with it, as a flower with one petal per family and as a list.
2. **Mix** as many ingredients as you like, and see how they get on and what else suits them all.
3. **Sandbox**: put everything together, add amounts and the steps, each with a plan B if you like. That is a kind of recipe.

Next to that path, **Recipes** holds 377 recipes from open collections, sorted by kind, by kitchen and by diet. Each has its tools, times, signs to look for and a plan B for the steps that can go wrong, and can be cooked one step at a time. Changing one makes a copy of your own; the original stays as it is.

**None of the book is in this repository or on the site.** The app opens the PDF you choose, keeps it in that browser, and sends it nowhere. What you write stays in the same browser. *Backup and sync*, at the bottom of the sandbox, saves it to a file, or keeps your devices in step through a private GitHub repository of your own: the app talks to it directly, with a key that stays on the device.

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
| `flower.js` | Draws the flower, its small versions and the icons |
| `amounts.js` | Reads the amount and the name out of a line such as “200 g flour”, scales it, and finds times and ingredients in a step |
| `french.js` | French names of ingredients, tied to the book's own |
| `notes.js` | Stores what you write, and what earlier versions of the app stored |
| `pics.js` | Photos added in earlier versions |
| `hub.js` | The free sync through a private GitHub repository |
| `reader.js` | Sheets and messages, the page-by-page reader and the self-check |
| `dishes.js` | The recipes, as plain text |
| `cookbook.js` | Reads that text, sorts and searches it, and knows the tools that `kit.js` does not |
| `core.js` | Pieces every screen shares: small parts, search by name, the mix |
| `find.js` | Step 1: search, families and ingredient pages |
| `mix.js` | Step 2: how the ingredients get on, and what else goes with them |
| `sandbox.js` | Step 3: ingredients, amounts, steps and tools. Any recipe is changed here |
| `recipes.js` | The shelves of recipes, and the page of one |
| `cook.js` | One step at a time, and the timers |
| `keep.js` | Backup, sync and what was deleted lately |
| `app.js` | Which screen to show, and the slide to go back |
| `sw.js` | Lets the app open offline |

`lib/` holds [PDF.js](https://github.com/mozilla/pdf.js), © Mozilla Foundation, under the Apache License 2.0.

## Where the recipes come from

Each recipe names its source in the app and in the `source:` line of `dishes.js`:

- **W**: [Wikibooks Cookbook](https://en.wikibooks.org/wiki/Cookbook:Table_of_Contents), by its contributors, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)
- **P**: [Public Domain Recipes](https://github.com/ronaldl29/public-domain-recipes), public domain
- **H**: [HowToCook](https://github.com/Anduin2017/HowToCook), public domain, translated from Chinese
- **I**: the measures of the [International Bartenders Association](https://iba-world.com/cocktails/all-cocktails/), with steps written for this app
- **A**: written for this app

They were rewritten into one form and into metric, mistakes were corrected, and tools, times, signs and plan Bs were added where a source had none. Nobody cooked them again to check. `dishes.js` as a whole is shared under CC BY-SA 4.0. To check it after a change, run `node tools/check-recipes.js`.
