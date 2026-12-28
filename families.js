/* The app's own sorting of ingredients. It is general kitchen knowledge, not taken from any book.
   Two levels: GROUPS are the petals of the flower, SUBS the shelves inside them. */
const Fam = (() => {
  'use strict';
  /* name, colour, short name. In this order the colours go once round the spectrum, clockwise from the top of the flower */
  const GROUPS = {
    herb: ['Herbs', '#35c77a', 'Herbs'], veg: ['Vegetables & mushrooms', '#7ed348', 'Vegetables'], root: ['Greens, roots & onions', '#b5db3c', 'Greens & roots'], oil: ['Oils & vinegars', '#dce047', 'Oils'], dairy: ['Dairy & eggs', '#ffe04a', 'Dairy'],
    grain: ['Grains, bread & beans', '#ffc53d', 'Grains'], nut: ['Nuts & seeds', '#ffaa5c', 'Nuts'], fruit: ['Fruits', '#ff8f33', 'Fruits'], spice: ['Spices', '#ff6f3c', 'Spices'], heat: ['Salt, pepper & chiles', '#ff5247', 'Salt & chiles'], meat: ['Meat & poultry', '#ff6b81', 'Meat'],
    sweet: ['Sweets & baking', '#ff8fc7', 'Sweets'], drink: ['Drinks', '#e66bd9', 'Drinks'], sauce: ['Condiments & sauces', '#b67bff', 'Sauces'], dish: ['Dishes', '#9c95f5', 'Dishes'], world: ['Cuisines', '#6e8bff', 'Cuisines'], fish: ['Fish & shellfish', '#45b4ff', 'Fish'], idea: ['Seasons & ideas', '#3dd3d0', 'Seasons']
  };
  /* sub: [group, name, words]. A word entry matches at the end of a name first, then anywhere in it. */
  const SUBS = {
    allium: ['root', 'Onions & garlic', 'garlic,onion,shallot,leek,scallion,ramp'],
    root: ['root', 'Roots & tubers', 'carrot,potato,sweet potato,new potato,beet,parsnip,turnip,rutabaga,rutabagas,radish,daikon,celery root,salsify,jicama,yam,root vegetable,jerusalem artichoke,sunchoke,kohlrabi,lotus root,water chestnut'],
    leaf: ['root', 'Leafy greens', 'spinach,arugula,watercress,endive,lettuce,lettuces,frisee,radicchio,chicory,escarole,kale,chard,cabbage,sorrel,green,bitter green,salad green,mache,romaine,bok choy,mizuna,purslane,nettle,rocket,sprout,bean sprout,dandelion green,fiddlehead fern,sauerkraut,choucroute,cress'],
    mush: ['veg', 'Mushrooms & truffles', 'mushroom,truffle,morel,chanterelle,porcini,cepe'],
    vegx: ['veg', 'Garden vegetables', 'vegetable,tomato,tomatillo,bell pepper,piquillo pepper,peppadew pepper,pimento,celery,fennel,fennel bulb,asparagus,eggplant,zucchini,zucchini blossom,squash,squash blossom,pumpkin,cucumber,corn,succotash,artichoke,artichoke heart,cauliflower,broccoli,broccolini,broccoli rabe,brussel sprout,brussels sprout,okra,avocado,peas,snow peas,snap peas,green bean,haricot vert,haricot vert bean,cardoon,chayote,bamboo shoot,crudite,tomato puree,flower,edible flower,rose geranium'],
    sea: ['veg', 'Seaweed', 'seaweed,kelp,nori'],
    citrus: ['fruit', 'Citrus', 'lemon,lime,orange,grapefruit,citrus,citrus fruit,kumquat,tangerine,clementine,yuzu,yuzu juice,yuzu fruit,pomelo,lemon juice,lime juice,orange juice,grapefruit juice,citrus zest,zest,preserved lemon,citron,kaffir lime,orange zest,tangerine peel,tangerine juice,rind yuzu,ume'],
    berry: ['fruit', 'Berries & cherries', 'berry,strawberry,raspberry,blueberry,blackberry,cranberry,huckleberry,boysenberry,gooseberry,currant,cherry,grape'],
    orchard: ['fruit', 'Orchard & stone fruit', 'apple,pear,peach,plum,apricot,nectarine,quince,fig,persimmon,pomegranate,pomegrante,rhubarb,stone fruit,loquat,applesauce'],
    tropic: ['fruit', 'Tropical & melon', 'pineapple,mango,mangoes,papaya,papayas,banana,bananas,plantain,plantains,coconut,passion fruit,kiwi,kiwi fruit,guava,guavas,lychee,melon,watermelon,cantaloupe,honeydew,tropical fruit'],
    fruitx: ['fruit', 'Dried & mixed fruit', 'fruit,raisin,prune,date,dried fruit,dried cherry,dried cranberry,dried apricot,dried fig'],
    red: ['meat', 'Beef, veal & lamb', 'beef,veal,lamb,steak,filet mignon,oxtail,short rib,meat,red meat,mutton,goat,tripe,marrow,beef marrow,sweetbread,offal,liver,kidney,innard,hamburger,osso buco,shank'],
    pork: ['meat', 'Pork & cured meats', 'pork,bacon,pancetta,prosciutto,ham,ham hock,sausage,chorizo,salami,sopressata,charcuterie,cured meat,salumi,lardon,cold cut,pastrami,corned beef,pate,boar,wild boar'],
    bird: ['meat', 'Poultry & game', 'chicken,duck,turkey,quail,goose,squab,poultry,game,game bird,pheasant,partridge,guinea fowl,rabbit,venison,foie gras,duck confit,confit,cornish game hen,chicken liver,duck liver,bird'],
    fin: ['fish', 'Fish', 'fish,salmon,tuna,cod,salt cod,halibut,trout,sardine,anchovy,bass,sea bass,monkfish,mackerel,swordfish,skate,sole,herring,flounder,snapper,red snapper,turbot,catfish,bluefish,grouper,mahi mahi,escalar,pike,caviar,roe,salmon roe,bonito,bonito flake,raw fish,sashimi,sushi,lox,gravlax,bottarga,fluke,hamachi,yellowtail,shad,tilefish,finnan haddie,brandade,haddock'],
    shell: ['fish', 'Shellfish', 'shellfish,seafood,shrimp,scallop,crab,lobster,mussel,clam,oyster,squid,calamari,octopus,crayfish,crawfish,prawn,langoustine,sea urchin,squid ink,snail,yabby'],
    cheese: ['dairy', 'Cheese', 'cheese,mascarpone,queso fresco,fondue,fromage blanc,ricotta,ricotta salata,feta,parmesan'],
    milk: ['dairy', 'Milk, cream & butter', 'cream,creme fraiche,sour cream,milk,buttermilk,yogurt,butter,whey,ghee,raita,raitas,creme'],
    egg: ['dairy', 'Eggs', 'egg,egg yolk,egg white,omelet,frittata,souffle'],
    herbf: ['herb', 'Tender herbs', 'basil,parsley,parlsey,cilantro,chive,mint,tarragon,dill,chervil,lemon balm,lemon verbena,verbena,shiso,lovage,fine herbe,spearmint,peppermint,anise hyssop,hyssop,borage,salad burnet,fennel leave,celery leave,celery leaf,epazote'],
    herbh: ['herb', 'Hardy herbs', 'herb,thyme,rosemary,sage,oregano,marjoram,savory,bay leaf,bay leave,leave,lavender,bouquet garni,herbe de provence,lemongrass,lemon thyme,curry leaf,curry leave,kaffir lime leaf,kaffir lime leave,lime leaf,lime leave,shiso leaf,gremolata,rose,rose hip,violet,angelica,chamomile,jasmine,mirepoix'],
    warm: ['spice', 'Warm & sweet spices', 'spice,cinnamon,nutmeg,clove,allspice,cardamom,ginger,star anise,anise,anise seed,mace,vanilla,licorice,juniper berry,juniper,galangal,saffron,orange blossom water,rose water'],
    earth: ['spice', 'Savoury spices', 'cumin,coriander,turmeric,paprika,caraway,caraway seed,fennel seed,fennel pollen,mustard seed,mustard powder,dry mustard,celery seed,cumin seed,fenugreek,fenugreek seed,sumac,achiote,achiote seed,annatto,dill seed,coriander seed'],
    blend: ['spice', 'Spice blends', 'garam masala,curry,curry powder,five-spice powder,quatre epice,ras el hanout,old bay seasoning,seasoning,rub,jerk paste,jerk seasoning'],
    heat: ['heat', 'Salt & pepper', 'salt,pepper,peppercorn,black pepper,white pepper,fleur de sel salt,celery salt,szechuan pepper'],
    chile: ['heat', 'Chiles', 'cayenne,chile,chile pepper,chili powder,red pepper flake,chili,espelette,piment d’espelette,pimenton'],
    mustard: ['sauce', 'Mustards, pickles & olives', 'mustard,olive,caper,caperberry,cornichon,pickle,horseradish,wasabi,chutney,mostarda,m0starda,relish,tapenade,tapanade,pickled ginger'],
    asian: ['sauce', 'Soy, fish sauce & pastes', 'soy sauce,tamari,fish sauce,miso,oyster sauce,hoisin sauce,shrimp paste,curry paste,chili paste,harissa,tahini,ponzu,ponzu sauce,mirin,tamarind,teriyaki,plum sauce'],
    saucex: ['sauce', 'Sauces & dressings', 'sauce,ketchup,mayonnaise,aioli,vinaigrette,dressing,salad dressing,pesto,salsa,salsas,salsa verde,gravy,marinade,brine,tomato paste,guacamole,hummus,dip,pistou,remoulade,beurre blanc,liquid smoke,emulsion,mole,emulsions,barbecue'],
    stock: ['sauce', 'Stocks & cooking liquids', 'stock,broth,consomme,dashi,coconut milk,clam juice,coconut and coconut milk,cooking liquid'],
    oilx: ['oil', 'Oils & fats', 'oil,olive oil,fat,duck fat,lard'],
    vin: ['oil', 'Vinegars & verjus', 'vinegar,verjus,vincotto'],
    grain: ['grain', 'Rice & grains', 'rice,risotto,polenta,couscous,oat,oatmeal,barley,wheat,bulgur wheat,quinoa,grain,cornmeal,grit,buckwheat,rye,farro,faro,hominy,wild rice,pilaf,tabbouleh,masa,paella,semolina,rice dish'],
    pasta: ['grain', 'Pasta & noodles', 'pasta,pastas,noodle,gnocchi,ravioli,macaroni,spaetzle,dumpling,lasagna'],
    bread: ['grain', 'Bread & wrappers', 'bread,brioche,challah,bread crumb,crumb,panko,crouton,tortilla,tortillas,toast,stuffing,phyllo dough,focaccia,breadstick,pretzel,injera,blini,cracker'],
    flour: ['grain', 'Flours & starches', 'flour,arrowroot,cornstarch'],
    bean: ['grain', 'Beans & lentils', 'bean,lentil,chickpeas,chickpea,legume,black-eyed peas,tofu,flageolet,edamame,falafel'],
    nut: ['nut', 'Nuts', 'nut,almond,walnut,hazelnut,pecan,pistachio,pine nut,cashew,macadamia nut,macadamia,peanut,chestnut,praline,peanut butter'],
    seed: ['nut', 'Seeds', 'seed,sesame,sesame seed,poppy seed,pumpkin seed'],
    sugar: ['sweet', 'Sugar, honey & syrup', 'sugar,honey,maple syrup,maple,molass,corn syrup,syrup,caramel,butterscotch,toffee,grenadine,grenadine syrup,jam,jelly,malt,marmalade,preserve,quince paste,dulce de leche'],
    choc: ['sweet', 'Chocolate', 'chocolate,cocoa,white chocolate,dark chocolate,cocoa powder'],
    dessert: ['sweet', 'Desserts & baking', 'dessert,ice cream,custard,creme anglaise,cake,cheesecake,pie,tart,pastry,cooky,crust,pie crust,pastry crust,pudding,rice pudding,sorbet,meringue,gingerbread,candy,baked good,cobbler,crisp,muffin,scone,shortcake,strudel,ladyfinger,biscotti,biscuit,panforte,marshmallow,fruitcake,zabaglione,sabayon,mousse,ice,granita,baking,tapioca,rice krispy,popcorn,waffle,pancake,crepe,french toast,ice pop,sweet,sweet dish'],
    helper: ['sweet', 'Baking helpers', 'gelatin,baking powder,baking soda,cream of tartar,yeast'],
    wine: ['drink', 'Wine & beer', 'wine,champagne,port,sherry,madeira,marsala,vermouth,beer,ale,cider,sake,sauterne,vin santo,prosecco,hard cider,cabernet sauvignon,chardonnay,merlot,pinot noir,riesling,sauvignon blanc,lager,stout'],
    spirit: ['drink', 'Spirits & liqueurs', 'rum,brandy,cognac,bourbon,whiskey,vodka,gin,tequila,liqueur,kirsch,armagnac,calvado,cointreau,grand marnier,pernod,amaretto,campari,sambuca,grappa,triple sec,curacao,cassis,creme de cassis,creme de menthe,spirit,alcohol,aquavit,bitter,orange bitter,southern comfort,anisette,applejack,framboise,poire william,chartreuse,kahlua,scotch,cocktail,bloody mary,margaritas,punch,hendrick’,beefeater,old raj,zuidam dry'],
    soft: ['drink', 'Coffee, tea & juices', 'coffee,espresso,tea,teas,juice,beverage,lemonade,eggnog,smoothy,shake,soda,cola,coca-cola,water,chai,cafe con leche,tonic,caffeine,apple cider'],
    world: ['world', 'Cuisines', 'cuisine,cusine,african,eastern mediterranean'],
    soup: ['dish', 'Soups & stews', 'soup,stew,chowder,bouillabaisse,gumbo,goulash,gazpacho,borscht,tagine,chili con carne,sauerbraten,cassoulet,pot roast,jambalaya,ratatouille,caponata,paprikash,casserole'],
    salad: ['dish', 'Salads & cold dishes', 'salad,coleslaw,ceviche,carpaccio,cold dish,chilled dish,raw food'],
    plate: ['dish', 'Hot dishes & snacks', 'dish,pizza,sandwich,kebab,stir-fry,tempura,spring roll,roast,barbecued food,hot dog,meat loaf,meatball,enchiladas,chile relleno,biryani,schnitzel,hush puppy,food,aligot,breakfast,brunch,vegetarian meal,meal,picnic,appetizer,menu,thanksgiving,christmas,grilling'],
    season: ['idea', 'Seasons', 'autumn,winter,spring,summer,fall,season'],
    idea: ['idea', 'Tastes & ideas', '']
  };
  const FIX = {
    'bob iacovone': 'idea', 'alexandra raij': 'idea', 'good': 'dessert', 'white': 'idea', // whole names whose last word would mislead
    'cream and ice cream': 'milk', 'black chicory': 'leaf', 'smoked fish': 'fin', 'tea sandwich': 'plate', 'fruit salad': 'salad', 'salad and salad dressing': 'saucex', 'oat': 'grain', 'green tea': 'soft', 'rice wine': 'wine', 'apple brandy': 'spirit',
    'nut oil': 'oilx', 'summer vegetable': 'vegx', 'lychee nut': 'tropic', 'crispy rice': 'grain', 'chorizo sausage': 'pork', 'gin flavor': 'spirit', 'tomato and tomato sauce': 'vegx', 'pasta sauce': 'saucex', 'pasta and pasta sauce': 'pasta', 'bean salad': 'salad', 'red pepper': 'heat', 'spanish pepper': 'vegx',
    'potato chip': 'root', 'fruit punch': 'soft', 'rice noodle': 'pasta', 'chili oil': 'oilx', 'cured ham': 'pork', 'ham cured meat': 'pork', 'chop veal': 'red', 'salt pork': 'pork', 'brown butter sauce': 'milk', 'chicken poultry': 'bird', 'rabbit game': 'bird', 'venison game': 'bird', 'cold cut': 'pork', 'corn bread': 'bread', 'crab cake': 'shell',
    'rice cake': 'grain', 'fish cake': 'fin', 'sweet basil': 'herbf', 'star anise spice': 'warm', 'cinnamon spice': 'warm', 'potato pancake': 'root', 'sweet vegetable': 'vegx', 'hot chocolate': 'choc', 'green peas': 'vegx', 'sugar snap peas': 'vegx', 'clam and clam juice': 'shell', 'rice and rice pudding': 'grain', 'rice rice pudding': 'dessert', 'cheese dish': 'cheese', 'cheese and cheese dish': 'cheese',
    'egg dish': 'egg', 'egg and egg dish': 'egg', 'egg and egg-based dish': 'egg', 'fruit soup': 'soup', 'citrus fruit': 'citrus', 'shellfish': 'shell', 'corn syrup': 'sugar', 'maraschino liqueur': 'spirit', 'dulce de leche': 'sugar', 'aka bitter green chicory': 'leaf', 'green cardamom': 'warm', 'white pepper': 'heat', 'bread and butter': 'bread', 'pepper, long': 'heat', 'fruit crisp': 'dessert', 'butternut squash': 'vegx', 'curry': 'earth', 'indian curry': 'earth', 'curry sauce': 'saucex',
    'sweet butter': 'milk', 'winter green': 'leaf', 'green anise': 'warm', 'peanut butter': 'nut', 'dessert sauce': 'dessert', 'sauce and gravy': 'saucex', 'meat coconut': 'tropic', 'cocktail sauce': 'saucex', 'ground pepper': 'heat', 'cooked peach': 'orchard', 'heavy grain': 'grain', 'corn and masa': 'vegx', 'wine vinegar': 'vin', 'truffle oil': 'oilx', 'pickled herring': 'fin', 'beef bourguignon': 'soup', 'water for blanching': 'idea', 'liver': 'red', 'chicken liver': 'bird', 'duck or goose liver': 'bird', 'smoked': 'idea', 'garlic salt': 'heat', 'jam apricot': 'sugar' };
  const IDEA = /\b(balance|aroma|acidity|astringency|bitterness|sweetness|saltiness|sourness|umami|piquancy|cooling|warming|coldness|hotness|freshness|smokiness|luxurious|slow-cooked|sous-vide|technique|cure|cooking|steaming|deep-fry|flavor|big impact|crushed|ingredient)\b/;
  const index = new Map(); let most = 1;
  for (const s in SUBS) for (const w of SUBS[s][2].split(',')) if (w) { index.set(w, s); most = Math.max(most, w.split(' ').length); }
  const tailOf = w => { for (let n = Math.min(most, w.length); n; n--) { const s = index.get(w.slice(-n).join(' ')); if (s) return s; } return null; };
  const memo = new Map();
  /* key: a normalised name such as "red wine vinegar" */
  function sub(key) {
    if (memo.has(key)) return memo.get(key);
    let k = key.replace(/^(in (?:\w+ )*?(?:dessert|cuisine|cocktail|baked good|the \w+)|as \w+|on (?:hot|the)|for|with|many) /, ''), r = FIX[key] || FIX[k] || (IDEA.test(k) && !index.has(k) ? 'idea' : null) || index.get(k);
    if (!r) { const parts = k.split(/ (?:and|or|&) /); const last = tailOf(parts[parts.length - 1].split(' ')); r = parts.length > 1 ? tailOf(parts[0].split(' ')) || last : last; }
    if (!r) { const w = k.split(' '); for (let e = w.length - 1; e > 0 && !r; e--) r = tailOf(w.slice(0, e)); }
    memo.set(key, r || 'other'); return r || 'other';
  }
  SUBS.other = ['idea', 'Unsorted', ''];
  return { GROUPS, SUBS, sub, group: k => SUBS[sub(k)][0], subName: s => SUBS[s][1], order: Object.keys(GROUPS), subOrder: Object.keys(SUBS) };
})();
if (typeof module !== 'undefined') module.exports = Fam;
