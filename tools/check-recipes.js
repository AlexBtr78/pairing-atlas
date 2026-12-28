/* Checks the recipes in dishes.js: node tools/check-recipes.js
   Errors are broken lines, missing parts, ingredients no step uses, wrong diet labels and amounts that are not metric. Warnings are worth a look. */
const C = require('../cookbook.js'), Kit = require('../kit.js');
const text = require('../dishes.js'), R = C.parse(text); let E=0,W=0;
const err=(r,m)=>{E++;console.log('ERROR',r?.name||'',':',m)}, warn=(r,m)=>{W++;console.log('WARN ',r?.name||'',':',m)};
if(/`|\$\{|\\/.test(text)) err(null,'backtick, ${ or backslash in the file');
const words=s=>C.flat(s).split(' ').filter(w=>w.length>2), stem=w=>w.replace(/(ies)$/,'y').replace(/(ves)$/,'f').replace(/(oes|ches|shes)$/,m=>m.slice(0,-2)).replace(/s$/,'').replace(/(ed|ing)$/,'');
const MEAT=/\b(beef|pork|bacon|ham|lamb|mutton|veal|chicken|duck|turkey|goose|rabbit|sausage|chorizo|pancetta|guanciale|prosciutto|lard|gelatin|gelatine|anchov\w*|fish|salmon|tuna|cod|haddock|shrimp|prawn\w*|crab|lobster|mussel\w*|clam\w*|oyster\w*|squid|bonito|worcestershire|dashi|suet|tallow|mince|oxtail|bone\w*)\b/i, DAIRY=/\b(egg\w*|butter|milk|cream|cheese|yogh?urt|honey|ghee|parmesan|mozzarella|feta|paneer|mayonnaise|curd|pecorino|ricotta|mascarpone|cheddar|gruyere)\b/i, RENNET=/\b(parmesan|pecorino|gruy[eè]re|grana|manchego|gorgonzola|roquefort|emmental|comt[eé])\b/i;
const NOTMEAT=/(coconut|almond|oat|soy|rice|cashew|nut|peanut|cocoa|vegan|plant|shea) (milk|cream|butter|yogurt|yoghurt|mayonnaise)|butter ?beans?|cream of tartar|creamed coconut|coconut cream|oyster mushrooms?|vegetarian|vegan [a-z]+|eggplants?|butternut|buttercup|butter lettuce|ginger beer|jackfruit|egg-free|fish-free/gi;
const ids=new Set();
for(const r of R){
  r.bad.forEach(b=>err(r,b)); if(ids.has(r.id)) err(r,'same name twice'); ids.add(r.id);
  for(const k of ['kind','from','diet','serves','total','active','level','src','about']) if(!r[k]) err(r,'missing '+k);
  if(r.kind&&!C.KINDS[r.kind]) err(r,'unknown kind '+r.kind); if(r.from&&!r.place) warn(r,'country not in the list: '+r.from);
  if(!['vegan','vegetarian','none'].includes(r.diet)) err(r,'diet '+r.diet); if(!['easy','medium','hard'].includes(r.level)) err(r,'level '+r.level);
  if(!/^(\d+|makes .+)$/.test(r.serves||'')) err(r,'serves '+r.serves); if(r.active>r.total) err(r,'active is more than total');
  if((r.about||'').split(' ').length>18) warn(r,'about is long: '+r.about.split(' ').length+' words');
  if(!r.tools.length) err(r,'no tools'); r.tools.forEach(t=>{ if(/^[a-z]+$/.test(t)&&!Kit.TOOLS[t]) err(r,'unknown tool id '+t+' (capitalise free names)'); });
  if(r.items.length<2) err(r,'fewer than 2 ingredients'); if(r.steps.length<3&&!['cocktail','larder','soft'].includes(r.kind)) warn(r,'only '+r.steps.length+' steps'); if(r.steps.length>10) warn(r,r.steps.length+' steps');
  const all=r.steps.map(s=>s.text+' '+s.done).join(' '), sw=new Set(words(all).map(stem));
  const groups=[...new Set(r.items.map(i=>i.g).filter(Boolean))].filter(g=>words(g).some(w=>sw.has(stem(w))));
  for(const i of r.items){ const w=words(i.t).map(stem); if(!w.some(x=>sw.has(x))&&!groups.includes(i.g)&&!/salt|pepper|water|ice/i.test(i.t)) err(r,'"'+i.t+'" is in the list, but no step names it');
    if(/\b(cups?|ounces?|oz|pounds?|lbs?|sticks?|quarts?|pints?|°F|inch(es)?)\b/i.test(i.q)) err(r,'not metric: '+i.q+' '+i.t); if(!i.q&&!/salt|pepper|oil|water|ice|garnish|serve|parsley|coriander|flour|butter|sugar|mint|basil/i.test(i.t+' '+i.how)) warn(r,'no amount for '+i.t); if(i.t.split(' ').length>6) warn(r,'long ingredient name: '+i.t);
    const n=(i.t).replace(NOTMEAT,' '); if(r.diet!=='none'&&MEAT.test(n)) err(r,'marked '+r.diet+' but has '+i.t); if(r.diet==='vegan'&&DAIRY.test(n)) err(r,'marked vegan but has '+i.t); if(r.diet==='vegetarian'&&RENNET.test(i.t)&&!/rennet/.test(i.how)) warn(r,'say "or a rennet-free hard cheese to keep it vegetarian" at '+i.t); }
  if(r.diet==='none'&&!r.items.some(i=>MEAT.test(i.t.replace(NOTMEAT,' ')))) warn(r,'marked none: why? '+r.items.map(i=>i.t).join(', ').slice(0,150)); if(r.diet==='vegetarian'&&!r.items.some(i=>DAIRY.test(i.t.replace(NOTMEAT,' '))||RENNET.test(i.t))) warn(r,'marked vegetarian, could it be vegan?');
  let sum=0; r.steps.forEach((s,n)=>{ sum+=s.min||0; const wc=s.text.split(/\s+/).length; if(wc>48) warn(r,'step '+(n+1)+' has '+wc+' words'); if(/°F|\b(cups?|ounces?|pounds?|inch(es)?)\b/i.test(s.text+' '+s.done+' '+s.b.join(' '))) err(r,'not metric in step '+(n+1));
    s.b.forEach(b=>{ if(b[0].split(' ').length>8) warn(r,'step '+(n+1)+' plan B situation is long: '+b[0]); if(b[1].split(' ').length<5) warn(r,'step '+(n+1)+' plan B is thin: '+b[1]); });
    const m=/(\d+)(?: to (\d+))? minutes?/.exec(s.text); if(m&&!s.min) warn(r,'step '+(n+1)+' names minutes but has no time'); if(s.heat&&!/^(low|medium|medium-high|medium-low|high|oven \d+ °C)$/.test(s.heat)) err(r,'step '+(n+1)+' heat "'+s.heat+'"'); });
  if(sum&&(sum>r.total*1.35+5||sum<r.total*.6-5)) warn(r,`steps add up to ${sum} min, total says ${r.total}`);
  const act=r.steps.filter(s=>!s.wait).reduce((a,s)=>a+(s.min||0),0); if(act>r.active*1.6+8) warn(r,`hands-on steps add up to ${act} min, active says ${r.active}`);
  const pb=r.steps.reduce((a,s)=>a+s.b.length,0); if(pb<(['cocktail','larder','soft'].includes(r.kind)?1:2)) err(r,'only '+pb+' plan B');
  if(['sauce','broth','larder'].includes(r.kind)&&!r.keep) err(r,'no keep line'); if(/\b(delicious|perfect|authentic|amazing|tasty|mouthwatering)\b/i.test(r.about)) warn(r,'praise in about');
  if(r.steps.some(s=>/oven/i.test(s.text)&&/°C/.test(s.text))&&!r.steps.some(s=>/^oven/.test(s.heat))) warn(r,'oven used but no "heat: oven …" line');
}
console.log(R.length,'recipes,',E,'errors,',W,'warnings'); process.exitCode = E ? 1 : 0;
