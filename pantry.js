/* Ingredients that the book does not have. What they are and what goes with them comes from Claude, not from the book, and the app says so.
   One block each, to be read and corrected by hand. shelf: where it goes (families.js). words: the names it has in recipes.
   great and good: what it is cooked with, each by its name in the book or in this file. */
const PANTRY = `
# Asafoetida
shelf: earth
words: asafoetida, asafoetida powder, hing, asafetida
about: Dried resin of a giant fennel, sold as a yellow powder. Smells harsh raw, then tastes like slow-cooked onion and garlic in hot fat.
use: Fry a pinch in hot oil or ghee for a few seconds before the other ingredients.
keep: In a tightly closed jar, away from other spices, for a year.
swap: 1/4 tsp garlic powder with a pinch of onion powder.
great: lentils, cauliflower, potatoes, cumin, Urad dal, Toor dal
good: chickpeas, okra, cabbage, turmeric, ginger, chile pepper, yogurt, coriander, curry leaves, eggplant

# Gochugaru
shelf: chile
words: gochugaru, korean chilli flakes, korean chili flakes, korean red pepper flakes
about: Korean sun-dried red chilli, crushed into coarse flakes or powder. Fruity, faintly sweet and smoky, with moderate heat and a bright red colour.
use: Stir into kimchi paste, stews, sauces and dressings, from a teaspoon to several tablespoons.
keep: Airtight in the freezer, up to a year.
swap: Aleppo pepper 1:1, or mild chilli flakes with some sweet paprika.
great: Kimchi, napa cabbage, garlic, daikon, cucumber, scallions
good: ginger, fish sauce, sesame oil, soy sauce, tofu, pork, Gochujang, Soybean sprouts

# Gochujang
shelf: asian
words: gochujang, korean chilli paste, korean chili paste
about: Thick Korean paste of red chilli, glutinous rice and fermented soybeans. Sweet, savoury and moderately hot, with a deep, lingering tang.
use: Loosen into sauces, marinades and stews, typically 1 to 3 tablespoons for four people.
keep: Closed in the refrigerator, up to a year.
swap: Miso mixed with chilli flakes and a little sugar, 1:1.
great: pork, garlic, sesame oil, white rice, beef, Korean rice cakes
good: chicken, soy sauce, honey, scallions, tofu, eggs, cucumber, Doenjang, squid, Kimchi

# Doenjang
shelf: asian
words: doenjang, korean soybean paste, fermented soybean paste
about: Korean paste of long-fermented soybeans, coarse and brown. Salty, earthy and pungent, stronger and more rustic than most miso.
use: Dissolve 2 to 3 tablespoons into stew or soup, or mix into dips and marinades.
keep: Closed in the refrigerator, up to a year.
swap: Dark miso 1:1, with a dash of fish sauce.
great: tofu, zucchini, garlic, onions, pork, Gochujang
good: potatoes, clams, shiitake mushrooms, scallions, sesame oil, napa cabbage, spinach, chile pepper, Dried anchovies (niboshi), pork belly

# Ssamjang
shelf: asian
words: ssamjang
about: Korean dipping paste of doenjang and gochujang with garlic, sesame oil and scallion. Salty, nutty, mildly hot and slightly sweet.
use: Set out a spoonful per person for leaf wraps with grilled meat and rice.
keep: Covered in the refrigerator, a few weeks.
swap: 2 parts miso to 1 part gochujang, with sesame oil.
great: pork belly, lettuces, Perilla leaves, white rice, garlic
good: beef, cucumber, chile pepper, carrots, Doenjang, Gochujang, sesame oil, scallions

# Doubanjiang
shelf: asian
words: doubanjiang, soybean paste (doubanjiang), chili bean paste, chilli bean paste, chilli bean sauce, chili bean sauce, toban djan
about: Sichuan paste of fermented broad beans and red chillies. Very salty, hot and deeply savoury, darker and rounder when aged.
use: Fry 1 to 2 tablespoons gently in oil until the oil turns red, then build the dish.
keep: Closed in the refrigerator, up to a year.
swap: Miso with chilli flakes and a dash of soy sauce, 1:1.
great: tofu, pork, Szechuan pepper, garlic, eggplant, scallions
good: beef, ginger, Black bean paste, Chilli oil, fish, green beans, cabbage, Shaoxing wine, soy sauce

# Kimchi
shelf: mustard
words: kimchi, sour napa cabbage kimchi, kimchi juice, radish water kimchi brine, kimchee
about: Korean fermented vegetables, most often napa cabbage with chilli and garlic. Sour, salty, spicy and savoury, sharper as it ages.
use: Eat as a side, or cook older kimchi in stews and fried rice, about 200 g for two.
keep: Refrigerated, submerged in its juice, several months.
swap: Sauerkraut with gochugaru and garlic, 1:1.
great: pork belly, tofu, white rice, eggs, scallions, sesame oil
good: pork, Gochujang, Gochugaru, Ramen noodles, tuna, Luncheon meat, Korean rice cakes, Doenjang, Jack cheese

# Cornstarch
shelf: flour
words: cornflour, cornstarch, corn starch, cornflour slurry, wheat starch
about: Fine white starch from maize, with almost no taste. Thickens to a glossy gel and makes coatings crisp and cakes tender.
use: Mix 1 tbsp with cold water to thicken about 250 ml liquid, then boil briefly.
keep: Dry and closed, for years.
swap: Potato starch 1:1, or twice as much plain flour.
great: eggs, sugar, vanilla, soy sauce, chicken
good: lemon, chocolate / cocoa, Shaoxing wine, beef, shrimp, berries, cherries, pork, tofu

# Potato starch
shelf: flour
words: potato starch, sweet potato starch, potato flour starch
about: Neutral white starch from potatoes or sweet potatoes. Thickens clear and silky, and fries into a very crisp, craggy crust.
use: Dredge food before frying, or thicken with 1 tbsp slurry per 250 ml.
keep: Dry and closed, for years.
swap: Cornstarch 1:1.
great: chicken, pork, eggs
good: soy sauce, ginger, garlic, tofu, shrimp, sugar, potatoes, five-spice powder

# Tapioca starch
shelf: flour
words: tapioca starch, tapioca flour, cassava starch
about: Fine starch from cassava root, nearly tasteless. Turns clear and stretchy when cooked, giving chew to doughs, dumplings and pearls.
use: Use for chewy doughs, or 2 tbsp to thicken a fruit pie filling.
keep: Dry and closed, for years.
swap: Cornstarch 1:1 for thickening; no good swap in chewy doughs.
great: Rice flour, coconut, Jaggery
good: cherries, berries, cheese, eggs, shrimp, pork, mangoes

# Yeast
shelf: helper
words: yeast, instant yeast, active dry yeast, instant dry yeast, dried yeast, fresh yeast
about: Living single-celled fungus that raises dough by producing gas. Gives a bready, slightly fruity, winey aroma, stronger after slow rises.
use: About 7 g instant yeast per 500 g flour; use three times that weight if fresh.
keep: Dried: cool, then refrigerated once opened. Fresh: refrigerated, two weeks.
swap: 7 g instant equals 9 g active dry or 21 g fresh.
great: sugar, eggs, malt, honey
good: olive oil, cinnamon, raisins, cardamom, brown butter
avoid: Water much above 45 C kills it.

# Baking soda
shelf: helper
words: bicarbonate of soda, baking soda, bicarb
about: Alkaline white powder that releases gas when it meets acid. Aids rising and browning; too much tastes soapy and metallic.
use: About 1/2 tsp per 150 g flour, with an acid such as buttermilk.
keep: Dry and closed; replace after a year.
swap: Three times as much baking powder, reducing the salt.
great: buttermilk, yogurt, molasses, honey, chocolate / cocoa
good: bananas, brown butter, ginger, chickpeas, cinnamon

# Alkaline salt
shelf: helper
words: kansui powder, kansui, lye water, baked baking soda
about: Food-grade alkali, as powder or solution, used in noodles and pastries. Makes dough springy and yellow, with a slippery, faintly mineral taste.
use: About 1 g kansui powder per 100 g flour, dissolved in the dough water.
keep: Tightly closed and clearly labelled, away from children.
swap: Baking soda baked at 120 C for an hour, same weight as kansui.
great: Ramen noodles, eggs
good: Glutinous rice flour, Jaggery, Rock sugar
avoid: Lye water is caustic; use only food grade, measured, and never taste it neat.

# Glutinous rice flour
shelf: flour
words: glutinous rice flour, sweet rice flour, sticky rice flour
about: Flour milled from sticky rice, free of gluten. Mildly sweet and milky, it cooks to a soft, stretchy, chewy texture.
use: Mix with warm water into dough for dumplings and cakes, then boil, steam or fry.
keep: Airtight in a cool, dry place, six months.
great: black sesame seeds, peanuts, coconut, Jaggery, Adzuki beans
good: sugar, ginger, white sesame seeds, Pandan, mangoes, Rock sugar, pork

# Rice flour
shelf: flour
words: rice flour, white rice flour
about: Finely milled rice, bland and slightly gritty. Makes delicate, crisp batters and soft steamed cakes and noodles.
use: Replace part of the wheat flour in batter with it for extra crispness.
keep: Airtight in a cool, dry place, six months.
swap: Cornstarch 1:1 in batters.
great: coconut, Tapioca starch, shrimp
good: scallions, Urad dal, Jaggery, pork, fish, Pandan, turmeric, sugar

# Chickpea flour
shelf: flour
words: chickpea flour, gram flour, besan, garbanzo flour
about: Flour of dried chickpeas or split chana. Nutty and earthy, raw-beany until cooked, it sets firm and browns well.
use: Whisk with water into batters and pancakes, or toast for sweets and sauces.
keep: Airtight and cool, six months.
great: onions, cumin, turmeric, yogurt, Ajwain, olive oil
good: spinach, chile pepper, cilantro, Asafoetida, potatoes, rosemary, cauliflower, black pepper, Jaggery

# Fine semolina
shelf: flour
words: fine semolina, coarse semolina, fine durum wheat flour, semolina
about: Milled durum wheat, pale yellow and sandy. Nutty and faintly sweet, it gives bite to pasta, bread and cakes.
use: Knead into pasta dough, cook into porridge, or dust under pizza and bread.
keep: Airtight and cool, six months.
swap: Fine polenta for dusting; plain flour in doughs, 1:1.
great: eggs, honey, almonds
good: sugar, yogurt, lemon, pistachios, dates, cardamom, olive oil, orange

# Cassava
shelf: root
words: cassava, yuca, manioc, toasted cassava flour, fufu
about: Starchy tropical root with dense white flesh. Mild, slightly sweet and nutty, turning fluffy when boiled and crisp when fried.
use: Peel thickly and boil until tender; also pounded, or toasted as flour.
keep: Fresh root a few days; frozen pieces for months.
swap: Potatoes or plantain 1:1.
great: garlic, coconut, onions, pork
good: lime, beans, fish, Red palm oil, cilantro, beef, bacon, green plantains, black beans
avoid: Never eat raw; peel and cook thoroughly, as it contains cyanide compounds.

# Corn masa
shelf: flour
words: masa harina, precooked white corn flour, white maize flour, maize flour, masarepa
about: Flour of ground maize, either nixtamalised masa harina or precooked. Tastes sweetly of toasted corn, with a mineral note when nixtamalised.
use: Knead with warm water and salt into dough for tortillas, arepas or tamales.
keep: Airtight and cool, six months.
great: black beans, cheese, pork, Corn husks, avocados
good: chicken, chile pepper, pinto beans, cilantro, onions, beef, Oaxaca cheese, lime, eggs

# Teff
shelf: flour
words: teff flour, teff
about: Tiny Ethiopian grain, whole or milled. Earthy, nutty and slightly molasses-like, turning pleasantly sour when its batter ferments.
use: Ferment the flour batter for days to make injera, or simmer the grain as porridge.
keep: Airtight and cool, six months.
swap: Buckwheat flour 1:1.
great: Berbere, lentils, beef
good: chickpeas, chicken, honey, dates, bananas, cinnamon, collard greens

# Urad dal
shelf: bean
words: urad dal, whole black urad dal, skinless urad dal, black gram, urid dal
about: Small black-skinned gram, ivory when hulled. Earthy and rich, it turns creamy when simmered and fluffy when ground and fermented.
use: Soak and grind with rice for batters, simmer whole, or fry a teaspoon for tempering.
keep: Airtight and dry, a year.
great: Rice flour, curry leaves, Asafoetida, ginger, cumin
good: white rice, yogurt, fenugreek, brown butter, tomatoes, garlic, kidney beans, mustard, black pepper

# Chana dal
shelf: bean
words: chana dal, yellow split peas, split chickpeas
about: Split, hulled small chickpeas or yellow peas. Sweetish and nutty, holding their shape with a firm bite.
use: Simmer 40 to 60 minutes for dal, or fry a teaspoon in tempering.
keep: Airtight and dry, a year.
swap: Yellow split peas 1:1.
great: turmeric, cumin, onions, garlic, ginger
good: tomatoes, Asafoetida, curry leaves, coconut, chile pepper, Jaggery, spinach, lamb, ham

# Mung dal
shelf: bean
words: split yellow moong dal, split moong dal, split mung beans, moong dal, mung dal
about: Split mung beans, usually hulled and yellow. Mild, sweet and light, cooking quickly to a soft purée.
use: Simmer 25 to 30 minutes for dal or soup; toast first for a nuttier taste.
keep: Airtight and dry, a year.
swap: Red lentils 1:1.
great: turmeric, cumin, ginger, white rice
good: brown butter, Asafoetida, spinach, coconut, tomatoes, chile pepper, lemon, cilantro, Jaggery

# Toor dal
shelf: bean
words: toor dal, pigeon peas, tuvar dal, arhar dal
about: Split hulled pigeon peas, yellow to tan. Nutty, mildly sweet and earthy, cooking soft and thick.
use: Boil or pressure-cook until soft, then temper with spices; about 60 g per person.
keep: Airtight and dry, a year.
swap: Yellow split peas or red lentils 1:1.
great: tamarind, turmeric, Asafoetida, curry leaves, Sambar powder
good: tomatoes, cumin, brown butter, mustard, onions, garlic, coconut, Jaggery, white rice

# Adzuki beans
shelf: bean
words: adzuki beans, dried adzuki beans, red bean paste, sweet red bean paste, sweet bean paste, anko, azuki beans
about: Small dark red East Asian bean, nutty and naturally sweet. Often boiled with sugar into a smooth or chunky paste.
use: Simmer until soft for rice and soups, or cook with sugar to fill sweets.
keep: Dry beans a year; sweet paste a week chilled.
great: sugar, Glutinous rice flour, white rice
good: black sesame seeds, coconut, chestnuts, Rock sugar, vanilla, eggs, kabocha squash, Yeast, cream cheese

# Soybeans
shelf: bean
words: dried soybeans, soybeans, soya beans
about: Round, pale yellow, protein-rich beans. Nutty and somewhat grassy, staying firmer than most beans when cooked.
use: Soak overnight and cook for hours; simmer, roast, or grind for soy milk.
keep: Airtight and dry, a year.
swap: Chickpeas 1:1.
great: soy sauce, Kombu, sake
good: carrots, shiitake mushrooms, ginger, sugar, garlic, sesame oil, pork, scallions, Konjac
avoid: Cook thoroughly; raw soybeans are hard to digest and mildly toxic.

# Tempeh
shelf: bean
words: tempeh
about: Indonesian cake of whole soybeans bound by a mould culture. Firm and chewy, nutty and mushroomy.
use: Slice and fry until golden, or marinate and braise; about 100 g per person.
keep: Refrigerated a week, or frozen for months.
swap: Extra-firm tofu 1:1.
great: Kecap manis, garlic, chile pepper, shallots
good: tamarind, coconut, lemongrass, peanuts, soy sauce, ginger, coriander, green beans, Jaggery

# Tofu puffs
shelf: bean
words: tofu puffs, fried tofu, fried tofu puffs, aburaage, abura-age
about: Deep-fried tofu, golden outside and spongy or hollow within. Mildly nutty, it soaks up broth and sauce.
use: Pour boiling water over to remove oil, then simmer in soups, braises or stir-fries.
keep: Refrigerated a few days, or frozen for months.
swap: Firm tofu, cubed and fried, 1:1.
great: soy sauce, Udon, Laksa paste
good: sake, sugar, miso, scallions, Choy sum, shiitake mushrooms, coconut, sprouts, Kombu

# Tofu skin
shelf: bean
words: tofu skin, dried tofu skin sticks, yuba, bean curd sticks, bean curd skin
about: The film lifted from heated soy milk, fresh or dried. Delicate, nutty and faintly sweet, with a chewy, layered texture.
use: Soak dried sticks for a few hours, then braise, stir-fry or add to hotpot.
keep: Dried: cool and dry for months. Fresh: refrigerated, few days.
great: Wood ear mushrooms, soy sauce, shiitake mushrooms
good: sesame oil, ginger, scallions, pork, celery, Chinese broccoli, star anise, Rock sugar

# Fermented tofu
shelf: asian
words: red fermented tofu, fermented red bean curd, fermented bean curd
about: Tofu cubes aged in brine and rice wine, the red kind with red yeast rice. Salty, creamy and pungent, like a strong cheese.
use: Mash 1 or 2 cubes into marinades, braises or stir-fried greens, or eat with congee.
keep: Refrigerated, covered by its liquid, a year.
swap: White miso with a little rice wine, 1:1.
great: Water spinach, pork belly, Shaoxing wine, garlic
good: pork ribs, five-spice powder, soy sauce, Rock sugar, chicken, duck, lettuces, ginger, Maltose

# Soybean sprouts
shelf: leaf
words: soybean sprouts, soya bean sprouts
about: Sprouted soybeans with long white stems and yellow heads. Nutty and crunchy, sturdier than mung bean sprouts.
use: Boil or stir-fry for at least 5 minutes; use in soups and seasoned side dishes.
keep: Refrigerated, two or three days.
swap: Mung bean sprouts 1:1, cooked more briefly.
great: sesame oil, garlic, scallions
good: Gochugaru, soy sauce, Kimchi, white rice, beef, Dried anchovies (niboshi), pork, white sesame seeds
avoid: Cook thoroughly; do not eat raw.

# Paneer
shelf: cheese
words: paneer
about: Fresh Indian cheese of milk curdled with acid and pressed. Mild and milky, it holds its shape without melting.
use: Cube and fry or simmer in sauces, about 200 to 250 g for two or three.
keep: Refrigerated, a few days, or frozen.
swap: Extra-firm tofu or halloumi-style firm cheese 1:1.
great: spinach, tomatoes, peas, garam masala, bell peppers
good: onions, ginger, garlic, cumin, turmeric, Dried fenugreek leaves, yogurt, cashews, Tandoori masala, chile pepper

# Oaxaca cheese
shelf: cheese
words: oaxaca cheese, quesillo
about: Mexican stretched-curd cheese wound into a ball. Mild, milky and lightly salty, melting into long strings.
use: Pull into shreds and melt in quesadillas and other hot dishes.
keep: Wrapped and refrigerated, two weeks.
swap: Mozzarella cheese 1:1.
great: Corn masa, chile pepper, epazote, zucchini blossoms
good: poblano chile peppers, mushrooms, chorizo, tomatoes, avocados, black beans, corn, Tostadas, hoja santa cheese

# Kashk
shelf: milk
words: kashk
about: Persian fermented whey or yogurt product, thick liquid or dried. Intensely sour, salty and savoury, somewhat like aged cheese.
use: Stir a few spoonfuls into soups and dips, or drizzle on top.
keep: Opened liquid: refrigerated, a few weeks.
swap: Greek yogurt with grated pecorino, 1:1.
great: eggplant, dried mint, onions, garlic
good: walnuts, chickpeas, lentils, beans, turmeric, saffron, spinach, Barberries

# Coconut oil
shelf: oilx
words: coconut oil
about: Fat pressed from coconut flesh, solid when cool. Virgin oil smells sweetly of coconut; refined is neutral.
use: Use for frying and tempering, or melted in baking.
keep: Closed, cool and dark, a year or more.
swap: Butter in baking, or a neutral oil for frying, 1:1.
great: curry leaves, coconut, chocolate / cocoa
good: fish, shrimp, turmeric, mustard, shallots, lime, ginger, bananas, Jaggery

# Coconut water
shelf: soft
words: coconut water, young coconut meat
about: Clear liquid from young green coconuts, with their soft white flesh. Lightly sweet, faintly nutty and refreshing.
use: Drink chilled, or use as a sweet braising liquid for meat and seafood.
keep: Refrigerated once opened, one or two days.
swap: Water with a little sugar for braising.
great: pork belly, lime, pineapple
good: eggs, fish sauce, shrimp, chicken, Pandan, rum, mint, mangoes

# Chilli oil
shelf: saucex
words: chilli oil, chili oil, chile oil
about: Oil infused with dried chilli, often with spices and crisp sediment. Hot, toasty and aromatic.
use: Spoon a teaspoon or two over dumplings, noodles and cold dishes.
keep: Closed and refrigerated, a few months.
swap: Neutral oil warmed with chilli flakes.
great: Wonton wrappers, soy sauce, Chinese black vinegar, scallions, garlic
good: Szechuan pepper, sesame oil, cucumber, tofu, chicken, white sesame seeds, Ramen noodles, eggs, peanuts

# Black garlic oil
shelf: oilx
words: black garlic oil, chicken aroma oil, mayu
about: Aromatic finishing fats for ramen: oil with garlic fried until black, or rendered chicken fat scented with aromatics. Bitter-smoky or richly savoury.
use: Add 1 to 2 teaspoons to each bowl just before serving.
keep: Refrigerated, up to a week.
swap: Toasted sesame oil, half as much.
great: Ramen noodles, pork, Ramen tare
good: eggs, scallions, Menma, chicken, Wood ear mushrooms, sprouts
avoid: Homemade garlic oil must be refrigerated and used quickly, because of botulism risk.

# Red palm oil
shelf: oilx
words: red palm oil, red palm oil (dendê), dendê, palm oil
about: Unrefined orange-red oil from the fruit of the oil palm. Earthy, savoury and carrot-like, colouring whatever it touches.
use: Warm gently and use a few spoonfuls as the base of stews and sauces.
keep: Closed, cool and dark, a year.
swap: Neutral oil with a little paprika for colour, 1:1.
great: onions, chile pepper, Cassava, Egusi seeds, black-eyed peas
good: fish, shrimp, Dried shrimp, coconut, tomatoes, okra, Scent leaves, sweet plantains, Fermented locust beans
avoid: Do not heat until it smokes; it turns acrid and loses its colour.

# Candlenuts
shelf: nut
words: candlenuts, candlenut, kemiri
about: Hard, pale, oily nuts used in Indonesian and Malaysian cooking. Mild and faintly bitter, they thicken and enrich spice pastes.
use: Pound or blend a few into a spice paste, then fry it well.
keep: Refrigerated or frozen, several months.
swap: Macadamia nuts 1:1.
great: shallots, garlic, lemongrass, turmeric, chile pepper
good: coconut, chicken, coriander, ginger, Laksa paste, beef, Makrut lime leaves, tamarind
avoid: Toxic raw; always cook them.

# Keluak
shelf: nut
words: keluak nuts, keluak, kluwek
about: Black fermented seeds of the kepayang tree. Earthy, bitter and rich, recalling dark cocoa, olive and mushroom.
use: Soak, crack, scoop out the paste and pound it into spice pastes for braises.
keep: In shell cool and dry for months; paste frozen.
great: beef, chicken, shallots, lemongrass
good: Candlenuts, garlic, chile pepper, turmeric, tamarind, pork ribs, Makrut lime leaves, Indian bay leaves
avoid: Eat only properly processed seeds; fresh ones are poisonous.

# Pandan
shelf: herbh
words: pandan leaves, pandan paste, pandan, screwpine leaves
about: Long green leaves of a tropical screwpine. Sweet, grassy aroma recalling new rice and vanilla.
use: Knot a leaf or two into rice or syrup, or blend for green juice.
keep: Fresh: refrigerated a week, or frozen.
swap: A little vanilla, for aroma only.
great: coconut, Jaggery, white rice, Glutinous rice flour
good: eggs, sugar, chicken, Rice flour, Tapioca starch, mangoes, Rock sugar, lemongrass, bananas

# Makrut lime leaves
shelf: herbh
words: makrut lime leaves, fresh makrut lime leaves, kaffir lime leaves
about: Glossy double leaves of the makrut lime. Intensely citrus and floral, much more perfumed than lime juice or zest.
use: Tear whole leaves into curries and soups, or shred very finely; 3 to 6.
keep: Frozen in a bag, up to a year.
swap: Grated zest of 1/2 lime for 3 leaves.
great: lemongrass, coconut, shrimp, fish sauce, chile pepper
good: chicken, fish, ginger, basil, lime, Thai basil, shallots, pork, Nam prik pao

# Banana leaves
shelf: leaf
words: banana leaves, banana leaf
about: Large, pliable leaves used as wrappers and liners, not eaten. They give a mild green, tea-like aroma.
use: Soften over a flame, then wrap food to steam, grill or bake.
keep: Refrigerated a week, or frozen for months.
swap: Baking parchment or foil, without the aroma.
great: fish, pork, coconut, white rice
good: chicken, Glutinous rice flour, Corn masa, lemongrass, achiote seeds, turmeric, sweet plantains, chile pepper

# Lotus leaves
shelf: leaf
words: dried lotus leaves, lotus leaves, lotus leaf
about: Broad dried leaves of the lotus, used as wrappers. They give an earthy, tea-like fragrance and are not eaten.
use: Soak in hot water until supple, then wrap rice or meat and steam.
keep: Dry and airtight, a year.
swap: Banana leaves or parchment.
great: chicken, Chinese sausage, shiitake mushrooms, white rice
good: pork, Dried shrimp, Dried scallops, Shaoxing wine, soy sauce, duck, pork belly

# Corn husks
shelf: leaf
words: dried corn husks, corn husks
about: Dried outer leaves of maize ears, used to wrap tamales. They lend a faint sweet corn aroma and are not eaten.
use: Soak in hot water for 30 minutes, fill, fold and steam.
keep: Dry and airtight, a year.
swap: Baking parchment or banana leaves.
great: Corn masa, pork, chile pepper
good: chicken, Oaxaca cheese, poblano chile peppers, beans, corn, ancho chile peppers

# Indian bay leaves
shelf: herbh
words: daun salam, salam leaves
about: Indonesian salam leaves, from a tree of the myrtle family. Mild, earthy and slightly sour, unlike European bay.
use: Simmer 2 to 5 whole leaves in curries, braises and rice, then discard.
keep: Dried: airtight for a year. Fresh: frozen.
great: lemongrass, coconut, shallots, chicken
good: garlic, Candlenuts, coriander, turmeric, tamarind, beef, white rice, Kecap manis, Jaggery

# Dried fenugreek leaves
shelf: herbf
words: kasuri methi, dried fenugreek leaves, kasoori methi
about: Dried leaves of the fenugreek plant. Savoury and pleasantly bitter, with a hay-like, faintly maple aroma.
use: Crush a teaspoon or two between your palms into curries near the end.
keep: Airtight and dark, up to a year.
swap: A small pinch of ground fenugreek.
great: chicken, Paneer, tomatoes, garam masala
good: brown butter, yogurt, potatoes, garlic, ginger, lamb, Naan, peas, Tandoori masala

# Perilla leaves
shelf: herbf
words: perilla leaves, kkaennip
about: Broad serrated leaves of Korean perilla. Grassy and aromatic, with notes of mint, anise and sesame.
use: Wrap grilled meat and rice, pickle in soy sauce, or shred into stews.
keep: Wrapped in damp paper, refrigerated, a few days.
swap: Shiso leaf 1:1.
great: pork belly, Ssamjang, soy sauce, garlic
good: beef, Gochugaru, white rice, sesame oil, scallions, Kimchi, tuna, potatoes

# Perilla seeds
shelf: seed
words: ground perilla seeds, perilla seeds, perilla seed powder
about: Small seeds of Korean perilla, often sold ground. Rich and nutty, with a herbal note stronger than sesame.
use: Stir a few spoonfuls into soups and vegetable dishes to thicken and enrich.
keep: Airtight in the freezer, six months.
swap: Ground white sesame seeds 1:1.
great: shiitake mushrooms, potatoes, Doenjang
good: garlic, Bracken, daikon, chicken, pork, Perilla leaves, sesame oil, radishes, Seitan

# Culantro
shelf: herbf
words: culantro, sawtooth herb, sawtooth coriander, recao
about: Long serrated leaves related to coriander. Tastes like cilantro but stronger and more earthy, and it withstands cooking better.
use: Chop into sofrito and stews, or tear over noodle soups.
keep: Wrapped in damp paper, refrigerated, a week.
swap: About twice as much cilantro.
great: garlic, onions, lime, chile pepper
good: bell peppers, Thai basil, beef, tomatoes, fish, chicken, beans, fish sauce, mint

# Scent leaves
shelf: herbf
words: scent leaves, efirin, nchanwu
about: West African clove basil leaves. Strongly aromatic, with clove, thyme and camphor notes.
use: Shred a handful into soups and stews in the last few minutes.
keep: Refrigerated a few days, or dried.
swap: Basil with a pinch of ground cloves.
great: chile pepper, Red palm oil, fish
good: onions, Egusi seeds, Fermented locust beans, beef, chicken, Grains of paradise, Dried shrimp, ginger

# Za'atar
shelf: blend
words: za'atar, za’atar, dried za'atar leaves, zaatar, zahtar
about: Levantine blend of a thyme-like herb, sumac, sesame and salt; also the herb itself. Herbal, tangy and nutty.
use: Mix with olive oil for bread, or sprinkle a teaspoon or two over food.
keep: Airtight and dark, six months.
swap: Dried thyme, sumac and sesame seeds, 2:1:1.
great: olive oil, Flatbread, yogurt, sumac
good: chicken, lamb, eggs, tomatoes, cucumber, feta cheese, chickpeas, cauliflower, eggplant, white sesame seeds

# Baharat
shelf: blend
words: baharat
about: Arab spice blend, typically black pepper, cumin, coriander, cinnamon, cloves, cardamom, nutmeg and paprika. Warm, fragrant and gently peppery.
use: Add 1 to 2 teaspoons per 500 g meat, or to rice and soups.
keep: Airtight and dark, six months.
swap: Garam masala with paprika, 2:1.
great: lamb, beef, white rice, onions
good: chicken, tomatoes, eggplant, lentils, pine nuts, garlic, yogurt, Dried lime

# Berbere
shelf: blend
words: berbere, berbere spice mix
about: Ethiopian blend of dried chillies with fenugreek and warm spices. Hot, deep, slightly sweet and aromatic.
use: Cook 1 to 3 tablespoons slowly with onions for stews, or rub on meat.
keep: Airtight and dark, six months.
swap: Chili powder with paprika and pinches of fenugreek and allspice.
great: onions, chicken, lentils, beef, brown butter
good: garlic, ginger, hard-boiled eggs, chickpeas, Teff, tomatoes, lamb, potatoes, carrots

# Chaat masala
shelf: blend
words: chaat masala
about: Indian seasoning with dried mango, black salt, cumin and chilli. Sour, salty, funky and lively.
use: Sprinkle a pinch or two over snacks, fruit and salads just before serving.
keep: Airtight and dark, six months.
swap: Amchur, ground cumin and a little black salt.
great: cucumber, potatoes, chickpeas, yogurt, lemon
good: onions, tomatoes, cilantro, guavas, apples, papayas, corn, watermelon, Paneer

# Tandoori masala
shelf: blend
words: tandoori masala, tandoori masala paste, tandoori masala powder
about: Indian blend for yogurt marinades, with chilli, coriander, cumin, ginger and garam masala. Warm, earthy, tangy and red.
use: Mix 2 to 3 tablespoons with yogurt and lemon to marinate 1 kg meat.
keep: Powder a few months airtight; opened paste refrigerated.
swap: Garam masala with paprika, cumin and chilli, 1:1.
great: chicken, yogurt, lemon, garlic, ginger
good: Paneer, lamb, fish, shrimp, cauliflower, onions, Naan, Dried fenugreek leaves

# Sambar powder
shelf: blend
words: sambar powder, pav bhaji masala, biryani masala, durban masala, chana masala spice mix
about: Roasted South Indian blend of chilli, coriander, fenugreek and dal, and kin Indian curry blends. Warm, earthy and hot.
use: Simmer 1 to 3 teaspoons per pot with lentils, vegetables or meat.
keep: Airtight and dark, six months.
swap: Curry powder with a little chilli, 1:1.
great: Toor dal, tamarind, tomatoes, onions, curry leaves
good: eggplant, okra, carrots, potatoes, chickpeas, Asafoetida, white rice, chicken, lamb, cauliflower

# Khmeli suneli
shelf: blend
words: khmeli suneli
about: Georgian dried herb and spice blend with coriander, blue fenugreek and marigold. Herbal, earthy and mildly bitter.
use: Add 1 to 2 teaspoons to stews, bean dishes and walnut sauces.
keep: Airtight and dark, six months.
swap: Ground coriander, dried dill, parsley and a pinch of fenugreek.
great: walnuts, chicken, kidney beans, garlic
good: eggplant, beef, lamb, tomatoes, cilantro, onions, pomegranates, spinach, Tkemali

# Shichimi togarashi
shelf: blend
words: shichimi togarashi, shichimi, seven spice powder (japanese)
about: Japanese seven-ingredient blend of chilli, sansho, citrus peel, sesame and seaweed. Hot, fragrant, nutty and slightly numbing.
use: Sprinkle a pinch over noodles, rice bowls and grilled meats at the table.
keep: Airtight and refrigerated, a few months.
swap: Chilli flakes with sesame seeds, orange zest and crumbled nori.
great: Udon, Soba, chicken
good: beef, eggs, miso, tofu, scallions, eggplant, salmon, Ramen noodles

# Aleppo pepper
shelf: chile
words: aleppo pepper, aleppo pepper flakes, pul biber
about: Coarse flakes of a Syrian red chilli, slightly oily. Fruity, mildly tangy and salty, with gentle, slow heat.
use: Sprinkle over eggs, salads and grilled food, or bloom in warm butter or oil.
keep: Airtight, cool and dark, or frozen, a year.
swap: Sweet paprika and chilli flakes, 4:1.
great: olive oil, eggs, yogurt, lamb, tomatoes
good: feta cheese, cucumber, eggplant, chicken, walnuts, pomegranate molasses, garlic, bulgur wheat, sumac

# Amchur
shelf: earth
words: amchur, dried mango powder, aamchur
about: Powder of dried unripe mango. Sharply sour and fruity, adding tartness without liquid.
use: Stir 1/2 to 1 teaspoon into fillings and vegetable dishes near the end.
keep: Airtight and dark, six months.
swap: Lemon juice, about 1 tbsp per tsp.
great: potatoes, okra, Chaat masala, chickpeas
good: cumin, coriander, cauliflower, eggplant, chile pepper, mint, Indian black salt, peas

# Ajwain
shelf: earth
words: ajwain, carom seeds
about: Small ridged seeds related to caraway. Sharp and pungent, like strong thyme with a bitter edge.
use: Use sparingly, 1/2 teaspoon in doughs and batters, or fry in oil.
keep: Airtight and dark, a year.
swap: Dried thyme, a little more.
great: Chickpea flour, Naan, potatoes
good: lentils, fish, brown butter, Asafoetida, turmeric, cumin, cauliflower, green beans, Flatbread

# Indian black salt
shelf: heat
words: black salt, kala namak, indian black salt
about: Kiln-fired rock salt, pinkish grey when ground. Salty and sulphurous, smelling of boiled egg.
use: Add a pinch to chaats, raitas, drinks and fruit.
keep: Dry and airtight, indefinitely.
swap: Plain salt with a squeeze of lemon; the egg note is lost.
great: Chaat masala, yogurt, cucumber, lime
good: tamarind, mint, Amchur, cumin, guavas, watermelon, tofu, chickpeas, mangoes

# Grains of paradise
shelf: heat
words: grains of paradise, ground grains of selim, grains of selim, calabash nutmegs
about: West African spices: peppery, citrusy grains of paradise, and the related-in-use smoky selim pods and nutmeg-like calabash seeds.
use: Grind and use a pinch to a teaspoon in soups, stews and rubs.
keep: Whole, airtight and dark, a year or more.
swap: Black pepper with a little cardamom; nutmeg for calabash.
great: chile pepper, ginger, fish, lamb
good: Scent leaves, chicken, beef, onions, cloves, cinnamon, Red palm oil, coffee, gin

# Dried lime
shelf: citrus
words: dried limes, dried lime, loomi, black lime, limu omani
about: Whole limes boiled in brine and sun-dried until hard. Sour, musky and smoky, with fermented citrus bitterness.
use: Pierce and simmer 2 to 4 in stews and rice, or grind to powder.
keep: Dry and airtight, a year.
swap: Lime zest and juice, one lime per dried lime.
great: lamb, white rice, Baharat, turmeric
good: chicken, fish, shrimp, kidney beans, tomatoes, onions, parsley, fenugreek

# Barberries
shelf: fruitx
words: dried barberries, barberries, zereshk
about: Small, ruby-red dried berries used in Persian cooking. Very tart and bright, with little sweetness.
use: Rinse, warm briefly in butter with a little sugar, and scatter over rice.
keep: Frozen, to hold their colour, a year.
swap: Chopped dried cranberries with lemon juice, 1:1.
great: white rice, saffron, chicken, pistachios
good: brown butter, sugar, almonds, eggs, lamb, walnuts, onions, yogurt
avoid: Scorches quickly; warm over low heat only.

# Jujubes
shelf: fruitx
words: dried jujubes, jujubes, black jujubes, chinese red dates
about: Dried fruits of the jujube tree, also called red dates. Sweet and mild, like apple and date; black ones taste smoky.
use: Simmer a handful, pitted or scored, in soups, teas and sweet porridges.
keep: Airtight and cool, or refrigerated, six months.
swap: Dates, about half as many.
great: ginger, chicken, Goji berries, Ginseng
good: Rock sugar, pork ribs, Glutinous rice flour, chestnuts, beef short ribs, Wood ear mushrooms, pears, cinnamon, Licorice root

# Goji berries
shelf: fruitx
words: goji berries, wolfberries
about: Small orange-red dried berries. Mildly sweet, slightly bitter and herbal, chewy until soaked.
use: Add a spoonful to soups, teas or porridge in the last 10 minutes.
keep: Airtight, cool or refrigerated, six months.
swap: Dried cranberries or raisins 1:1.
great: chicken, Jujubes, ginger
good: pork ribs, Rock sugar, Ginseng, Osmanthus flowers, white rice, pears, fish

# Hawthorn
shelf: fruitx
words: dried hawthorn slices, dried hawthorn, hawthorn berries
about: Dried slices of Chinese hawthorn fruit. Sour, lightly sweet and faintly smoky.
use: Simmer a small handful with sugar for drinks, or add a few slices to braises.
keep: Dry and airtight, a year.
swap: Dried sour plums or dried apricots with lemon.
great: Rock sugar, dried plums, Licorice root
good: Hibiscus flowers, Osmanthus flowers, beef, pork ribs, Jujubes

# Ginseng
shelf: warm
words: ginseng, fresh ginseng
about: Pale forked root, fresh or dried. Bitter and earthy with a faint sweetness.
use: Simmer one small root or a few slices long in chicken soup or tea.
keep: Dried: airtight for a year. Fresh: refrigerated two weeks.
great: chicken, Jujubes, garlic
good: Glutinous rice flour, Goji berries, ginger, chestnuts, honey, Cornish game hens, scallions

# Licorice root
shelf: warm
words: dried liquorice root, liquorice root, licorice root
about: Dried woody root, sliced or in sticks. Intensely sweet with an anise-like, slightly bitter aftertaste.
use: Add a few slices to braising liquids, broths and teas, then discard.
keep: Dry and airtight, two years.
swap: Half a star anise with a pinch of sugar.
great: star anise, cinnamon, soy sauce
good: Rock sugar, cloves, Szechuan pepper, fennel seeds, beef, duck, ginger, Hawthorn, mint
avoid: Large or frequent amounts can raise blood pressure.

# Hibiscus flowers
shelf: herbh
words: dried hibiscus flowers, dried hibiscus, flor de jamaica
about: Dried deep red calyces of roselle. Tart and fruity, like cranberry, and strongly colouring.
use: Steep about 25 g per litre for drinks and syrups, then sweeten.
keep: Airtight and dark, a year.
great: sugar, lime, cinnamon, ginger
good: cloves, mint, rum, orange, pineapple, berries, tequila, Jaggery, allspice

# Osmanthus flowers
shelf: herbh
words: dried osmanthus flowers, dried osmanthus
about: Tiny golden blossoms, dried. Sweet, floral scent recalling apricot and honey.
use: Sprinkle a teaspoon into syrups, sweet soups, jellies and tea.
keep: Airtight and dark, a year.
great: Rock sugar, Glutinous rice flour, honey
good: pears, Goji berries, Agar, lotus root, Adzuki beans, plums, Jujubes

# Jaggery
shelf: sugar
words: jaggery, piloncillo, palm sugar, gur, panela
about: Unrefined sugar from cane or palm, in blocks or cakes. Caramel and molasses flavours, sometimes slightly salty or smoky.
use: Grate or chop and use as brown sugar, or melt into syrup.
keep: Airtight and cool, a year.
swap: Dark brown sugar 1:1.
great: coconut, tamarind, cardamom, ginger
good: peanuts, cinnamon, lime, fish sauce, white sesame seeds, bananas, Pandan, Glutinous rice flour, coffee

# Rock sugar
shelf: sugar
words: rock sugar, yellow rock sugar
about: Large crystals of slowly crystallised sugar. Clean, gentle sweetness that gives braises a glossy finish.
use: Melt into red braises, sweet soups and teas, 20 to 40 g per pot.
keep: Dry and closed, indefinitely.
swap: Granulated sugar, slightly less.
great: pork belly, soy sauce, Shaoxing wine, star anise
good: ginger, pears, Jujubes, Goji berries, cinnamon, duck, pork ribs, Osmanthus flowers

# Maltose
shelf: sugar
words: maltose, maltose syrup
about: Very thick, sticky syrup from sprouted grain and starch. Mildly sweet with a light malty taste.
use: Thin with hot water and brush on roast meats, or use in candies.
keep: Covered at room temperature, a year or more.
swap: Honey, or honey with golden syrup, 1:1.
great: Char siu, duck, pork belly, honey
good: soy sauce, five-spice powder, pork ribs, Fermented tofu, peanuts, white sesame seeds, sweet potatoes, Chinese black vinegar

# Condensed milk
shelf: milk
words: condensed milk, sweetened condensed milk
about: Milk boiled down with plenty of sugar into a thick, ivory syrup. Very sweet and milky with a soft caramel note.
use: Stir into coffee, fudge and no-churn ice cream, or drizzle 1 to 2 tbsp over desserts.
keep: Unopened for a year; opened, a week chilled.
swap: Simmer 250 ml evaporated milk with 250 g sugar until thick.
great: coffee, lime, coconut, chocolate / cocoa
good: caramel, strawberries, mangoes, bananas, Evaporated milk, vanilla, cream cheese

# Evaporated milk
shelf: milk
words: evaporated milk
about: Unsweetened milk with much of its water removed, sold in cans. Creamy, faintly cooked and caramel-like.
use: Add 100 to 400 ml to custards, sauces, milk tea, fudge and creamy soups.
keep: Unopened for a year; opened, four days chilled.
swap: Simmer fresh milk down to about half its volume.
great: coffee, sugar, Condensed milk, cheddar cheese
good: eggs, pumpkin, pasta, cinnamon, vanilla, caramel, coconut

# Orgeat
shelf: sugar
words: orgeat syrup, orgeat
about: Sweet, milky syrup made from almonds and sugar, often scented with orange flower water. Tastes like liquid marzipan.
use: Add 15 to 20 ml to tiki drinks such as the mai tai, or to sparkling water.
keep: Chilled after opening, about a month.
swap: Almond syrup, or sugar syrup with a few drops of almond extract.
great: rum, lime, almonds
good: cognac, pineapple, lemon, Sparkling water, coffee, orange, Absinthe, Pisco

# Kecap manis
shelf: asian
words: kecap manis, sweet soy sauce (kecap manis), dark sweet soy sauce
about: Thick Indonesian soy sauce cooked with palm sugar. Sweet, dark and salty, with a molasses depth.
use: Use 1 to 3 tbsp to glaze and season fried rice, noodles, satay and marinades.
keep: In the cupboard or fridge for a year.
swap: 2 tbsp soy sauce warmed with 1 tbsp brown sugar or molasses.
great: white rice, chicken, shallots, garlic, chile pepper, peanuts
good: eggs, tofu, Tempeh, shrimp, lime, beef, ginger, cucumber

# Sweet bean sauce
shelf: asian
words: sweet bean sauce, sweet bean sauce (tianmianjiang), tianmianjiang
about: Dark, smooth Chinese sauce of fermented wheat flour and soybeans. Salty-sweet and mellow, with a malty savour.
use: Fry 1 to 3 tbsp in oil for noodle sauces and stir-fries, or thin as a dip for duck.
keep: Chilled after opening, for a year.
swap: Hoisin sauce thinned with a little soy sauce, 1 for 1.
great: duck, pork, scallions, cucumber
good: pork belly, garlic, ginger, Ramen noodles, eggplant, sesame oil, tofu

# Black bean paste
shelf: asian
words: black bean paste, fermented black beans
about: Soybeans fermented black with salt, whole or mashed into a paste. Very salty, deeply savoury and slightly bitter.
use: Fry 1 to 2 tbsp, rinsed if very salty, with garlic and ginger as a sauce base.
keep: Sealed and chilled for a year.
swap: Miso with a splash of dark soy sauce, 1 for 1.
great: garlic, ginger, pork ribs, clams
good: Shaoxing wine, chile pepper, tofu, beef, bell peppers, fish, scallions, eggplant, pork

# Fermented locust beans
shelf: asian
words: fermented locust beans
about: West African seasoning of boiled and fermented locust tree seeds. Pungent smell, deep savoury and earthy taste.
use: Add 1 to 2 tbsp to soups, stews and sauces early in cooking.
keep: Frozen for months; dried, sealed in a jar.
swap: Miso, or a little fish sauce; the aroma will differ.
great: Red palm oil, Egusi seeds, crayfish, Scent leaves, chile pepper
good: onions, tomatoes, okra, Molokhia, fish, beef, greens

# Mentsuyu
shelf: asian
words: mentsuyu
about: Japanese noodle soup base of soy sauce, mirin and dashi. Sweet, salty and smoky from dried fish.
use: Dilute as the label says for dipping or broth, or add a spoonful to simmered dishes.
keep: Chilled after opening, a few weeks.
swap: Soy sauce, mirin and dashi, 1 to 1 to 4.
great: Soba, Udon, scallions, daikon, dried bonito flakes
good: wasabi, ginger, eggs, tofu, eggplant, Kombu, shiitake mushrooms

# Ramen tare
shelf: asian
words: shoyu tare, shio tare, miso tare
about: Concentrated seasoning at the bottom of a ramen bowl, based on soy sauce, salt or miso. Very salty and savoury.
use: Put 2 to 3 tbsp in each bowl, then pour hot broth over and stir.
keep: Chilled, two to four weeks.
swap: Soy sauce with a little mirin, 1 tbsp per bowl to taste.
great: Ramen noodles, scallions, pork belly, garlic
good: eggs, Menma, ginger, sake, Kombu, dried bonito flakes, miso, sesame oil

# Nuoc cham
shelf: asian
words: nuoc cham, dipping sauce
about: Vietnamese dipping sauce of fish sauce, lime, sugar, water, garlic and chilli. Bright, salty, sweet and sour.
use: Serve a few spoonfuls with rice paper rolls, grilled pork, noodle salads and fried rolls.
keep: Chilled, about a week.
swap: Mix fish sauce, lime juice and sugar, 1 each, with 3 water.
great: fish sauce, lime, garlic, chile pepper, Rice paper
good: pork, shrimp, mint, cilantro, carrots, daikon, Glass noodles, lettuces

# Nam prik pao
shelf: asian
words: nam prik pao
about: Thai roasted chilli paste of dried chillies, shallots, garlic, dried shrimp and palm sugar. Smoky, sweet and mildly hot.
use: Stir 1 to 2 tbsp into tom yum, stir-fries and salad dressings.
keep: Chilled, several months.
swap: Chilli oil with a little brown sugar and fish sauce.
great: shrimp, lemongrass, lime, fish sauce, clams
good: Thai basil, Makrut lime leaves, mushrooms, chicken, squid, white rice, eggs

# Sweet chilli sauce
shelf: saucex
words: sweet chilli sauce
about: Glossy sauce of red chillies, sugar, vinegar and garlic. Mostly sweet and tangy, with gentle heat.
use: Serve as a dip for fried foods, or brush 2 to 3 tbsp on as a glaze.
keep: Chilled after opening, six months.
swap: Apricot jam with chilli flakes and a splash of vinegar.
great: shrimp, chicken, Wonton wrappers, lime
good: salmon, pork ribs, soy sauce, sour cream, cream cheese, cilantro, fish sauce

# Sriracha
shelf: saucex
words: sriracha
about: Smooth red sauce of chillies, garlic, vinegar and sugar, named after a Thai town. Hot, tangy and garlicky.
use: Squeeze 1 tsp or more onto eggs, noodles and soups, or mix into mayonnaise.
keep: Chilled after opening, six months or more.
swap: Chilli garlic sauce blended smooth with a pinch of sugar.
great: eggs, lime, shrimp
good: chicken, white rice, Ramen noodles, avocados, honey, soy sauce, tuna, pork

# Chilli garlic sauce
shelf: saucex
words: chili garlic sauce, chilli garlic sauce, garlic chile sauce
about: Coarse red sauce of crushed chillies, garlic, salt and vinegar. Sharp, hot and strongly garlicky.
use: Stir 1 to 2 tsp into stir-fries, marinades and dipping sauces.
keep: Chilled after opening, six months.
swap: Sriracha, or crushed fresh chilli with garlic and vinegar.
great: garlic, soy sauce, shrimp, pork
good: chicken, tofu, sesame oil, ginger, honey, green beans, Ramen noodles, eggplant

# Laksa paste
shelf: asian
words: laksa paste
about: Southeast Asian spice paste of chillies, shallots, lemongrass, galangal and dried shrimp. Hot, fragrant and savoury.
use: Fry 3 to 5 tbsp until fragrant, then add coconut milk or sour fish broth.
keep: Chilled after opening, a month; freeze for longer.
swap: Thai red curry paste with a little extra shrimp paste.
great: coconut, shrimp, Glass noodles, lemongrass
good: chicken, Tofu puffs, Fish cakes, Soybean sprouts, lime, mint, eggs, cucumber

# Shito
shelf: saucex
words: shito
about: Ghanaian black pepper sauce of dried fish, dried shrimp, chillies, ginger and tomato slowly fried in oil. Smoky, hot, savoury.
use: Serve 1 to 2 tsp beside rice, kenkey, fried fish and eggs.
keep: Covered in oil and chilled, several months.
swap: Chilli oil with ground dried shrimp.
great: white rice, Dried shrimp, fish, ginger
good: eggs, Cassava, sweet plantains, Corn masa, chicken, onions, tomatoes

# Tkemali
shelf: saucex
words: tkemali
about: Georgian sauce of sour plums cooked with garlic, coriander, dill and chilli. Tart, herbal and lightly hot.
use: Serve cold beside grilled meat, poultry and potatoes, a few spoonfuls each.
keep: Chilled after opening, a few weeks.
swap: Tart plum jam thinned with vinegar, plus garlic and coriander.
great: plums, garlic, coriander, pork
good: chicken, lamb, beef, potatoes, dill, cilantro, Khmeli suneli, kidney beans

# Toum
shelf: saucex
words: toum
about: Lebanese garlic sauce whipped from raw garlic, oil, lemon juice and salt. White, fluffy and fiercely garlicky.
use: Spread or dip with grilled chicken, kebabs and fried potatoes.
keep: Chilled, two to three weeks.
swap: Mayonnaise with plenty of crushed garlic and lemon.
great: chicken, garlic, lemon, Flatbread, potatoes
good: pickles, tomatoes, lamb, shrimp, cucumber, eggplant, fish

# Amba
shelf: mustard
words: amba
about: Tangy pickled mango sauce with fenugreek, turmeric and chilli, loved in Iraqi and Israeli cooking. Sour, salty and pungent.
use: Drizzle 1 to 2 tbsp over falafel, shawarma, eggs or fried eggplant.
keep: Chilled after opening, several months.
swap: Chopped Indian mango pickle thinned with water and lemon.
great: eggplant, chickpeas, Flatbread, eggs
good: lamb, chicken, tomatoes, cucumber, yogurt, onions, fish

# Sour tamarind slices
shelf: asian
words: kudampuli (malabar tamarind), asam keping
about: Sun-dried or smoked slices of sour fruits used in South Indian and Malaysian cooking. Sharply tart, sometimes smoky.
use: Soak 2 to 4 pieces and simmer in fish curries and sour soups.
keep: Dry and sealed, a year.
swap: Tamarind paste, about 1 tsp for each 2 slices.
great: fish, coconut, curry leaves, chile pepper
good: mackerel, sardines, shallots, turmeric, lemongrass, Dried fenugreek leaves, ginger, Laksa paste

# Preserved mustard greens
shelf: mustard
words: preserved mustard greens, pickled mustard greens, pickled mustard stem, suan cai
about: Mustard leaves or stems salted and fermented. Sour, salty and crunchy, with a mild mustard bite.
use: Rinse, chop and stir-fry 50 to 100 g, or simmer in soups and braises.
keep: Chilled after opening, a few weeks.
swap: Rinsed sauerkraut with a little mustard, 1 for 1.
great: pork belly, pork, chile pepper, fish
good: Ramen noodles, tofu, ginger, garlic, Glass noodles, beef, white rice, eggs

# Menma
shelf: mustard
words: menma
about: Japanese seasoned bamboo shoots, fermented then simmered in soy sauce. Crunchy, salty-sweet and earthy.
use: Top each bowl of ramen with 30 g, or serve as a small side.
keep: Chilled, one week once opened.
swap: Sliced canned bamboo shoots simmered in soy sauce and mirin.
great: Ramen noodles, Ramen tare, pork belly
good: eggs, scallions, sesame oil, Soybean sprouts, sake, white rice

# Pickled radish
shelf: mustard
words: pickled radish, yellow pickled radish, salted pickled radish, pickled carrot and daikon
about: Daikon pickled in salt or sweet vinegar brine, sometimes dyed yellow. Crunchy, sweet-sour and salty.
use: Slice or dice into rice rolls, fried rice and noodle dishes, or serve alongside.
keep: Chilled, a month or more.
swap: Quick-pickle daikon in vinegar, sugar and salt.
great: white rice, sesame oil, carrots
good: eggs, cucumber, pork, scallions, Soba, peanuts, Rice paper, tuna

# Shaoxing wine
shelf: wine
words: shaoxing wine, shaoxing rice wine
about: Amber Chinese rice wine from Shaoxing. Nutty, slightly sweet and savoury, a little like dry sherry.
use: Add 1 to 2 tbsp to marinades, stir-fries and braises.
keep: Sealed in a cool cupboard for months.
swap: Dry sherry, 1 for 1.
great: soy sauce, ginger, scallions, pork belly
good: chicken, garlic, star anise, Rock sugar, duck, fish, shrimp, sesame oil, beef

# Chinese black vinegar
shelf: vin
words: black vinegar, black rice vinegar, chinese black vinegar
about: Dark vinegar brewed from glutinous rice and other grains. Malty, smoky and mellow, with gentle sweetness.
use: Use 1 to 3 tbsp in dipping sauces, dressings, hot and sour soup and braises.
keep: In the cupboard for a year or more.
swap: Balsamic and rice wine vinegar mixed 1 to 2.
great: ginger, garlic, soy sauce, cucumber
good: pork, Wonton wrappers, sesame oil, Chilli oil, scallions, Wood ear mushrooms, sugar, pork ribs

# Dried shrimp
shelf: shell
words: dried shrimp, salted shrimp, ground dried crayfish
about: Small shrimp salted and sun-dried. Intensely savoury, salty and briny.
use: Soak or toast 1 to 3 tbsp and chop into stir-fries, sauces, soups and relishes.
keep: Chilled or frozen, several months.
swap: Fish sauce, 1 tsp for each tbsp of shrimp.
great: chile pepper, shallots, garlic, lime
good: papayas, peanuts, daikon, Water spinach, white rice, Red palm oil, okra, napa cabbage, eggs

# Dried anchovies (niboshi)
shelf: fin
words: niboshi, dried anchovies, large dried anchovies
about: Small anchovies boiled and dried. Salty and strongly fishy, with a slight bitterness that gives broths depth.
use: Simmer 20 to 30 g per litre for stock, or fry small ones until crisp.
keep: Frozen or chilled, six months.
swap: Dried bonito flakes for stock.
great: Kombu, Gochujang, peanuts, chile pepper
good: Doenjang, daikon, tofu, garlic, soy sauce, sugar, white sesame seeds

# Dried scallops
shelf: shell
words: dried scallops
about: Scallops cooked and dried into hard amber discs. Sweet, briny and intensely savoury.
use: Soak, shred and add a few, with the soaking liquid, to congee, soups and sauces.
keep: Chilled or frozen, a year.
swap: Dried shrimp, in smaller amount.
great: white rice, chicken, napa cabbage, eggs
good: ginger, scallions, Shaoxing wine, Dried shrimp, Chinese sausage, shiitake mushrooms

# Fish cakes
shelf: fin
words: fish cakes, assorted fish cakes, kamaboko, narutomaki
about: Japanese and East Asian cakes of pureed white fish, steamed or fried. Mild, slightly sweet and springy.
use: Slice into noodle soups, hotpots and stir-fries, about 50 g per person.
keep: Chilled, a few days once opened.
swap: Crab sticks or cooked shrimp.
great: Udon, Ramen noodles, scallions, Korean rice cakes
good: daikon, eggs, Gochujang, napa cabbage, Soba, Kombu, Laksa paste

# Kombu
shelf: sea
words: kombu, dried kelp
about: Thick dried kelp. Clean, sea-like and rich in savoury taste.
use: Soak about 10 g per litre and remove just before boiling, to make dashi.
keep: Dry and sealed, a year or more.
swap: Dried shiitake for a savoury vegetable stock.
great: dried bonito flakes, shiitake mushrooms, soy sauce, tofu
good: daikon, miso, sake, white rice, rice wine vinegar, Dried anchovies (niboshi)

# Wakame
shelf: sea
words: dried wakame, wakame, dried wakame seaweed
about: Tender brown seaweed, sold dried or salted. Mildly briny and sweet, with a silky bite.
use: Soak a few grams for five minutes, then add to miso soup or salads.
keep: Dried and sealed, a year.
swap: Spinach for texture; it lacks the sea taste.
great: miso, tofu, cucumber, rice wine vinegar
good: sesame oil, white sesame seeds, scallions, soy sauce, beef, ginger, Dried anchovies (niboshi)

# Aonori
shelf: sea
words: aonori
about: Dried green seaweed flakes. Fragrant, grassy and briny.
use: Sprinkle a pinch over okonomiyaki, takoyaki, fried noodles and fried potatoes.
keep: Sealed, dark and frozen, six months.
swap: Crumbled toasted nori.
great: eggs, cabbage, dried bonito flakes
good: potatoes, Udon, octopus, shrimp, white sesame seeds

# Wood ear mushrooms
shelf: mush
words: dried wood ear, dried wood ear mushrooms, dried tree ear mushrooms, wood ear mushrooms
about: Thin, dark, ear-shaped fungus, usually dried. Almost tasteless, with a crisp, springy bite.
use: Soak 10 g dried until soft, trim, cook well and add to stir-fries, soups or salads.
keep: Dried and sealed, a year.
swap: Sliced shiitake, though softer.
great: pork, eggs, Chinese black vinegar, garlic
good: tofu, cucumber, ginger, scallions, chicken, Chilli oil, Glass noodles
avoid: Cook after soaking, and do not soak overnight at room temperature.

# Straw mushrooms
shelf: mush
words: straw mushrooms
about: Small, egg-shaped mushrooms grown on rice straw, mostly sold canned. Mild and earthy, with a slippery, firm bite.
use: Drain, rinse, halve and add 200 g to soups, curries and stir-fries.
keep: Canned for two years; opened, three days chilled.
swap: Button mushrooms.
great: lemongrass, shrimp, coconut
good: chicken, Makrut lime leaves, fish sauce, tofu, bok choy, ginger

# Shimeji mushrooms
shelf: mush
words: shimeji mushrooms
about: Small clustered mushrooms with slim stems. Raw they are bitter; cooked, nutty and savoury with a firm bite.
use: Trim the base, pull apart and saute, steam or simmer 150 g.
keep: Chilled, up to a week.
swap: Oyster mushrooms.
great: soy sauce, sake, brown butter, garlic
good: Udon, miso, white rice, chicken, salmon, pasta, scallions, Ramen noodles
avoid: Do not eat raw.

# Yellow chives
shelf: allium
words: yellow chives, garlic shoots
about: Chinese chives grown in the dark so they stay pale and tender. Mild, sweet and oniony.
use: Cut into lengths and stir-fry briefly, about a minute, near the end.
keep: Chilled, only two or three days.
swap: Garlic chives or scallion greens.
great: eggs, pork, Soybean sprouts
good: shrimp, ginger, soy sauce, Shaoxing wine, Glass noodles, Wonton wrappers, sesame oil

# Choy sum
shelf: leaf
words: choy sum
about: Chinese flowering greens with tender stems and small yellow blooms. Mild, sweet and slightly mustardy.
use: Blanch or stir-fry 300 g for a few minutes.
keep: Chilled, three or four days.
swap: Bok choy or broccolini.
great: garlic, ginger, soy sauce, sesame oil
good: pork, Ramen noodles, Char siu, shrimp, beef, Shaoxing wine, chicken

# Chinese broccoli
shelf: leaf
words: chinese broccoli, gai lan
about: Leafy green with thick stems and small white flowers. Like broccoli but more bitter and earthy.
use: Blanch or stir-fry, giving the thick stems a minute or two longer.
keep: Chilled, four days.
swap: Broccolini or broccoli rabe.
great: garlic, ginger, beef
good: soy sauce, sesame oil, Shaoxing wine, pork, fish sauce, chile pepper, duck

# Water spinach
shelf: leaf
words: water spinach, morning glory
about: Southeast Asian green with hollow stems and long leaves. Mild, with crunchy stems and soft leaves.
use: Stir-fry 300 g over high heat for two minutes.
keep: Chilled, two days.
swap: Spinach with a few sliced celery sticks.
great: garlic, chile pepper, fish sauce
good: Dried shrimp, soy sauce, Fermented tofu, shallots, lime, peanuts, Doubanjiang

# Molokhia
shelf: leaf
words: frozen minced molokhia, molokhia
about: Jute leaves, used in Egypt and the Levant, often frozen and minced. Earthy, spinach-like, turning thick and silky.
use: Simmer briefly in garlicky broth, about 400 g for four people.
keep: Frozen for a year.
swap: Spinach with a little sliced okra.
great: garlic, coriander, chicken, white rice
good: lemon, rabbit, onions, lamb, shrimp, Flatbread, vinegar

# Bathua
shelf: leaf
words: bathua
about: North Indian leaf known in English as lamb's quarters. Earthy and mildly salty, much like spinach.
use: Boil and blend into raita, or knead into flatbread dough, about 200 g.
keep: Chilled, two days.
swap: Spinach, 1 for 1.
great: yogurt, cumin, garlic
good: ginger, chile pepper, mustard greens, potatoes, Indian black salt, Flatbread, Asafoetida

# Bracken
shelf: vegx
words: cooked bracken, bracken, gosari
about: Young bracken shoots, dried and then soaked and boiled. Earthy, meaty and chewy.
use: Season 150 g prepared bracken with soy sauce and garlic, stir-fry, and top bibimbap.
keep: Dried for a year; soaked, three days chilled.
swap: Stir-fried shiitake strips.
great: sesame oil, garlic, soy sauce
good: white rice, beef, scallions, white sesame seeds, Soybean sprouts, Gochujang, Perilla seeds
avoid: Never eat raw bracken; it is toxic. Soak and boil it, and eat it only now and then.

# Burdock root
shelf: root
words: burdock root
about: Long, thin brown root. Earthy and sweet, with a firm, crunchy bite.
use: Scrub, cut into fine strips, soak briefly and simmer or stir-fry.
keep: Wrapped and chilled, two weeks.
swap: Parsnip with a little artichoke heart.
great: carrots, soy sauce, sesame oil
good: sake, white sesame seeds, beef, chicken, miso, white rice, Konjac, lotus root

# Konjac
shelf: pasta
words: konjac, shirataki noodles
about: Jelly or noodles made from the konjac corm. Nearly tasteless, springy and slippery.
use: Rinse well, boil or dry-fry, then simmer in seasoned broth or sauce.
keep: Unopened for months; keep in its liquid.
swap: Glass noodles, though softer.
great: soy sauce, sake, beef, Burdock root
good: carrots, tofu, shiitake mushrooms, miso, scallions, Kombu, sesame oil

# Glass noodles
shelf: pasta
words: glass noodles, sweet potato glass noodles, rice or bean thread noodles, bean thread noodles
about: Thin noodles of mung bean or sweet potato starch that turn clear when cooked. Bland and springy, soaking up sauces.
use: Soak or boil, then toss or stir-fry, about 50 to 80 g dry per person.
keep: Dry, two years.
swap: Thin rice noodles.
great: sesame oil, soy sauce, garlic, Wood ear mushrooms
good: beef, spinach, carrots, shrimp, pork, lime, fish sauce, napa cabbage

# Ramen noodles
shelf: pasta
words: ramen noodles, fresh alkaline wheat noodles, instant ramen noodles
about: Wheat noodles made with alkaline salts, fresh, dried or instant. Yellow, springy and wheaty.
use: Boil briefly, 100 to 150 g fresh per person, and add to broth.
keep: Fresh, a few days chilled; dried, a year.
swap: Spaghetti boiled with a spoon of baking soda.
great: Ramen tare, scallions, pork belly, eggs
good: Menma, miso, Char siu, Soybean sprouts, sesame oil, Kombu, corn, garlic

# Udon
shelf: pasta
words: udon noodles, fresh udon noodles
about: Thick white Japanese wheat noodles. Mild, soft and chewy.
use: Boil, rinse and serve in broth, with a dipping sauce or stir-fried, about 200 g cooked each.
keep: Frozen for months; dried, a year.
swap: Thick rice noodles, or linguine.
great: Mentsuyu, scallions, dried bonito flakes, soy sauce
good: Kombu, Fish cakes, eggs, ginger, beef, shrimp, curry powder, cabbage

# Soba
shelf: pasta
words: dried soba noodles, soba
about: Thin Japanese noodles of buckwheat, often mixed with wheat. Nutty and earthy.
use: Boil, rinse in cold water and dip, or serve in hot broth, about 90 g dry each.
keep: Dry and sealed, a year.
swap: Whole wheat spaghetti.
great: Mentsuyu, scallions, wasabi, daikon
good: dried bonito flakes, Kombu, sesame oil, shrimp, duck, cucumber, shiitake mushrooms

# Rice paper
shelf: bread
words: rice paper rounds, rice paper
about: Thin dried sheets of rice and tapioca. Nearly tasteless, soft and chewy once wet, crisp when fried.
use: Dip each sheet briefly in warm water, fill and roll.
keep: Dry and sealed, a year.
swap: Lettuce leaves for wrapping.
great: Nuoc cham, shrimp, mint, cilantro
good: pork, Glass noodles, carrots, cucumber, lettuces, Thai basil, peanuts, avocados

# Wonton wrappers
shelf: bread
words: wonton wrappers, gyoza wrappers, dumpling wrappers, lumpia wrappers, spring roll wrappers, large spring roll wrappers
about: Thin sheets of wheat dough, some with egg, for dumplings and spring rolls. Mild and neutral.
use: Fill, seal with water, then boil, steam or fry.
keep: Chilled a week, or frozen three months.
swap: Fresh pasta sheets for boiled dumplings.
great: pork, shrimp, scallions, ginger
good: napa cabbage, garlic, soy sauce, sesame oil, shiitake mushrooms, Chinese black vinegar, Chilli oil, carrots

# Korean rice cakes
shelf: grain
words: sliced rice cakes, cylinder rice cakes
about: Chewy sticks or slices of pounded rice. Mild and faintly sweet.
use: Soak if hard, then simmer in spicy sauce or soup until soft, about 150 g each.
keep: Chilled a few days; frozen, several months.
swap: Potato gnocchi, cooked briefly.
great: Gochujang, Gochugaru, Fish cakes, scallions
good: eggs, beef, garlic, soy sauce, sugar, cabbage, mozzarella cheese

# Ackee
shelf: fruitx
words: ackee
about: West African fruit, central to Jamaican cooking, usually canned. Soft, buttery and mild, looking like scrambled egg.
use: Drain and fold gently into fried onion, pepper and salt fish for the last few minutes.
keep: Canned for two years; opened, two days chilled.
swap: Soft scrambled eggs, for texture only.
great: salt cod, onions, chile pepper, tomatoes
good: scallions, thyme, black pepper, bell peppers, bacon, green plantains
avoid: Unripe ackee is poisonous; use only canned or naturally opened ripe fruit.

# Calamansi
shelf: citrus
words: calamansi juice, calamansi
about: Small Philippine citrus, green outside and orange within. Very sour, like lime crossed with mandarin.
use: Squeeze into marinades, dipping sauces and drinks, 1 to 2 tbsp juice.
keep: Fruit a week chilled; juice freezes well.
swap: Equal parts lime and mandarin juice.
great: soy sauce, fish sauce, garlic, pork
good: chicken, shrimp, chile pepper, honey, sugar, Ramen noodles, fish

# Chinese sausage
shelf: pork
words: chinese sausages, lap cheong
about: Dried, hard sausage of pork and fat, cured with sugar, soy sauce and rice wine. Sweet, salty and rich.
use: Steam over rice, or slice thinly and fry, one or two links per dish.
keep: Chilled a month; frozen longer.
swap: Sweet cured bacon or salami with a pinch of sugar.
great: white rice, scallions, eggs, soy sauce
good: Chinese broccoli, Choy sum, shiitake mushrooms, ginger, Shaoxing wine, chicken, garlic, daikon

# Char siu
shelf: pork
words: char siu
about: Cantonese roast pork glazed with a sweet red marinade. Sticky, sweet-salty and smoky at the edges.
use: Slice over rice or noodles, or chop into buns and fried rice, about 100 g each.
keep: Chilled three days; frozen two months.
swap: Roast pork brushed with hoisin and honey.
great: honey, five-spice powder, white rice, Ramen noodles
good: soy sauce, scallions, Choy sum, cucumber, eggs, Shaoxing wine, Fermented tofu

# Guanciale
shelf: pork
words: guanciale
about: Italian cured pork cheek. Rich, porky and peppery, with more fat and depth than pancetta.
use: Cut into strips and render slowly for pasta sauces, about 30 g per person.
keep: Wrapped and chilled, several weeks.
swap: Pancetta, 1 for 1.
great: pecorino cheese, black pepper, pasta, tomatoes
good: eggs, onions, chile pepper, Parmesan cheese, peas, fava beans, artichokes

# Pork back fat
shelf: pork
words: pork back fat
about: Firm white fat from along the pig's back. Mild, rich and clean.
use: Mince into sausages and terrines, wrap lean meat in thin slices, or render for lard.
keep: Chilled a few days; frozen six months.
swap: Fatty pork belly, 1 for 1.
great: pork shoulder, garlic, black pepper
good: game, venison, pheasant, chicken livers, rabbit, juniper berries, fennel seeds, pork

# Luncheon meat
shelf: pork
words: canned luncheon meat, spam
about: Canned cooked pork, chopped and pressed. Salty, soft and savoury, crisp and browned when fried.
use: Slice or dice 100 to 200 g and fry for rice, noodles, stews and musubi.
keep: Canned for years; opened, four days chilled.
swap: Cooked ham, or mild sausage.
great: white rice, eggs, Kimchi, Ramen noodles
good: Gochujang, scallions, soy sauce, pineapple, tofu, pasta, cabbage, sausages

# Egusi seeds
shelf: seed
words: egusi seeds
about: West African melon seeds, usually hulled and ground. Nutty and earthy, thickening soups with a curdy texture.
use: Stir 100 to 200 g ground seeds into soup with palm oil and stock.
keep: Chilled or frozen, six months.
swap: Ground pumpkin seeds, 1 for 1.
great: Red palm oil, Scent leaves, chile pepper, crayfish
good: spinach, greens, beef, fish, onions, Fermented locust beans, tomatoes

# Chia seeds
shelf: seed
words: chia seeds
about: Tiny seeds of a sage relative that swell into a gel in liquid. Nearly tasteless, slightly nutty.
use: Soak 30 g in 200 ml liquid for puddings, or add to bread and porridge.
keep: Dry and sealed, a year.
swap: Ground flaxseed, 1 for 1.
great: coconut, mangoes, yogurt, berries
good: bananas, strawberries, honey, oatmeal / oats, chocolate / cocoa, vanilla, lime, almonds
avoid: Soak before eating; dry seeds can swell in the throat.

# Agar
shelf: helper
words: agar powder, agar
about: Gelling agent from red seaweed. Tasteless, setting firmer and more brittle than gelatine, even at room temperature.
use: Boil 1 tsp powder per 500 ml liquid for two minutes, then cool.
keep: Dry and sealed, two years.
swap: Gelatine, about 3 tsp for 1 tsp agar.
great: coconut, sugar, Pandan
good: mangoes, coffee, lychees, Adzuki beans, Condensed milk, fruit vinegar

# Pectin
shelf: helper
words: pectin
about: Plant fibre from fruit that sets jams and jellies. Tasteless.
use: Mix with sugar, stir into boiling fruit and follow the packet amount.
keep: Dry and sealed, a year.
swap: Simmer grated tart apple or lemon pith with the fruit.
great: sugar, strawberries, raspberries
good: apricots, peaches, blueberries, cherries, lemon, Citric acid, apples

# Citric acid
shelf: helper
words: citric acid
about: White crystals of the acid found in citrus. Purely and sharply sour, with no aroma.
use: Add a pinch to 1 tsp for jams, syrups, sweets and cheese making.
keep: Dry and sealed, years.
swap: Lemon juice, about 3 tbsp for 1 tsp.
great: sugar, lemon, Pectin
good: Baking soda, strawberries, Sparkling water, Hibiscus flowers, ginger

# MSG
shelf: earth
words: msg
about: Monosodium glutamate, a white crystalline seasoning. Pure savoury taste, slightly salty, with no aroma.
use: Add 1/4 to 1/2 tsp to soups, stir-fries and dressings for about four servings.
keep: Dry and sealed, indefinitely.
swap: Yeast extract, a little fish sauce or Parmesan.
great: soy sauce, eggs, chicken
good: pork, cucumber, tomatoes, mushrooms, white rice, garlic, Ramen noodles

# Yeast extract
shelf: asian
words: yeast extract, maggi seasoning
about: Concentrated seasoning from yeast or hydrolysed protein, as paste or liquid. Very savoury, salty and meaty.
use: Add a few drops or 1 tsp to soups, stews, gravies, noodles or buttered toast.
keep: In the cupboard for a year or more.
swap: Soy sauce or miso, to taste.
great: eggs, onions, brown butter
good: cheddar cheese, beef, mushrooms, chicken, Ramen noodles, tomatoes, white rice

# Cachaça
shelf: spirit
words: cachaça
about: Brazilian spirit distilled from fresh sugarcane juice. Grassy, fruity and sharper than most rum.
use: Use 50 to 60 ml in a caipirinha or a fruit batida.
keep: Sealed and out of sun, years.
swap: White rum, ideally an agricultural one.
great: lime, sugar, passion fruit
good: pineapple, coconut, strawberries, mangoes, Condensed milk, ginger, mint

# Pisco
shelf: spirit
words: pisco
about: Peruvian and Chilean grape brandy, usually clear. Floral and fruity with a clean bite.
use: Use 60 ml in a pisco sour, or mix with ginger ale or cola.
keep: Sealed and cool, years.
swap: White grappa, or a light tequila.
great: lime, sugar, eggs
good: lemon, pineapple, grapes, Ginger beer, grapefruit, passion fruit, mint

# Absinthe
shelf: spirit
words: absinthe
about: Strong green or clear spirit of wormwood, anise and fennel. Intensely aniseed and bitter.
use: Rinse a glass with a few ml, or dilute 30 ml with iced water.
keep: Sealed and dark, years.
swap: Pastis or another anise spirit.
great: sugar, lemon, gin
good: cognac, whiskey, Champagne, Orgeat, lime, eggs, mint

# Aperol
shelf: spirit
words: aperol
about: Bright orange Italian aperitif. Bittersweet, tasting of orange and herbs, milder than Campari.
use: Mix 60 ml with sparkling wine and a splash of soda.
keep: Cool and dark; best within a year of opening.
swap: Campari with a little orange liqueur, using less.
great: Champagne, orange, Sparkling water
good: gin, grapefruit, lemon, tequila, bourbon, olives, strawberries

# Lillet
shelf: wine
words: lillet blanc
about: French aperitif of Bordeaux wine with orange liqueurs and a little quinine. Fruity, honeyed and lightly bitter.
use: Serve 60 ml chilled over ice with orange, or add to cocktails.
keep: Chilled after opening, two to three weeks.
swap: Another white aperitif wine or blanc vermouth.
great: gin, orange, vodka
good: lemon, grapefruit, Sparkling water, cucumber, strawberries, Absinthe

# Ginger beer
shelf: soft
words: ginger beer
about: Fizzy ginger drink, sweet and spicy, usually with little or no alcohol.
use: Top up 50 ml spirit with 120 ml, or use in glazes and batters.
keep: Sealed for months; opened, a few days chilled.
swap: Ginger ale with a little fresh ginger juice.
great: rum, lime, vodka
good: bourbon, tequila, Pisco, mint, cucumber, lemon, pineapple

# Sparkling water
shelf: soft
words: sparkling water, cold sparkling water, soda water, club soda
about: Water carbonated with carbon dioxide; soda water has added mineral salts. Neutral and fizzy.
use: Top up drinks, or use ice cold for light batters.
keep: Sealed for months; opened, a day or two.
swap: Still water with a pinch of baking soda in batter.
great: lemon, lime, gin, whiskey
good: Aperol, vodka, mint, cucumber, grapefruit, Orgeat, Champagne

# Stout
shelf: wine
words: stout
about: Dark beer brewed with roasted grain. Bitter, malty, with coffee and chocolate notes.
use: Add 250 to 500 ml to beef stews, breads and chocolate cakes.
keep: Cool and dark for months; use opened bottles promptly.
swap: Another dark beer, or beef stock with a little coffee.
great: beef, chocolate / cocoa, oysters, onions
good: coffee, cheddar cheese, molasses, mustard, lamb, mussels, caramel, ginger

# Hot dog and burger buns
shelf: bread
words: burger buns
about: Soft, slightly sweet white rolls of enriched wheat dough.
use: Split, toast the cut side and fill, one per serving.
keep: Two days in the bag; frozen three months.
swap: Any soft bread roll.
great: beef, sausages, cheddar cheese
good: onions, lettuces, tomatoes, pickles, mustard, bacon, chicken, pork shoulder

# Naan
shelf: bread
words: naan breads, naan, parathas
about: Leavened flatbread of North India and Central Asia, baked in a tandoor. Soft, chewy and lightly charred.
use: Warm and serve with curries and kebabs, one per person.
keep: A day at room heat; frozen two months.
swap: Any soft flatbread.
great: garlic, yogurt, chicken, lamb
good: chickpeas, Paneer, brown butter, cilantro, lentils, spinach, Tandoori masala

# Flatbread
shelf: bread
words: flatbreads, flatbread, thin flatbreads, large flatbreads
about: Thin breads of flour and water, leavened or not. Mild, wheaty and pliable or crisp.
use: Warm and use to wrap, scoop or top, one or two per person.
keep: A few days sealed; frozen two months.
swap: Flour tortillas or pita.
great: chickpeas, lamb, yogurt, Za'atar
good: chicken, Toum, tomatoes, cucumber, olive oil, feta cheese, eggplant, parsley

# Tostadas
shelf: bread
words: tostadas
about: Corn tortillas fried or baked until flat and crisp. Toasty and crunchy.
use: Top just before eating, two or three per person.
keep: Sealed, a few weeks.
swap: Corn tortillas brushed with oil and baked.
great: beans, avocados, chicken, lime
good: Oaxaca cheese, tomatoes, lettuces, sour cream, shrimp, tuna, pinto beans, cilantro

# Dry bread crumbs
shelf: bread
words: dry breadcrumbs, breadcrumbs, matzo meal
about: Dried ground bread, or ground matzo. Plain and toasty, turning crisp in fat.
use: Coat food for frying, top gratins or bind meatballs, a handful at a time.
keep: Sealed and dry, several months.
swap: Crushed crackers, 1 for 1.
great: eggs, Parmesan cheese, parsley, garlic
good: chicken, veal, pork, pasta, cauliflower, lemon, brown butter, fish, beef

# Jackfruit
shelf: tropic
words: jackfruit
about: Huge tropical fruit. Ripe, it is sweet like banana and pineapple; green, it is bland and meaty.
use: Eat ripe pods fresh or in desserts; simmer 400 g green pieces in curries.
keep: Cut pieces chilled, four days; freeze for longer.
swap: Ripe: pineapple with mango. Green: artichoke hearts.
great: coconut, palm sugar, curry leaves
good: turmeric, mustard, tamarind, garlic, onions, bananas, Condensed milk

# Smoked haddock
shelf: fin
words: smoked haddock, haddock
about: Haddock salted and cold smoked. Smoky, salty and delicate, flaking when cooked.
use: Poach in milk for kedgeree, chowder or fish pie, about 150 g per person.
keep: Chilled two days; frozen three months.
swap: Smoked cod or another smoked white fish.
great: eggs, potatoes, leeks, cream cheese
good: white rice, curry powder, parsley, onions, spinach, mustard, peas, cheddar cheese

# Carp
shelf: fin
words: whole carp, carp
about: Large freshwater fish with firm, meaty flesh and many bones. Mild and sweet, sometimes muddy.
use: Roast or fry whole, or cut into steaks for soups and braises.
keep: Very fresh, one day chilled.
swap: Catfish.
great: paprika, garlic, onions, ginger
good: dill, parsley, soy sauce, scallions, carrots, tomatoes, lemon, beer

# Eel
shelf: fin
words: eel, conger eel
about: Long, rich, oily fish with firm, sweet flesh.
use: Buy skinned or live from a fishmonger; grill with a glaze, stew, jelly or smoke.
keep: Very fresh, one day; smoked, a week chilled.
swap: Smoked mackerel for smoked eel.
great: soy sauce, sake, white rice, parsley
good: horseradish, vinegar, potatoes, red wine vinegar, garlic, bay leaf, cucumber, apples
avoid: Cook thoroughly; raw eel blood is toxic.

# John Dory
shelf: fin
words: john dory
about: Flat-bodied sea fish with a dark spot on each side. Firm, fine white flesh with a delicate, sweet taste.
use: Pan-fry fillets in butter for two to three minutes a side.
keep: Very fresh, one day chilled.
swap: Turbot, sole or snapper.
great: lemon, brown butter, fennel
good: capers, parsley, saffron, tomatoes, leeks, potatoes, asparagus, mussels

# Gurnard
shelf: fin
words: red gurnard, sea robin, scorpionfish
about: Bony sea fish, often reddish, with firm white flesh and a sweet, shellfish-like taste. Scorpionfish is a close stand-in.
use: Roast whole, fry fillets or simmer in fish stews such as bouillabaisse.
keep: Very fresh, one day chilled.
swap: Snapper or monkfish.
great: tomatoes, fennel, saffron, garlic
good: olive oil, onions, potatoes, olives, capers, lemon, mussels, parsley
avoid: Handle with care; the spines can sting painfully, especially on scorpionfish.

# Seitan
shelf: bean
words: wheat gluten pieces (seitan), seitan
about: Wheat gluten kneaded and cooked into a dense, chewy piece. Mild, taking on the flavour of its sauce.
use: Slice and fry, braise or add to stir-fries, about 100 g per person.
keep: Chilled five days; frozen three months.
swap: Firm tofu or tempeh.
great: soy sauce, garlic, ginger, mushrooms
good: onions, bell peppers, smoked paprika, miso, sesame oil, broccoli, shiitake mushrooms
`;
