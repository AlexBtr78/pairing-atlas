/* Techniques and tools. Which ingredient suits which technique comes from the PDF's "Techniques" lines.
   The tools, what they are for and what can stand in for them are the app’s own kitchen knowledge: the PDF does not list any. */
const Kit = (() => {
  'use strict';
  /* id: [name, shelf, drawing on 24 units, what it is for, what can stand in] */
  const TOOLS = {
    chef: ["Chef’s knife", 'Knives', 'M2 14h13V8C9 8 4 10 2 14zM15 9h7v3.500h-7', 'Chopping and slicing vegetables, herbs and boneless meat.', 'A santoku or any large, sharp knife.'],
    paring: ['Paring knife', 'Knives', 'M5 14h8v-4c-4 0-7 1.500-8 4zM13 10.500h7v3h-7', 'Small work in the hand: trimming, coring, peeling.', 'A small utility knife.'],
    bread: ['Bread knife', 'Knives', 'M2 10h14v4l-1.500-1.200L13 14l-1.500-1.200L10 14l-1.500-1.200L7 14l-1.500-1.200L4 14c-1.200-1-2-2.500-2-4zM16 10.300h6v3.200h-6', 'Its teeth cut crusty bread and cakes without crushing them.', 'A sharp chef’s knife, sawing gently.'],
    boning: ['Boning knife', 'Knives', 'M2 8.500c3 3.500 8 5 13 5V11c-5 0-10-.500-13-2.500zM15 10.500h7V14h-7', 'Jointing poultry and taking meat off the bone.', 'A paring knife and some patience, or ask the butcher.'],
    fillet: ['Fillet knife', 'Knives', 'M2 13.500c5 .500 9 .500 13 0V11c-5 0-9 .800-13 2.500zM15 10.500h7V14h-7', 'A thin, flexible blade for skinning and portioning fish.', 'A thin, very sharp knife, or ask the fishmonger.'],
    carving: ['Carving knife', 'Knives', 'M2 7h13v3.500H5.500C4 10.500 2.800 9 2 7zM15 7h7v3.500h-7M9 17h13M9 17l-5-2M9 17l-5 2M4 15v0M4 19v0', 'Long, thin slices of a rested roast.', 'The longest sharp knife you have.'],
    oyster: ['Oyster knife', 'Knives', 'M3 12l6-2.500h3v5H9zM12 9h6a3 3 0 0 1 0 6h-6z', 'Opening oysters: short, blunt and strong.', 'Ask the fishmonger to open them. A kitchen knife can slip.'],
    board: ['Cutting board', 'Cutting and grating', 'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM10 6.500h4', 'Keep one for raw meat and fish, and another for the rest.', ''],
    peeler: ['Peeler', 'Cutting and grating', 'M8 3h8v5a4 4 0 0 1-8 0zM9.500 6h5M12 12v9', 'Thin peel off roots and fruit, and ribbons of vegetable.', 'A paring knife.'],
    grater: ['Fine grater', 'Cutting and grating', 'M8 5h8l2 16H6zM10 5V3h4v2M10 9v.100M14 9v.100M12 12v.100M9.500 15v.100M14.500 15v.100M12 18v.100', 'Citrus zest, ginger, nutmeg and hard cheese.', 'The small holes of a box grater.'],
    mandoline: ['Mandoline', 'Cutting and grating', 'M6 3h9l3 18H9zM8 11l8.500-1M8.500 14l8.500-1', 'Even, paper-thin slices. Use its guard.', 'A sharp chef’s knife, slowly.'],
    mortar: ['Mortar and pestle', 'Mixing and crushing', 'M4 11h16c0 5-3 8-6 8h-4c-3 0-6-3-6-8zM8 21h8M13 11l5-8', 'Crushing whole spices, garlic and herb pastes.', 'A spice grinder, or a rolling pin over a bag.'],
    juicer: ['Citrus juicer', 'Handling', 'M8 14c0-5 2-8 4-9 2 1 4 4 4 9M12 6v8M3 14h18M5 14c0 4 3 6 7 6s7-2 7-6', 'Juice without the pips.', 'Your hand and a sieve.'],
    bowl: ['Mixing bowl', 'Mixing and crushing', 'M3 10h18c0 6-4 9-9 9s-9-3-9-9zM9 21h6', 'Mixing, marinating and dressing.', ''],
    whisk: ['Whisk', 'Mixing and crushing', 'M12 14v8M12 14c-5-3-5-11 0-11s5 8 0 11zM12 14c-2-3-2-9 0-11M12 14c2-3 2-9 0-11', 'Eggs, cream, sauces and dressings.', 'Two forks held together.'],
    pin: ['Rolling pin', 'Mixing and crushing', 'M6 9h12v6H6zM6 12H2M18 12h4', 'Rolling dough evenly.', 'A clean bottle.'],
    blender: ['Blender', 'Mixing and crushing', 'M7 3h10l-1.500 11h-7zM8 14h8l1 7H7zM17 5h2.500v5L16.500 11M12 17.500v.100', 'Smooth soups, sauces and purees. Let hot food cool a little first.', 'A masher, then a sieve.'],
    masher: ['Masher', 'Mixing and crushing', 'M12 3v7M9 3h6M12 10c-5 0-6 3-6 5M12 10c5 0 6 3 6 5M5 15h14v3H5zM9 15v3M12 15v3M15 15v3', 'Roots and beans with some texture left.', 'A fork.'],
    colander: ['Colander', 'Straining', 'M3 9h18a9 8 0 0 1-18 0zM1.500 9h21M9 12v.100M12 12v.100M15 12v.100M10.500 14.500v.100M13.500 14.500v.100M9 20h6', 'Draining and rinsing.', 'A large sieve.'],
    sieve: ['Fine sieve', 'Straining', 'M3 9h13a6.500 6.500 0 0 1-13 0zM16 9h6M6.500 11.500l5-2M8 14l5.500-4', 'Smooth sauces, and sifting flour.', 'A clean cloth in a colander.'],
    cracker: ['Seafood cracker', 'Handling', 'M12 4c-3 4-5 9-6 16M12 4c3 4 5 9 6 16M10 8h4M9 11h6', 'Crab and lobster claws.', 'The back of a heavy knife, under a cloth.'],
    pot: ['Large pot', 'Pots and pans', 'M5 8h14v10a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3zM3 8h18M5 12H2.500M19 12h2.500M12 8V5.500M9.500 5.500h5', 'Plenty of water for boiling and blanching, and big soups.', 'The biggest pan you have, in batches.'],
    saucepan: ['Saucepan', 'Pots and pans', 'M3 9h12v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zM15 11h7M2 9h14', 'Simmering, poaching, grains and sauces.', 'A small pot.'],
    frying: ['Frying pan', 'Pots and pans', 'M1.500 11h14c0 3-2 5-4 5h-6c-2 0-4-2-4-5zM15.500 12l7-2', 'Browning in a single layer. Use a heavy one to sear.', 'A wide, heavy pot.'],
    dutch: ['Heavy pot with a lid', 'Pots and pans', 'M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM4 11c0-3 4-4 8-4s8 1 8 4M12 7V5M10.500 5h3M4 14H2M20 14h2', 'Also called a Dutch oven. Slow, even heat for braises and stews.', 'A thick pot covered with foil and its lid.'],
    wok: ['Wok', 'Pots and pans', 'M2 9h17c0 6-4 9-8.500 9S2 15 2 9zM19 9l3-2.500M8 20h5', 'Fast cooking over high heat, with room to toss.', 'Your widest frying pan, in small batches.'],
    steamer: ['Steamer basket', 'Pots and pans', 'M4 13h16v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM5 13V9h14v4M9 11v.100M12 11v.100M15 11v.100M9 6c-1-1.500 1-2 0-3.500M14 6c-1-1.500 1-2 0-3.500', 'Holds food above boiling water, in a pot with a lid.', 'A metal colander over a covered pot.'],
    deep: ['Deep pan for frying', 'Pots and pans', 'M4 8h13v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3zM17 10h5M4 12c2-1.500 4 1.500 6.500 0s4.500 1.500 6.500 0M8.500 16v.100M12 15v.100', 'Fill it no more than a third with oil.', 'A deep, heavy pot.'],
    roasting: ['Roasting tin', 'Oven', 'M3 9h18l-1.500 8a2 2 0 0 1-2 1.500h-11a2 2 0 0 1-2-1.500zM1.500 9h21M7.500 12l.700 3M12 12v3M16.500 12l-.700 3', 'Dry oven heat all round, and juices kept for a sauce.', 'A baking dish or an ovenproof frying pan.'],
    sheet: ['Baking sheet', 'Oven', 'M2 10h20l-2 5H4zM6.500 12.500h11', 'Flat food that should brown or crisp.', 'The oven’s own tray, lined with paper.'],
    dish: ['Baking dish', 'Oven', 'M4 10h16v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 12H2M20 12h2M7 7c1-1 2 1 3 0s2 1 3 0 2 1 3 0', 'Gratins, bakes and anything that goes from oven to table.', 'An ovenproof pan.'],
    grill: ['Grill or grill pan', 'Fire and smoke', 'M3 9h18c0 4-3 6-6 6H9c-3 0-6-2-6-6zM8 15l-2 6M16 15l2 6M8 6V3.500M12 6V3.500M16 6V3.500', 'High heat and charred lines.', 'A very hot, heavy frying pan.'],
    smoker: ['Smoker', 'Fire and smoke', 'M5 8h14v9a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 8a7 5 0 0 1 14 0M8 19v2.500M16 19v2.500M10 13.500h4', 'Low heat and wood smoke, outdoors.', 'A lidded grill with a box of wood chips.'],
    slotted: ['Slotted spoon', 'Handling', 'M12 10V2M12 10c-3.500 0-5 3-5 6s2 6 5 6 5-3 5-6-1.500-6-5-6zM10.500 14v4M13.500 14v4', 'Lifting food out of water or oil.', 'A small sieve.'],
    tongs: ['Tongs', 'Handling', 'M12 3C7 8 7 14 9 21M12 3c5 5 5 11 3 18M9 21l1.500-1.500M15 21l-1.500-1.500', 'Turning meat and vegetables without piercing them.', 'Two spoons.'],
    spatula: ['Spatula', 'Handling', 'M12 13V22M8 2h8l1 11H7zM10 5v5M12 5v5M14 5v5', 'Turning and scraping what is stuck to the pan.', 'A wooden spoon.'],
    thermo: ['Thermometer', 'Measuring', 'M10 4a2 2 0 0 1 4 0v9.500a4.500 4.500 0 1 1-4 0zM12 8v9', 'Knowing when meat is done, or oil is hot enough.', 'For oil, a cube of bread that browns in about a minute.'],
    /* the drawing of another tool, or of a family of ingredients, stands in for these */
    cleaver: ['Cleaver', 'Knives', '=chef', 'Chopping through small bones, and slicing in one push.', 'A heavy chef’s knife for slicing. Ask the butcher to cut the bones.'],
    scissors: ['Kitchen scissors', 'Knives', '=tongs', 'Cutting herbs, string, noodles or poultry.', 'A sharp knife and a board.'],
    boxgrater: ['Box grater', 'Cutting and grating', '=grater', 'Coarse shreds of cheese and vegetables.', 'A knife: thin slices, then thin strips.'],
    cutter: ['Round cutter', 'Cutting and grating', '=dish', 'Even rounds of dough.', 'The rim of a glass, dipped in flour.'],
    mallet: ['Meat mallet', 'Mixing and crushing', '=pin', 'Flattening meat to one thickness.', 'A rolling pin or a small, heavy pan.'],
    mixer: ['Electric hand mixer', 'Mixing and crushing', '=whisk', 'Beating egg whites, cream and batter.', 'A whisk, and more patience.'],
    standmixer: ['Stand mixer', 'Mixing and crushing', '=whisk', 'Kneading dough and beating for a long time.', 'Your hands, for about twice as long.'],
    processor: ['Food processor', 'Mixing and crushing', '=blender', 'Chopping and mixing in seconds.', 'A sharp knife, or a blender in short bursts.'],
    spicemill: ['Spice grinder', 'Mixing and crushing', '=mortar', 'Turning whole spices into powder.', 'A mortar and pestle.'],
    cloth: ['Muslin or cheesecloth', 'Straining', '=sieve', 'Straining until clear, and squeezing out water.', 'A clean, thin tea towel or a coffee filter.'],
    spinner: ['Salad spinner', 'Straining', '=colander', 'Drying leaves.', 'Shake them in a clean tea towel.'],
    funnel: ['Funnel', 'Straining', '=sieve', 'Filling bottles without spilling.', 'A cone of baking paper.'],
    claypot: ['Clay pot', 'Pots and pans', '=dutch', 'Gentle heat that stays, and a crust at the bottom.', 'A small, heavy saucepan with a lid.'],
    pressure: ['Pressure cooker', 'Pots and pans', '=dutch', 'Cooking under pressure, in about a third of the time.', 'A heavy pot with a lid, for about three times as long.'],
    slow: ['Slow cooker', 'Pots and pans', '=dutch', 'Low, even heat for hours.', 'A heavy pot with a lid in the oven at 130 °C.'],
    lid: ['Lid', 'Pots and pans', '=dutch', 'Keeps steam and heat in.', 'Foil pressed over the rim, or a plate that fits.'],
    waffle: ['Waffle iron', 'Pots and pans', '=grill', 'Waffles.', 'A ridged grill pan.'],
    tin: ['Baking tin', 'Oven', '=dish', 'Its size matters: in a wider one the batter is thinner and bakes faster.', 'Any ovenproof dish of about the same area.'],
    oven: ['Oven', 'Oven', 'M4 3h16v18H4zM4 8h16M7 5.500h.100M10 5.500h.100M7 11h10v6.500H7z', 'Baking, roasting and gratins.', 'A toaster oven for small amounts. Many stews also do well on the lowest heat of the stove, under a lid.'],
    ramekins: ['Ramekins', 'Oven', '=dish', 'Small portions that cook evenly.', 'Ovenproof cups.'],
    rack: ['Wire rack', 'Oven', '=sheet', 'Air all round, so that the bottom stays crisp.', 'The cold shelf of the oven, or chopsticks laid over a plate.'],
    paper: ['Baking paper', 'Oven', '=sheet', 'Keeps dough and sugar from sticking.', 'A thin coat of butter and flour, or a silicone mat.'],
    foil: ['Aluminium foil', 'Oven', '=sheet', 'Covering food in the oven and while it rests.', 'A lid, or a second tray turned over.'],
    skewers: ['Skewers', 'Fire and smoke', '=tongs', 'Holding small pieces over the heat. Soak wooden ones first.', 'Cook the pieces loose in a hot pan.'],
    torch: ['Kitchen blowtorch', 'Fire and smoke', '=grill', 'Browning sugar in seconds.', 'The top heat of the oven at full power, watched closely.'],
    burner: ['Table burner', 'Fire and smoke', '=grill', 'Cooking at the table.', 'Cook at the stove in batches and bring them out.'],
    scale: ['Kitchen scale', 'Measuring', '=board', 'Weighing in grams. Baking depends on it.', 'Measuring cups: 240 ml of flour weighs about 125 g, of sugar about 200 g.'],
    jug: ['Measuring jug', 'Measuring', '=bowl', 'Measuring and pouring.', 'A glass: most hold 200 to 250 ml.'],
    ladle: ['Ladle', 'Handling', '=slotted', 'Moving hot liquid.', 'A mug with a handle.'],
    woodspoon: ['Wooden spoon', 'Handling', '=spatula', 'Stirring without scratching the pan.', 'A spatula.'],
    brush: ['Pastry brush', 'Handling', '=spatula', 'Thin, even coats of egg, oil or glaze.', 'The back of a spoon.'],
    scraper: ['Dough scraper', 'Handling', '=spatula', 'Lifting and cutting sticky dough.', 'A wide spatula or a stiff card.'],
    chopsticks: ['Chopsticks', 'Handling', '=tongs', 'Turning small pieces and loosening noodles.', 'A fork or small tongs.'],
    string: ['Kitchen string', 'Handling', '=pin', 'Tying meat and herbs.', 'Toothpicks for meat, a tea ball for herbs.'],
    gloves: ['Gloves', 'Handling', '=roasting', 'Thick ones for hot pans, thin ones against chilli and colour.', 'A thick, dry towel, folded. For chilli, a small plastic bag over your hand.'],
    piping: ['Piping bag', 'Handling', '=masher', 'Shaping cream and soft dough.', 'A freezer bag with one corner cut off.'],
    mould: ['Special mould or press', 'Handling', '=dish', 'Shaping one dish: tortillas, idli, sushi, madeleines.', 'The recipe says what works without it.'],
    towels: ['Kitchen paper', 'Handling', '=pin', 'Drying food and draining fat.', 'A clean tea towel to dry, a wire rack to drain.'],
    teatowel: ['Clean tea towel', 'Handling', '=board', 'Covering dough and squeezing out water.', 'Several layers of kitchen paper.'],
    weight: ['Weight', 'Handling', '=pot', 'Pressing food down evenly.', 'A pan with two full tins in it.'],
    jar: ['Jar with a lid', 'Keeping', '=sauce', 'Keeping it closed and clean.', 'Any clean container with a tight lid.'],
    bag: ['Freezer bag', 'Keeping', '=bowl', 'Marinating, freezing or crushing without a mess.', 'A bowl with a plate on top.'],
    cling: ['Cling film', 'Keeping', '=bowl', 'Keeps air off dough and sauces.', 'A plate on top, or a damp tea towel.'],
    icecream: ['Ice cream machine', 'Keeping', '=bowl', 'Freezing and stirring at once.', 'A shallow box in the freezer, stirred every 30 minutes.'],
    shaker: ['Cocktail shaker', 'Drinks', '=sauce', 'Mixing a drink with ice until it is cold.', 'A jar with a tight lid.'],
    jigger: ['Jigger', 'Drinks', '=drink', 'Measuring spirits.', 'A tablespoon: it holds 15 ml.'],
    strainer: ['Cocktail strainer', 'Drinks', '=sieve', 'Holds back the ice.', 'A small sieve.'],
    barspoon: ['Bar spoon', 'Drinks', '=slotted', 'Stirring a drink with ice.', 'A long teaspoon or a chopstick.'],
    mixglass: ['Mixing glass', 'Drinks', '=drink', 'Stirring a drink with ice.', 'Any large, heavy glass or jug.'],
    muddler: ['Muddler', 'Drinks', '=pin', 'Crushing mint, fruit and sugar in the glass.', 'The end of a wooden spoon.'],
    glass: ['Glasses', 'Drinks', '=drink', 'The usual shape shows a drink best and keeps it cold.', 'Any glass of about that size.'],
    kettle: ['Kettle or teapot', 'Drinks', '=pot', 'Boiling and pouring water.', 'A saucepan.'],
    coffee: ['Coffee maker', 'Drinks', '=drink', 'Making the coffee.', 'Strong instant coffee.'],
    plate: ['Plate or platter', 'Serving', '=sheet', 'Resting, coating and serving.', 'A clean tray.'],
    cutlery: ['Fork or spoon', 'Serving', '=slotted', 'Small jobs: pressing, mixing, tasting.', '']
  };
  /* the order of the shelves in every list of tools */
  const SHELVES = ['Knives', 'Cutting and grating', 'Mixing and crushing', 'Measuring', 'Straining', 'Pots and pans', 'Oven', 'Fire and smoke', 'Handling', 'Keeping', 'Drinks', 'Serving'];
  /* "Large non-stick frying pan" -> frying. The first line that fits counts */
  const CALLED = [[/scale/, 'scale'], [/jigger/, 'jigger'], [/cocktail stick|toothpick/, 'string'], [/shaker/, 'shaker'], [/cocktail strainer/, 'strainer'], [/bar spoon|long-handled spoon/, 'barspoon'], [/mixing glass/, 'mixglass'], [/muddler/, 'muddler'], [/kitchen paper|paper towel/, 'towels'], [/baking paper/, 'paper'], [/foil/, 'foil'], [/cling film/, 'cling'],
    [/strainer ladle/, 'slotted'], [/ladle/, 'ladle'], [/wire rack/, 'rack'], [/brush/, 'brush'], [/cheesecloth|muslin|filter bag|fine cloth/, 'cloth'], [/tea towel|clean cloth/, 'teatowel'], [/stand mixer/, 'standmixer'], [/mixer/, 'mixer'], [/food processor/, 'processor'], [/box grater|^grater/, 'boxgrater'], [/spice grinder/, 'spicemill'], [/wooden spoon/, 'woodspoon'], [/pressure cooker/, 'pressure'], [/slow cooker/, 'slow'],
    [/skewer|pricker/, 'skewers'], [/blowtorch/, 'torch'], [/table burner/, 'burner'], [/charcoal/, 'grill'], [/tortilla press|idli|kulfi|madeleine|rolling mat|bamboo mat|pasta machine|spaetzle/, 'mould'], [/muffin|ramekin|paper case/, 'ramekins'], [/piping/, 'piping'], [/cutter/, 'cutter'], [/loaf tin|cake tin|tart tin|pie dish|springform|\btin\b/, 'tin'], [/\bdish\b/, 'dish'], [/baking tray|flat metal tray/, 'sheet'],
    [/scissors|shears/, 'scissors'], [/cleaver/, 'cleaver'], [/razor|lame/, 'paring'], [/gloves/, 'gloves'], [/coffee|espresso/, 'coffee'], [/kettle|teapot/, 'kettle'], [/ice cream machine/, 'icecream'], [/waffle/, 'waffle'], [/salad spinner/, 'spinner'], [/scraper/, 'scraper'], [/masher/, 'masher'], [/mallet/, 'mallet'], [/funnel/, 'funnel'], [/string/, 'string'], [/chopsticks|tweezers/, 'chopsticks'], [/^(?:two )?forks?$|^clean spoon$/, 'cutlery'],
    [/weight/, 'weight'], [/bag\b/, 'bag'], [/\bjars?\b|bottle|container|\bbox\b|\btub\b|bucket/, 'jar'], [/jug/, 'jug'], [/clay|earthenware/, 'claypot'], [/^(?:pan |splatter )?lid|used? as a lid|lid for/, 'lid'], [/saucepan|small deep pan/, 'saucepan'], [/wok/, 'wok'], [/\bgrill\b/, 'grill'], [/toaster/, 'sheet'], [/frying pan|paella|crêpe|tava|\bpans?\b/, 'frying'], [/\bpot\b|casserole/, 'dutch'], [/mortar/, 'mortar'], [/whisk/, 'whisk'], [/spatula/, 'spatula'],
    [/bowl/, 'bowl'], [/coupe|flute|glass|\bmugs?\b|straws?\b/, 'glass'], [/plate|platter|tray|work surface/, 'plate']];
  const toolOf = t => { if (TOOLS[t]) return t; const s = String(t).toLowerCase(); return Object.keys(TOOLS).find(o => TOOLS[o][0].toLowerCase() === s) || CALLED.find(([re]) => re.test(s))?.[1] || ''; };
  const HEAT = { wet: ['Water and steam', '#45b4ff'], dry: ['Dry heat', '#ff6f3c'], fat: ['In a pan or in fat', '#ffc53d'], cold: ['Without heat', '#7ed348'] };
  /* id: [name, kind of heat, tools, how it works, spelled in the PDF as, words that give it away in a method] */
  const TECH = {
    raw: ['Raw', 'cold', ['bowl'], 'Not cooked: sliced thin, dressed or left whole.', /^(raw|ceviche|carpaccio|tartare)$/, /\b(raw|ceviche|carpaccio|tartare)\b/],
    marinate: ['Marinate', 'cold', ['bowl'], 'Left in something sour, salty or oily to take on flavour.', /^(marinate|marinades?|pickle)$/, /\b(marinat\w*|marinade|pickl\w+|brine[ds]?)\b/],
    boil: ['Boil', 'wet', ['pot', 'colander'], 'In plenty of bubbling water.', /^(boil|parboil|double-cook)$/, /\b(par)?boil(s|ed|ing)?\b/],
    blanch: ['Blanch', 'wet', ['pot', 'slotted', 'bowl'], 'A short boil, then ice water to stop the cooking and keep the colour.', /^blanche?$/, /\bblanch\w*\b/],
    simmer: ['Simmer', 'wet', ['saucepan'], 'Just under a boil, with small bubbles.', /^simmer$/, /\bsimmer\w*\b/],
    poach: ['Poach', 'wet', ['saucepan', 'slotted'], 'In barely moving liquid, for delicate food.', /^poach$/, /\bpoach\w*\b/],
    steam: ['Steam', 'wet', ['steamer', 'pot'], 'Above boiling water, under a lid.', /^steam$/, /\bsteam(s|ed|ing|er)?\b/],
    stew: ['Stew', 'wet', ['dutch', 'spatula'], 'Small pieces, covered in liquid, slowly.', /^stew$/, /\b(stew\w*|soup)\b/],
    braise: ['Braise', 'wet', ['dutch', 'tongs'], 'Browned first, then cooked slowly in a little liquid with the lid on.', /^braise$/, /\bbrais\w+\b/],
    puree: ['Puree', 'wet', ['blender', 'sieve'], 'Cooked soft, then blended smooth.', /^puree$/, /\b(pur[ée]e\w*|blend(s|ed|ing|er)?)\b/],
    mash: ['Mash', 'wet', ['masher', 'pot'], 'Cooked soft, then crushed.', /^mash$/, /\bmash\w*\b/],
    saute: ['Sauté', 'fat', ['frying', 'spatula'], 'In a little fat over fairly high heat, moving often.', /^sauté$/, /\b(saut[ée]\w*|soften\w*|wilt\w*|sweat)\b/],
    sear: ['Sear', 'fat', ['frying', 'tongs'], 'Very hot and briefly, for a brown crust.', /^(pan )?sear$/, /\b(sear(s|ed|ing)?|brown the)\b/],
    fry: ['Fry', 'fat', ['frying', 'spatula'], 'In a shallow layer of hot fat.', /^(pan-?fry|fry|refry)$/, /(^|[^-\w])(pan-?|shallow-?)?(fry|fried|frying)\b(?! pan)/],
    stirfry: ['Stir-fry', 'fat', ['wok', 'spatula'], 'Small pieces, high heat, always moving.', /^stir-?fry$/, /\b(stir-? ?fr\w+|wok)\b/],
    deepfry: ['Deep-fry', 'fat', ['deep', 'slotted', 'thermo'], 'Covered in hot oil.', /^(deep-?fry|tempura(-fry)?)$/, /\b(deep-? ?fr\w+|tempura)\b/],
    caramelize: ['Caramelize', 'fat', ['frying', 'spatula'], 'Slowly, until its own sugars brown.', /^caramelize$/, /\b(carameli[sz]\w*|glaze[ds]?)\b/],
    roast: ['Roast', 'dry', ['roasting', 'thermo'], 'Uncovered in a hot oven.', /^roast$/, /\broast\w*\b(?! tin)/],
    panroast: ['Pan roast', 'dry', ['frying', 'tongs'], 'Browned on the stove, then finished in the oven in the same pan.', /^pan-? ?roast$/, /\bpan-? ?roast\w*\b/],
    bake: ['Bake', 'dry', ['dish'], 'In the oven at a steady heat.', /^(bake|gratin|gratiné)$/, /\b(bak(e|es|ed|ing)|gratin\w*|oven)\b(?! (dish|sheet|powder|soda))/],
    broil: ['Broil', 'dry', ['sheet', 'tongs'], 'Close under strong heat from above. Called grilling in Britain.', /^broil$/, /\bbroil\w*\b/],
    grill: ['Grill', 'dry', ['grill', 'tongs'], 'Over direct heat, on bars.', /^grill$/, /\b(grill\w*|griddle\w*|char(red)?)\b/],
    barbecue: ['Barbecue', 'dry', ['grill', 'tongs', 'thermo'], 'Slowly over coals or wood.', /^barbecue$/, /\b(barbecue\w*|bbq)\b/],
    smoke: ['Smoke', 'dry', ['smoker', 'thermo'], 'Flavoured and cooked by wood smoke.', /^smoke$/, /\bsmok(e|es|ing)\b/],
    toast: ['Toast', 'dry', ['frying'], 'In a dry pan until it smells good.', /^toast$/, /\btoast(s|ed|ing)?\b/]
  };
  const T = Object.keys(TECH), O = Object.keys(TOOLS), drawn = d => { for (let n = 0; d?.[0] === '=' && n < 4; n++) d = TOOLS[d.slice(1)] ? TOOLS[d.slice(1)][2] : d.slice(1); return d; }, icon = (d, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const LEAF = 'M12 21C12 12 15 6 20 3c1 8-2 13-8 14M12 17C7 17 4 13 4 8c4 0 8 3 8 9';
  const toolIcon = id => { const d = drawn(TOOLS[id][2]); return /\d/.test(d) ? icon(d) : Flower.icon(d); }, techIcon = id => icon(id === 'raw' ? LEAF : TOOLS[TECH[id][2][0]][2]), color = id => HEAT[TECH[id][1]][1];
  /* the PDF's own words for a technique, brought to one of the names above */
  const canon = w => { w = w.toLowerCase().replace(/^(or|then|and) /, '').trim(); return T.find(t => TECH[t][4].test(w)) || null; };
  /* techniques and tools named in a written method */
  const TOOLWORD = { whisk: /\b(whisk\w*|beat(en)?|whip(ped)?)\b/, sieve: /\b(siev\w+|strain(ed|er)?|sift\w*)\b/, colander: /\b(colander|drain(ed)?|rinse[ds]?)\b/, pin: /\b(rolling pin|roll (it |the dough |the pastry )?out|knead)\b/, mortar: /\b(mortar|pestle|crush the (seeds|spices))\b/, thermo: /\bthermometer\b/, grater: /\b(grat(e|ed)|zest)\b/, peeler: /\bpeel(ed)?\b/, mandoline: /\bmandoline?\b|\b(paper|very)[- ]thin/, bowl: /\b(bowl|mix|combine|toss|dough|batter)\b/, frying: /\b(frying pan|skillet)\b/, saucepan: /\bsaucepan\b/, wok: /\bwok\b/, steamer: /\bsteamer\b/, dutch: /\b(dutch oven|casserole)\b/, sheet: /\bbaking (sheet|tray)\b/, dish: /\bbaking dish\b/, roasting: /\broasting (tin|pan)\b/, blender: /\b(blender|food processor)\b/, chef: /\b(chop|slice|dice|mince)[ds]?\b/, carving: /\bcarv\w+\b/, bread: /\bslice the (bread|loaf|cake)\b/, juicer: /\b(squeeze|juice (the|of))\b/, tongs: /\btongs\b/, slotted: /\bslotted spoon\b/ };
  /* the same, for a method written in French */
  const FR = { poach: /poch(er|e[rz]?|és?|ant)(?!\p{L})/u, steam: /vapeur|cuit-vapeur/, boil: /bouill(ir|ez|ante?|ie)|ébullition/, simmer: /mijot\p{L}*|frémi\p{L}*|à feu doux/u, stew: /ragoût|en cocotte/, braise: /brais\p{L}*/u, saute: /saut(er|ez|és?|ées?)(?!\p{L})|(re)?venir|\bsuer/u, sear: /saisi(r|ssez|s|e)?(?!\p{L})|(faire|faites) dorer|colorer/u, fry: /poêl(er|ez|ée?s?)(?!\p{L})|\bfrire/u, deepfry: /friteuse|bain de friture|bain d.huile/, caramelize: /caramélis\p{L}*/u, roast: /rôti\p{L}*/u, bake: /enfourn\p{L}*|au four|gratin\p{L}*|préchauff\p{L}*/u, grill: /grill(er|ez|ée?s?)(?!\p{L})/u, barbecue: /barbecue/, smoke: /fumer|fumage/, toast: /torréfi\p{L}*|toast(er|ez|é)/u };
  const FRTOOL = { whisk: /fouett\p{L}*|\bfouet|battre|battez/u, sieve: /tamis\p{L}*|passoire fine/u, colander: /passoire|égoutt\p{L}*|rinc(er|ez)/u, pin: /rouleau|étal(er|ez)|pétri(r|ssez)/u, mortar: /mortier|pilon/, grater: /râp\p{L}*|zest\p{L}*/u, peeler: /éplu\p{L}*|\bpel(er|ez|ée?s?)(?!\p{L})/u, mandoline: /mandoline/ };
  const read = text => { const s = ' ' + text.toLowerCase(); let how = T.filter(t => TECH[t][5].test(s) || FR[t]?.test(s)); if (how.includes('panroast')) how = how.filter(t => t !== 'roast'); if (/deep-? ?fr|stir-? ?fr/.test(s) && !/(^|[^-\w ])\s*(pan-?|shallow-?)?(fry|fried)\b/.test(s)) how = how.filter(t => t !== 'fry'); return { how, tools: O.filter(o => TOOLWORD[o]?.test(s) || FRTOOL[o]?.test(s)) }; };
  /* what it takes to prepare one ingredient. sub is its shelf, text the line as written in the recipe */
  function prep(sub, name, text = '') {
    const s = (name + ' ' + text).toLowerCase(), has = r => r.test(s), out = new Set(), cut = () => { out.add('chef'); out.add('board'); };
    if (has(/\b(chopped|sliced|diced|minced|cubed|halved|quartered)\b/)) cut(); if (has(/\b(grated|zest)\b/)) out.add('grater'); if (has(/\bpeeled\b/)) out.add('peeler'); if (has(/\b(beaten|whisked|whipped)\b/)) { out.add('whisk'); out.add('bowl'); } if (has(/\b(shaved|paper[- ]thin)\b/)) out.add('mandoline'); if (has(/\bcrushed\b/)) out.add('mortar');
    const ready = has(/\b(tinned|canned|cans?|tins?|jars?|frozen|powder|paste|dried|ground|smoked|pickled|puree|stock|sauce|juice)\b/), meat = has(/\b(boneless|breasts?|ground|minced?|fillets?|cubes?|diced|sliced|steaks?)\b/);
    if (sub === 'bean' && has(/\b(canned|cans?|tins?|tinned|jars?)\b/)) out.add('colander');
    if (ready && !['red', 'pork', 'bird', 'fin', 'shell'].includes(sub)) return [...out];
    if (['allium', 'leaf', 'mush', 'vegx', 'herbf', 'tropic'].includes(sub)) cut(); else if (sub === 'root') { out.add('peeler'); cut(); } else if (sub === 'orchard') { out.add('paring'); out.add('board'); }
    else if (sub === 'citrus') { out.add('paring'); if (has(/\bjuice\b/)) out.add('juicer'); } else if (sub === 'red' || sub === 'pork') { if (!has(/\b(ground|minced)\b/)) cut(); if (has(/\b(roast|whole|leg|loin|joint)\b/)) out.add('carving'); }
    else if (sub === 'bird') { if (has(/\b(ground|minced)\b/)) return [...out]; if (meat) cut(); else { out.add('boning'); out.add('board'); } if (has(/\bwhole\b/)) out.add('carving'); }
    else if (sub === 'fin') { if (!has(/\b(anchov\w+|caviar|roe|canned|tinned|cans?|tins?|smoked|salt cod|flakes?|bottarga)\b/)) { out.add('fillet'); out.add('board'); } }
    else if (sub === 'shell') { if (has(/\boysters?\b/)) out.add('oyster'); else if (has(/\b(crab|lobster|crayfish|crawfish|langoustine)/)) out.add('cracker'); else if (has(/\b(shrimp|prawn|squid|calamari|octopus)/)) { out.add('paring'); out.add('board'); } }
    else if (sub === 'cheese') { if (has(/\b(parmesan|pecorino|manchego|gruy[eè]re|asiago|grana|cheddar|emmental)\b/)) out.add('grater'); } else if (sub === 'warm') { if (has(/\b(ginger|nutmeg|galangal)\b/)) out.add('grater'); else if (has(/\b(seeds?|whole|pods?|cardamom)\b/)) out.add('mortar'); } else if (sub === 'earth') { if (has(/\b(seeds?|whole)\b/)) out.add('mortar'); }
    else if (sub === 'pasta') { out.add('pot'); out.add('colander'); } else if (sub === 'grain') out.add('saucepan'); else if (sub === 'bread') { if (has(/\b(bread|baguette|loaf|brioche|ciabatta|focaccia)\b/) && !has(/crumb/)) out.add('bread'); }
    return [...out];
  }
  const inOrder = L => O.filter(o => L.includes(o)), techOrder = L => T.filter(t => L.includes(t));
  return { SHELVES, toolOf, TOOLS, TECH, HEAT, T, O, toolIcon, techIcon, color, canon, read, prep, inOrder, techOrder };
})();
if (typeof module !== 'undefined') module.exports = Kit;
