"""Build food/foods-extra.json: foods and dishes the AUSNUT 2023 file doesn't have, plus nicknames.

Same columns as foods-au.json. Sources:
  u<fdc_id>  USDA FoodData Central, SR Legacy (public domain). Carbs are converted to available
             carbohydrate (USDA carbohydrate by difference minus fibre) to match Australian labels.
  d<n>       Dishes estimated from AUSNUT 2023 ingredients (recipe kept in 'recipes').
'aka' maps a food id (AUSNUT number, or an id in this file) to extra search names.
"""
import csv,json,re,sys,collections
S='/private/tmp/claude-501/s/134858282514/scratchpad/'
U=S+'usda/x/FoodData_Central_sr_legacy_food_csv_2018-04/'
AU=json.load(open(sys.argv[1]));OUT=sys.argv[2]
COLS=AU['cols'];ci={c:i for i,c in enumerate(COLS)}
AUF=AU['f'];AUBY={r[0]:r for r in AUF}

# ---------------- USDA ----------------
cat={r['id']:r['description'] for r in csv.DictReader(open(U+'food_category.csv'))}
GRP={'Beef Products':18,'Lamb, Veal, and Game Products':18,'Pork Products':18,'Poultry Products':18,'Sausages and Luncheon Meats':18,
 'Finfish and Shellfish Products':15,'Fats and Oils':14,'Legumes and Legume Products':24,'Nut and Seed Products':22,
 'Vegetables and Vegetable Products':24,'Fruits and Fruit Juices':16,'Cereal Grains and Pasta':12,'Spices and Herbs':31,'Dairy and Egg Products':19}
MEAT={'Beef Products','Lamb, Veal, and Game Products','Pork Products','Poultry Products'}
BAD=re.compile(r"\b[A-Z]{3,}\b|Alaska Native|Navajo|Apache|Hopi|Shoshone|Northern Plains|Indian|baby|infant|USDA Commodity|school|frozen dinner|imitation|dehydrated|freeze-dried|NFS|with salt|mechanically|pickled|fast food|Restaurant|formulated|juice drink|nectar|canned, (heavy|light|extra) syrup|syrup pack|cured|luncheon|loaf|bologna|frankfurter|spread|creamy|substitute|blend|shortening|margarine|salad dressing|industrial|confectionery|household|vegetable oil-butter|meatless|liver cheese|headcheese|scrapple|chitterlings|lungs|spleen|pancreas|ears|feet|tail|brain|thymus|testes|variety meats|giblets|neck|back,|carcass|retail parts|separable fat|Intermuscular|subcutaneous|dressing|concentrate|seasoned|cheese food|cheese spread|with added solution|enhanced|marinated|composite of trimmed")
foods=[r for r in csv.DictReader(open(U+'food.csv')) if cat.get(r['food_category_id']) in GRP and not BAD.search(r['description'])]
GRADE=re.compile(r',?\s*\b(all grades|choice|select|prime)\b')
TRIM=re.compile(r',?\s*trimmed to [0-9/]+"? ?fat')
def canon(d):
    x=GRADE.sub('',d);x=TRIM.sub('',x);x=x.replace('separable lean and fat','LF').replace('separable lean only','L')
    return re.sub(r'\s+',' ',x).strip(' ,')
def pref(d):
    s=0
    if 'separable lean only' in d:s-=10
    if 'all grades' in d:s-=4
    elif 'choice' in d:s-=3
    elif 'select' in d:s-=2
    if 'trimmed to 0"' in d:s-=1
    return s
state=lambda d:'raw' if re.search(r'\braw\b',d) else 'cooked' if re.search(r'cooked|roasted|broiled|grilled|braised|boiled|baked|fried|stewed|simmered|steamed|smoked',d) else 'other'
groups=collections.defaultdict(list)
for r in foods:
    d=r['description'];c=cat[r['food_category_id']]
    if c in MEAT:
        k=canon(d).replace('LF','L')
    else:
        k=re.sub(r',\s*without salt','',d)
    groups[(c,k)].append(r)
pick=[sorted(v,key=lambda r:pref(r['description']))[0] for v in groups.values()]
# one raw and one cooked version of each meat cut
cut=collections.defaultdict(list)
for r in pick:
    c=cat[r['food_category_id']];d=r['description']
    if c in MEAT:
        base=re.sub(r',?\s*(raw|cooked.*|roasted|broiled|grilled|braised.*|stewed|fried.*|simmered|baked.*)$','',canon(d).replace('LF','L'))
        cut[(base,state(d))].append(r)
    else:cut[(d,'x')].append(r)
SHAPE=re.compile(r',?\s*\b(steak|steaks|roast|boneless|bone-in|bone in|whole|imported|frozen|fresh|New Zealand|1\" steak|heel on|tunnel-boned|chump off|shank off|domesticated|young duckling|White Pekin)\b')
def cutkey(r):
    d=r['description'];c=cat[r['food_category_id']]
    if c not in MEAT:return ('x',d)
    b=SHAPE.sub('',canon(d).replace('LF','L'));b=re.sub(r',?\s*(raw|cooked.*|roasted|broiled|grilled|braised.*|stewed|fried.*|simmered|baked.*)$','',b)
    b=re.sub(r'[ ,]+',' ',b).strip()
    return (b,state(d),'L' if ' L' in ' '+canon(d)+' ' and 'LF' not in canon(d) else 'LF')
cut2=collections.defaultdict(list)
for v in cut.values():
    r=v[0];cut2[cutkey(r)].append(r)
pick=[]
for k,v in cut2.items():
    if k[0]!='x' and k[2]=='LF' and (k[0],k[1],'L') in cut2:continue   # lean and fat only when no lean-only version
    pick.append(sorted(v,key=lambda r:(0 if 'Australian' in r['description'] else 2 if 'New Zealand' in r['description'] else 1,pref(r['description']),len(r['description'])))[0])
# drop what AUSNUT already has: same first segment (second for meat/fish) and same raw/cooked state
sing=lambda w:re.sub(r'(ies)$','y',re.sub(r'(?<=[^s])s$','',w.strip().lower()))
GEN={'fat','oil','fish','cheese','nut','seed','bean','spice','pepper','lettuce','cabbage','squash','mushroom','pea','lentil','rice','flour','juice','milk','cream','yogurt','egg','sauce','soup','game meat','mollusk','crustacean','cereal','wheat','corn','tomato','onion','melon','plum','apple','grape','berry','orange'}
def key(name,meat):
    seg=[sing(x) for x in name.split(',')]
    return (tuple(seg[:2]) if meat or seg[0] in GEN else seg[0],state(name.lower()))
auk=set()
for r in AUF:
    n=r[1];auk.add(key(n,True));auk.add(key(n,False))
auk1={sing(r[1].split(',')[0]) for r in AUF}
REN=[(r'\bbroiled\b','grilled'),(r'\bground\b','mince'),(r'\bshrimp\b','prawns'),(r'\bcilantro\b','coriander'),(r'\bgarbanzo beans \(bengal gram\)|chickpeas \(garbanzo beans, bengal gram\)','chickpeas'),(r'\bscallions\b','spring onions'),(r'\barugula\b','rocket'),(r'\bromaine\b','cos'),
 (r'\bPeppers, sweet, (red|green|yellow)\b',r'Capsicum, \1'),(r'\brutabagas\b','swedes'),(r'\bBeets\b','Beetroot'),(r'\bcantaloupe\b','rockmelon'),(r'\bfiber\b','fibre'),(r'\bflavor','flavour'),(r'\bcolor','colour'),
 (r'Beef, (short loin|loin), tenderloin',r'Beef, eye fillet (tenderloin)'),(r'Beef, tenderloin','Beef, eye fillet (tenderloin)'),(r'Beef, short loin, top loin','Beef, sirloin/porterhouse (top loin)'),(r'Beef, rib, eye','Beef, scotch fillet (rib eye)'),
 (r'Beef, round, eye of round','Beef, girello (eye of round)'),(r'Beef, round, top round','Beef, topside (top round)'),(r'Beef, round, bottom round','Beef, silverside (bottom round)'),(r'Beef, shank crosscuts','Beef, shin/osso buco (shank crosscuts)'),
 (r'Beef, chuck, ','Beef, chuck, '),(r'Beef, plate, (inside|outside) skirt steak',r'Beef, skirt steak (\1)'),(r'Beef, bottom sirloin, tri-tip','Beef, tri-tip'),(r'Lamb, (Australian|New Zealand), imported, fresh, ',r'Lamb, \1, '),
 (r'Pork, fresh, belly','Pork, belly'),(r', (young duckling|domesticated|White Pekin|imported|boneless|bone-in|bone in|1" steak|heel on)\b',''),(r'^Game meat ?, ',''),(r'whole \(shank and sirloin\)','whole'),(r'Lamb, Australian, ','Lamb, '),(r'Beef, New Zealand, ','Beef, NZ, '),(r'Lamb, New Zealand, ','Lamb, NZ, '),(r'\(tenderloin\) (steak|roast)',r'(tenderloin) \1'),(r'Pork, fresh, ','Pork, '),(r'\bL\b','lean'),(r'\s+',' ')]
def rename(d):
    x=canon(d) if any(w in d for w in ['separable']) else d
    x=x.replace('LF','lean and fat')
    for a,b in REN:x=re.sub(a,b,x)
    x=re.sub(r'^deer\b','Venison',x.strip(' ,'));return x[:1].upper()+x[1:]
NUT={'1008':'k','1003':'p','1004':'f','1005':'cd','1079':'fb','2000':'su','1258':'sf','1093':'na','1089':'fe','1087':'ca','1095':'zn','1090':'mg','1092':'ka','1162':'vc','1190':'fo','1178':'b12','1106':'va','1114':'vd','1103':'se','1100':'io'}
keep={}
for r in pick:
    c=cat[r['food_category_id']];name=rename(r['description'])
    if key(name,c in MEAT or c.startswith('Finfish')) in auk and 'eye fillet' not in name:continue
    keep[r['fdc_id']]=(name,GRP[c])
vals=collections.defaultdict(dict)
with open(U+'food_nutrient.csv') as fh:
    for r in csv.DictReader(fh):
        if r['fdc_id'] in keep and r['nutrient_id'] in NUT:vals[r['fdc_id']][NUT[r['nutrient_id']]]=float(r['amount'] or 0)
units={r['id']:r['name'] for r in csv.DictReader(open(U+'measure_unit.csv'))}
por=collections.defaultdict(list)
for r in csv.DictReader(open(U+'food_portion.csv')):
    if r['fdc_id'] not in keep:continue
    lab=(r['modifier'] or units.get(r['measure_unit_id'],'')).strip()
    if not lab or re.search(r'\boz\b|\blb\b|ounce|pound|NLEA',lab):continue
    lab=re.sub(r'\s*\(.*?\)','',lab)[:32].strip();amt=float(r['amount'] or 1)
    por[r['fdc_id']].append([('%g '%amt)+lab,round(float(r['gram_weight']),1)])
def rnd(v):
    if v is None:return 0
    a=abs(v);return round(v) if a>=100 else round(v,1) if a>=1 else round(v,2)
rows=[]
for fid,(name,grp) in keep.items():
    v=vals[fid]
    if 'k' not in v or 'p' not in v:continue
    av=max(0,v.get('cd',0)-v.get('fb',0))
    rec={**v,'c':av}
    row=['u'+fid,name,grp]+[rnd(rec.get(c,0)) for c in COLS[3:-1]]
    ms=[];seen=set()
    for l,g in por[fid]:
        if l not in seen and g>0:seen.add(l);ms.append([l,g])
    rows.append(row+[ms[:5]])
usda_n=len(rows)

# ---------------- dishes from AUSNUT ingredients ----------------
def au(p):
    for r in AUF:
        if re.search(p,r[1],re.I):return r
    raise SystemExit('no AUSNUT match for '+p)
DISHES=[
 ('Steak tartare (lean beef, egg yolk, shallot, capers, mustard)',[(r'^Beef, rump steak, lean, raw',150),(r'^Egg, chicken, yolk, raw',17),(r'^Shallot, peeled, raw',15),(r'^Capers',8),(r'^Mustard, cream style',5),(r'^Oil, olive',5)],['tartare','steak tartare','beef tartare','raw beef']),
 ('Smashed avo on toast with fetta',[(r'^Bread, mixed grain, commercial, toasted',70),(r'^Avocado, raw',100),(r'(Cheese, fet|^Fetta|feta)',20),(r'^Juice, lemon',5),(r'^Oil, olive',5)],['smashed avo','avo toast','avocado toast','avo on toast']),
 ('Steak sandwich (rump, onion, beetroot, cheese, BBQ sauce)',[(r'^Bread roll, white, commercial',80),(r"^Beef, steak, lean, baked, roasted, fried, grilled or BBQ'd, no added fat",120),(r'^Onion, mature, peeled, baked, roasted, fried, stir-fried, grilled or BBQ\'d, added fat',30),(r'^Beetroot, canned, drained',30),(r'^Lettuce, cos, raw',15),(r'^Tomato, .*raw',30),(r'^Cheese, cheddar, natural, plain',20),(r'^Sauce, barbecue, commercial',15)],['steak sandwich','steak sanga','steak sanger']),
 ('Lamb souvlaki wrap (lamb, pita, tzatziki, salad)',[(r'^Bread, (flat|pita)|^Flatbread|pita|Lebanese',80),(r'^Lamb, .*lean, baked, roasted, fried, grilled',100),(r'(tzatziki|Dip, .*yoghurt)',30),(r'^Tomato, .*raw',30),(r'^Onion, mature, peeled, raw',15),(r'^Lettuce, cos, raw',15)],['souvlaki','gyros','lamb wrap','yiros']),
 ('Salmon poke bowl (rice, salmon, avocado, cucumber, corn, lemon)',[(r'^Rice, white, cooked$',200),(r'^Salmon, Atlantic, raw',100),(r'(^Corn, |Sweet corn|^Sweetcorn)',40),(r'^Avocado, raw',50),(r'^Cucumber, Lebanese',40),(r'^Juice, lemon',10)],['poke','poke bowl','salmon poke']),
 ('Chicken burrito bowl (rice, chicken, beans, corn, salsa, avocado, cheese)',[(r'^Rice, white, cooked$',180),(r'^Chicken, breast, lean, baked, roasted, fried, grilled or BBQ\'d, no added',150),(r'^Bean, .*(red|kidney|black)',80),(r'(^Corn, |Sweet corn|^Sweetcorn)',40),(r'(^Salsa|Sauce, .*salsa|Dip, salsa)',40),(r'^Avocado, raw',50),(r'^Cheese, cheddar, natural, plain',20)],['burrito bowl','chicken burrito bowl','mexican bowl']),
 ('Overnight oats (oats, milk, Greek yoghurt, honey, berries)',[(r'^Oats, rolled, uncooked',50),(r'^Milk, cow, fluid, regular fat \(~3\.5%\)$',150),(r'^Yoghurt, natural, greek style',100),(r'^Honey$',10),(r'^Blueberry, raw',60)],['overnight oats','bircher']),
 ('Meal prep: chicken, rice and broccoli',[(r'^Chicken, breast, lean, baked, roasted, fried, grilled or BBQ\'d, no added',150),(r'^Rice, white, cooked$',200),(r'^Broccoli, fresh, boiled',100),(r'^Oil, olive',5)],['meal prep','chicken rice broccoli','chicken and rice']),
 ('Protein shake (whey, milk, banana, oats, peanut butter)',[(r'^Protein powder, whey based, >70% protein$',30),(r'^Milk, cow, fluid, regular fat \(~3\.5%\)$',300),(r'^Banana, cavendish, peeled, raw',120),(r'^Oats, rolled, uncooked',30),(r'^Peanut butter, no added sugar or salt',15)],['protein smoothie','gainer shake','mass gainer','bulking shake']),
 ('Garlic bread',[(r'^Bread, white, French stick or baguette, commercial',60),(r'^Butter, plain, salted',15),(r'^Garlic, peeled, raw',3)],['garlic bread']),
 ('Beef pho (rice noodles, beef, broth, bean sprouts, herbs)',[(r'^Noodle, rice|^Noodles?, rice|rice noodle|vermicelli',200),(r'^Beef, rump steak, lean, raw',80),(r'^Stock, liquid, all flavours, prepared',450),(r'(Bean sprout|^Sprouts?, bean|mung bean.*sprout)',40),(r'(^Basil|^Coriander|^Mint)',5),(r'^Juice, lime|^Juice, lemon',5)],['pho','beef pho','pho bo']),
 ('Chicken pad thai (rice noodles, chicken, egg, peanuts, sprouts)',[(r'^Noodle, rice|^Noodles?, rice|rice noodle|vermicelli',180),(r'^Chicken, breast, lean, baked, roasted, fried, grilled or BBQ\'d, added',100),(r'^Egg, chicken, whole, fried, added fat',50),(r'^Peanut, .*(roasted|raw)|^Nut, peanut',15),(r'(Bean sprout|^Sprouts?, bean|mung bean.*sprout)',40),(r'^Sauce, fish',10),(r'^Sugar, white',8),(r'^Oil, (canola|vegetable|peanut)',10)],['pad thai','chicken pad thai']),
 ('Pork ramen (noodles, pork, egg, broth, greens)',[(r'^Noodle, .*(wheat|egg)|^Noodles?, (wheat|egg)|instant noodle',200),(r'^Pork, .*lean, baked, roasted|^Pork, loin',90),(r'^Egg, chicken, whole, (boiled|hard)',50),(r'^Stock, liquid, all flavours, prepared',450),(r'(^Bok choy|Chinese cabbage|Pak choy|^Spinach, baby)',40),(r'^Onion, spring',10)],['ramen','tonkotsu','pork ramen']),
 ('Chicken schnitzel burger',[(r'^Bread roll, white, commercial',80),(r'^Chicken, schnitzel, breadcrumb coating, (cooked|fried|baked)',120),(r'^Lettuce, cos, raw',15),(r'^Tomato, .*raw',30),(r'(Mayonnaise|^Dressing, mayonnaise)',15),(r'^Cheese, cheddar, natural, plain',20)],['schnitzel burger','chicken burger','schnitty burger']),
 ('Steak, chips and salad (pub style)',[(r"^Beef, steak, lean, baked, roasted, fried, grilled or BBQ'd, no added fat",250),(r'^Potato, chips, takeaway outlet',180),(r'^Lettuce, cos, raw',40),(r'^Tomato, .*raw',50),(r'^Cucumber, raw',30),(r'^Sauce, (gravy|peppercorn)|^Gravy',40)],['steak and chips','pub steak','steak chips']),
 ('Bacon and egg breakfast plate (eggs, bacon, toast, tomato)',[(r'^Egg, chicken, whole, fried, added fat',100),(r'^Bacon, middle rasher, lean, cooked',60),(r'^Bread, mixed grain, commercial, toasted',70),(r'^Butter, plain, salted',10),(r'^Tomato, cooked, added fat',60)],['big breakfast','bacon and eggs','brekkie plate','eggs and bacon']),
 ('Greek yoghurt bowl (yoghurt, granola, berries, honey)',[(r'^Yoghurt, natural, greek style',200),(r'(^Breakfast cereal, .*(granola|toasted muesli)|^Muesli, toasted)',40),(r'^Blueberry, raw',60),(r'^Honey$',10)],['yoghurt bowl','granola bowl','acai bowl']),
]
dishes=[];recipes={};aka=collections.defaultdict(list)
for i,(name,items,terms) in enumerate(DISHES,1):
    parts=[(au(p),g) for p,g in items];tg=sum(g for _,g in parts)
    row=['d%d'%i,name,13]
    for c in COLS[3:-1]:row.append(rnd(sum((r[ci[c]] or 0)*g for r,g in parts)/tg))
    row.append([['1 serve',round(tg,1)],['half serve',round(tg/2,1)]])
    dishes.append(row);recipes[row[0]]=[[r[0],g] for r,g in parts];aka[row[0]]=terms
rows+=dishes

# ---------------- nicknames for foods both files already have ----------------
ALL={r[0]:r for r in AUF};ALL.update({r[0]:r for r in rows})
def find(p):
    for k,r in ALL.items():
        if re.search(p,r[1],re.I):return k
    return None
NICK=[(r'^Beef, eye fillet \(tenderloin\), .*lean, raw|^Beef, eye fillet \(tenderloin\).*raw',['eye fillet','tenderloin','fillet steak','filet mignon','fillet mignon','beef fillet']),
 (r'^Beef, eye fillet \(tenderloin\).*(grilled|roasted)',['eye fillet cooked','tenderloin cooked']),
 (r'^Beef, sirloin/porterhouse',['porterhouse','new york strip','strip steak']),(r'^Beef, short loin, t-bone',['t-bone','t bone','tbone']),
 (r'^Beef, brisket',['brisket']),(r'^Beef, chuck, short ribs',['short ribs','beef ribs']),(r'^Beef, (NZ, )?flank',['flank steak','flank']),(r'^Beef, skirt steak',['skirt steak','skirt']),
 (r'^Beef, scotch fillet, lean, raw|^Beef, steak, boneless, scotch fillet, lean, raw',['ribeye','rib eye','scotch fillet']),(r'^Beef, shin/osso buco',['osso buco','osso bucco','beef shin']),
 (r'^Chicken, schnitzel, breadcrumb coating, topped with tomato',['parmi','parma','chicken parmi','chicken parmigiana','chicken parma']),
 (r'^Potato, chips, takeaway outlet',['hot chips','chips','fries','chippies']),(r'^Sausage, beef, cooked',['snag','snags','sausage sizzle','bbq sausage']),
 (r'^Soft drink, cola flavour$',['coke','coca cola','pepsi']),(r'^Soft drink, cola flavour, intense sweetened or diet$',['coke zero','diet coke','pepsi max']),
 (r'^Protein powder, whey based, >70% protein$',['whey','protein powder','protein shake','wpi','wpc']),(r'^Bacon & egg roll',['bacon and egg roll','bacon egg roll','b&e roll','bacon egg muffin']),
 (r'^Pie, savoury, meat, commercial',['meat pie','pie','mince pie','four n twenty']),(r'^Chicken, nugget, takeaway outlet, fried',['nuggets','chicken nuggets','nuggs']),
 (r'^Cheese, quark',['quark','skyr']),(r'^Curry, chicken with rice or noodles',['butter chicken','chicken curry','curry and rice']),
 (r'^Fat, beef tallow|tallow',['tallow','beef fat','dripping']),(r'^Lard',['lard','pork fat']),(r'^Oil, coconut',['coconut oil']),(r'^Soup, stock, beef, home-prepared|^Stock, liquid, all flavours, homemade',['bone broth','broth','beef broth']),
 (r'^Fish, roe',['salmon roe','fish roe','caviar','roe']),(r'^Bison, ',['bison','buffalo']),(r'^Venison',['venison','deer']),(r'^Rabbit, ',['rabbit','bunny']),
 (r'^Duck, meat only, cooked, roasted',['duck','roast duck']),(r'^Lamb, .*shank',['lamb shank','shanks']),(r'^Lamb, .*rib, .*lean, raw|^Lamb, .*rack',['lamb cutlets','lamb rack','cutlets']),
 (r'^Pork, belly',['pork belly','crackling pork belly']),(r'^Pork, loin, .*chop|^Pork, chop',['pork chop','pork chops']),(r'^Chicken, wing',['chicken wings','wings']),
 (r'^Avocado, raw',['avo']),(r'^Potato, pale skin, peeled, raw',['spud','spuds']),(r'^Chicken, breast, lean, baked, roasted',['chook','roast chicken','chicken breast cooked']),
 (r'^Biscuit, sweet, chocolate flavoured, commercial',['tim tam','chocolate biscuit']),(r'^Breakfast cereal, whole wheat, biscuit, added vitamins',['weetbix','weet-bix','weet bix']),
 (r'^Spread, yeast|Yeast extract|vegemite',['vegemite','marmite']),(r'^Coffee, flat white/cappuccino/latte, single shot & regular',['flat white','latte','cappuccino','cap','flatty']),
 (r'^Energy drink|^Beverage, energy|energy drink',['energy drink','red bull','monster','v drink']),(r'^Kombucha',['kombucha','booch'])]
miss=[]
for p,terms in NICK:
    k=find(p)
    if k is None:miss.append(p);continue
    aka[k]=sorted(set(aka[k]+terms))
out={'v':1,'src':'Extra foods for the Lab. u<id>: USDA FoodData Central SR Legacy 2018 (public domain), per 100 g, carbs converted to available carbohydrate. d<n>: dishes estimated from AUSNUT 2023 ingredients (FSANZ, CC BY 4.0), recipe in "recipes".','cols':COLS,'f':rows,'aka':{str(k):v for k,v in aka.items()},'recipes':recipes}
js=json.dumps(out,separators=(',',':'),ensure_ascii=False)
open(OUT,'w').write(js)
import gzip
print(f'USDA foods: {usda_n}, dishes: {len(dishes)}, foods with nicknames: {len(aka)}, nickname patterns with no match: {len(miss)}')
for m in miss:print('  no match:',m)
print('size',len(js.encode()),'bytes, gzipped',len(gzip.compress(js.encode())))
