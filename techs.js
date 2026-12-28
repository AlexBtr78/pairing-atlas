/* The technique library, written for this app. One block each, to be read and corrected by hand.
   words: every form that is linked to it in the text of a recipe. avoid: mistake | what happens and how to fix it. planb: situation | what to do instead. */
const TECHNIQUES = `
# Chop
shelf: Cutting
words: chopped, chopping, chop the, finely chop, roughly chop, coarsely chop
about: Cut food into irregular pieces of roughly the same size, coarse or fine.
why: Pieces of similar size cook at the same speed, so none burn while others stay raw.
use: For onions, herbs, nuts and vegetables when exact shape does not matter.
1. Halve round vegetables and put the flat side down so nothing rolls.
2. Hold the food with curled fingertips and cut into strips about 1 to 2 cm wide.
3. Turn the strips and cut across them. Rough pieces are about 2 cm, fine ones about 5 mm.
4. For smaller pieces, rest one palm on the back of the knife tip and rock the blade through the pile.
done: The pieces look about the same size, with clean edges and no large lumps left.
avoid: Dull knife | It slips and crushes. Sharpen it before you start.
avoid: Going over herbs again and again | They turn dark and wet. Dry them first and stop once they are fine.
tools: chef; board
see: Dice; Mince

# Dice
shelf: Cutting
words: dice, dices, diced, dicing
about: Cut food into small, even cubes.
why: Even cubes cook evenly and look tidy in soups, sauces and salads.
use: For onions, carrots, potatoes and other firm foods when the recipe wants even pieces.
1. Trim one side of the vegetable flat so it sits still on the board.
2. Cut into slabs of the size you want: 5 mm for small, 1 cm for medium, 2 cm for large.
3. Stack two or three slabs and cut them into sticks of the same width.
4. Line up the sticks and cut across them at the same spacing.
done: You have cubes with flat faces and nearly equal sides.
avoid: Tall wobbly stacks | They slide and you risk a cut. Stack no more than three slabs.
avoid: Mixed sizes in one pan | Small ones burn first. Cut again any that are clearly bigger.
tools: chef; board
see: Chop; Brunoise

# Mince
shelf: Cutting
words: mincing, finely mince, finely minced, mince the garlic, mince the ginger, mince the shallot, minced garlic, minced ginger, minced shallot
about: Cut food as finely as a knife can, into tiny pieces.
why: Tiny pieces spread flavour through a dish and soften or melt quickly.
use: For garlic, ginger, shallots and chillies that should not be noticed as pieces.
1. Slice the peeled food thinly, about 2 mm.
2. Stack the slices, cut them into thin threads, then cut across the threads.
3. Rest your free hand on the back of the knife tip and rock the blade through the pile.
4. Scrape the pile back together with the spine of the knife and repeat until very fine.
done: The pieces are about 1 to 2 mm and none stands out.
avoid: Mincing long before cooking | Garlic turns harsh. Cut it shortly before you need it.
avoid: Burning it in hot fat | It turns bitter within seconds. Add it over medium heat and stir for 30 to 60 seconds.
tools: chef; board
see: Chop; Crush garlic

# Slice on the bias
shelf: Cutting
words: on the bias, bias-cut, on the diagonal, sliced diagonally, slice diagonally
about: Slice at a slant to make long oval pieces.
why: A slanted cut gives more surface, so pieces brown and take on sauce faster, and look longer.
use: For spring onions, carrots, asparagus, sausages, baguette and cooked steak.
1. Lay the food along the board, pointing left to right.
2. Turn the knife to about 45 degrees to the food, keeping the blade upright.
3. Slice with long strokes, 3 to 10 mm thick, keeping the same angle each time.
done: Every slice is an oval of the same thickness.
avoid: Tilting the blade instead of turning it | Slices get thin, sloped edges and the knife may slip. Keep the blade upright.
avoid: Food rolling | Cut a thin strip off one side and rest it on that face.
tools: chef; board
see: Slice against the grain; Julienne

# Julienne
shelf: Cutting
words: julienne, juliennes, julienned, julienning, in julienne
about: Cut food into thin matchsticks, about 2 to 3 mm thick and 5 cm long.
why: Thin sticks cook in moments or stay crisp raw, and mix well with noodles and salads.
use: For carrot, celery, leek, pepper, ginger and courgette in salads, stir-fries and garnishes.
1. Cut the vegetable into 5 cm lengths.
2. Square off one side and lay it flat on the board.
3. Cut lengthwise into slabs 2 to 3 mm thick.
4. Stack a few slabs and cut them into strips 2 to 3 mm wide.
done: The sticks are even, separate and bend slightly without breaking.
avoid: Rounded side down | The piece rolls under the knife. Trim a flat face first.
avoid: Thick slabs | The sticks cook unevenly. Keep them at 3 mm or less.
planb: Unsteady knife work | Use a mandoline with its hand guard, or a julienne peeler.
tools: chef; board; mandoline
see: Brunoise; Slice on the bias

# Chiffonade
shelf: Cutting
words: chiffonade, chiffonades, chiffonaded, in chiffonade
about: Roll leaves up tightly and slice them into fine ribbons.
why: One clean cut per ribbon bruises the leaves less than chopping, so they stay bright and fragrant.
use: For basil, mint, sage, sorrel and larger greens, usually added at the end.
1. Wash the leaves and pat them completely dry.
2. Stack up to 10 leaves, largest at the bottom, and roll them into a tight cigar along their length.
3. Slice across the roll every 2 to 3 mm with a single smooth stroke each time.
4. Loosen the ribbons with your fingers and use them at once.
done: The ribbons are thin, loose and green, with no dark wet patches.
avoid: Sawing or pressing down | The leaves blacken. Use a sharp knife and draw it through once.
avoid: Cutting early | The edges darken. Cut just before serving.
tools: chef; board
see: Chop; Plate

# Brunoise
shelf: Cutting
words: brunoise, in brunoise
about: Cut food into tiny, even cubes of about 3 mm.
why: Cubes this small cook in a minute or two and give sauces and garnishes a fine, even texture.
use: For carrot, celery, leek, shallot or pepper in refined sauces, soups and garnishes.
1. Cut the vegetable into 5 cm lengths and square off the sides.
2. Slice into slabs 3 mm thick.
3. Stack the slabs and cut them into sticks 3 mm wide.
4. Line up the sticks and cut across every 3 mm.
done: The cubes are all about the size of a match head or slightly larger, with sharp edges.
avoid: Hurrying | The cubes turn uneven. Work with small stacks and check the width as you go.
avoid: Limp vegetables | They bend under the knife. Use firm, fresh ones.
tools: chef; board
see: Julienne; Dice

# Crush garlic
shelf: Cutting
words: crush the garlic, crushed garlic, smash the garlic, smashed garlic, crush the cloves, smashed cloves
about: Flatten garlic cloves under a knife, whole or down to a paste.
why: Breaking the cells releases more aroma, and it loosens the skin so it slips off.
use: When garlic should flavour oil or a braise, or disappear into a dressing.
1. Cut off the hard root end of each clove.
2. Lay the flat of a wide knife on the clove, edge away from you, and press firmly with the heel of your hand.
3. Pull off the skin. Stop here if the recipe wants crushed whole cloves.
4. For a paste, chop the clove, add a pinch of coarse salt and scrape it with the flat of the blade until smooth.
done: The clove is split and flat, or has become a wet, even paste.
avoid: Hitting with the blade tilted up | You can cut your hand. Keep the knife flat.
avoid: Keeping crushed garlic in oil at room temperature | It can cause botulism. Refrigerate below 5 °C and use within 4 days.
tools: chef; board
see: Mince; Pound a paste

# Zest
shelf: Preparing
words: zest, zests, zested, zesting
about: Grate or peel off the coloured outer skin of citrus fruit.
why: The coloured skin holds fragrant oils. The white layer under it is bitter.
use: Whenever a recipe wants citrus aroma without extra liquid or sourness.
1. Scrub the fruit in warm water and dry it well.
2. Zest before you cut or squeeze the fruit, while it is still firm.
3. Draw the fruit across a fine grater, turning it as soon as you see white.
4. Tap or scrape the zest off the back of the grater and use it soon.
done: The fruit looks pale but not white, and the zest is fine and fragrant.
avoid: Grating into the white layer | The zest turns bitter. Move on after one or two strokes per spot.
planb: No fine grater | Pare thin strips with a peeler, scrape off any white and chop finely.
tools: grater; peeler
see: Segment citrus

# Segment citrus
shelf: Cutting
words: segment the orange, segment the grapefruit, segment the lemon, orange segments, grapefruit segments, citrus segments
about: Cut citrus fruit into clean wedges with no peel, pith or membrane.
why: Peel and membrane are chewy and bitter. Without them the fruit is tender and juicy.
use: For salads, desserts and garnishes where the fruit should look and eat clean.
1. Cut a slice off the top and bottom so the fruit stands flat.
2. Cut down the sides following the curve, removing all peel and white pith.
3. Hold the fruit over a bowl and cut along each side of every membrane to free the segment.
4. Squeeze the leftover membranes over the bowl to catch the juice.
done: The segments are whole and glossy with no white on them.
avoid: Dull knife | The segments tear. Use a small, very sharp one.
avoid: Thick peeling | You waste fruit. Follow the line where pith meets flesh.
tools: paring; board; bowl
see: Zest

# Peel tomatoes
shelf: Preparing
words: peel the tomatoes, peeling the tomatoes, skin the tomatoes, skinned tomatoes
about: Loosen tomato skins with boiling water, then slip them off.
why: Skins curl into tough strips when cooked and spoil a smooth sauce.
use: Before making sauces, soups or delicate salads with fresh tomatoes.
1. Bring a large pot of water to a rolling boil and set a bowl of iced water beside it.
2. Cut a shallow cross in the bottom of each ripe tomato.
3. Lower them in for 15 to 30 seconds, until the skin starts to curl at the cross.
4. Move them to the iced water for 1 minute.
5. Pull off the skin from the cross with a paring knife and cut out the stem core.
done: The skin slides off easily and the flesh underneath is still firm.
avoid: Leaving them in too long | The flesh turns soft and mealy. Do a few at a time and count.
planb: Only one or two tomatoes | Halve them and grate the cut side on a coarse grater, leaving the skin in your hand.
tools: pot; slotted; paring; bowl
see: Blanch; Shock in ice water

# Core and seed peppers
shelf: Preparing
words: core the pepper, core the peppers, seed the pepper, seed the peppers, deseed, deseeded, deseeding, cored and seeded
about: Remove the stem, seeds and white ribs from sweet or hot peppers.
why: Seeds are hard and the ribs can be bitter. In chillies the ribs carry much of the heat.
use: Before slicing, dicing or stuffing peppers and chillies.
1. Cut off the top and a thin slice from the bottom of the pepper.
2. Stand it upright, slit one side, and open it out into a long flat strip.
3. Slide the knife along the inside to take off the ribs and seeds in one piece.
4. For chillies, halve lengthwise and scrape out seeds and ribs with a teaspoon.
done: The flesh is clean and even, with no white ribs or loose seeds.
avoid: Touching your eyes after chillies | It burns for hours. Wear gloves or wash well with soap.
planb: Peppers to be stuffed | Cut around the stem, pull out the core and tap out the seeds.
tools: chef; paring; board
see: Char peppers; Julienne

# Butterfly
shelf: Cutting
words: butterfly, butterflied, butterflying
about: Cut a thick piece almost in half and open it flat like a book.
why: A thinner, even piece cooks faster and more evenly and has more room for seasoning or stuffing.
use: For chicken breasts, pork loin, leg of lamb and large shrimp.
1. Chill the meat for 20 minutes so it is firmer to cut.
2. Lay it flat and place your open palm on top, fingers lifted.
3. Slice horizontally through the thickest side, stopping about 1 cm before the far edge.
4. Open it out and press along the hinge.
5. Pound any thick spots until the whole piece is even, about 1.5 to 2 cm.
done: The piece lies flat in one sheet of nearly even thickness.
avoid: Cutting right through | You get two pieces. Cook them as thin cutlets.
avoid: Washing raw poultry first | It splashes germs around the sink. Pat it dry and cook it to 74 °C.
tools: boning; chef; board
see: Pound; Trim

# Joint a chicken
shelf: Cutting
words: joint the chicken, joint a chicken, jointed chicken, jointing, cut the chicken into pieces
about: Divide a whole chicken into legs, wings and breasts by cutting through the joints.
why: A whole bird costs less, pieces cook more evenly, and the carcass makes stock.
use: Before frying, braising or grilling a chicken in pieces.
1. Pat the bird dry and place it breast up.
2. Cut the skin between leg and body, bend the leg back until the hip pops out, and cut through the joint.
3. Divide each leg at the thin line of fat between thigh and drumstick.
4. Pull each wing out and cut through its shoulder joint.
5. Cut along both sides of the breastbone and ease the breasts off the ribs.
6. Wash knife, board and hands with hot soapy water.
done: You have eight or ten neat pieces with smooth joint ends and a bare carcass.
avoid: Hacking through bone | It leaves splinters. Feel for the joint and cut in the gap.
avoid: Using the same board for salad | Raw chicken spreads germs. Wash it first and cook the pieces to 74 °C.
tools: boning; chef; board
see: Debone; Make a clear stock

# Debone
shelf: Cutting
words: debone, debones, deboned, deboning, bone out, boned thighs
about: Remove the bones from meat or poultry while keeping the flesh whole.
why: Boneless meat cooks faster and evenly, can be stuffed or rolled, and is easy to carve.
use: For chicken thighs, leg of lamb, pork shoulder and similar cuts.
1. Chill the meat and lay it skin side down.
2. Cut along the length of the bone to expose it.
3. Keeping the blade against the bone, scrape and cut the flesh away on both sides.
4. Lift one end of the bone and free it underneath and around the joints.
5. Run your fingers over the meat and cut out any cartilage or splinters.
done: The bone comes away nearly clean and the meat is one open piece.
avoid: Cutting away from the bone | You leave meat behind. Let the bone guide the edge.
avoid: Cutting towards your holding hand | A slip can injure you. Keep that hand behind the blade.
tools: boning; board
see: Joint a chicken; Trim

# Fillet a fish
shelf: Cutting
words: fillet the fish, fillet a fish, filleting, filleted
about: Cut the two boneless sides of flesh from a whole fish.
why: Fillets cook quickly and eat without bones, and the frame makes good stock.
use: When you buy a whole round fish and want clean portions.
1. Scale and gut the fish, rinse it quickly and pat it dry.
2. Cut behind the head and side fin down to the backbone.
3. Cut along the back from head to tail, then slide the blade over the backbone in long strokes.
4. Lift the fillet off, cutting through the rib bones or around them. Turn the fish and repeat.
5. Slice away the ribs and pull out the small pin bones with tweezers.
done: Each fillet is one smooth piece and the backbone shows little flesh.
avoid: Sawing with short strokes | The flesh turns ragged. Use long strokes with a flexible knife.
avoid: Fish left warm on the board | It spoils quickly. Keep it below 5 °C until you cook it.
tools: fillet; board; Fish tweezers
see: Make a clear stock; Score

# Clean squid
shelf: Preparing
words: clean the squid, cleaned squid, cleaning squid
about: Remove the head, insides, quill and skin from whole squid.
why: Only the tube, fins and tentacles are pleasant to eat. The rest is gritty or hard.
use: When you buy whole squid instead of prepared tubes.
1. Hold the tube and pull the head and tentacles out in one smooth movement.
2. Cut the tentacles off just in front of the eyes and squeeze out the small hard beak.
3. Pull the clear quill out of the tube and scoop out anything left.
4. Peel off the purple skin and fins, and trim the skin from the fins.
5. Rinse in cold water, pat dry and chill below 5 °C.
done: The tube is white, empty and clean, and the tentacles have no beak or eyes.
avoid: Bursting the ink sac | It stains everything. Pull gently and rinse the board at once.
avoid: Cooking it for a middling time | It turns rubbery. Cook for under 2 minutes, or simmer for 45 minutes or more.
tools: paring; board
see: Score

# Peel and devein shrimp
shelf: Preparing
words: devein, deveins, deveined, deveining, peel the shrimp, peel the prawns, peeled shrimp, peeled prawns
about: Take off the shell and remove the dark gut line along the back.
why: The gut line can be gritty, and peeled shrimp take on seasoning and are easy to eat.
use: Before stir-frying, grilling or poaching raw shrimp or prawns.
1. Pull off the head, then the legs.
2. Peel the shell away from the belly side, leaving the tail on if you like.
3. Make a shallow cut about 3 mm deep along the back.
4. Lift out the dark line with the knife tip.
5. Rinse briefly in cold water, pat dry and keep below 5 °C.
done: The flesh is clean and grey to translucent, with no dark line.
avoid: Throwing away the shells | You lose flavour. Fry them in oil or simmer them for 20 minutes for stock.
avoid: Thawing on the counter | They warm unevenly and spoil. Thaw in the fridge or in a sealed bag under cold water.
tools: paring; board
see: Butterfly; Brine

# Clean mussels and clams
shelf: Preparing
words: debeard, debearded, debearding, scrub the mussels, clean the mussels, scrub the clams, clean the clams, purge the clams
about: Scrub live shellfish, remove grit and beards, and throw out dead ones.
why: Sand ruins a sauce, and dead shellfish can make you ill.
use: Just before cooking live mussels or clams.
1. Throw away any with cracked shells, and any open ones that do not close when tapped.
2. For sandy clams, soak them for 1 hour in the fridge in cold water with 35 g salt per litre.
3. Scrub the shells under cold running water.
4. Pull each mussel beard sharply towards the hinge, just before cooking.
5. Lift them out of the water and cook at once.
done: The shells are clean, closed or closing, and smell of fresh sea.
avoid: Keeping them sealed in plastic or in fresh water | They die. Store them in the fridge in an open bowl under a damp cloth.
avoid: Eating ones that stay shut after cooking | They may have been bad. Discard them.
tools: colander; bowl; Scrubbing brush
see: Steam

# Slice against the grain
shelf: Cutting
words: against the grain, across the grain
about: Cut across the muscle fibres of meat, not along them.
why: Short fibres are far easier to chew, so the same piece of meat seems much more tender.
use: For carving steak, brisket and roasts, and for slicing raw meat for stir-fries.
1. Rest cooked meat for 5 to 15 minutes, or chill raw meat for 20 minutes to firm it.
2. Look for the direction of the fine lines running through the meat.
3. Turn the meat so those lines run left to right.
4. Slice straight across them, 3 to 6 mm thick.
done: Each slice shows short cross-cut fibres, not long strands.
avoid: Grain changing direction in one cut | Some slices turn stringy. Divide the piece where it changes and turn each part.
avoid: Carving at once | Juice runs onto the board. Let the meat rest first.
tools: carving; chef; board
see: Rest meat; Slice on the bias

# Score
shelf: Cutting
words: score, scores, scored, scoring
about: Make shallow cuts in the surface of food.
why: Cuts let fat escape, seasoning get in and heat reach the middle, and stop skin from curling.
use: For duck breast, pork rind, whole fish, squid and ham.
1. Pat the surface dry and chill fatty pieces for 20 minutes so they are firm.
2. Use a very sharp blade and cut parallel lines 1 to 2 cm apart.
3. Cross them with a second set for a diamond pattern.
4. Cut only as deep as needed: through the fat but not the meat, or 5 mm into fish.
done: The cuts are even and open slightly when you bend the piece.
avoid: Cutting into the meat under the fat | Juice leaks out and fat cannot crisp. Use a lighter hand.
avoid: Blunt knife on pork rind | It drags and slips. Use a clean craft blade or very sharp knife.
tools: chef; board
see: Render fat; Glaze

# Pound
shelf: Preparing
words: pounded thin, pounded flat, pound the chicken, pound the meat, pound to an even thickness
about: Beat meat gently to an even, thinner sheet.
why: Even thickness means the whole piece is cooked at the same moment, with no dry edges.
use: For cutlets, escalopes and chicken breasts before frying or rolling.
1. Lay the meat between two sheets of baking paper or inside a large open bag.
2. Strike from the centre outwards with a flat mallet, rolling pin or the base of a small pan.
3. Turn and check the thickness with your fingers, aiming for 5 to 10 mm.
done: The piece is evenly thin all over and has no holes.
avoid: Hitting hard with a toothed mallet | The meat tears. Use a flat face and lighter blows.
avoid: Bare meat on the board | It sticks and splashes raw juice. Always cover it.
tools: pin; board
see: Butterfly; Tenderize

# Trim
shelf: Preparing
words: trim, trims, trimmed, trimming
about: Cut away the parts you do not want to eat or that cook badly.
why: Sinew turns tough, thick fat stays flabby, and damaged leaves or ends spoil the texture.
use: Before cooking meat, fish or vegetables.
1. Dry the food and lay it on a steady board under good light.
2. For silver skin, slide the blade tip under it and cut along, angled slightly up.
3. Cut surface fat down to about 5 mm, or remove it for quick stir-fries.
4. For vegetables, cut off woody ends, roots and bruised parts.
done: No tough membrane or thick lumps of fat remain, and little good food is in the scraps.
avoid: Cutting off too much | You waste food and lose flavour. Take thin passes and look as you go.
planb: Clean vegetable scraps | Keep them in the freezer for stock.
tools: boning; paring; board
see: Debone; Make a clear stock

# Marinate
shelf: Preparing
words: marinate, marinates, marinated, marinating, marinade, marinades
about: Leave food in a seasoned liquid or paste before cooking.
why: Salt and flavour work into the surface, and a little acid or yoghurt softens it.
use: For meat, fish, tofu and vegetables before grilling, roasting or frying.
1. Mix salt or soy sauce, oil, aromatics and a little acid, about 60 to 100 ml per 500 g.
2. Coat the food evenly in a bag or non-metal dish.
3. Cover and refrigerate below 5 °C: 30 minutes for fish, 2 to 12 hours for meat.
4. Lift out, wipe off the excess and pat the surface dry before cooking.
done: The surface has taken on the colour and smell of the marinade.
avoid: Too long in strong acid | The surface turns mushy or chalky. Shorten the time or add the acid later.
avoid: Using the raw marinade as sauce | It carries germs. Boil it for at least 1 minute or make a second batch.
tools: bowl; dish
see: Brine; Velvet meat

# Brine
shelf: Preparing
words: brined, brining, brine the, wet brine
about: Soak meat or fish in salted water before cooking.
why: Salt changes the muscle proteins so they hold more water, keeping lean meat juicy and seasoned.
use: For chicken, turkey, pork chops and shrimp.
1. Dissolve 50 to 60 g salt in 1 litre of water. Chill it fully before using.
2. Submerge the food, weighing it down with a plate.
3. Refrigerate below 5 °C: 20 minutes for shrimp, 1 to 4 hours for chicken pieces, 12 hours for a whole bird.
4. Lift out, discard the brine and pat very dry.
done: The meat feels slightly firmer and plumper.
avoid: Brining too long | The meat turns salty and spongy. Soak it in plain cold water for 30 minutes.
avoid: Brining ready-salted meat | It becomes far too salty. Check the label and skip the brine.
planb: No room in the fridge for a tub | Salt the meat dry instead.
tools: bowl; pot
see: Dry-salt; Marinate

# Dry-salt
shelf: Preparing
words: dry-salt, dry-salted, dry-salting, dry-brine, dry-brined, dry-brining, dry brine
about: Rub salt on meat or fish and leave it uncovered or loosely covered in the fridge.
why: Salt draws out moisture, dissolves in it and is taken back in, seasoning deeply while the skin dries.
use: For roast poultry, steaks and thick pork when you want crisp skin or a good crust.
1. Pat the meat dry.
2. Sprinkle about 10 g fine salt per kilogram evenly over all sides.
3. Set it on a rack over a tray at the bottom of the fridge, below 5 °C.
4. Leave 1 hour for steaks, or 12 to 48 hours for a whole bird.
5. Cook without rinsing and add no more salt to the surface.
done: The surface looks dry and deeper in colour, with no visible salt crystals.
avoid: Too much salt | It tastes like ham. Weigh the salt, and brush off any excess early.
avoid: Raw meat above other food | Drips spread germs. Keep it on the lowest shelf.
tools: sheet; Wire rack
see: Brine; Sear

# Velvet meat
shelf: Preparing
words: velvet the, velveted, velveting
about: Coat thin slices of meat in starch and seasoning, then cook them briefly before stir-frying.
why: The coating shields the meat from fierce heat, so it stays silky and juicy.
use: For chicken, beef or pork strips and shrimp in stir-fries.
1. Slice 300 g meat thinly, about 5 mm, across the grain.
2. Mix with 1 tsp soy sauce, 1 tsp rice wine, 1 tsp cornflour, half an egg white and 1 tsp oil.
3. Chill for 30 minutes.
4. Slip the slices into simmering water or oil at about 140 °C for 30 to 60 seconds, separating them.
5. Drain well and finish in the stir-fry until cooked through, 74 °C for chicken.
done: The slices are pale, glossy and just set, with a slippery surface.
avoid: Too much starch | The coating turns gluey. Use only enough to film each slice.
planb: Beef that needs softening | Rub in 0.5 tsp baking soda per 500 g, wait 20 minutes, rinse well and dry.
tools: wok; slotted; bowl
see: Stir-fry; Slice against the grain

# Dredge
shelf: Preparing
words: dredge, dredges, dredged, dredging
about: Coat food lightly in flour or another dry powder before cooking.
why: The thin coat browns well, keeps delicate food from sticking and helps thicken the sauce.
use: For fish fillets, cutlets and meat for stews.
1. Pat the food very dry and season it.
2. Spread flour or fine semolina in a shallow dish.
3. Press each piece in, turning to coat all sides.
4. Shake off the excess and cook right away.
done: A thin, even dusting covers the surface with no clumps.
avoid: Coating too early | The flour turns pasty. Dredge just before the pan.
avoid: Thick layer | It stays raw and gummy. Shake firmly.
tools: dish
see: Bread (flour, egg, crumbs); Pan-fry

# Bread (flour, egg, crumbs)
shelf: Preparing
words: breaded, breading, bread the, crumbed, crumb-coated
about: Coat food in flour, then beaten egg, then breadcrumbs.
why: Flour makes the egg cling, egg holds the crumbs, and the crumbs fry into a crisp shell.
use: For cutlets, fish, croquettes and vegetables that will be fried or baked.
1. Set out three dishes: seasoned flour, eggs beaten with a pinch of salt, and breadcrumbs.
2. Dry the food, coat it in flour and shake off the excess.
3. Dip in egg and let the surplus drip off.
4. Press into the crumbs on all sides.
5. Rest on a rack in the fridge for 15 to 30 minutes so the coating sets.
done: The coating is complete and dry to the touch, with no bare patches.
avoid: Using one hand for everything | Your fingers clump up. Keep one hand for dry and one for wet.
avoid: Reusing leftover egg or crumbs | They have touched raw food. Throw them away, and cook poultry to 74 °C.
planb: No eggs | Dip in a thin batter of flour and water.
tools: dish; bowl
see: Dredge; Shallow-fry

# Tenderize
shelf: Preparing
words: tenderize, tenderizes, tenderized, tenderizing, tenderise, tenderised, tenderising
about: Soften tough meat before cooking, by force, salt, enzymes or cutting.
why: Breaking or loosening fibres and connective tissue makes a chewy cut easier to eat.
use: For thin, lean, tough cuts that will be cooked quickly.
1. For force, cover the meat and strike it with a mallet until about 1 cm thick.
2. Or score both sides in a fine crosshatch, 2 to 3 mm deep.
3. Or salt it and refrigerate for 1 hour or more.
4. Or coat with grated kiwi or pineapple for 15 to 30 minutes, then wipe it off.
done: The meat gives easily when pressed and holds its shape.
avoid: Fruit enzymes left too long | The surface turns to mush. Time it and wipe it off.
planb: Very tough cut with much sinew | Braise it slowly instead.
tools: Meat mallet; chef
see: Pound; Braise

# Soak
shelf: Preparing
words: soak, soaks, soaked, soaking, presoak, presoaked
about: Leave food covered in liquid until it softens, swells or loses salt.
why: Water gets into dry foods so they cook evenly, and draws salt or harshness out of others.
use: For dried beans, grains, salt cod, raw onion and wooden skewers.
1. Put the food in a bowl much larger than it needs.
2. Cover with cold water by at least 5 cm.
3. Leave beans 8 to 12 hours, raw onion slices 10 minutes and wooden skewers 30 minutes.
4. For salt cod, soak 24 to 48 hours in the fridge, changing the water 3 or 4 times.
5. Drain and rinse.
done: The food has swelled or softened right through, or tastes pleasantly mild.
avoid: Long soaks in a warm kitchen | Food starts to ferment or spoil. Put it in the fridge.
planb: No time to soak beans | Boil them for 2 minutes, cover and leave for 1 hour.
tools: bowl; colander
see: Cook beans from dry

# Rinse rice
shelf: Preparing
words: rinse the rice, rinsed rice, rinsing the rice, wash the rice
about: Wash rice in cold water until the water runs nearly clear.
why: It removes loose surface starch, so the cooked grains stay separate, not gluey.
use: For long-grain, basmati, jasmine and sushi rice, but not for risotto or pudding rice.
1. Put the rice in a bowl and cover with cold water.
2. Swirl gently with your fingers for 20 seconds.
3. Pour off the cloudy water through a sieve.
4. Repeat 3 to 5 times, then drain for 10 minutes.
done: The water is only faintly cloudy.
avoid: Rubbing hard | The grains break and turn mushy. Stir lightly.
avoid: Forgetting the water that stays on the rice | It cooks too wet. Use a little less cooking water.
tools: bowl; sieve
see: Cook rice by absorption

# Rehydrate dried mushrooms
shelf: Preparing
words: rehydrate, rehydrates, rehydrated, rehydrating, reconstitute, reconstituted, soak the dried mushrooms
about: Soak dried mushrooms until plump and keep the liquid.
why: Soaking restores their texture, and the water takes on deep flavour for sauces and stock.
use: Before cooking with porcini, shiitake, morels or wood ear.
1. Brush off visible dirt.
2. Cover 30 g mushrooms with 250 ml warm water.
3. Leave 20 to 30 minutes for porcini, or overnight in the fridge for thick shiitake.
4. Lift the mushrooms out and squeeze them gently over the bowl.
5. Strain the liquid through a fine sieve lined with paper, leaving the grit behind.
done: The mushrooms bend easily all through and have no hard centre.
avoid: Pouring the liquid out with the grit | The sauce turns sandy. Lift and strain as described.
avoid: Tough shiitake stems | They stay woody. Cut them off and save them for stock.
tools: bowl; sieve
see: Strain; Soak

# Bloom spices
shelf: In the pan
words: bloom the spices, blooming the spices, bloomed spices, bloom the curry paste, tadka, tarka
about: Fry spices briefly in warm fat to wake up their aroma.
why: Many flavour compounds dissolve in fat, not water, so the taste spreads through the whole dish.
use: At the start of curries, chilli and stews, or poured over lentils at the end.
1. Warm 2 tbsp oil or ghee over medium heat.
2. Add whole seeds first and wait 20 to 40 seconds until they sizzle or pop.
3. Add ground spices and stir for 20 to 30 seconds.
4. Stop at once by adding onion, tomatoes or a splash of water, or pour the hot oil over the dish.
done: The spices smell strong and the oil has taken their colour.
avoid: Fat too hot | Ground spices burn and turn bitter. Throw them out and start again.
avoid: Wet ingredients splashing hot oil | It spits. Stand back and add them gently.
tools: frying; saucepan
see: Toast spices; Grind spices

# Toast nuts and seeds
shelf: In the pan
words: toast the nuts, toasted nuts, toast the pine nuts, toasted pine nuts, toast the almonds, toasted almonds, toast the sesame seeds, toasted sesame seeds
about: Heat nuts or seeds until golden and fragrant.
why: Heat brings out their oils and makes them crisper and much fuller in taste.
use: Before adding them to salads, sauces, baking or garnishes.
1. Put them in one layer in a dry pan over medium-low heat.
2. Stir or shake often for 3 to 6 minutes.
3. For large amounts, spread on a tray and bake at 170 °C for 8 to 12 minutes, stirring once.
4. Tip onto a cold plate at once.
done: They are a shade darker, smell nutty and crisp as they cool.
avoid: Walking away | They burn within a minute. Stay by the pan.
avoid: Leaving them in the hot pan | They keep darkening. Move them straight away.
tools: frying; sheet
see: Toast spices

# Toast spices
shelf: In the pan
words: toast the spices, toasted spices, toasting spices, dry-roast the spices, toast the cumin, toasted cumin, toast the coriander seeds
about: Warm whole spices in a dry pan until fragrant.
why: Heat releases their oils and adds a roasted depth. Toasted spices also grind more easily.
use: Before grinding spice mixes or pastes.
1. Put whole spices in a dry, heavy pan over medium-low heat.
2. Shake constantly for 1 to 3 minutes.
3. Do spices of very different size separately.
4. Tip onto a plate and cool before grinding.
done: The smell is strong and warm, and some seeds are just starting to pop.
avoid: Smoke | They have scorched and will taste bitter. Start over on lower heat.
avoid: Toasting ground spices this way | They burn almost at once. Warm them in fat instead.
tools: frying
see: Grind spices; Bloom spices

# Grind spices
shelf: Preparing
words: grind the spices, grinding the spices, grind to a powder, freshly ground spices
about: Crush whole spices to a powder just before using them.
why: Ground spice loses aroma quickly, so grinding your own gives far more flavour.
use: For spice mixes, rubs and curries.
1. Toast the spices if the recipe asks, and let them cool.
2. Grind small batches in a mortar with firm circles, or pulse in a spice grinder for 20 to 30 seconds.
3. Sift out large husks.
4. Use at once or seal in a dark jar for up to a month.
done: The powder is even and fine, and smells vivid.
avoid: Grinding warm spices | They clump into a paste. Let them cool.
planb: No grinder or mortar | Crush them in a bag with the base of a heavy pan.
tools: mortar; sieve
see: Toast spices; Pound a paste

# Pound a paste
shelf: Preparing
words: pound to a paste, pounded to a paste, pound the paste, pounding the paste
about: Crush aromatics in a mortar into a thick, fragrant paste.
why: Crushing bursts the cells and releases more oil and juice than a blade does.
use: For curry pastes, pesto, garlic sauces and marinades.
1. Cut fibrous ingredients such as lemongrass into fine slices first.
2. Start with dry spices and coarse salt and grind to a powder.
3. Add the hardest items next and pound straight down until broken.
4. Add soft items such as garlic, shallot or herbs one at a time, pounding and grinding.
done: The paste holds together and no whole pieces or strings remain.
avoid: Adding everything at once | Ingredients slide around. Add them gradually.
planb: No mortar | Use a small blender with a spoonful of water or oil.
tools: mortar
see: Grind spices; Emulsify

# Strain
shelf: Preparing
words: strain, strains, strained, straining, pass through a sieve, passed through a sieve
about: Pour liquid through a sieve or cloth to separate out solids.
why: It gives a smooth sauce or clear stock and removes bones, seeds and grit.
use: For stock, custard, fruit sauces, infused oil and yoghurt.
1. Set the sieve over a bowl or pot large enough for all the liquid, before you pour.
2. Line it with damp muslin if you want it very clear.
3. Ladle or pour slowly, away from your body.
4. Press purees with a ladle, but let clear stock drip on its own.
done: The liquid is smooth or clear and only solids are left behind.
avoid: Forgetting the bowl underneath | The stock goes down the drain. Place the bowl first.
avoid: Pressing solids for clear stock | It turns cloudy. Leave them alone.
tools: sieve; bowl; Muslin
see: Make a clear stock; Puree

# Press tofu
shelf: Preparing
words: press the tofu, pressed tofu, pressing the tofu
about: Squeeze water out of firm tofu under a weight.
why: Drier tofu browns and crisps better, holds together and soaks up more sauce.
use: Before frying, grilling or marinating firm or extra-firm tofu.
1. Drain the tofu and wrap it in a clean cloth or paper towels.
2. Set it on a tray and put a flat board on top.
3. Add about 1 kg of weight, such as two full tins.
4. Leave 20 to 30 minutes, in the fridge if longer.
done: The block is a little flatter and firmer, and the cloth is wet.
avoid: Too much weight | The block cracks. Start light and add more.
avoid: Pressing soft or silken tofu | It collapses. Just drain it on paper.
planb: In a hurry | Cube it and soak in hot salted water for 10 minutes, then pat dry.
tools: board; sheet
see: Marinate; Pan-fry

# Salt vegetables to draw water
shelf: Preparing
words: salt the eggplant, salt the aubergine, salt the cucumbers, salt the cabbage, salt the courgettes, salt the zucchini, degorge, degorged
about: Sprinkle cut vegetables with salt and let the water run out.
why: Removing water keeps salads crisp and fillings dry, and helps vegetables brown.
use: For cucumber, cabbage, courgette and aubergine before dressing, stuffing or frying.
1. Slice or grate the vegetables.
2. Toss with about 1 tsp fine salt per 500 g.
3. Leave in a colander for 30 minutes.
4. Squeeze or press dry in a clean cloth. Rinse first only if they taste too salty.
5. Taste before adding any more salt.
done: Liquid has collected underneath and the pieces are bendy and seasoned.
avoid: Skipping the squeeze | The water ends up in the dish. Press firmly.
avoid: Salting again out of habit | It gets too salty. Taste first.
tools: colander; bowl
see: Quick-pickle; Lacto-ferment

# Sauté
shelf: In the pan
words: sauté, sautés, sautéed, sautéing, saute, sauteed, sauteing
about: Cook small pieces quickly in a little hot fat, moving them often.
why: High heat browns the outside before the inside turns soft, building flavour fast.
use: For mushrooms, vegetables and small pieces of tender meat.
1. Dry the food well and cut it evenly.
2. Heat a wide pan over medium-high heat, then add 1 to 2 tbsp fat.
3. When the fat shimmers, add the food in a single layer.
4. Leave it for 1 minute to colour, then toss every 30 seconds or so until done.
done: The pieces are browned in spots and just tender, and the pan is dry and sizzling.
avoid: Crowded pan | The food steams and stays pale. Cook in batches.
avoid: Butter alone on high heat | It burns. Mix it with oil.
tools: frying; spatula
see: Sweat; Stir-fry

# Sweat
shelf: In the pan
words: sweat, sweats, sweated, sweating
about: Cook vegetables gently in a little fat until soft but not browned.
why: Low heat draws out moisture and sweetness without adding roasted flavours.
use: At the start of soups, risottos and light sauces, with onion, leek, celery or carrot.
1. Warm 1 to 2 tbsp fat in a pan over low to medium-low heat.
2. Add chopped vegetables and a pinch of salt and stir to coat.
3. Cover, or leave uncovered, and cook 8 to 15 minutes, stirring now and then.
done: The vegetables are soft and glossy, onions look translucent, and nothing has browned.
avoid: Edges browning | The heat is too high. Add a spoonful of water and turn it down.
avoid: Adding garlic at the start | It can scorch. Add it for the last minute.
tools: saucepan; dutch
see: Sauté; Caramelize onions

# Sear
shelf: In the pan
words: sear, sears, seared, searing
about: Brown the surface of food quickly over high heat.
why: Browning creates deep savoury flavour and a crust. It does not seal in juices.
use: For steak, chops, scallops, tuna and meat before braising.
1. Pat the food very dry and salt it.
2. Heat a heavy pan over high heat for 2 to 3 minutes.
3. Add a thin film of oil with a high smoke point.
4. Lay the food away from you, leaving space, and do not move it for 1 to 3 minutes.
5. Turn when it releases easily and brown the other sides.
done: The crust is deep brown and the food lifts without tearing.
avoid: Wet surface or cold pan | The food turns grey and sticks. Dry it and wait for the pan.
avoid: Treating the crust as proof of doneness | The middle may be raw. Check with a thermometer, 74 °C for poultry and mince.
tools: frying; tongs; thermo
see: Deglaze; Reverse-sear

# Pan-fry
shelf: In the pan
words: pan-fry, pan-fries, pan-fried, pan-frying, pan fry, pan fried, pan frying
about: Cook flat pieces in a shallow film of fat over medium heat, turning once or twice.
why: Steady heat browns the outside while giving the inside time to cook through.
use: For cutlets, fish fillets, chicken pieces, patties and dumplings.
1. Heat a heavy pan over medium to medium-high heat.
2. Add 2 to 3 tbsp fat.
3. When it shimmers, add the food, away from you, with space between pieces.
4. Cook 3 to 6 minutes without fussing, then turn and finish the other side.
5. Drain briefly on a rack and season.
done: Both sides are golden and the centre is cooked, 74 °C for poultry and mince.
avoid: Heat too high | The outside burns before the middle is done. Lower it or finish in the oven.
avoid: Moving the food early | The crust tears off. Wait until it releases.
tools: frying; spatula; thermo
see: Shallow-fry; Pan-roast

# Stir-fry
shelf: In the pan
words: stir-fry, stir-fries, stir-fried, stir-frying, stir fry, stir fried, stir frying
about: Toss small pieces constantly in a very hot wok with a little oil.
why: Fierce heat and movement cook food in minutes, keeping vegetables crisp and meat juicy.
use: For thinly cut meat, seafood and vegetables that cook fast.
1. Cut everything and mix the sauce before you light the stove.
2. Heat the wok over high heat until it just smokes, then add 1 to 2 tbsp oil.
3. Sear meat in small batches for 1 to 2 minutes and set it aside.
4. Cook vegetables from hardest to softest, tossing constantly.
5. Return the meat, add the sauce round the sides and toss for 30 to 60 seconds.
done: The vegetables are bright and crisp-tender, the meat is cooked and the sauce clings.
avoid: Too much in the wok | It boils in its own juice. Cook 300 g or less at a time.
avoid: Returning cooked meat to its raw bowl | It picks up germs. Use a clean plate.
tools: wok; spatula
see: Velvet meat; Season a wok

# Season a wok
shelf: In the pan
words: season the wok, season a wok, seasoned wok, seasoning the wok
about: Bake a thin layer of oil onto a carbon steel or cast iron wok.
why: The hardened oil film protects against rust and helps food release.
use: For a new wok, or after scrubbing or rust has stripped the surface.
1. Scrub off the factory coating with hot soapy water and dry over heat.
2. Open a window, then heat over high heat, tilting, until the steel darkens.
3. Wipe on a very thin film of high-heat oil with folded paper held in tongs.
4. Heat until it stops smoking, cool a little, and repeat 2 or 3 times.
done: The surface is dark, smooth and satiny, not sticky.
avoid: Thick oil layer | It turns tacky. Wipe until it looks almost dry.
avoid: Doing this to a nonstick wok | The coating is damaged and can give off fumes. Only season bare metal.
tools: wok; tongs
see: Stir-fry

# Deglaze
shelf: In the pan
words: deglaze, deglazes, deglazed, deglazing
about: Pour a little liquid into a hot pan to loosen the browned bits and turn them into sauce.
why: The brown film left by searing holds much of the taste of the meat. Liquid dissolves it quickly.
use: After searing meat, mushrooms or onions, before making a sauce or adding stock.
1. Lift out the meat and pour off all but 1 tbsp of fat.
2. Put the pan back over medium-high heat and pour in 100 to 150 ml of wine, stock or water.
3. Scrape the bottom with a wooden spoon while it bubbles.
done: The bottom of the pan looks clean and the liquid is brown and reduced by half.
avoid: The film is black, not brown | It will taste bitter. Wipe the pan and start the sauce with butter and stock.
avoid: Pouring spirits from the bottle over a flame | The fire can run back into it. Take the pan off the heat and pour from a cup.
planb: No wine | Use stock with 1 tsp vinegar or lemon juice.
tools: frying; spatula
see: Sear; Reduce

# Reduce
shelf: Sauces and binding
words: reduce by, reduced by, reduce the sauce, reduce the stock, reduce the liquid, reduction
about: Boil or simmer a liquid so water evaporates and it thickens.
why: Less water means stronger flavour and more body.
use: For pan sauces, stocks, syrups and tomato sauce.
1. Use a wide pan so steam escapes quickly.
2. Bring the liquid to a lively simmer, uncovered.
3. Stir now and then, more often as it thickens.
4. Check the level against the start, and stop when reduced by a third or half as needed.
done: It coats the back of a spoon and a finger drawn through leaves a clear line.
avoid: Salting at the start | It becomes too salty. Season at the end.
avoid: Reducing too far | It turns sticky or harsh. Whisk in a splash of water or stock.
tools: frying; saucepan
see: Deglaze; Mount with butter

# Caramelize onions
shelf: In the pan
words: caramelize the onions, caramelized onions, caramelizing onions, caramelise the onions, caramelised onions, caramelising onions
about: Cook sliced onions slowly until soft, deep brown and sweet.
why: Long gentle heat drives off water, then browns the natural sugars into rich flavour.
use: For onion soup, tarts, burgers and sauces.
1. Slice 1 kg onions about 3 mm thick.
2. Melt 2 tbsp butter with 1 tbsp oil in a wide heavy pan, add the onions and 1 tsp salt.
3. Cook covered over medium heat for 10 minutes until soft.
4. Uncover, lower the heat and cook 35 to 50 minutes, stirring every few minutes.
5. When a brown film forms, add a splash of water and scrape it in.
done: The onions are jammy, mahogany brown and sweet, and have shrunk to about a quarter.
avoid: Rushing on high heat | They scorch and stay hard. Turn it down and give them time.
planb: Little time today | Make them ahead and keep 4 days in the fridge, or freeze.
tools: frying; dutch; spatula
see: Sweat; Deglaze

# Glaze
shelf: In the oven
words: glaze, glazes, glazed, glazing
about: Coat food with a sweet or sticky liquid that sets to a shine.
why: The glaze adds flavour, colour and gloss where you first taste it.
use: For ham, ribs, salmon, carrots, buns and cakes.
1. Simmer the glaze ingredients until syrupy enough to coat a spoon.
2. Cook the food until nearly done.
3. Brush on a thin coat and return to 200 °C for 5 minutes.
4. Repeat 2 or 3 times.
done: The surface is shiny, tacky and deeper in colour.
avoid: Glazing too early | The sugar burns. Add it in the last 15 to 20 minutes.
avoid: Touching hot sugary glaze | It sticks and burns badly. Use a brush.
tools: saucepan; sheet; Pastry brush
see: Baste; Reduce

# Baste
shelf: In the pan
words: baste, bastes, basted, basting
about: Spoon hot fat or juices over food while it cooks.
why: It heats the top gently, adds flavour and helps the surface brown evenly.
use: For steaks, chops, fish, fried eggs and roasts.
1. When the first side is browned, turn the food and add 30 g butter, garlic and herbs.
2. Lower to medium heat so the butter foams without burning.
3. Tilt the pan towards you and spoon the butter over the top again and again for 1 to 2 minutes.
4. In the oven, spoon pan juices over a roast every 20 to 30 minutes, closing the door meanwhile.
done: The top is glossy and evenly coloured and the butter smells nutty.
avoid: Black butter | It tastes burnt. Lower the heat or pour it off and add fresh.
avoid: Splashing hot fat | It burns. Tilt gently and use a long spoon.
tools: frying; Large spoon
see: Sear; Brown butter

# Flambé
shelf: In the pan
words: flambé, flambés, flambéed, flambéing, flambe, flambeed, flambeing
about: Set alcohol in a pan alight and let it burn off.
why: The flames burn off some alcohol and give a slightly toasted flavour, with some drama.
use: For pan sauces with brandy, and desserts such as crêpes or bananas.
1. Switch off the extractor fan, clear the space above and keep a metal lid at hand.
2. Measure 30 to 60 ml spirit of about 40 percent into a cup. Never pour from the bottle.
3. Take the pan off the heat and add the spirit.
4. Light it at once with a long match held at arm's length.
5. Let the flames die, shaking gently, then return to the heat.
done: The flames are out and the sharp smell of alcohol has softened.
avoid: Flames too high | Slide the lid over the pan. Never use water.
avoid: Stronger spirits | They flare dangerously. Stay near 40 percent.
planb: Open flame not safe here | Simmer the spirit in the sauce for 2 minutes instead.
tools: frying; Long matches
see: Deglaze

# Render fat
shelf: In the pan
words: render, renders, rendered, rendering
about: Heat fatty food gently until the fat melts out.
why: Slow heat frees the fat for cooking and leaves skin or pieces crisp.
use: For bacon, pancetta, duck breast and pork or poultry trimmings.
1. Cut into small pieces, or score the skin of a duck breast.
2. Start in a cold pan, fat side down.
3. Cook over medium-low heat for 8 to 20 minutes, turning or stirring now and then.
4. Pour off the clear fat carefully as it collects.
done: Much fat has pooled and the pieces or skin are golden and crisp.
avoid: Hot pan from the start | The outside sears and traps the fat. Begin cold.
avoid: Pouring hot fat into plastic or the sink | It melts or clogs. Use a heatproof bowl.
tools: frying; spatula
see: Score; Confit

# Brown butter
shelf: In the pan
words: brown butter, browned butter, brown the butter, beurre noisette
about: Melt butter and cook it until the milk solids turn golden brown.
why: The toasted solids give a deep, nutty flavour.
use: For fish, pasta, vegetables and baking.
1. Put 100 g butter in a light-coloured pan over medium heat.
2. Let it melt and foam, swirling often, for 4 to 6 minutes.
3. Watch the bottom: when the specks turn hazelnut brown, pour into a bowl at once, scraping all of it.
done: It smells nutty, the foam has settled and the specks are brown.
avoid: Specks turning black | It is burnt and bitter. Start again.
avoid: Adding lemon carelessly | Hot butter spits. Stand back and add it a little at a time.
planb: Recipe needs solid butter | Chill the brown butter and add back about 1 tbsp water lost in cooking.
tools: saucepan; frying
see: Baste

# Pan-roast
shelf: In the oven
words: pan-roast, pan-roasts, pan-roasted, pan-roasting, pan roast, pan roasted
about: Brown food in a pan on the stove, then finish it in the oven.
why: The pan gives a crust and the oven cooks the middle gently and evenly.
use: For thick chops, chicken pieces, fish fillets and steaks.
1. Heat the oven to 200 °C.
2. Brown the food in an ovenproof pan with a little oil over medium-high heat for 2 to 4 minutes.
3. Turn it and move the pan into the oven.
4. Cook 5 to 25 minutes, depending on thickness, checking with a thermometer.
5. Rest meat for 5 minutes before serving.
done: The crust is brown and the centre has reached your target, 74 °C for chicken.
avoid: Grabbing the hot handle | It burns badly. Drape a dry cloth over it as soon as it leaves the oven.
avoid: Plastic or wooden handle in the oven | It melts or chars. Move the food to a tray.
tools: frying; sheet; thermo
see: Sear; Rest meat

# Shallow-fry
shelf: In hot oil
words: shallow-fry, shallow-fries, shallow-fried, shallow-frying, shallow fry, shallow fried
about: Fry in oil that comes about halfway up the food.
why: It crisps coatings evenly with much less oil than deep-frying.
use: For breaded cutlets, fritters, croquettes and fish cakes.
1. Pour 1 to 2 cm oil into a deep, heavy pan, no more than a third full.
2. Heat to 170 to 180 °C.
3. Lower the food in away from you, leaving room between pieces.
4. Fry 2 to 4 minutes per side, turning once.
5. Drain on a rack and salt at once.
done: Both sides are crisp and golden and the centre is cooked, 74 °C for poultry and mince.
avoid: Oil too cool | The coating soaks up fat. Wait for the heat to recover between batches.
avoid: Oil catching fire | Cover with a lid and turn off the heat. Never use water.
tools: frying; tongs; thermo
see: Check oil heat; Bread (flour, egg, crumbs)

# Deep-fry
shelf: In hot oil
words: deep-fry, deep-fries, deep-fried, deep-frying, deep fry, deep fried, deep frying
about: Cook food fully submerged in hot oil.
why: Surrounding heat makes a crisp shell quickly while the inside steams and stays moist.
use: For chips, battered fish, doughnuts and fried chicken.
1. Fill a deep, heavy pot no more than a third full of oil and keep a lid beside it.
2. Heat to 160 to 190 °C, checking with a thermometer.
3. Dry the food and lower it in gently, a small batch at a time.
4. Turn and separate pieces until golden.
5. Lift onto a rack, salt, and let the oil return to heat.
done: The food is golden and crisp, the bubbling has calmed and chicken reads 74 °C.
avoid: Water or ice on the food | The oil erupts. Dry it well.
avoid: Fire | Put the lid on and turn off the heat. Never use water and do not carry the pot.
tools: deep; slotted; thermo
see: Check oil heat; Double-fry

# Double-fry
shelf: In hot oil
words: double-fry, double-fried, double-frying, double fry, fry twice, twice-fried
about: Fry once at moderate heat, rest, then fry again hotter.
why: The first fry cooks the inside and the rest lets moisture escape, so the second gives lasting crunch.
use: For chips, Korean fried chicken and crisp pork.
1. Heat oil in a deep pot, no more than a third full, to 150 to 160 °C.
2. Fry in batches until cooked but pale, about 6 to 8 minutes.
3. Drain on a rack for at least 10 minutes. Chicken should already read 74 °C.
4. Raise the oil to 180 to 190 °C.
5. Fry again for 2 to 4 minutes until deep golden.
done: The shell is hard, dry and crackles when tapped.
avoid: Skipping the rest | The crust softens quickly. Give it time.
avoid: Chicken left out for long between fries | Germs grow. Refrigerate it if the wait passes 30 minutes.
tools: deep; slotted; thermo
see: Deep-fry; Check oil heat

# Check oil heat
shelf: In hot oil
words: oil temperature, heat the oil to, test the oil
about: Make sure frying oil has the right temperature before the food goes in.
why: Cool oil makes food greasy. Overheated oil burns the outside and can catch fire.
use: Before and during any shallow or deep frying.
1. Clip a frying thermometer to the pot, with the tip in the oil and off the bottom.
2. Heat over medium heat and aim for 160 to 190 °C, as the recipe says.
3. Without one, drop in a small cube of bread: browning in about 60 seconds means roughly 180 °C.
4. Check again between batches and adjust the heat.
done: The thermometer holds steady and food sizzles briskly as soon as it enters.
avoid: Smoking oil | It is far too hot. Turn off the heat, keep a lid ready and let it cool.
avoid: Testing with water | It spits violently. Use bread or a dry wooden chopstick.
tools: thermo; deep
see: Deep-fry; Shallow-fry

# Boil
shelf: In water and steam
words: boil, boils, boiled, boiling, rolling boil
about: Cook in water bubbling hard at about 100 °C.
why: Fierce heat and movement cook food fast, keep pieces apart and drive off water to concentrate a liquid.
use: For pasta, eggs, potatoes and green vegetables, or to reduce a liquid quickly.
1. Fill a large pot no more than two thirds full and cover it to bring the water to the boil faster.
2. Add about 10 g of salt per litre once it bubbles, unless you are cooking eggs.
3. Add the food in batches small enough that the bubbling returns within a minute or two.
4. Keep the heat high, stir once or twice, and start timing when the water boils again.
done: Large bubbles break all over the surface and do not stop when you stir.
avoid: The pot boils over | Starchy foam has risen. Lower the heat a little, stir, and use a bigger pot next time.
avoid: Boiling tender meat or fish | It turns tough or breaks apart. Lower the heat to a simmer or a poach.
tools: pot; colander
see: Simmer; Blanch; Parboil

# Blanch
shelf: In water and steam
words: blanch, blanches, blanched, blanching
about: Dip food briefly in boiling water to set its colour, soften it slightly or loosen its skin.
why: A short burst of heat stops the enzymes that dull vegetables, keeps them bright and takes away raw harshness.
use: Before freezing vegetables, serving them crisp-tender, or slipping the skins off almonds and peaches.
1. Bring at least 3 litres of well salted water to a rolling boil and set a bowl of ice water beside it.
2. Drop in no more than 500 g of vegetables at a time so the water keeps boiling.
3. Cook for 30 seconds to 3 minutes, depending on size, until the colour turns vivid.
4. Lift out with a slotted spoon and plunge straight into the ice water.
done: The colour is bright and a knife tip meets slight resistance.
avoid: Too much food at once | The water stops boiling and the vegetables turn drab. Work in smaller batches.
tools: pot; slotted; bowl
see: Shock in ice water; Parboil; Peel tomatoes

# Shock in ice water
shelf: In water and steam
words: shock in ice water, shocked in ice water, shocking in ice water, ice bath, iced water
about: Plunge hot food into ice water to stop the cooking at once.
why: Food keeps cooking from its own heat. Sudden cold holds the texture and bright colour where you want them.
use: After blanching vegetables, boiling eggs or cooking noodles that will be served cold.
1. Fill a large bowl half with ice and top up with cold water before you start cooking.
2. Move the food from the pot straight into the bowl with a slotted spoon.
3. Stir for 1 to 3 minutes and add more ice if it has all melted.
4. Drain as soon as the food is cold to the centre, then pat it dry.
done: A thick piece cut or bitten through feels cold in the middle.
avoid: Leaving food in the water | It soaks and loses taste. Drain it as soon as it is cold.
planb: No ice | Use the coldest tap water and change it two or three times.
tools: bowl; slotted
see: Blanch; Cool safely

# Parboil
shelf: In water and steam
words: parboil, parboils, parboiled, parboiling, par-boil, par-boiled
about: Boil food until only partly cooked, to finish it another way.
why: It gives dense food a head start, so the inside is soft by the time the outside has browned.
use: Before roasting potatoes, or grilling and frying dense vegetables.
1. Cut the food into even pieces, about 4 cm for potatoes.
2. Put potatoes and other roots in cold salted water, then bring it to the boil.
3. Simmer for 5 to 8 minutes, until a knife enters the outer 1 cm easily but meets a firm centre.
4. Drain and leave in the colander for 5 minutes to steam dry.
done: The edges look slightly fuzzy and the centre is still firm.
avoid: Cooked all the way through | The pieces collapse later. Check early, and if they are soft, handle gently and roast without turning often.
tools: pot; colander
see: Boil; Roast; Blanch

# Simmer
shelf: In water and steam
words: simmer, simmers, simmered, simmering
about: Cook in liquid just below the boil, with small bubbles rising steadily.
why: Gentle heat, about 85 to 95 °C, softens food and blends flavours without breaking it up or scorching the bottom.
use: For sauces, soups, stocks, grains and tough cuts in liquid.
1. Bring the liquid to the boil over medium-high heat.
2. Turn the heat down to low until only small bubbles break the surface.
3. Set the lid ajar to hold the heat while letting some steam out, or leave it off to reduce.
4. Stir every 10 minutes, scraping the bottom, and adjust the heat to keep the same gentle movement.
done: Small bubbles break here and there, mostly near the edge, and the surface shivers.
avoid: It creeps back to a boil | Meat toughens and sauces catch. Lower the heat or move the pot half off the burner.
tools: saucepan; spatula
see: Boil; Poach; Reduce

# Poach
shelf: In water and steam
words: poach, poaches, poached, poaching
about: Cook gently in liquid held well below the boil.
why: Still, mild heat keeps delicate proteins tender and moist, and the liquid can add its own flavour.
use: For eggs, fish, chicken breast and fruit.
1. Heat salted water, stock or syrup to 70 to 80 °C, with tiny bubbles on the bottom of the pan.
2. Lower the food in gently so that it is covered by at least 2 cm of liquid.
3. Hold the heat steady: allow 3 to 4 minutes for an egg, about 10 for a 3 cm fish fillet.
4. Check chicken with a thermometer, 74 °C in the thickest part, usually after 15 to 25 minutes.
5. Lift out with a slotted spoon and drain.
done: Fish is opaque and flakes, egg whites are set around a runny yolk, and chicken reads 74 °C.
avoid: The water boils | Food turns stringy or ragged. Take the pan off the heat until the bubbling stops.
tools: saucepan; slotted; thermo
see: Simmer; Test doneness

# Steam
shelf: In water and steam
words: steamed, steam the, steam for, steam until, steaming the
about: Cook food in the vapour above boiling water, under a lid.
why: The food never sits in water, so it keeps its taste, colour and shape, and needs no fat.
use: For vegetables, fish, dumplings, buns and delicate puddings.
1. Pour 3 to 5 cm of water into a pot and bring it to the boil.
2. Spread the food in one layer in the basket, leaving gaps for the vapour, and line it with paper for dumplings.
3. Set the basket above the water without touching it and close the lid tightly.
4. Cook over medium-high heat, for example 5 minutes for broccoli florets or 8 for a fish fillet.
5. Lift the lid away from you, since the steam scalds.
done: A knife slides into vegetables, fish turns opaque, and dumpling skins look glossy.
avoid: The pot runs dry | The base scorches. Top up with boiling water during long steaming.
planb: No steamer | Stand a heatproof plate on a small upturned bowl inside a lidded pot.
tools: steamer; pot
see: Cook in paper; Pleat dumplings

# Braise
shelf: In water and steam
words: braise, braises, braised, braising
about: Brown food, then cook it slowly, partly covered in liquid, under a lid.
why: Long, moist heat turns tough connective tissue into gelatine, giving tender meat and a rich sauce.
use: For shin, shoulder, cheeks, thighs and firm vegetables such as fennel or leeks.
1. Salt the meat, then brown it well in 2 tbsp of oil over medium-high heat and set it aside.
2. Soften onions and carrots in the same pan for 8 minutes, then deglaze with wine or stock.
3. Return the meat and add liquid to come halfway up its sides.
4. Cover and cook in the oven at 150 to 160 °C for 2 to 4 hours, turning once.
5. Skim the fat and reduce the sauce if it is thin.
done: A fork goes in and twists with no resistance.
avoid: The meat is still tough | It needs more time, not more heat. Cover and cook for another 30 minutes.
avoid: The meat is dry and stringy | The liquid boiled. Keep it at a bare simmer and serve the meat in its sauce.
tools: dutch; tongs
see: Sear; Stew; Deglaze

# Stew
shelf: In water and steam
words: stewed, stewing, stew the, stew gently
about: Cook small pieces slowly, fully covered in liquid, until tender.
why: Cutting food small and submerging it spreads flavour through the liquid, which thickens into its own sauce.
use: For cubed meat, pulses, mixed vegetables and fruit.
1. Cut meat into 4 cm cubes and brown it in batches over medium-high heat.
2. Cook onions and spices in the same pot for 5 to 10 minutes.
3. Return the meat and add liquid to cover by about 1 cm.
4. Simmer gently with the lid ajar for 1.5 to 3 hours, stirring now and then.
5. Add quick vegetables for the last 30 minutes, then season.
done: The meat breaks under a spoon and the liquid lightly coats it.
avoid: Thin, watery liquid | Take off the lid and simmer for 20 minutes, or mash a few potato pieces into it.
tools: dutch; spatula
see: Braise; Simmer; Skim

# Confit
shelf: In the oven
words: confit, confits, confited, confiting
about: Cook slowly, submerged in fat, at low temperature.
why: Fat carries gentle, even heat that leaves meat silky and vegetables sweet without drying them out.
use: For duck legs, garlic, shallots, tomatoes and firm fish.
1. Salt duck legs with about 15 g of salt per kg and chill them overnight, then wipe them dry.
2. Pack the food snugly in a deep dish and cover completely with melted fat or oil.
3. Cook at 120 to 140 °C until tender, about 3 hours for duck and 45 minutes for garlic.
4. Cool within 2 hours, then store below 5 °C, keeping the food under the fat.
done: Duck meat pulls from the bone easily and garlic squashes like butter.
avoid: Garlic in oil left at room temperature | It can grow the bacteria that cause botulism. Refrigerate at once and use within 4 days.
avoid: The fat bubbles hard | The food fries and toughens. Lower the oven by 20 °C.
tools: dish; thermo
see: Render fat; Dry-salt; Cool safely

# Cook in a water bath
shelf: In water and steam
words: sous vide, sous-vide, immersion circulator
about: Cook sealed food in water held at an exact temperature.
why: The food can never get hotter than the water, so it is done evenly from edge to centre.
use: For steaks, pork loin, chicken, eggs and fish where exact doneness matters.
1. Set the circulator: for example 55 °C for medium-rare steak or 74 °C for chicken.
2. Season the food and seal it in a food-safe bag in a single layer with the air pressed out.
3. Submerge the bag fully and cook a 3 cm steak or chicken breast for 1.5 hours.
4. Dry the surface well and sear in a very hot pan for 45 to 60 seconds a side.
5. If not serving at once, chill the sealed bag in ice water and refrigerate below 5 °C.
done: The food has one even colour throughout and feels as firm as you chose.
avoid: The bag floats | Parts stay undercooked. Weigh it down with a plate or a clip.
avoid: Long hours below 55 °C | Bacteria can multiply. Keep such cooking under 2 hours and serve at once.
tools: pot; Circulator; thermo
see: Sear; Reverse-sear; Cool safely

# Cook rice by absorption
shelf: In water and steam
words: absorption method, by absorption
about: Cook rice in a measured amount of water that it soaks up completely.
why: No water is poured away, so the grains keep their aroma and come out tender and separate.
use: For long-grain, basmati and jasmine rice.
1. Rinse 200 g of white rice until the water runs nearly clear, then drain well.
2. Put it in a heavy pan with 300 ml of water and 3 g of salt.
3. Bring to the boil, stir once, cover tightly and turn the heat to the lowest setting.
4. Cook for 12 minutes without lifting the lid.
5. Take off the heat, leave covered for 10 minutes, then fluff with a fork.
done: The water is gone, small holes dot the surface and the grains are tender.
avoid: Lifting the lid | Steam escapes and the top stays hard. Add 2 tbsp of water, cover and cook 5 minutes more.
avoid: Cooked rice left warm | Spores can make you ill. Chill leftovers within 1 hour and eat within a day.
tools: saucepan
see: Rinse rice; Cool safely

# Cook pasta al dente
shelf: In water and steam
words: al dente
about: Cook pasta until tender with a slight firmness at the centre.
why: Firm pasta holds its shape and keeps absorbing sauce in the pan without turning soft.
use: For dried or fresh pasta, especially when it will finish in a sauce.
1. Boil 3 litres of water with 30 g of salt for 300 g of pasta.
2. Add the pasta and stir for the first minute so it does not stick.
3. Start tasting 2 minutes before the time on the packet.
4. Keep a cup of the cooking water, then drain.
5. Toss in the sauce over the heat for 1 minute, loosening it with the saved water.
done: A bitten piece is springy, with a thin pale dot in the middle.
avoid: Rinsing the drained pasta | The starch that binds the sauce washes off. Rinse only for cold dishes.
tools: pot; colander
see: Boil; Emulsify

# Cook beans from dry
shelf: In water and steam
words: dried beans, from dried, cook the beans from dry
about: Soak dried beans and simmer them until creamy inside.
why: Beans cooked from dry have better texture and taste, and you control the salt and flavourings.
use: For chickpeas and kidney, white or black beans, planned a day ahead.
1. Cover 250 g of beans with 1 litre of water and 10 g of salt and soak for 8 to 12 hours.
2. Drain, put in a pot and cover with fresh water by 5 cm.
3. Boil hard for 10 minutes to destroy the natural toxin in kidney and some other beans.
4. Turn down to a gentle simmer and cook for 45 minutes to 2 hours, topping up with hot water.
5. Season, then leave them to cool a little in their liquid.
done: A bean crushes smoothly between tongue and palate, with no chalky centre.
avoid: Acid added too early | Tomato or vinegar keeps skins hard. Add it once the beans are soft.
avoid: Kidney beans cooked only on low heat | They can cause sickness. Always boil them hard first.
planb: No time to soak | Boil for 10 minutes, cover off the heat for 1 hour, then drain and simmer.
tools: pot; colander
see: Soak; Simmer; Pressure-cook

# Pressure-cook
shelf: In water and steam
words: pressure-cook, pressure-cooks, pressure-cooked, pressure-cooking, pressure cooker
about: Cook in a sealed pot where trapped steam raises the temperature to about 120 °C.
why: The higher heat softens tough meat, beans and stock bones in a third of the usual time.
use: For stocks, pulses, tough cuts and whole grains.
1. Add at least 250 ml of liquid and fill no more than two thirds, or half for beans and grains.
2. Check that the valve and seal are clean, then lock the lid.
3. Heat until the pressure indicator rises, lower the heat to hold it, and start timing.
4. Cook, for example, 40 minutes for beef cubes or 20 for soaked chickpeas.
5. Let the pressure fall by itself for 15 minutes before opening.
done: The indicator has dropped, the lid turns freely and the food yields to a fork.
avoid: Forcing the lid | Scalding contents can burst out. Wait until the pressure has fully gone.
avoid: Food still firm | Lock the lid again and cook for 5 to 10 minutes more.
tools: Pressure cooker
see: Cook beans from dry; Make a clear stock; Braise

# Skim
shelf: In water and steam
words: skim off, skim the, skim any, skimming off, skimming the
about: Remove foam or fat from the surface of a simmering liquid.
why: Foam and fat churned back in make stocks and sauces cloudy, greasy and dull.
use: While making stock, soup, stew, jam or clarified butter.
1. Bring the liquid to a gentle simmer and let the foam gather.
2. Pull the pot half off the burner so that scum collects on the cooler side.
3. Slide a ladle or wide spoon just under the surface and lift the layer away.
4. Repeat every 15 to 30 minutes for the first hour.
done: The surface is mostly clear, with only a few small beads of fat.
avoid: Stirring before skimming | The scum mixes back in. Let it settle for 2 minutes and try again.
planb: Time to chill it | Refrigerate overnight and lift off the solid fat.
tools: Ladle; pot
see: Make a clear stock; Simmer

# Make a clear stock
shelf: In water and steam
words: clear stock, homemade stock, make the stock
about: Draw flavour and body from bones and vegetables into water, gently enough to stay clear.
why: A barely moving pot leaves fat and particles at the top or bottom instead of clouding the liquid.
use: As the base for soups, sauces, risotto and braises.
1. Rinse 1.5 kg of chicken bones and cover them with 3 litres of cold water.
2. Bring slowly to a simmer over medium heat and skim off the foam.
3. Add 300 g of onion, carrot and celery with a few peppercorns and herbs.
4. Cook uncovered at about 90 °C for 3 to 4 hours, without stirring.
5. Ladle through a fine sieve, then cool quickly in ice water and refrigerate.
done: The stock is golden, you can see the ladle through it, and it sets softly when chilled.
avoid: Letting it boil | It turns cloudy and greasy. Keep the surface barely trembling.
tools: pot; sieve
see: Skim; Strain; Cool safely

# Make a white emulsified broth
shelf: In water and steam
words: white broth, milky broth, emulsified broth, paitan, tonkotsu
about: Boil bones hard so that fat and gelatine blend into an opaque, creamy broth.
why: Vigorous boiling breaks fat into tiny drops that dissolved gelatine holds in the liquid, giving a rich body.
use: For ramen and noodle soups that need a thick, rounded broth.
1. Cover 2 kg of pork trotters and bones or chicken wings and feet with water, boil 10 minutes and drain.
2. Scrub off the scum and return the bones to a clean pot with 3 litres of water.
3. Boil briskly, partly covered, for 4 to 6 hours for pork or 3 for chicken.
4. Stir and break up soft bones every 30 minutes, topping up with boiling water.
5. Strain, season each bowl, and chill what is left quickly.
done: The broth is ivory, opaque and makes your lips slightly sticky.
avoid: Gentle simmering | The broth stays thin and clear. Raise the heat until it bubbles strongly.
avoid: The bottom catches | It tastes burnt. Pour into a clean pot without scraping.
tools: pot; sieve
see: Make a clear stock; Blanch; Emulsify

# Roast
shelf: In the oven
words: roast for, roast until, roasting for, roast in the oven, oven-roast, oven-roasted
about: Cook in the dry heat of an oven, uncovered, until browned outside and tender within.
why: Dry, high heat browns the surface and builds deep flavour while the inside cooks more gently.
use: For joints, whole birds, large fish and vegetables.
1. Heat the oven to 200 to 220 °C for vegetables, or 160 to 190 °C for large joints.
2. Dry the food, coat it lightly in oil and salt it.
3. Spread it with space around each piece, on a rack for meat.
4. Turn vegetables halfway, and test meat with a thermometer: 74 °C for poultry and rolled or minced meat.
5. Rest meat before carving.
done: The outside is deep golden and the centre has reached its temperature.
avoid: A crowded tray | Food steams and stays pale. Use two trays.
avoid: Dark outside, raw inside | Lower the oven by 20 °C, cover loosely with foil and continue.
tools: roasting; thermo
see: Rest meat; Reverse-sear; Test doneness

# Bake
shelf: In the oven
words: bake, bakes, baked
about: Cook in the enclosed, even heat of an oven.
why: Steady surrounding heat raises doughs, sets batters and browns crusts in a predictable way.
use: For bread, cakes, pastry, gratins and custards.
1. Heat the oven fully, for at least 15 minutes, for example to 180 °C for a sponge cake.
2. Prepare the tin and put the mixture in without delay.
3. Set it on the middle shelf, or low for a crisp base.
4. Keep the door shut for the first two thirds of the time.
5. Test, then cool on a rack as the recipe directs.
done: A cake springs back and a skewer comes out clean; bread sounds hollow when tapped underneath.
avoid: Trusting the dial | Many ovens are off by 20 °C. Check with an oven thermometer and adjust.
planb: Fan oven | Set it about 20 °C lower and start checking early.
tools: sheet; dish
see: Bake blind; Test doneness

# Bake blind
shelf: In the oven
words: bake blind, bakes blind, baked blind, baking blind, blind bake, blind-bake, blind-baked, blind baking
about: Bake a pastry case before filling it.
why: A wet filling stops raw pastry from cooking through, so the base is given a head start.
use: For tarts, quiches and pies with liquid or unbaked fillings.
1. Line the tin with pastry, prick the base and chill for 30 minutes.
2. Cover with baking paper and fill to the rim with dried beans or baking weights.
3. Bake at 190 °C for 15 to 20 minutes, until the edge is set.
4. Lift out the paper and weights and bake for 5 to 10 minutes more.
done: The base looks dry and sandy and is pale golden.
avoid: The sides slump | The weights were too few or the pastry warm. Fill right to the top and chill well.
avoid: A crack in the base | The filling will leak. Brush it with beaten egg and bake for 2 minutes.
planb: No baking weights | Use raw rice or dry sugar on the paper.
tools: sheet; Tart tin
see: Rub butter into flour; Roll out dough; Bake

# Broil
shelf: In the oven
words: broil, broils, broiled, broiling, under the grill, broiler
about: Cook close under the fierce top heat of an oven.
why: Strong radiant heat browns the surface in minutes before the inside has time to overcook.
use: For thin chops, fish fillets, vegetables and browning the tops of dishes.
1. Heat the top element on high for 5 to 10 minutes.
2. Set the shelf so the food sits 8 to 15 cm below the element.
3. Dry the food, oil it lightly and lay it on a metal tray.
4. Cook for 3 to 6 minutes a side, watching all the time.
done: The top is blistered and browned and the centre is cooked through.
avoid: Walking away | It burns within a minute. Stay at the oven and turn the tray if one side colours first.
avoid: Glass or paper close to the element | Glass can shatter and paper catches fire. Use a metal tray.
tools: sheet; tongs
see: Gratinate; Grill

# Gratinate
shelf: In the oven
words: gratinate, gratinates, gratinated, gratinating, au gratin
about: Brown the top of a dish into a crisp, golden crust.
why: A thin layer of cheese, crumbs or cream browns under high heat, adding crunch and toasted flavour.
use: To finish baked pasta, potato dishes, onion soup and vegetables.
1. Make sure the dish is already hot and cooked through.
2. Scatter a thin, even layer of grated cheese or breadcrumbs tossed with melted butter.
3. Place 10 to 15 cm under a hot grill, or in a 220 °C oven.
4. Heat for 2 to 5 minutes under the grill or 10 to 15 in the oven, turning the dish once.
done: The top is golden with darker spots and the edges bubble.
avoid: A thick layer of cheese | It turns leathery and oily. Use less and mix it with crumbs.
tools: dish
see: Broil; Bake

# Rest meat
shelf: Serving and judging
words: rest the meat, rest the steak, rest the roast, let the meat rest, let the steak rest, resting the meat
about: Leave cooked meat to stand before cutting it.
why: Heat evens out and the juices thicken slightly, so less runs onto the board when you slice.
use: After roasting, grilling or searing, before carving.
1. Move the meat to a warm plate or a board with a groove.
2. Cover loosely with foil, without wrapping it tightly.
3. Wait 5 minutes for a steak, 15 to 30 minutes for a large joint.
4. Carve across the grain and pour the collected juices over the slices or into the sauce.
done: The surface has stopped steaming hard and the meat feels relaxed and springy.
avoid: Overcooked after resting | The centre rises 3 to 8 °C as it stands. Take meat out that much early, but see that poultry finishes at 74 °C.
tools: board; carving
see: Slice against the grain; Test doneness; Roast

# Reverse-sear
shelf: In the oven
words: reverse-sear, reverse-sears, reverse-seared, reverse-searing, reverse sear
about: Warm thick meat gently first, then brown it fiercely at the end.
why: Slow heat cooks the meat evenly, and its dried surface then browns very fast.
use: For steaks and chops at least 4 cm thick, or a rib joint.
1. Salt the meat and, if you can, chill it uncovered on a rack for a few hours.
2. Put it in a 110 to 120 °C oven with a thermometer in the centre.
3. Take it out at 50 °C for medium-rare beef, after about 40 to 60 minutes.
4. Heat 1 tbsp of oil until it just smokes and sear 60 seconds a side, including the edges.
5. Rest for 5 minutes and slice.
done: A dark crust surrounds an evenly pink interior.
avoid: Using a thin cut | It overcooks during the sear. Sear thin steaks only, in a very hot pan.
tools: sheet; thermo; frying
see: Sear; Rest meat

# Cook in paper
shelf: In the oven
words: en papillote, papillote, paper parcel, paper parcels
about: Bake food sealed in a parcel so that it steams in its own juices.
why: The closed parcel traps moisture and aroma, giving tender results with little fat.
use: For fish fillets, chicken strips and young vegetables.
1. Cut a 40 cm sheet of baking paper for each portion and heat the oven to 200 °C.
2. Place thinly sliced vegetables in the middle, then the fish, salt, herbs and 1 tbsp of wine.
3. Fold the paper over and crimp the edges tightly all round.
4. Bake on a tray for 12 to 15 minutes for a 3 cm fillet.
5. Open at the table, keeping your face away from the steam.
done: The parcel is puffed and browned and the fish inside flakes.
avoid: Vegetables still hard | They were cut too thick. Slice them 3 mm thin or cook them a little first.
planb: No baking paper | Use foil, with a little oil inside.
tools: sheet
see: Steam; Julienne

# Grill
shelf: Over fire
words: grilled, grilling, grill over, on the grill, barbecue, barbecued, barbecuing
about: Cook on a grate directly over hot coals or gas flames.
why: Intense heat and dripping juices give a charred crust and a smoky taste.
use: For steaks, chops, skewers, sausages, fish and firm vegetables.
1. Heat the grill for 15 to 20 minutes with the lid down, or until coals are covered in pale ash.
2. Brush the grate clean and wipe it with an oiled cloth held in tongs.
3. Dry and season the food, then lay it down and leave it for 2 to 4 minutes.
4. Turn when it lifts freely, and cook poultry, mince and sausages to 74 °C.
done: The food has dark grill marks and has reached the temperature you want.
avoid: Flare-ups | Fat catches and blackens the food. Move it to a cooler part and close the lid; never use water.
avoid: Raw meat plate used again | Cooked food picks up bacteria. Use a clean plate.
tools: grill; tongs; thermo
see: Two-zone fire; Marinate; Rest meat

# Two-zone fire
shelf: Over fire
words: two-zone fire, two-zone, indirect heat
about: Set up the grill with a hot side and a cooler side.
why: You can brown over the flames and finish gently beside them, with a safe place to escape flare-ups.
use: For thick cuts, bone-in chicken and anything that burns before it cooks.
1. With charcoal, bank all the lit coals on one half of the grill.
2. With gas, light the burners on one side only.
3. Close the lid and wait 10 minutes, aiming for about 180 to 200 °C inside.
4. Sear over the heat, then move the food to the empty side and close the lid.
5. Check with a thermometer, 74 °C for chicken.
done: One side of the grate is too hot to hold a hand above for 3 seconds, the other is far milder.
avoid: Lifting the lid often | Heat escapes and cooking drags. Open only to turn or check.
tools: grill; thermo; tongs
see: Grill; Smoke; Reverse-sear

# Smoke
shelf: Over fire
words: hot-smoke, hot-smoked, hot smoke, cold-smoke, cold-smoked, smoke for, in the smoker
about: Cook or flavour food in wood smoke at low heat.
why: Smoke adds a deep aroma and colour while slow heat softens tough meat.
use: For brisket, pork shoulder, ribs, chicken, fish and cheese.
1. Heat the smoker or a covered grill to 110 to 130 °C.
2. Add a small handful of hardwood chunks or soaked chips to the coals or smoker box.
3. Put the food on the cool side and close the lid.
4. Keep the temperature steady, adding fuel as needed, for example 5 to 8 hours for pork shoulder.
5. Check inside: about 93 °C for pulled pork, 74 °C for poultry.
done: The surface is mahogany and a probe slides into the meat with little resistance.
avoid: Thick white smoke | It tastes bitter and sooty. Open the vents and let the fire burn cleaner.
avoid: Cold smoking treated as cooking | The food stays raw. Cure fish or meat properly first and keep it chilled.
tools: smoker; thermo
see: Two-zone fire; Cure; Brine

# Char peppers
shelf: Over fire
words: char the peppers, charred peppers, roast the peppers, blacken the peppers
about: Blacken peppers over high heat, then peel off the skin.
why: Burning loosens the tough skin and makes the flesh soft, sweet and smoky.
use: For salads, sauces, dips and antipasti.
1. Set whole peppers on a gas flame, hot grill or tray under the oven grill.
2. Turn them every 3 minutes until blackened all over, about 10 to 15 minutes.
3. Put them in a bowl, cover with a plate and leave for 15 minutes.
4. Rub off the skins, then pull out the stalk and seeds.
done: The skin is black and blistered and slips off easily, and the flesh is soft.
avoid: Rinsing under the tap | The smoky juices wash away. Wipe off stubborn bits with your fingers or paper.
tools: tongs; bowl
see: Broil; Grill; Core and seed peppers

# Make a roux
shelf: Sauces and binding
words: roux
about: Cook flour in fat to make a thickener for sauces and soups.
why: Fat separates the flour grains so they thicken without lumps, and cooking removes the raw taste.
use: For white sauce, cheese sauce, gravy and gumbo.
1. Melt 30 g of butter in a saucepan over medium-low heat.
2. Stir in 30 g of flour to make a smooth paste.
3. Cook, stirring, for 2 minutes for white, 5 for golden or longer for brown.
4. Add 500 ml of liquid gradually, whisking out each addition.
5. Simmer for 5 to 10 minutes, stirring the bottom.
done: The sauce coats a spoon, and a finger drawn across leaves a clean line.
avoid: Lumps | The liquid went in too fast. Whisk hard or press the sauce through a sieve.
avoid: A dark roux splashing | It is far hotter than boiling water. Stir carefully and add liquid off the heat.
tools: saucepan; whisk
see: Thicken with starch; Brown butter

# Emulsify
shelf: Sauces and binding
words: emulsify, emulsifies, emulsified, emulsifying, emulsion
about: Blend fat and a watery liquid into one smooth, thick mixture.
why: Whisking breaks the fat into tiny drops, and egg yolk or mustard keeps them from joining again.
use: For vinaigrette, mayonnaise, hollandaise and pan sauces for pasta.
1. Have all ingredients at room temperature, about 20 °C.
2. Whisk 1 yolk, 1 tsp of mustard and 1 tbsp of lemon juice in a steady bowl.
3. Add 200 ml of oil drop by drop while whisking, until it turns thick and pale.
4. Pour the rest in a thin stream, then season.
5. Refrigerate a raw egg sauce below 5 °C and use it within a day.
done: The sauce is uniform, glossy and holds its shape, with no oil pooling.
avoid: Oil added too fast | The sauce splits. Start a fresh yolk and whisk the broken sauce into it slowly.
tools: bowl; whisk
see: Fix a split sauce; Mount with butter

# Thicken with starch
shelf: Sauces and binding
words: slurry, cornflour slurry, cornstarch slurry, thicken with cornflour, thicken with cornstarch
about: Stir starch mixed with cold liquid into a hot sauce to thicken it.
why: Starch grains swell in heat and trap liquid, giving body in seconds without extra fat.
use: At the end of stir-fries, soups, fruit sauces and gravies.
1. Mix 1 tbsp of cornflour with 1 tbsp of cold water until smooth.
2. Bring the sauce to a simmer.
3. Stir the slurry again and pour it in gradually while stirring.
4. Simmer for 1 minute, then judge the thickness before adding more.
done: The liquid turns from cloudy to glossy and coats a spoon.
avoid: Starch added dry to hot liquid | It clumps. Mix it with cold water first, and sieve out any lumps.
avoid: Long boiling afterwards | The sauce thins again. Stop after a minute or two.
planb: No cornflour | Use potato starch, with slightly less and no hard boiling.
tools: saucepan; whisk
see: Make a roux; Stir-fry

# Thicken with egg yolk
shelf: Sauces and binding
words: liaison, thicken with egg yolk, thicken with egg yolks
about: Enrich and thicken a soup or sauce with yolks and cream.
why: Yolk proteins set gently with heat, giving a velvety body and a rich taste.
use: To finish blanquette, veloute soups and lemon broths.
1. Whisk 2 yolks with 100 ml of cream in a bowl.
2. Take the pot of soup off the boil.
3. Whisk a ladle of hot liquid slowly into the yolks, then a second one.
4. Pour the mixture back into the pot, stirring.
5. Warm over low heat to 75 to 80 °C without boiling.
done: The liquid looks silky and lightly coats a spoon.
avoid: It boils | The yolks curdle into flecks. Strain, then blend briefly to smooth it.
tools: bowl; whisk; thermo
see: Temper eggs; Cook custard

# Mount with butter
shelf: Sauces and binding
words: mount with butter, mounted with butter, monter au beurre, swirl in the butter
about: Swirl cold butter into a hot sauce just before serving.
why: Cold butter melts into tiny drops that give gloss, body and a rounder taste.
use: To finish pan sauces and reductions.
1. Reduce the sauce until it is slightly syrupy.
2. Take the pan off the heat and wait for the bubbling to stop.
3. Add 30 g of cold butter in small cubes to about 150 ml of sauce.
4. Swirl or whisk until each cube vanishes, then season and serve.
done: The sauce is glossy, opaque and thick enough to coat a spoon.
avoid: Boiling after the butter goes in | The sauce turns oily. Add a splash of cold water and whisk off the heat.
tools: saucepan; whisk
see: Deglaze; Reduce; Emulsify

# Fix a split sauce
shelf: Sauces and binding
words: split sauce, sauce splits, sauce has split, broken sauce, curdled sauce
about: Bring separated fat and liquid back into a smooth sauce.
why: A split sauce still has all its ingredients. The fat only needs to be broken into small drops again.
use: When mayonnaise, hollandaise or a butter or cream sauce turns grainy or oily.
1. Take the sauce off the heat at once.
2. For mayonnaise, put a new yolk in a clean bowl and whisk the split sauce in drop by drop.
3. For hollandaise, whisk 1 tbsp of warm water in another bowl and add the sauce very slowly.
4. For butter sauce, whisk in 1 tbsp of cold water or cream.
done: The sauce turns thick, even and glossy again.
avoid: Adding the split sauce too quickly | It breaks again. Go back to drops until it thickens.
planb: Still grainy | Blend it with a hand blender for 20 seconds.
tools: bowl; whisk; blender
see: Emulsify; Mount with butter

# Puree
shelf: Preparing
words: pureed, puréed, pureeing, puréeing, puree until, purée until, puree the, purée the, blitz until smooth
about: Turn cooked or soft food into a smooth, thick mass.
why: Breaking the cells releases starch, fibre and water that bind into a creamy texture.
use: For soups, sauces, vegetable mash and fruit coulis.
1. Cook the food until very soft and keep some of the cooking liquid.
2. Fill a blender no more than half full with hot food.
3. Remove the centre cap of the lid and cover the hole with a folded cloth.
4. Blend from low to high for 1 to 2 minutes, adding liquid as needed.
5. Press through a sieve for a finer result.
done: The mixture is even and falls from a spoon in a smooth ribbon.
avoid: Hot liquid in a sealed blender | Steam can throw off the lid and scald you. Vent it and work in batches.
avoid: Blending potatoes | They turn gluey. Press them through a sieve or masher instead.
tools: blender; sieve
see: Strain

# Fold
shelf: Eggs, cream and sugar
words: fold in, folds in, folded in, folding in, gently fold, fold through
about: Combine a light, airy mixture with a heavier one without losing the air.
why: Stirring bursts bubbles. A slow turning motion keeps the volume that makes cakes and mousses light.
use: For adding egg whites, whipped cream or flour to a batter.
1. Stir a quarter of the airy mixture into the heavy one to loosen it.
2. Add the rest on top.
3. Cut down through the middle with a flexible spatula, sweep along the bottom and bring it up over the top.
4. Turn the bowl a quarter and repeat, stopping as soon as the streaks vanish.
done: The colour is even and the mixture is still puffy.
avoid: Stirring in circles | The mixture deflates and turns runny. Use the cutting motion and stop sooner.
tools: spatula; bowl
see: Beat egg whites; Whip cream

# Whip cream
shelf: Eggs, cream and sugar
words: whip the cream, whip cream, whipped cream, whipping the cream
about: Beat cold cream until it holds air and keeps a shape.
why: Chilled fat globules link around the air bubbles and build a light, stable foam.
use: For toppings, fillings, mousses and ice cream bases.
1. Use cream with at least 30 percent fat, chilled below 5 °C, and a cold bowl.
2. Add 1 tbsp of icing sugar to 250 ml of cream if wanted.
3. Whisk at medium speed until it thickens, about 2 minutes.
4. Slow down and check often, stopping at soft or firm peaks.
done: Soft peaks bend over at the tip; firm peaks stand up.
avoid: Over-whipping | It turns grainy, then to butter. Fold in a little fresh cream to smooth it.
tools: whisk; bowl
see: Fold

# Beat egg whites
shelf: Eggs, cream and sugar
words: beat the egg whites, whisk the egg whites, beaten egg whites, whisked egg whites, stiff peaks
about: Whisk whites into a firm, airy foam.
why: Whisking unfolds proteins that trap air, which expands in the oven and lifts the dish.
use: For meringues, souffles, mousses and light batters.
1. Separate cold eggs into a very clean, dry metal or glass bowl with no trace of yolk.
2. Whisk on medium until foamy, then add a pinch of cream of tartar.
3. Raise the speed and whisk to soft peaks.
4. Add sugar, if used, 1 tbsp at a time and whisk until glossy.
done: Peaks stand straight and the foam stays put when the bowl is tilted.
avoid: Yolk or grease in the bowl | The whites will not rise. Start again with a clean bowl.
avoid: Dry, clumpy foam | It is over-beaten. Whisk in one fresh white briefly.
tools: whisk; bowl
see: Fold

# Temper eggs
shelf: Eggs, cream and sugar
words: temper the eggs, temper the yolks, tempered eggs, tempering the eggs
about: Warm eggs gradually with hot liquid before cooking them together.
why: A slow rise in temperature stops the eggs from scrambling.
use: For custards, ice cream bases, pastry cream and egg-thickened soups.
1. Whisk the eggs or yolks with sugar, if used, in a large bowl.
2. Set the bowl on a damp cloth so it stays still.
3. Pour in about a third of the hot liquid in a thin stream, whisking all the time.
4. Pour the warmed eggs back into the pan and cook gently.
done: The mixture is smooth and warm, with no solid flecks.
avoid: Pouring too fast | Bits of cooked egg appear. Strain through a sieve before going on.
tools: bowl; whisk; saucepan
see: Cook custard; Thicken with egg yolk

# Cook custard
shelf: Eggs, cream and sugar
words: custard, crème anglaise, creme anglaise, coats the back of a spoon
about: Gently thicken milk and eggs into a smooth cream.
why: Egg proteins set softly between about 70 and 84 °C, and curdle if pushed much hotter.
use: For pouring custard, ice cream bases and dessert sauces.
1. Heat 500 ml of milk until steaming.
2. Whisk 5 yolks with 80 g of sugar, then temper them with the hot milk.
3. Cook over low heat, stirring the whole bottom with a spatula.
4. Stop at 82 °C, after about 5 to 8 minutes.
5. Strain into a bowl set in ice water, stir until cool and refrigerate.
done: It coats a spoon and a line drawn with a finger stays clean.
avoid: Grainy custard | It overheated. Pour into a cold bowl and blend until smooth.
tools: saucepan; spatula; thermo
see: Temper eggs; Bain-marie; Cool safely

# Bain-marie
shelf: Eggs, cream and sugar
words: bain-marie, bain marie, water bath, double boiler
about: Use hot water as a buffer to cook or melt something gently.
why: Water cannot exceed 100 °C, so it shields delicate mixtures from harsh, uneven heat.
use: For baked custards, cheesecake, melting chocolate and warm egg sauces.
1. For the oven, set the filled dishes in a deep tin.
2. Pour hot water around them to halfway up their sides.
3. Bake at 140 to 160 °C until the centres just wobble.
4. On the hob, set a bowl over 3 cm of barely simmering water without letting it touch.
done: A baked custard is set at the edge and trembles in the middle.
avoid: Water splashed into the dish | It spoils the surface. Pour the water in after the tin is on the oven shelf.
avoid: Water leaking into a springform tin | The base turns soggy. Wrap the tin tightly in foil.
tools: roasting; dish; bowl
see: Cook custard; Melt chocolate

# Make caramel
shelf: Eggs, cream and sugar
words: make a caramel, make the caramel, dry caramel, wet caramel, amber caramel, caramelise the sugar, caramelize the sugar
about: Heat sugar until it melts and turns amber.
why: Above about 160 °C sugar breaks down into bitter-sweet, nutty flavours.
use: For caramel sauce, creme caramel, praline and brittle.
1. Put 200 g of sugar and 60 ml of water in a heavy, pale-lined pan.
2. Heat gently without stirring until the sugar dissolves.
3. Boil over medium heat, swirling the pan, until deep amber, about 170 to 180 °C.
4. Take off the heat at once.
5. For sauce, stand back and carefully add 120 ml of warm cream, then whisk.
done: The syrup is the colour of dark honey and smells toasted.
avoid: Touching hot sugar | It sticks and burns deeply. If splashed, hold under cool running water for 20 minutes and get medical help.
avoid: Sugar crystallises | The syrup turns grainy. Add water, dissolve again and do not stir while boiling.
tools: saucepan; thermo
see: Sugar stages

# Sugar stages
shelf: Eggs, cream and sugar
words: soft-ball stage, soft ball stage, firm-ball stage, firm ball stage, hard-ball stage, hard ball stage, soft-crack stage, hard-crack stage, hard crack stage, thread stage
about: Judge boiling syrup by its temperature, which decides how hard it sets.
why: As water boils off, the syrup gets hotter and sets firmer when cooled.
use: For fudge, Italian meringue, nougat, marshmallow and hard sweets.
1. Dissolve sugar in water in a heavy, deep pan, then boil without stirring.
2. Clip a sugar thermometer so its tip is in the syrup, not touching the base.
3. Aim for soft ball at 112 to 116 °C, firm ball at 118 to 120 °C.
4. Go to hard ball at 121 to 130 °C, soft crack at 132 to 143 °C or hard crack at 146 to 154 °C.
5. Take off the heat a degree or two early.
done: A drop in cold water forms the ball or brittle thread of the stage you want.
avoid: Hot syrup spitting or boiling over | It burns badly. Use a deep pan and keep children away.
planb: No thermometer | Drop a little syrup into iced water and feel it with your fingers.
tools: saucepan; thermo
see: Make caramel; Test jam

# Melt chocolate
shelf: Eggs, cream and sugar
words: melt the chocolate, melted chocolate, melting the chocolate, melt chocolate
about: Turn chocolate liquid with gentle heat.
why: Chocolate scorches and turns grainy easily, so it needs mild heat and no stray water.
use: For cakes, ganache, mousses and dipping.
1. Chop the chocolate into even pieces about 1 cm across.
2. Put it in a dry bowl over barely simmering water, not touching it.
3. Stir now and then and remove when a few lumps remain.
4. Stir until smooth, keeping it below 50 °C.
done: It is smooth, glossy and just warm.
avoid: A drop of water gets in | It seizes into a stiff paste. Whisk in hot water a spoonful at a time and use it in a sauce.
planb: Microwave | Heat in 20 second bursts at half power, stirring after each.
tools: bowl; spatula
see: Temper chocolate; Bain-marie

# Temper chocolate
shelf: Eggs, cream and sugar
words: temper the chocolate, temper chocolate, tempered chocolate, tempering chocolate
about: Cool and rewarm melted chocolate so it sets shiny and snaps.
why: Controlled temperature makes the cocoa butter form stable crystals instead of dull, soft ones.
use: For dipping, moulding and decorations.
1. Melt two thirds of 300 g of dark chocolate to 50 °C.
2. Take off the heat and stir in the finely chopped remaining third.
3. Stir until it cools to 28 °C.
4. Warm briefly to 31 to 32 °C; use 29 to 30 °C for milk or white chocolate.
5. Spread a little on paper to test before using.
done: The test sets within 5 minutes, glossy, with no streaks.
avoid: Going above the working temperature | The crystals melt. Cool it and add more chopped chocolate again.
tools: bowl; spatula; thermo
see: Melt chocolate

# Bloom gelatin
shelf: Sauces and binding
words: bloom the gelatin, bloom the gelatine, bloomed gelatin, bloomed gelatine, soak the gelatine, soak the gelatin, gelatine leaves, gelatin leaves
about: Soak gelatine in cold water before dissolving it.
why: Dry gelatine that swells first then melts evenly, with no rubbery lumps.
use: For panna cotta, mousses, jellies and glazes.
1. Sprinkle 7 g of powder over 40 ml of cold water, or cover leaves with plenty of cold water.
2. Wait 5 to 10 minutes until soft.
3. Squeeze the water from leaves.
4. Stir into warm liquid, about 60 °C, until dissolved, without boiling.
5. Chill for at least 4 hours to set.
done: No grains or strands remain in the liquid.
avoid: Fresh pineapple, kiwi or papaya | Their enzymes stop it setting. Heat the fruit first or use tinned.
avoid: Gelatine added to very cold mixture | It sets in threads. Temper it with a little of the mixture first.
tools: bowl; whisk
see: Fold

# Cream butter and sugar
shelf: Dough and baking
words: cream together, cream the butter, creamed butter, creaming the butter, creaming method
about: Beat soft butter with sugar until pale and fluffy.
why: Sugar crystals cut tiny air pockets into the fat, which help a cake rise with a fine crumb.
use: At the start of many cakes and biscuits.
1. Soften the butter to about 18 to 20 °C, so a finger leaves a dent.
2. Beat it alone for 30 seconds.
3. Add the sugar and beat on medium-high for 3 to 5 minutes, scraping the bowl twice.
4. Add eggs one at a time, beating well after each.
done: The mixture is much paler, fluffy and larger in volume.
avoid: Butter melted or too soft | It holds no air. Chill the bowl for 10 minutes and beat again.
avoid: The mixture curdles with the eggs | The eggs were cold. Beat in 1 tbsp of the flour.
tools: whisk; bowl; spatula
see: Fold; Bake

# Rub butter into flour
shelf: Dough and baking
words: rub the butter into, rub in the butter, rubbed-in, cut in the butter, resembles breadcrumbs
about: Work cold fat into flour until it looks like crumbs.
why: Small pieces of fat coat some flour and stay separate, making pastry short and crumbly.
use: For shortcrust pastry, crumble topping and scones.
1. Cut 100 g of cold butter into 1 cm cubes and add to 200 g of flour.
2. Lift the mixture and rub it lightly between fingertips and thumbs.
3. Continue for 3 to 5 minutes, shaking the bowl to bring up large lumps.
4. Add 2 to 3 tbsp of iced water and draw into a dough without kneading.
done: It looks like coarse breadcrumbs with a few pea-sized bits.
avoid: Butter turns greasy | Your hands or kitchen are warm. Chill the bowl for 15 minutes.
planb: Warm hands | Pulse in a food processor or use a pastry cutter.
tools: bowl
see: Roll out dough; Bake blind

# Knead
shelf: Dough and baking
words: knead, kneads, kneaded, kneading
about: Work dough by pushing and folding until smooth and elastic.
why: Kneading links the flour proteins into a gluten network that holds gas and gives chew.
use: For bread, pizza, pasta and noodle doughs.
1. Mix flour, water, yeast and salt into a rough dough and rest for 10 minutes.
2. Turn it onto a lightly floured surface.
3. Push it away with the heel of your hand, fold it back and give it a quarter turn.
4. Repeat for 8 to 12 minutes, adding as little flour as possible.
done: The dough is smooth, springs back when poked and stretches thin without tearing at once.
avoid: Adding lots of flour | The bread turns dense. Wet your hands and use a scraper for sticky dough.
tools: bowl
see: Stretch and fold; Proof

# Stretch and fold
shelf: Dough and baking
words: stretch and fold, stretches and folds, stretch-and-fold, coil fold, coil folds
about: Strengthen wet dough with a few gentle pulls spaced over time.
why: Each round lines up the gluten while keeping the gas, with no heavy kneading.
use: For sourdough, focaccia and other sticky doughs.
1. Leave the mixed dough covered for 30 minutes.
2. With a wet hand, pull one edge up as far as it stretches without tearing and fold it over.
3. Turn the bowl and repeat on the other three sides.
4. Do 3 or 4 rounds, 30 minutes apart.
done: The dough is smoother, holds a dome and pulls away from the bowl.
avoid: Tearing the dough | The gluten breaks. Stop at the first resistance and rest it longer.
tools: bowl
see: Knead; Proof

# Proof
shelf: Dough and baking
words: proofing, proofed, proving, proved, prove until, proof until, leave to prove, leave to proof
about: Leave yeast dough to rise.
why: Yeast makes gas and flavour, which the gluten traps to give an open, light crumb.
use: After kneading and again after shaping.
1. Put the dough in a lightly oiled bowl and cover it.
2. Leave at 22 to 26 °C until nearly doubled, about 1 to 2 hours.
3. Shape, then cover and let rise again for 45 to 90 minutes.
4. Press a floured finger 1 cm into the dough to test.
done: The dent springs back slowly and only partly.
avoid: Over-proofed | The dough sags and collapses. Knock it back, reshape and give a shorter rise.
avoid: Water hotter than 45 °C | It can kill the yeast. Use lukewarm water.
planb: No time today | Let it rise slowly in the fridge for 12 to 24 hours.
tools: bowl
see: Knead; Shape a loaf

# Shape a loaf
shelf: Dough and baking
words: shape the loaf, shape a loaf, pre-shape, preshape, shape into a boule, shape the dough into a loaf
about: Form risen dough into a tight, even loaf.
why: A taut outer skin holds the gas in, so the loaf rises upwards instead of spreading.
use: After the first rise, before the final proof.
1. Turn the dough out gently and press it lightly into a rectangle.
2. Fold the sides in, then roll up firmly from the top.
3. For a round, gather the edges to the centre and turn it over.
4. Drag it towards you with cupped hands until the surface is tight.
5. Set it seam down in a tin, or seam up in a floured basket.
done: The surface is smooth and springy and the loaf holds its shape.
avoid: Too much flour | The seam will not stick. Brush off the excess and use a damp hand.
tools: board
see: Proof; Score; Bake

# Roll out dough
shelf: Dough and baking
words: roll out, rolls out, rolled out, rolling out
about: Flatten dough to an even thickness with a rolling pin.
why: Even dough bakes at the same rate and lines a tin without thin spots.
use: For pastry, pizza, pasta, biscuits and dumpling skins.
1. Rest the dough, chilled for pastry, for at least 30 minutes.
2. Flour the surface and pin lightly.
3. Roll from the centre outwards, without rolling hard over the edges.
4. Turn the dough a quarter after every few strokes.
5. Stop at the needed thickness, about 3 mm for a tart case.
done: The sheet is even to the touch and slides freely on the surface.
avoid: The dough springs back | The gluten is tight. Cover and rest it for 10 minutes.
avoid: Pastry cracks | It is too cold. Let it stand for 5 minutes and pinch the cracks closed.
tools: pin; board
see: Rub butter into flour; Laminate

# Laminate
shelf: Dough and baking
words: laminate, laminates, laminated, laminating, lamination
about: Fold butter into dough to make many thin layers.
why: In the oven the water in the butter turns to steam and pushes the layers apart.
use: For puff pastry, croissants and Danish pastries.
1. Flatten cold butter into a square about 1 cm thick.
2. Roll the chilled dough twice that size and wrap it round the butter.
3. Roll into a long rectangle and fold in three like a letter.
4. Chill for 30 minutes, turn a quarter and repeat, 3 times for croissants or 6 for puff.
done: A cut edge shows fine, distinct stripes.
avoid: Butter breaks into shards | It is too cold. Wait 5 minutes before rolling.
avoid: Butter smears or leaks | It is too warm. Chill for 30 minutes at once.
tools: pin; board
see: Roll out dough; Proof

# Pleat dumplings
shelf: Preparing
words: pleat, pleats, pleated, pleating
about: Fold and pinch a wrapper around a filling in small tucks.
why: Tight pleats seal in juices and give the dumpling a shape that stands up in the pan.
use: For potstickers, gyoza, jiaozi and filled buns.
1. Hold a wrapper in your palm and put 1 tbsp or less of filling in the centre.
2. Wet the rim with water.
3. Fold in half and pinch the middle of the top.
4. Make 3 or 4 small tucks in the front edge on each side, pressing each against the back.
5. Keep finished dumplings covered and chilled, and cook mince fillings to 74 °C.
done: The seam is closed all along, with no air pocket or filling in the edge.
avoid: Overfilling | The seam bursts. Use less filling.
planb: Pleats are too fiddly | Fold into a half moon and press the edge firmly.
tools: board
see: Steam; Roll out dough

# Pull noodles
shelf: Dough and baking
words: hand-pulled, pull the noodles, pulled noodles, pulling the noodles
about: Stretch rested dough by hand into long strands.
why: A well rested, relaxed gluten network stretches far without snapping and stays springy.
use: For hand-pulled wheat noodles and wide belt noodles.
1. Mix 300 g of flour, 165 ml of water and 4 g of salt, and knead for 10 minutes.
2. Cut into 6 strips, oil them, cover and rest for 2 hours.
3. Flatten a strip with your fingers or a pin.
4. Hold both ends and pull gently, tapping it on the counter, to about 1 m.
5. Boil at once for 1 to 3 minutes.
done: The strand stretches smoothly to an even thinness without tearing.
avoid: The dough snaps | It needs more rest. Cover it for another 30 minutes.
tools: board; pot
see: Knead; Alkaline dough; Boil

# Alkaline dough
shelf: Dough and baking
words: alkaline dough, alkaline noodles, kansui, lye water, baked soda
about: Add a mild alkali to wheat dough for springy, yellow noodles.
why: Alkali tightens gluten and changes the colour, giving a bouncy bite and a distinct taste.
use: For ramen and other chewy noodles.
1. Heat bicarbonate of soda on a tray at 130 °C for 1 hour and cool it.
2. Dissolve 4 g of this baked soda in 160 ml of water.
3. Add to 400 g of strong flour with 4 g of salt and mix to dry crumbs.
4. Press together, knead firmly and rest for 1 hour.
5. Roll thin and cut.
done: The dough is stiff, smooth and faintly yellow.
avoid: Bare hands on baked soda or lye | It irritates skin. Use a spoon, and never use household lye.
avoid: Too much alkali | The noodles taste soapy. Use less next time.
tools: bowl; pin; chef
see: Knead; Pull noodles

# Lacto-ferment
shelf: Preserving
words: lacto-ferment, lacto-fermented, lacto-fermenting, lacto-fermentation, ferment the vegetables, fermented vegetables
about: Let salted vegetables sour naturally with their own bacteria.
why: Salt holds back spoilage while friendly bacteria make acid that preserves and adds tang.
use: For sauerkraut, kimchi, cucumbers and hot sauce.
1. Weigh the shredded vegetables and add 2 percent of their weight in salt.
2. Massage for 5 to 10 minutes until plenty of liquid comes out.
3. Pack into a clean jar, pressing so the liquid covers everything, and weigh it down.
4. Cover loosely and keep at 18 to 22 °C, releasing gas daily.
5. Taste after 5 days and refrigerate when sour enough.
done: It smells pleasantly sour, bubbles and tastes tangy.
avoid: Fuzzy, coloured mould or a rotten smell | Throw the whole jar away.
avoid: Vegetables above the liquid | They spoil. Push them under or top up with 2 percent brine.
tools: bowl; Jar
see: Salt vegetables to draw water; Sterilize jars

# Quick-pickle
shelf: Preserving
words: quick-pickle, quick-pickles, quick-pickled, quick-pickling, quick pickle, quick pickled
about: Steep vegetables in a vinegar liquid for a fast, fresh pickle.
why: Acid, salt and sugar season the vegetables in minutes and keep them crisp.
use: For red onion, cucumber, radish and carrot as a sharp side.
1. Slice 300 g of vegetables about 3 mm thick and pack into a clean jar.
2. Heat 150 ml of vinegar, 150 ml of water, 6 g of salt and 15 g of sugar until dissolved.
3. Pour over the vegetables so they are covered.
4. Cool, lid and refrigerate for at least 30 minutes.
done: The vegetables are bright, slightly bendy and sharp all through.
avoid: Keeping it in the cupboard | This pickle is not preserved for the shelf. Store below 5 °C and eat within 2 weeks.
tools: saucepan; Jar
see: Lacto-ferment; Sterilize jars

# Cure
shelf: Preserving
words: cure, cures, cured, curing
about: Preserve and season raw meat or fish with salt, often with sugar.
why: Salt draws out water and slows bacteria, giving a firm texture and concentrated taste.
use: For gravlax, bacon and cured egg yolks.
1. Use very fresh fish, frozen first at -20 °C for 7 days to kill parasites.
2. Mix 60 g of salt and 40 g of sugar for 600 g of salmon.
3. Cover the fish, wrap, set in a dish and weigh it lightly.
4. Refrigerate below 5 °C for 36 to 48 hours, turning twice a day.
5. Rinse, dry and slice thinly.
done: The flesh feels firm and looks darker and translucent.
avoid: Guessing curing salt for meat | Nitrite is toxic in excess. Weigh it exactly by a tested recipe.
avoid: Too salty | Soak the piece in cold water in the fridge for 30 minutes.
tools: dish; fillet
see: Dry-salt; Brine; Smoke

# Sterilize jars
shelf: Preserving
words: sterilize, sterilizes, sterilized, sterilizing, sterilise, sterilised, sterilising
about: Heat clean jars to kill microbes before filling.
why: Stray moulds and yeasts spoil preserves even when the recipe is right.
use: Before potting jam, chutney or pickles.
1. Wash jars and lids in hot soapy water and rinse, discarding chipped ones.
2. Stand the jars upright in a pot, cover with water and boil for 10 minutes.
3. Or heat washed jars without lids in a 130 °C oven for 20 minutes.
4. Boil the lids for 10 minutes.
5. Fill while jars and preserve are both hot.
done: The jars are dry, very hot and untouched inside.
avoid: Cold liquid into a hot jar | The glass can crack. Match the temperatures.
avoid: Relying on clean jars for low-acid food | Botulism can still grow. Vegetables and meat need tested pressure canning.
tools: pot; tongs; Jar
see: Test jam; Quick-pickle

# Test jam
shelf: Preserving
words: setting point, wrinkle test, set point
about: Check whether boiling jam will set when cool.
why: Jam looks runny while hot, so you need a test to avoid stopping too early or too late.
use: After the fruit and sugar have boiled hard for some minutes.
1. Put 3 small saucers in the freezer before you start.
2. Boil the jam in a deep, wide pan, stirring, and begin testing after 8 minutes.
3. Check for about 105 °C on a thermometer.
4. Off the heat, spoon a little on a cold saucer and chill for 1 minute.
5. Push it with a finger.
done: The surface wrinkles and the two sides stay apart.
avoid: Boiling on while you test | The jam overshoots and turns stiff. Take the pan off the heat.
avoid: Splashes of boiling jam | They cling and burn. Use a long spoon and a deep pan.
tools: pot; thermo
see: Sterilize jars; Sugar stages

# Dry
shelf: Preserving
words: dehydrate, dehydrates, dehydrated, dehydrating, oven-dry, oven-dried, air-dry, air-dried
about: Remove water with gentle warmth and moving air.
why: Without water, microbes cannot grow and flavours become concentrated.
use: For herbs, fruit, tomatoes, mushrooms and citrus peel.
1. Wash and dry the food, then slice evenly, about 5 mm thick.
2. Spread it on racks without overlapping.
3. Heat at 50 to 70 °C in a dehydrator or fan oven with the door slightly open.
4. Turn now and then for 4 to 12 hours.
5. Cool fully and store in airtight jars.
done: Herbs crumble, and fruit is leathery or crisp with no moisture when torn.
avoid: Stored while still moist | Mould grows. Dry longer, and discard anything already mouldy.
avoid: Drying raw meat like fruit | It can stay unsafe. Follow a tested jerky method that heats it to 72 °C or more.
tools: sheet; chef
see: Rehydrate dried mushrooms

# Freeze and thaw
shelf: Preserving
words: freeze, freezes, freezing, defrost, defrosts, defrosted, defrosting, thaw, thaws, thawed, thawing
about: Freeze food quickly for keeping and thaw it safely.
why: Fast freezing makes small ice crystals that damage texture less, and cold thawing limits bacteria.
use: For leftovers, stock, meat, bread and blanched vegetables.
1. Cool cooked food, pack it in flat portions, remove the air and label with the date.
2. Freeze at -18 °C or colder in a single layer.
3. Thaw in the fridge, allowing about 12 hours per 500 g.
4. For speed, submerge a sealed pack in cold water, changing it every 30 minutes, and cook at once.
done: Thawed food has no icy core and is still cold.
avoid: Thawing on the counter | The outside warms and bacteria grow. Use the fridge or cold water.
avoid: Refreezing thawed raw food | Quality and safety suffer. Cook it first, then freeze.
tools: Freezer bags
see: Cool safely; Blanch

# Cool safely
shelf: Preserving
words: cool quickly, cool rapidly, cooling quickly, chill rapidly
about: Bring hot food down to fridge temperature fast.
why: Bacteria multiply quickly between 5 and 60 °C, and some leave toxins that reheating does not destroy.
use: For stock, stew, rice, sauces and any cooked food kept for later.
1. Divide large amounts into shallow containers no deeper than 5 cm.
2. Stand a pot in a sink of ice water and stir.
3. Get the food from 60 °C to 20 °C within 2 hours, and sooner for rice.
4. Cover and refrigerate below 5 °C.
done: The container feels cold, and a thermometer in the centre reads 5 °C or less after a few hours.
avoid: A deep pot left out overnight | The food is unsafe even if it smells fine. Throw it away.
tools: bowl; thermo
see: Freeze and thaw; Shock in ice water

# Season to taste
shelf: Serving and judging
words: season to taste, seasoning to taste, adjust the seasoning, check the seasoning, taste and season
about: Add salt and pepper gradually, tasting as you go.
why: Ingredients and reductions vary, so only your tongue knows how much the dish needs.
use: During cooking and again just before serving.
1. Salt lightly early, especially if the liquid will reduce.
2. Take a spoonful and let it cool to eating temperature.
3. Add salt in pinches, stir, wait 30 seconds and taste again.
4. Season cold food a little more boldly and check again after chilling.
done: The flavours taste clear and full without tasting salty.
avoid: Too salty | Dilute with unsalted liquid or add more of the main ingredients.
avoid: Tasting food with raw meat or egg in it | It can make you ill. Fry a small piece and taste that.
tools: Spoon
see: Balance taste

# Balance taste
shelf: Serving and judging
words: balance the flavours, balance the flavors, taste and balance, balance the acidity
about: Adjust salt, acid, sweetness, bitterness and heat so none dominates.
why: Each taste changes how the others are felt, so a small addition can lift a flat or harsh dish.
use: When a dish is seasoned but still seems dull, sharp, heavy or bitter.
1. Taste and name what is missing or too strong.
2. For flat or heavy food, add 1 tsp of lemon juice or vinegar.
3. For sharp or bitter food, add a pinch of sugar or salt, or a knob of butter.
4. For too much heat, add cream, yoghurt or more of the base.
5. Change one thing at a time and taste again.
done: The dish tastes lively and you want another spoonful.
avoid: Adding several things at once | You cannot tell what helped. Test on a small spoonful first.
tools: Spoon
see: Season to taste

# Test doneness
shelf: Serving and judging
words: test for doneness, check for doneness, cooked through, comes out clean, juices run clear
about: Check that food is cooked, by temperature, touch or look.
why: Times in recipes are only guides, since size, starting temperature and ovens differ.
use: Near the end of roasting, grilling, frying and baking.
1. Start checking before the stated time is up.
2. Push a thermometer into the thickest part, away from bone.
3. Look for 74 °C in poultry and minced meat, and about 55 °C for medium-rare whole beef.
4. For fish, check that it is opaque and flakes.
5. For cakes, insert a skewer in the centre.
done: The reading is reached, or the skewer comes out with no wet batter.
avoid: Judging chicken by colour | Juices can look clear while it is unsafe. Use a thermometer.
tools: thermo
see: Rest meat; Roast

# Plate
shelf: Serving and judging
words: plate up, plates up, plated, plating, to plate
about: Arrange food on a plate so it looks clear and is easy to eat.
why: A tidy, hot, well spaced plate makes each part stand out and keeps textures at their best.
use: At the moment of serving.
1. Warm plates at 60 °C for 10 minutes, or chill them for cold dishes.
2. Put the sauce or starch down first, slightly off centre.
3. Lean the main item on it and add vegetables with some height.
4. Leave a clear rim of about 3 cm and wipe any drips.
5. Finish with a garnish you can eat and serve at once.
done: Each part is visible, the rim is clean and the food is still hot.
avoid: A crowded plate | It looks muddled and cools unevenly. Serve less and offer the rest in a bowl.
tools: Plates
see: Rest meat

# Shake a cocktail
shelf: Serving and judging
words: shake with ice, shaken, dry shake, cocktail shaker
about: Mix a drink hard with ice to chill, dilute and aerate it.
why: Vigorous movement blends juice, cream or egg with spirits and gives a frothy, very cold drink.
use: For drinks with citrus, cream, syrups or egg white.
1. Pour the ingredients into the smaller half of the shaker.
2. For egg white, shake without ice for 10 seconds first, and use pasteurised egg for safety.
3. Fill with cubed ice and seal firmly.
4. Shake hard for 12 to 15 seconds.
5. Strain into a chilled glass.
done: The shaker is frosted and painfully cold to hold.
avoid: Shaking fizzy mixers | The shaker bursts open. Add soda after straining.
planb: No shaker | Use a large jar with a tight lid.
tools: Shaker; sieve
see: Stir a cocktail; Muddle

# Stir a cocktail
shelf: Serving and judging
words: stir with ice, stirred with ice, stirred cocktail, mixing glass
about: Turn a drink gently with ice to chill and dilute it without froth.
why: Smooth stirring keeps spirit drinks clear and silky.
use: For martinis, negronis, manhattans and other drinks made only of spirits and liqueurs.
1. Chill the serving glass.
2. Pour the ingredients into a mixing glass and fill two thirds with cubed ice.
3. Slide a long spoon down the inside and circle it smoothly for 20 to 30 seconds.
4. Strain into the chilled glass.
done: The outside of the glass is frosted and the drink tastes cold and rounded.
avoid: Crushed or wet ice | The drink turns watery. Use large, hard cubes.
tools: Mixing glass; sieve
see: Shake a cocktail

# Muddle
shelf: Serving and judging
words: muddle, muddles, muddled, muddling
about: Gently crush fruit, herbs or sugar in the bottom of a glass.
why: Pressing releases juice and aromatic oils into the drink.
use: For mojitos, caipirinhas and old fashioneds.
1. Put lime wedges and 2 tsp of sugar in a sturdy glass or shaker.
2. Press down and twist 5 or 6 times until the juice runs.
3. Add mint leaves and press lightly 2 or 3 times.
4. Add the spirit and ice and finish the drink.
done: The fruit is juicy and the mint smells strong but the leaves are whole.
avoid: Shredding the mint | It tastes bitter and grassy. Only bruise the leaves.
planb: No muddler | Use the end of a wooden rolling pin.
tools: Muddler
see: Shake a cocktail
`;
