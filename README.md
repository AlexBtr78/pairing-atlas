# Pairing atlas

A phone-first companion to *The Flavor Bible*. It reads your own PDF copy on your device and has three places:

- **Pair**, in the middle and the main one: search ingredients, put as many together as you like, and see how they get on and what else suits them all. One tap turns them into a recipe.
- **Recipes**: 377 recipes from open collections, and your own. Each says how it tastes, how well its ingredients match, what to get out, and where it comes from. Its steps mark the ingredients, tools and times, hold a plan B where they can go wrong, and can be cooked one at a time. Comments and changes stay on the recipe itself, and the original can always be brought back.
- **Knowledge**: folders for ingredients, techniques, tools and the book, where you can also add and correct entries by hand. Backup and sync are here too.

Pairings beyond the book are marked as AI suggestions. They were written ahead by Claude and come with the app, so nothing is asked of any service.

**None of the book is in this repository or on the site.** The app opens the PDF you choose, keeps it in that browser, and sends it nowhere. What you write stays in the same browser. *Backup and sync* saves it to a file, or keeps your devices in step through a private GitHub repository of your own: the app talks to it directly, with a key that stays on the device. That repository can also hold private recipes (`recipes/*.txt`, in the format of `dishes.js`) and your copy of the book.

## Run it

It is a static site with no build step: serve this folder with any web server, for example `python3 -m http.server`, and open it in a browser.

## Files

| File | What it does |
| --- | --- |
| `read.js` | Opens the PDF and stores it on the device |
| `parser.js` | Turns the PDF's text layer into charts, pairings and prose |
| `families.js` | The app's own sorting of ingredients into 18 families |
| `kit.js` | The book's cooking techniques, and the app's own list of tools in 12 kinds |
| `larder.js` | Finds the ingredient a recipe line means, also when the book does not have it |
| `pantry.js` | Ingredients the book does not have, and the AI suggestions |
| `techs.js` | The library of techniques |
| `model.js` | Links the charts together, and rates and combines ingredients |
| `flower.js` | Draws the flower, its small versions and the icons |
| `amounts.js` | Reads the amount and the name out of a line such as “200 g flour”, scales it, and finds times and ingredients in a step |
| `french.js` | French names of ingredients, tied to the book's own |
| `notes.js` | Stores what you write, and what earlier versions of the app stored |
| `pics.js` | Photos added in earlier versions |
| `hub.js` | The free sync through a private GitHub repository |
| `vault.js` | Private recipes, and the book, from that same repository or from a file |
| `reader.js` | Sheets and messages, the page-by-page reader and the self-check |
| `dishes.js` | The recipes, as plain text |
| `cookbook.js` | Reads that text, sorts and searches it |
| `marks.js` | Marks ingredients, tools, times and techniques in a step |
| `core.js` | Pieces every screen shares: small parts, search by name, the chosen ingredients |
| `pair.js` | Pair: search, how the ingredients get on, and what else goes with them |
| `find.js` | Families and ingredient pages |
| `recipes.js` | The Recipes screen, and the page of one |
| `world.js` | The outlines of the map: [Natural Earth](https://www.naturalearthdata.com/), public domain, prepared by `tools/make-world.js` |
| `atlas.js` | The map: countries, regions and restaurants, and what is still to come |
| `write.js` | The screen where a recipe is written or changed |
| `week.js` | The week: what is planned on which day, picking recipes for it, and the shopping list |
| `swipe.js` | Pushing a recipe aside to delete it, and a message away |
| `shelf.js` | A set of recipes: the one card, the groups, the box for ingredients and the filters |
| `sandbox.js` | Writing or changing a recipe |
| `know.js` | Knowledge: folders, techniques, tools, and adding or correcting by hand |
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
