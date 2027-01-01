/* The Lab's voice logger. Say what you ate, it works out the foods and amounts on the phone (no AI service), then asks only what's missing.
   Loaded after the Lab's own script and uses its foods, log and saved meals. Tests: food/tools/voice-tests.js, and voice-other-tests.js for the "Other" box and guesses */
const VL=(()=>{
/* ---------- what people call things. names ; food ; grams per unit ; usual serve in g ; flags
   units: e=one of them, then any unit word. flags: o organic is worth asking, a ask the amount if they didn't say, s small stuff, never ask,
   f can be cooked in fat, sp gets a spread, mk had with milk or water, cf milky coffee, r=<raw key> weighed raw or cooked, dr a drink */
const T=`
egg|googy egg|googies;a:17101001;e51;102;o a f
egg white;a:17101007;e35;70;o a f
egg yolk|yolk;a:17101009;e16;32;o a
omelette|omelet;a:17101001;e153 serve153;153;o f
bacon|rasher;a:18601007;e32 rasher32 slice32;64;o a f
sausage|snag|snags|banger;a:18501001;e94;188;o a f
ham;a:18602001;e25 slice25;50;s
turkey|sliced turkey;a:18605004;e25 slice25;75;a
salami|pepperoni;a:18603004;e23 slice23;46;s
prosciutto;a:18602006;e17 slice17;35;s
chicken breast|chicken breasts|chicken tenderloins|breast fillet;a:18301010;e190 breast190 fillet190 palm120 tenderloin41;190;o a f r=a:18301009
chicken thigh|chicken thighs|thigh fillet;a:18301023;e111 thigh111 fillet111 palm120;160;o a f r=a:18301022
chicken|chook;?chicken;;170;o
roast chicken|charcoal chicken|nandos|nando|peri peri chicken|portuguese chicken|red rooster|bbq chicken|rotisserie chicken|roast chook|chicken with skin;a:18301015;e200 palm120 quarter220 half440 whole880;200;o a
chicken maryland|maryland|chicken leg;a:18301015;e240;240;o a
drumstick|chicken drumstick|drummie;a:18301017;e78;156;o a
chicken wing|wing;a:18301033;e54;216;a
chicken schnitzel|schnitzel|schnitty|snitty|chicken schnitty;a:18905005;e170;170;
chicken parmigiana|chicken parmy|chicken parma|parmy|parma|parmi|parmigiana|chicken parmi|chicken parm|parm;a:18906008;e250;250;
chicken nugget|nugget;a:18906004;e18;108;a
chicken strip|chicken tender;a:18906004;e38;114;a
steak|beef steak;?steak;;200;o
rump steak|rump;a:18101038;e200 palm120;200;o a r=a:18101028
scotch fillet|ribeye|rib eye|rib fillet;a:18101038;e230 palm120;230;o a r=a:18101032
sirloin|porterhouse|sirloin steak|new york steak;a:18101038;e210 palm120;210;o a r=a:18101030
eye fillet|fillet steak|filet mignon|tenderloin;a:18101034;e170 palm120;170;o a r=a:u171812
t bone|t bone steak;a:u168644;e271;271;o a
beef|roast beef|beef roast;a:u174570;slice25 palm120;120;o a
mince|beef mince|ground beef|minced beef;?mince;;150;o
lean mince|lean beef mince|five star mince;a:18101013;palm120 cup150;150;o a r=a:18101009
regular mince|normal mince;a:18101013;palm120 cup150;150;o a r=a:18101011
kangaroo mince|roo mince|minced kangaroo;a:18201002;palm120 cup150;150;a r=a:18201001
chicken mince|minced chicken|ground chicken;a:18301021;palm120 cup150;150;o a r=a:18301020
turkey mince|minced turkey|ground turkey;a:18302020;palm120 cup150;150;o a
lamb mince|minced lamb|ground lamb;a:18102029;palm120 cup150;150;o a
pork mince|minced pork|ground pork;a:18103026;palm120 cup150;150;o a r=a:18103025
pork and beef mince|beef and pork mince;a:18103048;palm120 cup150;150;o a r=a:18103047
venison mince;a:18202014;palm120 cup150;150;a
beef jerky|jerky|biltong;a:18607001;e25 slice25 packet50;25;a
lamb chop|chop|lamb cutlet|cutlet;a:18102020;e75;150;o a
lamb|roast lamb|lamb roast|leg of lamb;a:u174314;slice40 palm120;150;o a r=a:18102033
lamb shank|shank;a:18102043;e132;132;o a
pork chop|pork;a:18103016;e180 palm120;180;o a
pork belly;a:18103011;e105 piece52 palm120;150;o a
kangaroo|roo|kangaroo steak;a:18201004;e150 palm120;150;a r=a:18201003
liver|beef liver;a:18401001;slice40 palm120;100;o a
rissole;a:18705005;e66;132;o a
meatball;a:18705005;e25;125;o a
salmon|salmon fillet;a:15101037;e132 fillet132 palm120;132;a r=a:15101036
smoked salmon;a:15102003;e25 slice25 packet100;50;a
barramundi|barra;a:15101003;e130 fillet130 palm120;130;a r=a:15101002
fish|white fish|snapper|flathead|cod|basa|hoki|whiting;?fish;;150;
grilled fish|baked fish|steamed fish;a:15101003;e130 fillet130 palm120;130;a
battered fish|fried fish|flake;a:15502001;e200 piece200;200;a
crumbed fish;a:15501001;e130 fillet130;130;a
fish finger;a:15502006;e22;88;a
fish cake|salmon cake|tuna cake|crab cake|salmon patty|tuna patty|fish patty;a:15502006;e75;150;a
kfc|kfc chicken|fried chicken|original recipe|popcorn chicken;a:18906006;e100 piece100 serve200 drumstick70 wing50 bowl200;200;a
fish and chips;+battered fish,hot chips;;0;
tuna|tinned tuna|canned tuna|tin of tuna;a:15401015;e95 can95 packet95;95;a
sardines|sardine;a:15401010;e15 can90;90;a
prawn|prawns|chilli prawns|garlic prawns;a:15201013;e13;100;a
oyster;a:15202007;e12;72;a
calamari|squid|salt and pepper squid|calamari ring;a:15504007;e22;150;a
tofu;a:u172475;palm120 piece80 cup250;130;a
rice|white rice|jasmine rice|basmati rice|basmati|steamed rice;a:12102003;cup190 bowl250 packet250 handful75 tbsp15;190;a r=a:12102002
brown rice;a:12102007;cup168 bowl230 packet250 handful75;168;a
fried rice;a:13510004;cup190 bowl300 plate350;300;a
pasta|spaghetti|penne|fettuccine|linguine|macaroni|spirals;a:12401004;cup150 bowl260 plate300 handful60;220;a r=a:12401003
spaghetti bolognese|spag bol|spaghetti bol|spag bog|bolognese|pasta bolognese|pasta and mince;a:13508010;bowl400 plate450 cup250;400;a pm
spaghetti and meatballs|spaghetti with meatballs|spaghetti meatballs|spag and meatballs|spaghetti meatball|meatballs and spaghetti|pasta and meatballs|pasta with meatballs|meatballs and pasta|meatball pasta|meatball spaghetti;a:13508010;bowl400 plate450 cup250;400;a dsh
pasta sauce|napoli sauce|napoletana sauce|tomato pasta sauce|marinara sauce|sugo;a:23104003;cup275 tbsp22 serve125;110;a
lasagne|lasagna;a:13508003;e300 piece300 slice300 serve300;300;a
mac and cheese|macaroni and cheese;a:13508005;bowl350 cup240;300;a
noodles|rice noodles|egg noodles;a:12403004;cup175 bowl250 packet200;200;a
two minute noodles|2 minute noodles|instant noodles|mi goreng|maggi noodles;a:12402005;e195 packet195 bowl195;195;
pad thai;a:d12;serve413 plate413 bowl413;413;
ramen;a:d13;serve840 bowl840;840;
gnocchi;a:13512012;bowl350 plate350;350;a
risotto|mushroom risotto|chicken risotto|pumpkin risotto|seafood risotto;a:13510011;bowl350 plate350;350;a
quinoa;a:12101021;cup60 handful20;50;a
couscous;a:12101012;cup158;158;a
oats|porridge|rolled oats|oatmeal|overnight oats;a:12101016;cup82 bowl50 packet37 handful25 scoop40 tbsp7;50;a mk
muesli|granola;a:12511004;cup117 bowl60 handful30 tbsp12;60;a mk
weetbix|weet bix|weetabix|vita brits;a:12506004;e17;51;a mk
corn flakes|cornflakes;a:12502002;cup28 bowl40;40;a mk
nutrigrain|nutri grain;a:12510003;cup33 bowl45;45;a mk
cereal;a:12502002;cup28 bowl40;40;a mk
bread|toast|toasted bread;?bread;;0;sp
white bread|white toast;a:12201011;e33 slice33 piece33;66;a sp
wholemeal bread|wholemeal toast|brown bread;a:12203001;e32 slice32 piece32;64;a sp
multigrain bread|multigrain|grain bread|multigrain toast|grain toast|seeded bread;a:12202002;e36 slice36 piece36;72;a sp
sourdough|sourdough toast|sourdough bread|sour dough|sour dough toast;a:12201026;e45 slice45 piece45;90;a sp
rye bread|rye|rye toast;a:12204003;e40 slice40;80;a sp
bread roll|roll;a:12201030;e60;60;sp
brioche|brioche bun|burger bun|bun;a:12305003;e60;60;
bagel;a:12201001;e105;105;sp
english muffin;a:12301001;e67;67;sp
crumpet;a:13604001;e42;84;a sp
raisin toast|fruit toast;a:12305012;e40 slice40;80;a sp
garlic bread;a:d10;e39 slice39 piece39 serve78;78;a
wrap|tortilla;a:12302015;e55;55;
pita|pita bread|flat bread|naan|roti;a:12302004;e66;66;
croissant;a:13401001;e67;67;
ham and cheese croissant;a:13504002;e110;110;
banana bread;a:13302001;e90 slice90 piece90;90;
pancake;a:13601004;e68;136;a
waffle;a:13601013;e70;140;a
muffin|blueberry muffin;a:13303003;e163;163;
milk;?milk;;0;o dr
full cream milk|whole milk|full fat milk;a:19101002;cup257 glass206 splash30 dash30 bottle309 serve257;206;o dr a
light milk|lite milk|reduced fat milk|low fat milk;a:19102001;cup260 glass208 splash30 dash30;208;o dr a
skim milk|skinny milk;a:19103001;cup260 glass208 splash30 dash30;208;o dr a
lactose free milk|zymil;a:19101003;cup257 glass206 splash30 dash30;206;o dr a
raw milk;a:19101005;cup257 glass206 splash30 dash30;206;o dr a
almond milk;a:20105003;cup262 glass210 splash30 dash30;210;dr a
oat milk;=oat beverage;cup260 glass208 splash30 dash30;208;dr a
soy milk;=soy beverage;cup260 glass208 splash30 dash30;208;dr a
coconut milk;a:22203006;cup255 tbsp20 can400;60;a
chocolate milk|iced chocolate|banana milk|strawberry milk|vanilla milk|flavoured milk;a:u170879;cup250 glass200 carton600 bottle500;300;dr a
milo;a:11901001;cup257 glass206 mug300;257;dr
iced coffee;a:19802007;cup250 glass250 carton500 bottle500;300;dr a
yoghurt|yogurt;?yoghurt;;170;o
greek yoghurt|greek yogurt|greek style yoghurt;a:19201001;cup260 tbsp22 bowl200 scoop60 tub170 dollop40 spoon30;170;o a
natural yoghurt|plain yoghurt;a:19201002;cup260 tbsp22 bowl200 scoop60 tub170 dollop40 spoon30;170;o a
flavoured yoghurt|fruit yoghurt|vanilla yoghurt|strawberry yoghurt|mango yoghurt|passionfruit yoghurt|blueberry yoghurt|peach yoghurt|honey yoghurt|chocolate yoghurt|berry yoghurt|banana yoghurt;a:19203003;cup260 tbsp22 bowl200 tub170 packet110;170;a
protein yoghurt|high protein yoghurt|yopro;a:19205001;tub160 packet150 cup260;160;
kefir;p:kefir;cup250 glass200 shot50;200;o dr a
cheese|cheddar|tasty cheese|cheddar cheese;a:19401003;e20 slice20 cup120 handful30 tbsp8;20;o s
mozzarella;a:19401017;slice20 handful30 tbsp10 cup120 ball125;30;o s
feta|fetta;a:19401007;cube5 tbsp13 handful30;30;o s
parmesan|pecorino|grana padano|parmigiano;a:19401020;tbsp10 handful20;10;s
haloumi|halloumi;a:19401012;e30 slice30;60;a
swiss cheese|jarlsberg;a:19401024;slice18;18;s
brie|camembert;a:19405001;slice25 piece30;30;s
cream cheese|philly;a:19403004;tbsp20 dollop20;20;s
cottage cheese;a:19403002;cup252 tbsp20 tub250;125;o a
ricotta;a:19403009;cup260 tbsp21 dollop30;60;o a
butter;a:14101001;tsp5 tbsp19 knob10 e10 slice10;7;o s
margarine|nuttelex|marg;a:14301001;tsp5 tbsp19;7;s
ghee;a:14102002;tsp5 tbsp17;8;s
tallow|beef tallow;p:tallow;tsp5 tbsp14;8;s
cream|thickened cream|whipped cream;a:19301002;tbsp20 cup257 dollop30 splash30;30;o s
sour cream;a:19303001;tbsp20 dollop30;30;s
ice cream;a:19501009;e66 scoop66 bowl130 cup130;130;a
custard;a:19601003;cup260 bowl200;150;a
olive oil|oil|extra virgin olive oil;a:14402007;tsp4.6 tbsp18 splash8 drizzle8;9;s
coconut oil;a:14502003;tsp4.6 tbsp18;9;s
avocado|avo;a:24705001;e159 slice15 tbsp20;80;a
guacamole|guac;a:23502001;tbsp25 dollop40;40;s
peanut butter;a:22202004;tbsp24 tsp8 spoon24 dollop24;24;s
almond butter|nut butter;a:u168588;tbsp16 tsp5 spoon16;16;s
vegemite;a:31102001;tsp6 tbsp24;5;s
jam;a:27201001;tsp7 tbsp20;14;s
honey;a:27102002;tsp7 tbsp28 drizzle14 squeeze14;14;o s
nutella;a:27204002;tbsp20 tsp7 spoon20;20;s
maple syrup;a:27102008;tbsp26 tsp7 drizzle20;26;s
hummus|hommus|houmous;a:23503001;tbsp20 dollop30;30;s
mayo|mayonnaise|aioli|kewpie|garlic sauce|garlic mayo|garlic aioli;a:23301003;tbsp20 tsp5 dollop20 squeeze20;20;s
tomato sauce|ketchup;a:23104007;tbsp21 squeeze20 e10;20;s
bbq sauce|barbecue sauce;a:23102003;tbsp21 squeeze20;20;s
sweet chilli sauce|sweet chilli|chilli sauce|hot sauce|sriracha|siracha;a:23102005;tbsp20 tsp7;10;s
soy sauce;a:23102022;tbsp18 tsp6 splash10;10;s
gravy|mushroom sauce|pepper sauce|peppercorn sauce|diane sauce;a:23101004;tbsp20 cup252;60;s
pesto;a:23102016;tbsp23;20;s
salsa;a:23104001;tbsp22 dollop30;40;s
salad dressing|dressing|vinaigrette;a:23303003;tbsp18 splash15;18;s
sugar;a:27101009;e4 tsp4 tbsp12;4;s
banana;a:16502001;e127;127;o
apple;a:16101015;e155 slice15;155;o
orange;a:16301003;e150;150;o
mandarin|mandy;a:16303003;e54;54;o
pear;a:16102006;e190;190;o
grapes|grape;a:16601004;e4.5 handful75 cup150 bunch150 packet500 bag500;75;o
strawberry|strawberries;a:16201014;e19 handful75 cup150 punnet250;100;o
blueberry|blueberries;a:16201004;e1.2 handful50 cup148 punnet125;60;o
raspberry|raspberries;a:16201012;e1.9 handful50 cup123 punnet125;60;o
berries|mixed berries|frozen berries;a:16201009;handful60 cup140 bowl140;80;o
mango;a:16502014;e294 cup165;150;o a
pineapple;a:16502020;whole900 cup165 slice85 piece20;120;o
watermelon;a:16601011;whole3000 slice280 cup152 piece20;280;o
rockmelon;a:16601010;whole700 slice120 cup160;150;o
kiwi fruit|kiwi|kiwifruit;a:16601005;e78;78;o
peach;a:16401004;e130;130;o
nectarine;a:16401002;e120;120;o
plum;a:16403005;e70;70;o
cherry|cherries;a:16403003;e7 handful70 cup138;100;o
passionfruit;a:16502017;e18;18;o
fruit salad;a:16701002;cup160 bowl250 tub300;200;
date|dates|medjool date;p:dates;e24;48;a
sultanas|raisins;a:16801003;handful30 tbsp12 packet40;30;s
potato|potatoes|boiled potato|spud;a:24101016;e130 cup160;200;o a r=a:24101013
mashed potato|mash;a:24103003;cup210 scoop100;200;a
roast potato|baked potato;a:24101015;e130 piece60;200;o a
hot chips|chips|fries|chippies;a:24102006;handful50 cup75 bowl200 serve200 small100 medium200 large320;200;a
wedges|potato wedges;a:24102020;e22 bowl200 serve142;142;a
big breakfast|full english|fry up|big brekky|big brekkie;+egg,bacon,toast,sausage,hash brown,mushroom;;0;
rice cracker;a:13203004;e1.9 packet100 handful15;20;a
sweet potato fries|sweet potato chips|sweet potato wedges;a:24302025;cup130 handful80;150;a f
lamb kofta|kofta|kofte|lamb meatball;a:18711001;e70;140;a
hash brown;a:24102015;e68;68;a
sweet potato|sweet potato mash|mashed sweet potato;a:24302024;e250 cup150;180;o a
pumpkin;a:24701002;cup150 piece94;150;o
carrot;a:24301001;e120 cup130;80;o
broccoli;a:24202002;cup90 head300 handful50 piece20;90;o
cauliflower;a:24202015;cup100 handful50;100;o
green beans|beans;a:24502007;cup125 handful60;80;o
peas;a:24501002;cup150 handful50 tbsp12;75;o
corn|sweet corn|corn cob|corn on the cob;a:24704004;e157 cob157 cup150 can400;120;o
spinach|baby spinach;a:24401016;handful30 cup30;40;o
lettuce|salad leaves|mixed leaves|rocket;a:24401006;handful30 cup40;40;o
salad|garden salad|side salad|green salad;a:24905011;bowl220 serve150 handful50 cup80;150;o
caesar salad;a:24906002;bowl220 serve220;220;
chicken caesar salad;a:24906003;bowl300 serve300;300;
potato salad;=salad, potato;cup200 scoop100;150;a
pasta salad;a:13508033;cup180 bowl250;180;a
coleslaw|slaw;a:24905006;cup120 scoop80;100;
cucumber;a:24705020;e213 slice8;60;o
tomato;a:24601006;e120 slice13;60;o
cherry tomatoes|cherry tomato;a:24601001;e10 handful60 punnet250;60;o
onion;a:24802008;e130 slice10;40;o
garlic;a:24802001;e3 clove3;3;s
capsicum;a:24705006;e200 cup140;70;o
mushroom|mushrooms;a:24703004;e20 cup140 handful50;80;o
zucchini;a:24702006;e190 cup160;100;o
asparagus;a:24402009;e11 bunch110 spear11;60;o
kale;a:24201020;cup70 handful25;50;o
cabbage;a:24201017;cup80;80;o
eggplant;a:24705024;e350 slice33;100;o
beetroot;a:24302005;e33 slice19;60;o
sauerkraut;a:23202011;tbsp20 cup142;40;s
kimchi;a:u170392;tbsp20 cup150;50;s
olives|olive;a:23202008;e4 handful30;30;s
veggies|vegetables|veg|steamed veggies|mixed vegetables|vegies;a:24202002;cup120 handful60 plate200;120;o
stir fry|vegetable stir fry|veggie stir fry;a:24901007;bowl300 plate350 cup160;300;a
baked beans;a:25201003;can220 cup250 tbsp25;135;a
chickpeas;a:25102013;can250 cup160 handful40;125;a
lentils;a:25102014;can250 cup190;125;a
kidney beans;a:25102010;can250 cup175;100;a
black beans;a:25102001;can250 cup175;100;a
almond|almonds;a:22204001;e1.2 handful28 cup140 packet30;28;s
cashew|cashews;a:22204006;e1.3 handful36 packet30;30;s
walnut|walnuts;a:22204021;e4 handful30;30;s
macadamia|macadamias;a:22204014;e2 handful36;30;s
peanut|peanuts;a:u172430;e0.8 handful35 packet40;35;s
pistachio|pistachios;a:22204019;e0.8 handful20;25;s
brazil nut;a:22204005;e5 handful36;10;s
nuts|mixed nuts|trail mix;a:22205003;handful36 packet30 cup140;36;s
chia seeds|chia;a:22101001;tbsp12 tsp4;12;s
pumpkin seeds|pepitas|seeds;a:22101006;tbsp10 handful30;15;s
protein powder|whey|whey protein|protein|protein shake|shake;a:30105002;e35 scoop35 serve35;35;a mk
protein bar|quest bar|barebells|clif bar|carb killa|protein brownie;a:28305002;e60;60;
muesli bar;a:28301004;e35;35;
dark chocolate;a:28101001;e10 square10 row25 piece10 bar50;25;a
chocolate|milk chocolate|cadbury;a:28101004;e10 square6 row25 piece10 bar50 block180;30;a
tim tam;a:13101003;e18 packet200;18;a
biscuit|bikkie|cookie|bickie;a:13105002;e18 packet200;36;a
cake|chocolate cake|birthday cake;a:13301005;e100 slice100 piece100;100;a
cheesecake;a:19702004;e155 slice155;155;
brownie;a:13304001;e60 piece60;60;
donut|doughnut;a:13603003;e52;52;
lolly|lollies|snakes;a:28401014;e7 handful50 packet180;50;a
potato chips|crisps|salt and vinegar chips|packet of chips|bag of chips|chicken chips|smiths chips|chippies packet;a:26101001;packet45 handful20 bowl60;45;a
corn chips|doritos;a:26201001;packet50 handful25 bowl60;50;a
popcorn;a:26202001;cup8 packet25 handful5 bowl30;25;a
rice cake;a:13203001;e12;24;a
corn thin|corn cake|rice thin;a:13203001;e6;12;a
cracker|crackers|sao|vitawheat;a:13201006;e6;30;a
coffee;?coffee;;0;
flat white|latte|cappuccino|cap|milk coffee|white coffee|piccolo;?coffeemilk;e255 cup255 mug300 small204 regular255 medium255 large380;255;cf dr
long black|black coffee|espresso|short black|americano|instant coffee;a:11201003;e200 cup200 mug300 shot30;200;dr
mocha;a:11202013;e255 cup255 small204 large380;255;dr
hot chocolate;a:u171277;e255 cup255 mug300 small204 large380;255;dr
chai|chai latte;a:11102001;e255 cup255 small204 large380;255;dr
tea|cup of tea|black tea|cuppa;a:11101001;e250 cup250 mug300;250;dr
green tea|peppermint tea|herbal tea;a:11101003;e250 cup250 mug300;250;dr
cinnamon|pepper|salt|salt and pepper|herbs|mixed herbs|spices|paprika|chilli flakes|parsley|basil|coriander|oregano|rosemary|thyme|mint|dill|turmeric|cumin|lemon juice|vinegar|stevia;0;;0;
water|sparkling water|soda water|mineral water;0;;0;
orange juice|oj;a:11301018;cup262 glass210 bottle350;210;dr a
apple juice|juice|fruit juice;a:11301002;cup262 glass210 bottle350;210;dr a
coke|cola|pepsi|soft drink|coca cola;a:11603001;e390 can390 bottle620 glass210 small300 large600;390;dr a
coke zero|coke no sugar|diet coke|pepsi max|zero sugar coke;a:11604001;e375 can375 bottle600 glass200;375;dr
lemonade|sprite|fanta|ginger beer|solo;a:11601002;e390 can390 bottle620 glass210;390;dr a
gatorade|powerade|sports drink;a:11701001;e624 bottle624 glass208;624;dr
energy drink|red bull|monster|v;a:11703005;e346 can346 bottle367;346;dr
sugar free red bull|sugar free monster|white monster|sugar free energy drink|sugar free v;a:11704004;e330 can330;330;dr
kombucha;a:11103004;e356 bottle356 can250 glass200;356;dr
coconut water;a:22203010;cup250 glass200 carton330;250;dr
beer|schooner|pint;?beer;;0;dr
full strength beer|heavy beer|lager|pale ale|xpa|corona|vb|victoria bitter|carlton draught|heineken|asahi|peroni|stone and wood|xxxx|tooheys|balter|coopers;a:29101002;e332 can332 bottle332 schooner425 pint570 pot285 glass285 stubby332;332;dr a
mid strength beer|mids|great northern;a:29102001;e332 can332 bottle332 schooner425 pint570 pot285 stubby332;332;dr a
low carb beer|pure blonde|hahn super dry;a:29101003;e332 can332 bottle332 schooner425 pint570 pot285 stubby332;332;dr a
cider;a:29401001;e334 can334 bottle334 schooner425 pint570;334;dr a
wine|white wine|sauvignon blanc|chardonnay|rose|champagne|prosecco;a:29202001;e150 glass150 bottle750;150;dr a
red wine|shiraz|pinot noir;a:29201001;e150 glass150 bottle750;150;dr a
vodka|gin|whisky|whiskey|rum|tequila|spirit|spirits|bourbon;a:29301002;e30 shot30 nip30 glass30;30;dr a
smoothie|banana smoothie|fruit smoothie;a:19804001;e400 cup257 glass300;400;dr a
milkshake|thickshake;a:19803005;e400 cup265 glass300;400;dr a
acai|acai bowl;a:16901001;e560 bowl560 small350 large800;560;
meat pie|pie;a:13405011;e175;175;
sausage roll;a:13405019;e130;130;
burger|hamburger|beef burger|cheeseburger;a:13506021;e225;225;
big mac meal|large big mac meal|medium big mac meal;+big mac,hot chips,coke;;0;
burger meal|cheeseburger meal;+burger,hot chips,coke;;0;
burger and chips;+burger,hot chips;;0;
big mac;a:13506016;e214;214;
bacon and egg roll|bacon and egg burger|egg and bacon roll;a:13506001;e160;160;
bacon and egg mcmuffin|egg mcmuffin|mcmuffin;a:13506028;e132;132;
hot dog;a:13504006;e132;132;a
pizza;?pizza;;0;
cheese pizza|margherita|margherita pizza;a:13502001;e70 slice70 half320 whole640;210;a
meat pizza|pepperoni pizza|meatlovers|meat lovers pizza|supreme pizza;=pizza, meat;e80 slice80 half340 whole680;240;a
ham pizza|hawaiian pizza|ham and pineapple pizza;a:13502008;e75 slice75 half320 whole640;225;a
chicken pizza;a:13502004;e70 slice70 half320 whole640;210;a
vegetable pizza|veggie pizza;a:13502018;e70 slice70 half320 whole640;210;a
kebab|souvlaki|gyros|yiros|hsp|snack pack;a:13504009;e300;300;
chicken kebab;a:13504011;e300;300;
burrito|chicken burrito|beef burrito|chicken burrito bowl|beef burrito bowl|burrito bowl|guzman|gyg bowl;a:d6;e560 bowl560;560;
taco|beef taco|mince taco|steak taco;a:13507017;e120;240;a
nachos;a:13507006;plate400 bowl350;350;a
sushi|sushi roll|california roll|sushi hand roll|hand roll|salmon sushi|tuna sushi;a:13513004;e104 roll104 piece33;208;a
chicken sushi|chicken sushi roll|teriyaki chicken sushi;a:13513003;e104 roll104 piece33;208;a
sashimi|salmon sashimi;a:15101040;e10 piece10;60;a
curry|chicken curry|butter chicken|green curry|red curry|massaman curry;a:18901007;cup240 bowl350 plate350;300;a
dahl|dal|lentil curry;a:25202005;cup240 bowl300;250;a
beef stew|stew|casserole|beef casserole|slow cooked beef|pulled beef;a:u171203;cup240 bowl350 palm120;250;o a
chilli con carne|chilli;a:18701012;cup250 bowl350;300;a
soup|pumpkin soup|vegetable soup|lentil soup|tomato soup|minestrone|pea and ham soup|potato soup|mushroom soup;a:21102005;cup250 bowl400;400;a
chicken soup|chicken noodle soup;a:21101005;cup250 bowl400;400;a
dumpling|gyoza|potsticker;a:13406004;e30;180;a
spring roll;a:13406010;e50;100;a
dim sim|dimmy;a:13406003;e50;100;a
arancini;a:13510013;e60;120;a
falafel;a:25203008;e30;90;a
collagen|collagen powder;=collagen powder;tbsp10 scoop10 serve10;10;s
bone broth|broth;a:31304003;cup255 mug300;255;s
gelatin|gelatine;a:31502001;tbsp10 tsp3;10;s
smashed avo|smashed avocado|smashed avo on toast|avo on toast|avocado on toast;a:d2;e200 serve200;200;
steak sandwich;a:d3;e340;340;
lamb souvlaki|souva;a:d4;e270;270;
poke bowl|salmon poke bowl;a:d5;e440 bowl440;440;
pho|beef pho;a:d11;e780 bowl780;780;
schnitzel burger|chicken burger|chicken schnitzel burger;a:d14;e280;280;
banh mi|vietnamese pork roll|vietnamese roll|pork roll;a:13503022;e230;230;
ham and cheese toastie|ham and cheese toasted sandwich|ham cheese toastie|toastie;a:13503013;e130;130;
ham and cheese sandwich|ham and cheese roll|ham cheese sandwich;a:13503012;e125;125;
steak tartare|beef tartare|beef tartar|steak tartar;a:d1;e200 serve200 plate200;200;a
eye fillet tartare|raw eye fillet|raw beef;a:u171812;e170 palm120 serve150;150;a
salmon tartare|salmon tartar|raw salmon;a:15101036;palm120 serve120;120;a
tuna fillet|fresh tuna|yellowfin tuna;=tuna;palm120 fillet150 serve150;150;a
tuna tartare|tuna tartar|raw tuna;=tuna, raw;palm120 serve120;120;a
tartare sauce|tartar sauce;a:23301006;tbsp20 tsp7 packet12 dollop20;20;s
mustard|dijon mustard|dijon|wholegrain mustard|hot english mustard;a:23102001;tbsp21 tsp7;7;s
capers|caper;a:23201003;e0.5 tbsp9 tsp3;5;s
shallot|eschalot|spring onion;a:24802014;e5.5 tbsp10;11;s
worcestershire sauce|worcestershire|fish sauce|oyster sauce;a:23102028;tbsp18 tsp6 splash5;5;s
relish|chutney|tomato relish;a:23201001;tbsp20 tsp7;20;s
tahini;a:u168604;tbsp15 tsp5;15;s
tzatziki;b:4e7d1ee59;tbsp20 dollop30;30;s
lard|duck fat|goose fat|chicken fat|bacon fat|bacon grease|pork fat|dripping|beef dripping;a:u171401;tsp4.3 tbsp12.8;8;s
avocado oil|vegetable oil|canola oil|sunflower oil|sesame oil;a:14402002;tsp4.6 tbsp18 splash8 drizzle8;9;s
quesadilla|chicken quesadilla|cheese quesadilla|beef quesadilla|enchilada|chicken enchilada;a:13507017;e180 serve360;180;a
chicken katsu|katsu|katsu chicken;a:18905005;e170;170;a
katsu curry|chicken katsu curry;+chicken schnitzel,rice,curry;;0;
kransky|kransky sausage;a:18603008;e100;100;a
chorizo;a:18603008;e147 slice12;70;a
quiche|quiche lorraine|egg and bacon pie;a:13404003;e185 slice150 piece150;150;a
frittata;a:17201014;slice120 piece120;120;a
pappardelle|papardelle|tagliatelle|rigatoni|orecchiette|farfalle;a:12401004;cup150 bowl260 plate300;220;a r=a:12401003
carbonara|pasta carbonara|spaghetti carbonara;a:13508012;bowl400 plate450 cup250;400;a
ragu|beef ragu|lamb ragu|pasta ragu;a:13508010;bowl400 plate450 cup250;400;a pm
cottage pie|shepherds pie|shepherd pie;a:18707007;cup240 bowl350 serve300;300;a
moussaka;a:18707007;serve300 slice300 bowl350;300;a
paella;a:13510001;bowl350 plate350 cup200;350;a
laksa|chicken laksa|prawn laksa;a:21601008;bowl550 cup250;550;a
miso soup;a:21602005;bowl250 cup250;250;a
congee;a:12602007;bowl400 cup250;400;a
tabouli|tabbouleh|tabouleh|tabouli salad;a:24905025;cup160 tbsp15 scoop60;80;a
edamame|edamame beans;a:u168411;cup155 handful50 bowl155;80;a
broccolini;a:24202011;e28 bunch173;85;o
bok choy|pak choy|asian greens;a:24201003;e115 cup120;100;o
leek;a:24802004;e138;60;o
bean sprouts|bean sprout|sprouts|bean shoots|bean shoot;=sprout, bean;cup90 handful40;40;s
tempeh;a:u172467;slice25 cup166 palm120;100;a
duck|roast duck|duck breast;a:18302006;e103 palm120;150;a
venison;a:18202017;slice21 palm120;150;a
veal|veal schnitzel;a:18705006;e117;117;a
pork crackling|crackling|pork crackle;=pork crackling;handful15 piece10;20;a
pulled pork|slow cooked pork;a:18103016;palm120 cup140;150;a
scallop;a:15202011;e12;60;a
mussel;a:15202001;e12;120;a
trout;a:15101052;e102 fillet102 palm120;102;a r=a:15101051
kingfish;a:15101025;e110 fillet110 palm120;110;a r=a:15101024
anchovy|anchovies;a:15401001;e4;12;s
corned beef|silverside;a:18603001;slice52 palm120;120;a
fig;a:16501003;e50;50;o
lime|lemon;a:16302004;e71 slice8;15;s
grapefruit;a:16303002;e258;258;o
apricot;a:16403001;e40;80;o
prune;a:16802019;e8;24;a
pecan|pecans;a:22204017;e2.2 handful30;30;s
hazelnut|hazelnuts;a:22204013;e0.8 handful36;30;s
bocconcini;a:19403001;e32;32;s
goat cheese|goats cheese;a:19401010;slice7 tbsp13;25;s
turkish bread|turkish toast|pide;a:12201028;e106 slice27;106;sp
focaccia;a:12201009;e106 slice26;106;sp
scone;a:13305007;e65;65;a
lamington;a:13302020;e125;125;
potato gem|tater tot;a:24102012;e7.5 cup130 handful50;100;a
rice paper roll|cold roll|summer roll;a:13405022;e120;240;a
eggs benedict|eggs benny|eggs bene;a:17201011;serve249 e125;249;
shakshuka;a:17201014;bowl350 serve300;300;a
french toast;a:12306004;e65 slice65;130;a
bircher|bircher muesli;a:d7;serve370 bowl370;370;
macadamia milk;a:20105009;cup262 glass210 splash30 dash30;210;dr a
fish taco|chicken taco|prawn taco;a:13507017;e120;240;a
chicken caesar wrap|chicken wrap|caesar wrap;+wrap,chicken breast,mayo,lettuce;;0;
zinger|zinger burger|zinger box;a:d14;e280;280;
chicken stir fry|chicken stirfry;a:18901010;cup200 bowl300 plate350;300;a
beef stir fry|beef stirfry|mongolian beef;a:18701010;cup200 bowl300 plate350;300;a
prawn stir fry|prawn stirfry;a:15605009;cup200 bowl300 plate350;300;a
pork stir fry|pork stirfry;a:18714003;cup200 bowl300 plate350;300;a
tofu stir fry|tofu stirfry;a:25202006;cup200 bowl300 plate350;300;a
vege stir fry|veg stir fry;a:24901007;cup200 bowl300 plate350;300;a
garlic naan|naan bread|garlic naan bread;a:12302003;e89 piece89;89;a
chapati|chapatti|paratha;a:12302006;e76 piece76;76;a
up and go|up n go|up go;a:11905001;e258 carton258 bottle515 glass206;258;dr
creme egg|cadbury creme egg|cream egg;a:28103014;e40;40;s
mcchicken meal;+mcchicken,hot chips,coke;;0;
quarterpounder meal;+quarterpounder,hot chips,coke;;0;
whopper meal;+whopper,hot chips,coke;;0;
zinger meal;+zinger,hot chips,coke;;0;
double cheeseburger meal;+double cheeseburger,hot chips,coke;;0;
mcchicken;a:13506007;e210;210;
double cheeseburger;a:13506015;e175;175;
quarterpounder|quarterpounder with cheese|mighty angus|aussie angus;a:13506015;e200;200;
whopper|hungry jacks burger;a:13506017;e280;280;
fish burger;a:13506012;e328;328;
filet o fish|fillet o fish;a:13506011;e129;129;
guinness|stout|dark ale;a:29101002;e440 can440 bottle330 schooner425 pint570;440;dr a
mcflurry|oreo mcflurry;a:19506004;e180;180;
soft serve|soft serve cone|mcdonalds cone;a:19506005;e103;103;
sundae|hot fudge sundae|chocolate sundae|caramel sundae;a:19506006;e156;156;
potato cake|potato scallop;a:24102021;e69;69;a
snickers|snickers bar;a:28102004;e50 bar50 block50;50;s
mars bar;a:28103003;e50 bar50;50;s
twix|twix bar;a:28103006;e50 bar50;50;s
kit kat|kitkat;a:28103005;e50 bar50 finger11;50;s
picnic bar;a:28102006;e50 bar50;50;s
cherry ripe;a:28102001;e50 bar50;50;s
bounty|bounty bar;a:28102002;e50 bar50;50;s
crunchie|violet crumble;a:28103002;e50 bar50;50;s
caramel slice;a:13304003;e50 slice50 piece50;50;
lemon slice;a:13304009;e50 slice50 piece50;50;
muesli slice|oat slice;a:13304011;e50 slice50 piece50;50;
chocolate slice|hedgehog slice|hedgehog;a:13304006;e50 slice50 piece50;50;
vanilla slice;a:13304013;e135 slice135 piece135;135;
gozleme|spinach and feta pastry|spinach and cheese pastry|spanakopita|borek;a:13405007;e140 piece140;140;a
samosa;a:13406008;e145 piece145;145;a
pakora;a:24904005;e15 piece15;60;a
corn fritter;a:24904001;e63;126;a
zucchini fritter;a:24904003;e63;126;a
zucchini slice;a:24904006;slice120 piece120;120;a
chicken sandwich|chicken roll;a:13503008;e110;110;
chicken and salad sandwich|chicken salad sandwich|chicken and salad roll|chicken salad roll;a:13503009;e160;160;
ham and salad sandwich|ham and salad roll|ham salad roll|ham salad sandwich;a:13503016;e151;151;
salad sandwich|salad roll;a:13503023;e171;171;
egg sandwich|egg and lettuce sandwich|curried egg sandwich;a:13503010;e130;130;
tuna sandwich|tuna and salad sandwich|tuna salad sandwich|tuna roll;a:13503026;e185;185;
peanut butter sandwich;a:13503019;e81;81;
vegemite and cheese sandwich|cheese and vegemite sandwich;a:13503028;e100;100;
cheese toastie|grilled cheese|jaffle;a:13503006;e87;87;
subway|sub|chicken sub|ham sub|turkey sub|meatball sub|roast beef sub|six inch sub|six inch subway|subway sandwich;a:13503009;e240;240;
footlong|foot long|subway footlong|footlong sub;a:13503009;e480;480;
almond croissant;a:13402002;e120;120;
chocolate croissant|pain au chocolat;a:13403003;e100;100;
cinnamon donut|cinnamon doughnut;a:13603001;e50;50;
glazed donut|krispy kreme|glazed doughnut;a:13603003;e52;52;
jam donut|jam doughnut;a:13603004;e97;97;
churro;a:13603001;e50;100;a
special fried rice|nasi goreng;a:13511001;cup200 bowl300 plate350;300;a
vegetable risotto;a:13510013;cup240 bowl350 plate350;350;a
chicken pad thai|pad see ew;a:d12;e413 serve413 bowl413 plate413;413;a
tonkotsu|tonkotsu ramen|pork ramen|chicken ramen;a:d13;e840 bowl840;840;a
rice pudding|creamed rice;a:19701011;tub160 cup260;160;a
chia pudding;a:19701009;cup250 bowl250;200;a
tiramisu;a:19702007;slice120 piece120;120;
pavlova|pav;a:27301009;slice120 piece120;120;
zooper dooper|icy pole|ice block;a:27303002;e64;64;
carrot cake;a:13302005;slice100 piece100;100;
mud cake;a:13301005;slice100 piece100;100;
yo pro|chobani|chobani fit;a:19208006;e160 tub160 pot160 pouch140 cup250;160;
cheezels|twisties|burger rings;a:26301002;e90 packet90 handful15 cup25;45;a
sauce;a:23104007;tbsp21 packet10 squeeze15;20;s
sweet and sour pork|sweet and sour chicken|sweet n sour pork|sweet n sour chicken;a:18902004;piece20 cup200 bowl300 plate350;300;a
honey chicken|lemon chicken|orange chicken|general tsos chicken|karaage|karaage chicken|korean fried chicken|chicken karaage;a:18902004;piece20 cup200 bowl300 plate350;300;a
satay chicken|chicken satay|satay chicken stir fry|chicken with satay sauce;a:18901012;cup200 bowl300 plate350;300;a
satay beef|beef satay;a:18701011;cup200 bowl300 plate350;300;a
kung pao chicken|chicken and cashew|cashew chicken|chicken cashew nut|chicken and cashew nuts|black bean chicken|chicken black bean|chicken and black bean|pad kra pao|thai basil chicken|chicken with basil|larb|larb gai|san choy bow|sang choy bow;a:18901010;cup200 bowl300 plate350;300;a
beef and black bean|beef black bean|beef in black bean sauce|black bean beef|beef and broccoli|beef with broccoli|bulgogi|beef bulgogi|teriyaki beef|beef teriyaki;a:18701010;cup200 bowl300 plate350;300;a
teriyaki chicken|chicken teriyaki;a:18901010;cup200 bowl300 plate350;300;a
chicken noodles|chicken chow mein|chow mein|hokkien noodles|singapore noodles|mee goreng|chicken noodle stir fry|chicken stir fry noodles;a:18903004;cup200 bowl300 plate350;300;a
beef noodles|beef chow mein|beef hokkien noodles|beef noodle stir fry;a:18703003;cup200 bowl300 plate350;300;a
vegetable noodles|veggie noodles;a:24901008;cup200 bowl300 plate350;300;a
chicken fried rice;a:13511002;cup200 bowl300 plate350;300;a
beef rendang|rendang|beef massaman|massaman beef|massaman beef curry|beef curry|beef madras|beef vindaloo;a:18701007;cup240 bowl350 plate350;300;a
rogan josh|lamb rogan josh|lamb curry|lamb korma|lamb vindaloo;a:18707006;cup240 bowl350 plate350;300;a
chicken tikka masala|tikka masala|korma|chicken korma|chicken tikka|butter chicken curry;a:18901007;cup240 bowl350 plate350;300;a
thai green curry|green chicken curry|thai red curry|panang curry|yellow curry|thai curry|chicken green curry|green curry chicken;a:18901005;cup240 bowl350 plate350;300;a
tom yum|tom yum soup|hot and sour soup;a:21601007;cup250 bowl500;500;a
wonton soup|short soup|long soup;a:21601016;cup250 bowl500;500;a
wonton|pork bun|bbq pork bun|bao|bao bun;a:13406004;e30;150;a
chiko roll;a:13406001;e165;165;
scotch egg;a:17201010;e80;80;
peking duck pancake|duck pancake;a:18904001;e60;120;a
oysters kilpatrick|oyster kilpatrick;a:15202007;e15;90;a
onion ring;a:24904004;e10 serve80;80;a
chicken kiev|kiev;a:18905004;e175;175;
beef schnitzel;a:18705002;e117;170;a
pork schnitzel;a:18717004;e117;170;a
beef pie|steak pie|steak and mushroom pie|steak and cheese pie|chunky beef pie|pepper steak pie;a:13405011;e175;175;
chicken pie|chicken and leek pie|chicken and vegetable pie|chicken and mushroom pie;a:13405009;e175;175;
nachos with meat|beef nachos|chicken nachos;a:13507006;plate400 bowl350;350;a
greek salad;a:24905019;cup150 bowl220;220;a
bruschetta;a:13504001;slice104 e104;208;a
falafel wrap|falafel kebab|falafel roll;a:13504013;e320;320;
coco pops|cocoa pops|coco puffs;a:12504005;cup40 bowl50 packet35;45;a mk
rice bubbles|rice krispies|puffed rice;a:12504003;cup30 bowl35 packet35;35;a mk
special k;a:12510007;cup42 bowl45 packet30;45;a mk
sultana bran;a:12508003;cup65 bowl60 packet40;60;a mk
all bran|allbran;a:12506003;cup60 bowl50 packet45;45;a mk
bran flakes;a:12506001;cup45 bowl45;45;a mk
just right|sustain;a:12512006;cup65 bowl60 packet40;60;a mk
crunchy nut|crunchy nut cornflakes|crunchy nut corn flakes;a:12502006;cup45 bowl45 packet25;45;a mk
frosties|frosted flakes;a:12502005;cup40 bowl45;45;a mk
cheerios;a:12510002;cup40 bowl40;40;a mk
froot loops|fruit loops;a:12510006;cup40 bowl40;40;a mk
milo cereal;a:12510005;cup40 bowl45;45;a mk
bubble tea|boba|boba tea|milk tea;a:19803001;cup500 glass200 e500 large700 small350;500;dr a
slurpee|slushie|slushy|slush puppy|frozen coke;a:27303002;cup400 e400 large600 small300;400;dr a
protein ball|bliss ball|energy ball|protein balls;a:28302003;e26;52;a
yorkshire pudding;a:13602005;e90;90;a
roast pork|pork roast;a:18103032;slice52 palm120;150;a r=a:18103031
chicken salad;+salad,chicken breast;;0;
tuna salad;+tinned tuna,salad;;0;
ravioli|tortellini|filled pasta;a:13508010;cup240 bowl350 plate350;350;a
`;
/* when a word could mean different foods */
const WHICH={
 chicken:['What part of the chicken?',[['Breast','chicken breast'],['Thigh','chicken thigh'],['Roast, with skin','roast chicken'],['Schnitzel','chicken schnitzel']]],
 steak:['What cut was the steak?',[['Rump','rump steak'],['Scotch fillet','scotch fillet'],['Sirloin','sirloin'],['Eye fillet','eye fillet'],['T-bone','t bone']]],
 mince:['Lean mince or regular?',[['Lean','lean mince'],['Regular','regular mince']]],
 fish:['How was the fish done?',[['Grilled or baked','grilled fish'],['Battered','battered fish'],['Crumbed','crumbed fish']]],
 bread:['What kind of bread?',[['Sourdough','sourdough'],['White','white bread'],['Wholemeal','wholemeal bread'],['Multigrain','multigrain bread'],['Rye','rye bread']]],
 milk:['What kind of milk?',[['Full cream','full cream milk'],['Light','light milk'],['Skim','skim milk'],['Raw','raw milk'],['Lactose free','lactose free milk'],['Almond','almond milk'],['Oat','oat milk']]],
 yoghurt:['What kind of yoghurt?',[['Greek','greek yoghurt'],['Natural','natural yoghurt'],['High protein','protein yoghurt'],['Flavoured','flavoured yoghurt']]],
 coffee:['What kind of coffee?',[['Milky, like a flat white','flat white'],['Black','long black'],['Black, dash of milk','_dash']]],
 coffeemilk:['What milk in the coffee?',[['Full cream','a:11202001'],['Light','a:11202002'],['Skim','a:11202003'],['Almond or oat','a:11202009']]],
 beer:['What kind of beer?',[['Full strength','full strength beer'],['Mid strength','mid strength beer'],['Low carb','low carb beer']]],
 pizza:['What was on the pizza?',[['Cheese','cheese pizza'],['Meat','meat pizza'],['Ham and pineapple','ham pizza'],['Chicken','chicken pizza'],['Veggie','vegetable pizza']]]};
const U1={g:1,gram:1,kg:1000,kilo:1000,kilogram:1000,ml:1,mil:1,millilitre:1,milliliter:1,l:1000,litre:1000,liter:1000};
const U2='cup tablespoon tbsp teaspoon tsp spoon spoonful slice piece scoop handful bowl plate glass mug can tin bottle serve serving portion fillet packet pack bag sachet tub bunch shot nip schooner pint pot stubby carton square row block clove cob head punnet ball stick knob dollop splash dash drizzle squeeze pinch palm breast thigh rasher roll spear cube fistful'.split(' ');
const UA={tablespoon:'tbsp',teaspoon:'tsp',spoonful:'spoon',tin:'can',serving:'serve',portion:'serve',pack:'packet',bag:'packet',sachet:'packet',fistful:'handful',nip:'shot'};
/* what a unit weighs when the food doesn't say */
const UG={cup:200,tbsp:18,tsp:6,spoon:20,slice:30,piece:50,scoop:40,handful:35,bowl:300,plate:350,glass:210,mug:300,can:250,bottle:350,serve:0,fillet:130,packet:50,tub:170,bunch:150,shot:30,schooner:425,pint:570,pot:285,stubby:332,carton:300,square:8,row:25,dollop:25,splash:30,dash:30,drizzle:10,squeeze:15,pinch:2,knob:10,palm:120,ball:125,stick:20};
const NUM={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const HOW='fried scrambled boiled poached grilled roasted roast baked steamed raw cooked toasted uncooked hard soft pan air deep dry bbq barbecued sauteed'.split(' ');
const SIZE={small:1,little:1,medium:2,regular:2,large:3,big:3,huge:3,mini:0,double:4};
const FILL=new Set('um uh er ah hello hi hey there testing test mate alright right yes nope nah no hmm oh done thats sorry thanks cheers like just i id had have having ive eaten ate eat drank drink got get so well basically maybe probably about around roughly approximately approx think thinking pretty really nice was were is it its that thats this the my some of a an to for me we us there which they them then today morning everything all both breakfasty at from out up kind sort sized size worth bit lot lots bunch few little plain fresh hot cold leftover leftovers homemade home made whole extra yeah yep ok okay please log add put down in as well too cooked ones one lovely good delicious freshly cut chopped diced sliced mashed crushed melted tasty quick quickly also followed by after before went grabbed made started finished finish day another more full by inside side can you could would other others ingredient ingredients are contains containing contained consisted consisting included includes something else stuff thing things thingo shop shops place cafe restaurant work amazing awesome yummy cheeky bought ordered snacked snacking munched scoffed smashed demolished devoured chucked poured whipped prep prepped using used use every bits pieces such am be been'.split(' '));
const SEP=new Set(['and','with','plus','then','on','in','&','also','alongside','topped','followed','after','over','into','under','inside','including']);
const MEALW={breakfast:0,brekky:0,brekkie:0,brecky:0,breaky:0,brunch:0,lunch:1,lunchtime:1,smoko:2,snack:2,snacks:2,dessert:3,desert:3,dinner:3,supper:3,tonight:3};
const st1=w=>w.length>4&&w.endsWith('ies')?w.slice(0,-3)+'y':w.length>4&&/(ch|sh|x|to)es$/.test(w)?w.slice(0,-2):w.length>3&&/[^su]s$/.test(w)?w.slice(0,-1):w;
const key1=t=>norm(t).replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim().split(' ').map(st1).join(' ');
/* ---------- the food list, by what it's called */
let LEX=null,LEXAT='';
function lex(){
 const at=[TS.recipes.length,Object.keys(TS.cust).length,Object.keys(TS.fav).length,!!DB].join();if(LEX&&LEXAT===at)return LEX;LEXAT=at;LEX=new Map();
 for(const l of T.trim().split('\n')){const[ns,key,us,typ,fl]=l.split(';'),N=ns.split('|'),u={},f=(fl||'').split(' ').filter(Boolean),r=f.find(x=>x.startsWith('r='));
  for(const x of(us||'').split(' ')){const m=/^([a-z]+)([\d.]+)$/.exec(x);if(m)u[m[1]]=+m[2]}
  const o={id:key1(N[0]),n:N[0],key,u,typ:+typ||0,f:new Set(f),raw:r?r.slice(2):''};for(const n of N){const k=key1(n);if(!LEX.has(k))LEX.set(k,{...o,as:n})}}
 const mine=(n,fd,x)=>{const k=key1(n);if(k&&k.length>2&&!(x!=='r'&&LEX.has(k)))LEX.set(k,{id:'my:'+fd.key,n,as:n,key:fd.key,u:{},typ:0,f:new Set(['mine']),fd})};
 for(const f of Object.values(TS.fav))mine(f.n,f);for(const f of Object.values(TS.cust))mine(f.n,f);for(const r of TS.recipes)if(r.items.length)mine(r.n,recipeFood(r),'r');
 return LEX}
const byName=n=>lex().get(key1(n));
/* the actual food behind an entry */
const DBX=new Map();
function foodOf(key){if(!key||key[0]==='?'||key==='0')return null;if(key[0]==='='){if(DBX.has(key))return DBX.get(key);const q=key.slice(1),f=DB&&(DB.list.find(x=>x.n.toLowerCase().startsWith(q))||DB.list.find(x=>x.n.toLowerCase().includes(q))||search(q)[0])||null;if(DB)DBX.set(key,f);return f}
 if(DB&&key.startsWith('a:')){if(!DBX.has(key))DBX.set(key,DB.list.find(x=>x.key===key)||null);return DBX.get(key)}return resolveFood(key)}
/* ---------- words to numbers: "a hundred and fifty", "one and a half", "half an", "a couple of" */
/* how a word sounds, so "avacado", "brocolini" and "stake" land on the food they meant */
const snd=w=>norm(w).replace(/[^a-z]/g,'').replace(/^wr/,'r').replace(/^kn/,'n').replace(/ph/g,'f').replace(/ch/g,'C').replace(/sh/g,'S').replace(/gh/g,'').replace(/c(?=[eiy]|ae)/g,'s').replace(/[cq]/g,'k').replace(/ck/g,'k').replace(/z/g,'s').replace(/[aeiouy]+$/,'').replace(/[aeiouy]+/g,'a').replace(/(.)\1+/g,'$1');
const lev=(a,b)=>{const m=a.length,n=b.length;if(!m||!n)return m+n;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]};
/* 0 to 1: spelling and sound together */
const near=(a,b)=>{a=a.replace(/ /g,'');b=b.replace(/ /g,'');if(a===b)return 1;const L=Math.max(a.length,b.length),A=snd(a),B=snd(b),e=1-lev(a,b)/L,h=1-lev(A,B)/Math.max(A.length,B.length,1);return e*.6+h*.4};
let VOC=null,VOCL=null,HEARX=new Map();
function vocab(){const L=lex();if(VOCL===L&&VOC&&VOC.db===!!DB)return VOC;VOCL=L;HEARX=new Map();const food=new Set(),all=new Set([...FILL,...SEP,...HOW,...U2,...Object.keys(U1),...Object.keys(NUM),...Object.keys(SIZE),...Object.keys(MEALW),'usual','same','yesterday','organic','sandwich','sandwiches','nothing','without']);
 for(const k of L.keys())for(const w of k.split(' '))if(w.length>3&&!all.has(w))food.add(w);for(const w of food)all.add(w);if(DB)for(const f of DB.list)for(const w of f.w)all.add(w);if(BR)for(const f of BR.list)for(const w of f.bw)all.add(w);
 const by=new Map();for(const w of food){const c=snd(w);by.set(c,by.has(c)?by.get(c).add(w):new Set([w]))}return VOC={food:[...food],all,by,db:!!DB}}
/* one word nobody knows, one food word that sounds the same: that's what they said */
function heard(w){const V=vocab(),k=st1(w);if(w.length<5||/\d/.test(w)||V.all.has(w)||V.all.has(k)||V.all.has(stem(w)))return w;if(HEARX.has(w))return HEARX.get(w);let r=w;const c=V.by.get(snd(k));
 const c2=c?[...c].filter(x=>x.length>4&&x[0]===k[0]&&near(x,k)>=.72):[],c3=c2.length>1&&c2.every(x=>lev(x,c2[0])<2)?[c2.sort((x,y)=>near(y,k)-near(x,k))[0]]:c2.length?c2:k.length>5?V.food.filter(x=>x[0]===k[0]&&Math.abs(x.length-k.length)<2&&lev(x,k)===1):[];if(c3.length===1)r=c3[0];HEARX.set(w,r);return r}
const SAME=[[/\bbuttered (toast|sourdough|bread|crumpets?)\b/g,'$1 with butter'],[/\b(big breakfast|big brekk(?:y|ie))\b(?=,? (?:of|with|was|and|,)|,|:)/g,'breakfast'],[/,? ?\b(?:medium[ -]rare|medium[ -]well|well[ -]done|blue[ -]rare|rare)\b/g,' '],[/\b(?:cooked|raw) weight\b/g,m=>m.split(' ')[0]],[/\b(?:slow cooker|air fryer|air fried|oven[ -]baked)\b/g,' '],[/\bchoc(?:olate)?[ -]chip (?=(?:cookie|biscuit|bickie|muffin|pancake|scone|ice cream|banana bread|loaf|slice|bun|hot cross)s?\b)/g,''],[/\b(?:pasta|spaghetti|penne|fettuccine|rigatoni) (?:with|and|in) (?:a )?(?:meat|mince|bolognese|ragu|beef) (?:sauce|ragu)\b/g,'spaghetti bolognese'],[/\b(beef|chicken|pork|prawn|tofu) and (?:broccoli|veg(?:gies?|etables?|e)?|cashews?|capsicum|noodles?) stir ?fry\b/g,'$1 stir fry'],[/\btuna steak\b/g,'tuna fillet'],[/\bseared\b/g,'grilled'],[/\bstakes?\b/g,'steak'],[/\b(chicken|caesar|caeser|salad|beef|lamb|tuna) rap\b/g,'$1 wrap'],[/\bsour (doe|though|do)\b/g,'sourdough'],[/\bpenny pasta\b/g,'penne'],[/\b(a|of|some) bred\b/g,'$1 bread'],[/\bfetter\b/g,'feta'],[/\bquinine\b|\bkeen wah?\b/g,'quinoa'],[/\bbrock ?o ?lee?ni\b/g,'broccolini'],[/\ba sigh\b/g,'acai'],[/\bmin(ts|ce) meat\b/g,'mince'],[/\bpro ?teen\b/g,'protein'],[/\bflap ?jacks?\b/g,'pancake'],[/\bmusli\b/g,'muesli'],[/\bbig mack?s?\b/g,'big mac'],[/\bsoop\b/g,'soup'],[/\bparm[aeio]+[jg][a-z]*na\b/g,'parmigiana'],[/\bshak ?sh?[aou]+ ?ka\b/g,'shakshuka'],
 /* the milk said before the coffee */[/\b(full cream|skim|skinny|light|lite|almond|oat|soy|macadamia|coconut|lactose free)(?: milk)? (latte|flat white|cappuccino|cap|coffee|piccolo)s?\b/g,(m,k,c)=>`${c} with ${k==='skinny'?'skim':k==='lite'?'light':k==='coconut'?'macadamia':k} milk`]];
/* "eye fillet, tartar" is raw beef, not the sauce and not cream of tartar */
const CUT='(?:beef )?(?:eye fillet|fillet steak|filet mignon|tenderloin|rump(?: steak)?|sirloin|scotch fillet|porterhouse)';
/* "with blueberries on top", "the skin on", "after my run", "from the servo": where, how or when, never a food */
const ASIDE=[[/\b(?:at|from) (?:a |the |my |our |mum'?s? |mate'?s? )*(?:barbecue|barbeque|bbq|party|wedding|buffet|airport|beach|park|pub|club|servo|bakery|butcher'?s?|markets?)\b/g,' '],[/\ba bit of everything\b/g,' '],[/\bmeal ?prep(?:ped)?\b/g,' '],[/\bon top of (?:that|this|which),? (?=i |we |had |there )/g,'also '],[/\b(?:(?:drizzled|sprinkled|scattered|spread|melted|poured|piled) )?(?:on|over|across) (?:the )?(?:very )?top(?: of (?:it|them|that|this|everything))?\b(?! of)/g,' '],[/\b(on|over) (?:the )?top of\b/g,'on'],
 [/\b(?:with |and )?(?:the |its )?(?:skin|fat|bone|shell)s? (?:still )?(?:on|off|in)\b/g,' '],[/\b(?:with|without) (?:the |its )?(?:skin|bone|shell)s?\b(?! (?:on|off|in)\b)/g,' '],
 [/\b(?:(?:and |then )?(?:one|a|another)? ?(?:just |right |straight )?(?:before|after|during|post|at)) (?:my |the |our |a |his |her )?(?:morning |arvo |afternoon |long |easy |big )?(?:gym|runs?|training|train|workouts?|sessions?|swim|ride|lift(?:ing)?|jog|walk|footy|sport|bed|sauna)(?: (?:session|workout|run|training))?\b/g,m=>/^(and |then )?(one|another)/.test(m)?' ':m.startsWith('and ')?' and ':' '],
 [/\b(?:went|been|popped|stopped|drove|headed|duck(?:ed)?) (?:over |down |in |out )?(?:to|at|by|into|past) (?:the |my )?[a-z' ]{2,22}?(?= (?:and|for|where|then|to (?:get|grab))\b|,)(?: (?:where|then|to))?/g,' ']];
function clean(t){t=norm(t);for(const[a,b]of ASIDE)t=t.replace(a,b);/* "some eggs, like three of them" */t=t.replace(/\b(?:some|a few) ((?:[a-z]+ ){0,2}[a-z]+s)((?: for (?:breakfast|lunch|dinner|a snack|brunch))?),? (?:(?:like|about|maybe|around|probably) )*(\d+|two|three|four|five|six|seven|eight|nine|ten) of (?:them|those)\b/g,'$3 $1$2')
 /* "500 g of mince made into four burgers, I ate two": only the share they ate */.replace(/\b(\d+) ?(?:g|grams?) (?:of )?((?:[a-z]+ ){0,2}mince) (?:made|turned|split|divided|shaped) (?:up )?into (\d+|two|three|four|five|six|eight|ten) (?:burgers?|patties|rissoles|meatballs|serves?|portions?|meals)[, ]*(?:(?:and|but) )?(?:i )?(?:ate|had|eaten) (\d+|one|two|three|four|five|six)\b(?: of (?:them|those))?/g,(m,g,n,a,b)=>{const N={one:1,two:2,three:3,four:4,five:5,six:6,eight:8,ten:10},A=N[a]||+a,B=N[b]||+b;return A>0&&B<=A?Math.round(g*B/A)+' g '+n:m});
 /* one food, not two */t=t.replace(/\bleft overs?\b/g,'leftover').replace(/\b(?:beef|lamb|pork|chicken|turkey) (rissoles?)\b/g,'$1').replace(/\bwrap from (?:guzman(?: y gomez)?|gyg|zambrero)\b/g,'burrito').replace(/\bchicken (?:and )?salad (wrap|roll|sandwich|sanga)(s?)\b/g,'chicken $1$2').replace(/\b(pasta|spaghetti|penne|gnocchi|ravioli|fett?uc?cine|tortellini) (with|and|in) (?:a |some )?tomato sauce\b/g,'$1 $2 pasta sauce').replace(/\b(?:subway )?foot ?long(?: [a-z]+){0,3}? (?:subway|sub)\b/g,'footlong').replace(/\b(foot ?long) (?:teriyaki |roast |bbq )?(?:chicken|meatball|turkey|ham|beef|tuna|steak|veggie|italian|pizza melt)(?: teriyaki| bmt| melt)?\b/g,'$1').replace(/\b(pad thai|pad see ew|laksa|ramen|pho|fried rice|nasi goreng|risotto|burrito(?: bowl)?|quesadilla|kebab|hsp|snack pack) with (?:some )?(?:chicken|beef|lamb|prawns?|pork|tofu|mixed meat)\b(?! (?:wings?|nuggets?|strips?))/g,'$1');t=t.replace(/\b(\d+|an?|one|two|three|four|five|six) ((?:(?:raw|cooked|fresh|crispy|spicy|teriyaki|salmon|tuna|prawn|chicken|avocado|avo|cucumber|and) )+)(?:sushi|hand) rolls?\b/g,'$1 sushi roll').replace(/\bsushi,? (\d+|an?|one|two|three|four|five|six) (?:hand )?rolls?\b(?: of)?(?:,? (?:raw|cooked|salmon|tuna|prawn|teriyaki|chicken|avocado|avo|cucumber)\b)*/g,'$1 sushi roll');t=t.replace(/\bquarter pounder/g,'quarterpounder');t=t.replace(/\b(pizza hut|dominos|domino's|crust|pizza capers) (?=\w)/g,'').replace(/\bmeat ?lovers?('s)?( pizza)?\b/g,'meat lovers pizza').replace(/\bsupreme\b(?! pizza)/g,'supreme pizza');t=t.replace(/\b(6|six)[- ]?inch\b( sub(way)?| roll)?/g,'sub').replace(/\b(12|twelve)[- ]?inch (sub(way)?|roll)\b/g,'footlong').replace(/\b(footlong|sub)( from subway)? (chicken teriyaki|teriyaki chicken|meatball|italian bmt|pizza melt|turkey|chicken strips?|chicken schnitzel|roast beef|veggie delite|chicken|ham|tuna)\b(?! (and|with))/g,'$1');t=t.replace(/\btar ?tar[ei]?\b|\btartar[ei]?\b/g,'tartare').replace(/\bcream of tartare\b/g,'cream-of-tartar');
 t=t.replace(new RegExp(`\\b${CUT}[\\s,]+(?:as |for |in |into |a |made into )*(?:steak |beef )?tartare\\b(?! sauce)`,'g'),'eye fillet tartare').replace(/\b(steak|beef|salmon|tuna)[\s,]+(?:as |for |made into |a )*tartare\b(?! sauce)/g,'$1 tartare');
 t=t.replace(/(^|[^a-z ] *|\b(?!fillet|steak|beef|salmon|tuna)[a-z]+ )tartare\b(?! sauce)/g,(m,a,i,all)=>a+(/fish|calamari|squid|prawn|chips|flathead|snapper|barra/.test(all)?'tartare sauce':'steak tartare')).replace(/cream-of-tartar/g,'');
 for(const[a,b]of SAME)t=t.replace(a,b);return dishes(t).replace(/[a-z]{5,}/g,heard)}
/* "beef sausages", "lamb stew", "apple pie": the first word says what kind, so it's one food. Counted apart they'd be there twice. A kind the list knows by its
   full name ("chicken curry", "fish pie") stays as it is; so do pasta, rice, noodles, toast and salads, which are weighed without the meat */
const DUPK=[[/\b(beef|lamb|pork|chicken|turkey|kangaroo|roo|venison|duck|veal|fish|salmon|tuna|prawns?|vegetable|veggie|veg|vegan|cheese|mushroom|pumpkin|lentil|bean|egg|steak|bacon|ham|pepperoni|margherita|hawaiian|meat|spinach|seafood|beef and bean|chicken and mushroom|steak and kidney|steak and cheese|ham and cheese|spinach and ricotta|pork and fennel) (sausages?|snags?|snaggers?|meatballs?|dumplings?|gyozas?|potstickers?|curry|curries|stews?|casseroles?|soups?|stir ?fry|stir ?fries|kebabs?|souvlakis?|tacos?|burgers?|pies?|pizzas?|ravioli|tortellini|risotto|koftas?|nachos|burritos?|quesadillas?|lasagn[ea]|quiche)\b/g],
 [/\b(chocolate|choc|apple|banana|blueberry|raspberry|strawberry|pumpkin|carrot|almond|peanut|lemon|orange|vanilla|caramel|coconut|cherry|cinnamon|custard|mango|date|walnut|white chocolate) (cakes?|cupcakes?|muffins?|cookies?|biscuits?|ice ?creams?|gelatos?|pies?|tarts?|slices?|dough?nuts?|scones?|brownies?|cheesecakes?|pancakes?|crumbles?|smoothies?|milkshakes?|thickshakes?)\b/g],
 [/\b(beef|lamb|chicken|calf|calfs|calves|ox|duck) (livers?)\b/g],[/\b(potato|sweet potato|pumpkin) (gnocchi)\b/g],[/\b(potato) (mash)\b/g]];
function dishes(t){t=t.replace(/\bcheese ?burger/g,'cheeseburger').replace(/\bcheese cake/g,'cheesecake').replace(/\begg muffin(s?)\b/g,'egg english muffin$1').replace(/\b(?:(?:dark |white |milk )?choc(?:olate)?|vanilla|strawberry|salted caramel|caramel|cookies and cream) (?:flavou?red )?(?=(?:whey|protein|casein|mass gainer)\b)/g,'');
 for(const[a]of DUPK)t=t.replace(a,(m,k,d,i,all)=>{if(byName(m)||!byName(d))return m;/* "a banana pancakes": two things said in one breath */if(/\b(?:an?|one) $/.test(all.slice(0,i))&&/s$/.test(d)&&!/s$/.test(k))return m;return d});return t}
function nums(t){
 t=' '+norm(t).replace(/½/g,' 1/2 ').replace(/¼/g,' 1/4 ').replace(/¾/g,' 3/4 ').replace(/['’]/g,'').replace(/(\d),(\d{3})\b/g,'$1$2').replace(/(\d)([a-z])/g,'$1 $2').replace(/([a-z])(\d)/g,'$1 $2').replace(/(\d+)\s*\/\s*(\d+)/g,(m,a,b)=>String(+(a/b).toFixed(2))).replace(/-/g,' ').replace(/[;:!?]/g,' . ').replace(/,/g,' , ').replace(/\.(?!\d)/g,' . ')+' ';
 t=t.replace(/\b(a|one|1|two|2|three|3) (cups?|tablespoons?|scoops?|slices?|glass(?:es)?|cans?|kilos?|serves?) and a half\b/g,(m,n,u)=>(({a:1,one:1,two:2,three:3})[n]||+n)+.5+' '+u).replace(/((?:\w+ )?[a-z]+)(?: ,)? (one|two|three|four|five|six|\d+) of (?:them|those|em)\b/g,'$2 $1');
 t=t.replace(/\b(one|two|three|four|five|six|seven|eight|nine|[1-9]) (?:to|or) (one|two|three|four|five|six|seven|eight|nine|[1-9]) hundred\b/g,(m,a,b)=>((NUM[a]||+a)+(NUM[b]||+b))*50).replace(/\b(\d{2,4}) (?:to|or) (\d{2,4})(?= (?:g|grams?|ml|mils?)\b)/g,(m,a,b)=>Math.round((+a+ +b)/2));
 let W=t.trim().split(/\s+/).filter(Boolean),o=[];
 for(let i=0;i<W.length;i++){const w=W[i];
  if(w==='couple'){o[o.length-1]==='a'&&o.pop();o.push(2);continue}
  if(w==='dozen'){const p=o[o.length-1];if(typeof p==='number'){o.pop();o.push(p*12)}else{p==='a'&&o.pop();o.push(12)}continue}
  if(w==='few'&&o[o.length-1]==='a'){o.pop();o.push(3);continue}
  if(w==='half'||w==='quarter'||(w==='quarters'&&o[o.length-1]===3)){let v=w==='half'?.5:.25;if(w==='quarters'){o.pop();v=.75}
   if(o[o.length-1]==='a'&&typeof o[o.length-3]==='number'&&o[o.length-2]==='and'){o.pop();o.pop();o.push(o.pop()+v)}else if(o[o.length-1]==='and'&&typeof o[o.length-2]==='number'&&!/^(cup|a|an)$/.test(W[i+1]||'')){o.pop();o.push(o.pop()+v)}
   else{o[o.length-1]==='a'&&o.pop();o.push(v)}
   if(/^(a|an)$/.test(W[i+1]||''))i++;else if(W[i+1]==='of'&&/^(a|an)$/.test(W[i+2]||''))i+=2;else if(W[i+1]==='dozen'){o.push(o.pop()*12);i++}continue}
  if(w==='hundred'||w==='thousand'){const m=w==='hundred'?100:1000,p=o[o.length-1];if(typeof p==='number'){o.pop();o.push(p*m)}else{p==='a'&&o.pop();o.push(m)}
   let j=i+1;if(W[j]==='and')j++;if(W[j]in NUM||/^\d+$/.test(W[j]||'')){let v=0,k=j;while(W[k]in NUM){v+=NUM[W[k]];k++}if(k===j){v=+W[j];k++}if(v>0&&v<m){o.push(o.pop()+v);i=k-1}}continue}
  if(w in NUM){let v=NUM[w];if(v>=20&&W[i+1]in NUM&&NUM[W[i+1]]<10&&NUM[W[i+1]]>0){v+=NUM[W[++i]]}
   /* "one fifty grams" */if(v>=1&&v<=9&&W[i+1]in NUM&&NUM[W[i+1]]>=20&&/^(g|gram|grams|ml|mil|mils)$/.test(W[i+2]||'')){v=v*100+NUM[W[++i]]}o.push(v);continue}
  if(/^\d+(\.\d+)?$/.test(w)){o.push(+w);continue}
  o.push(w)}
 return o}
/* ---------- the parse: words in, items out */
const phraseAt=(W,i,L)=>{for(let n=Math.min(6,W.length-i);n>0;n--){const s=W.slice(i,i+n);if(s.some(x=>x===','||x==='.'))continue;const k=s.map(x=>typeof x==='number'?String(x):st1(x)).join(' ');if(L.has(k))return{n,l:L.get(k)}}return null};
const unitOf=w=>{if(typeof w!=='string')return'';if(/^(k?cals?|calories?)$/.test(w))return'kcal';if(U1[w])return w;const s=w.endsWith('s')?w.slice(0,-1):w;if(U1[s]&&s.length>1)return s;const b=w==='glasses'?'glass':w==='dashes'?'dash':w==='splashes'?'splash':w==='bunches'?'bunch':w==='spoonfuls'?'spoonful':s;return U2.includes(b)?UA[b]||b:U2.includes(w)?UA[w]||w:''};
/* "the egg whites of 4 eggs", "4 eggs, just the whites": all one thing, 4 egg whites */
const EN='(\\d+|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:half )?a dozen|a couple(?: of)?)',EL_='(?:[\\s,]|\\b(?:but|like|just|only|so|as in|thats|its|it was|they were|and they were|and it was|i mean|meaning|basically|you know|um|uh|the|of the)\\b)*';
const EGR=[[new RegExp(`\\b(?:the )?(?:egg )?(white|yolk)s?(?: only)?,? (?:worth )?(?:of|from|out of) (?:like |about |the )*${EN} eggs?\\b`,'g'),'$2 egg $1s'],
 [new RegExp(`\\b${EN} eggs?,? worth of (?:the |just )*(?:egg )?(white|yolk)s?\\b`,'g'),'$1 egg $2s'],
 [new RegExp(`\\b${EN} eggs?\\b(?=[\\s,])(?!,? (?:the )?(?:\\d|and (?!they|it)))${EL_}\\b(?:egg )?(white|yolk)s\\b(?! of| from| worth| out)(?: only)?`,'g'),'$1 egg $2s']];
const eggs=t=>{t=norm(t).replace(/['’]/g,'').replace(/\beggwhite/g,'egg white');for(const[a,b]of EGR)t=t.replace(a,b);return t};
/* the same food said twice is one lot, unless they say it's another one */
const APART=/\b(another|extra|more|also|plus|as well|separate|separately|different|on top of that|other)\b/;
const finer=(a,b)=>a&&b&&a.id!==b.id&&((a.id==='egg'&&/^egg (white|yolk)$/.test(b.id))||(a.key[0]==='?'&&!!WHICH[a.key.slice(1)]&&WHICH[a.key.slice(1)][1].some(z=>key1(z[1])===b.id)));
function once(I,t){if(APART.test(norm(t)))return I;const out=[];
 for(const y of I){const x=y.l&&!y.box&&!/^(and|then|with|on|in|over|into|&|followed|after|alongside)$/.test(y.sep||'')&&out.find(x=>x.l&&!x.box&&(x.ml??-1)===(y.ml??-1)&&x.day===y.day&&(x.l.id===y.l.id||finer(x.l,y.l)||finer(y.l,x.l))&&(x.q==null||y.q==null||(x.q===y.q&&x.u===y.u)||!!U1[x.u]!==!!U1[y.u]));
  if(!x){out.push(y);continue}
  const k=finer(x.l,y.l)?y:x,o=k===x?y:x;if(k.q==null||(o.q!=null&&U1[o.u]&&!U1[k.u])){k.q=o.q;k.u=o.u}k.size=k.size||o.size;k.org=k.org??o.org;k.how=[...new Set([...x.how,...y.how])];k.sep=x.sep;k.link=x.link;out[out.indexOf(x)]=k}
 return out}
let IDN=0;const blank=()=>({id:++IDN,l:null,un:[],q:null,u:'',size:0,org:null,how:[],ml:null,day:0,link:0});
function parse(text,o={}){
 text=eggs(clean(text));const L=lex(),W=nums(text),out=[],no=new Set();let cur=blank(),meal=null,day=0,lead=null,trail=null,from=0,orgAll=null,sep=true,same=null,usual=null;
 const has=c=>!!(c.l||c.un.length),close=()=>{from=0;if(has(cur)){cur.ml=meal;cur.day=day;out.push(cur);cur=blank()}else if(cur.q!=null||cur.u||cur.org!=null||cur.size||cur.how.length){const k=blank();Object.assign(k,{q:cur.q,u:cur.u,org:cur.org,size:cur.size,how:cur.how});cur=k}};
 const tagMeal=(m,i)=>{/* "eggs for breakfast": said straight after the food, so it's about what came before */
  const adj=!sep&&(has(cur)||out.length)&&!lead;if(adj){close();for(let j=out.length-1;j>=0&&out[j].ml==null;j--)out[j].ml=m;trail=1;meal=null}else{close();meal=m;lead=1}};
 for(let i=0;i<W.length;i++){let w=W[i];
  if(w===','||w==='.'){close();if(w==='.')cur.link=0;sep=true;continue}
  const nx=W[i+1],s2=typeof w==='string'?w+' '+(nx??''):'',s3=s2+' '+(W[i+2]??'');
  /* meals and days */
  if(w==='yesterday'){day=-1;for(const x of out)if(x.ml!=null||!lead)x.day=-1;continue}
  if(/^last night/.test(s2)){day=-1;i++;tagMeal(3);continue}
  if(/^this morning/.test(s2)){i++;tagMeal(0);continue}if(/^(this )?(arvo|afternoon)$/.test(w)||/^this (arvo|afternoon)/.test(s2)){if(w==='this')i++;tagMeal(2);continue}
  if((w==='for'||w==='at'||w==='as')&&(nx in MEALW||((nx==='a'||nx==='my')&&W[i+2]in MEALW))){i+=nx in MEALW?1:2;tagMeal(MEALW[W[i]]);continue}
  if(typeof w==='string'&&w in MEALW&&!phraseAt(W,i,L)){tagMeal(MEALW[w]);continue}
  /* "same as yesterday", "the usual" */
  if(w==='same'){same={day:/yesterday/.test(W.slice(i).join(' '))?-1:0};const k=W.slice(i,i+7).findIndex(x=>x in MEALW);if(k>=0)same.ml=MEALW[W[i+k]];i+=Math.max(k,W.slice(i,i+7).indexOf('yesterday'),0);continue}
  if(w==='usual'){usual={};const k=W.slice(i,i+3).findIndex(x=>x in MEALW);if(k>=0){usual.ml=MEALW[W[i+k]];i+=k}continue}
  /* "to eggs", "for eggs": the phone heard two and four */
  if((w==='to'||w==='too'||w==='for')&&nx!=null&&(i===0||/^(had|ate|and|with|have|then|,|was|got)$/.test(W[i-1]))&&!has(cur)){const p=phraseAt(W,i+1,L);if((p&&p.l.u.e&&/s$/.test(W[i+p.n]))||(unitOf(nx)&&/s$/.test(nx))){close();cur.q=w==='for'?4:2;continue}}
  if(typeof w==='number'){
   const u=unitOf(nx),p0=phraseAt(W,i,L);if(p0&&p0.n>1&&!u){/* "2 minute noodles" */close();cur.l=p0.l;i+=p0.n-1;sep=false;continue}
   if(has(cur)&&cur.q==null){/* "chicken breast 200 grams": a weight straight after the food is its own */
    const j=i+(u?2:1),af=W[j],ends=af==null||af===','||af==='.'||af==='from'||af==='at'||SEP.has(af)||typeof af==='number';if(ends||trail===2||(u&&af!=='of'&&!sep&&U1[u]&&!out.some(x=>x.q!=null))){cur.q=w;cur.u=u;trail=2;if(u)i++;if(W[i+1]==='of'&&W[i+2]==='them')i+=2;continue}}
   {const pv=out[out.length-1],af=W[i+(u?2:1)];if(!has(cur)&&cur.q==null&&W[i-1]===','&&pv&&pv.l&&pv.q==null&&!pv.u&&(af==null||af===','||af==='.')){const bs=UA[u]||u,fit=bs&&!U1[u]&&(bs==='slice'||!(pv.l.u||{})[bs])&&out.slice(-3).reverse().find(x=>x.l&&x.q==null&&!x.u&&(bs==='slice'?/^\?(bread|toast)/.test(x.l.key)||x.l.f.has('sp')||x!==pv&&(x.l.u||{}).slice&&!/^(butter|cheese)$/.test(x.l.id):(x.l.u||{})[bs]))||pv;fit.q=w;fit.u=u;if(u)i++;continue}}
   if(has(cur)||cur.q!=null)close();cur.q=w;if(u&&!(phraseAt(W,i+1,L)||{n:0}).n){cur.u=u;i++;if(W[i+1]==='of')i++}else if(u){const p=phraseAt(W,i+1,L);/* "2 rashers of bacon" is bacon, "2 sausage rolls" is sausage rolls */if(W[i+1+1]==='of'||(p.n===1&&phraseAt(W,i+2,L)&&!SEP.has(W[i+2]))){cur.u=u;i++;if(W[i+1]==='of')i++}}
   sep=false;continue}
  /* organic, free range */
  const og=w==='organic'||w==='organically'?1:(s2==='non organic'||s2==='not organic')?(i++,0):(w==='regular'&&(nx==null||SEP.has(nx)||nx===','||nx==='.')&&!cur.size&&has(cur))?0:null;
  if(og!=null){const all=/\b(all|everything|both)\b/.test(W.slice(Math.max(0,i-5),i).join(' ')),nf=W[i+1],fw=nf!=null&&nf!==','&&nf!=='.'&&!SEP.has(nf)&&nf!=='ones'&&nf!=='one';if(all)orgAll=og;else if(fw&&(sep||!has(cur)||phraseAt(W,i+1,L))){if(has(cur))close();cur.org=og}else if(has(cur))cur.org=og;else if(out.length)out[out.length-1].org=og;continue}
  if(/^(grass fed|free range|pasture raised|cage free)/.test(s2)){i++;continue}
  /* leaving something out */
  if((w==='no'||w==='without'||(w==='not'&&nx==='any'))&&nx!=null){let j=i+1;if(nx==='any')j++;const p=phraseAt(W,j,L);if(p){close();no.add(p.l.id);i=j+p.n-1;continue}}
  if(w==='nothing'||(w==='on'&&(nx==='its'||nx==='it')&&W[i+2]==='own')){if(w==='on')i+=2;close();no.add('*');continue}
  const p=phraseAt(W,i,L),u=unitOf(w);
  if(p&&!(u&&p.n===1&&(nx==='of'||(cur.q!=null&&!has(cur)&&phraseAt(W,i+1,L)&&!SEP.has(nx))))){
   /* fillings: "a chicken and avocado sandwich" is dealt with after */
   if(cur.l){close()}else if(cur.un.length){/* unknown words in front, like a brand */cur.pre=cur.un.slice();cur.un=[]}
   cur.l=p.l;cur.said=W.slice(i,i+p.n).join(' ');i+=p.n-1;sep=false;continue}
  if(u){if(has(cur)&&cur.q==null&&cur.u==='')close();else if(has(cur))close();cur.u=u;if(cur.q==null)cur.q=1;if(nx==='of')i++;sep=false;continue}
  if(w==='sandwich'||w==='sandwiches'||w==='sanga'||w==='sanger'||w==='sandwhich'){close();const b={...blank(),box:1,ml:meal,day};out.push(b);sep=false;continue}
  if(SEP.has(w)){const lk=/^(with|on|in|topped|over|into|plus)$/.test(w);close();cur.link=lk?1:0;cur.sep=w;sep=w!=='with'&&w!=='on'&&w!=='in'||true;continue}
  if(w in SIZE&&typeof w==='string'){if(has(cur)&&W[i-1]!==','&&cur.l&&(nx==null||SEP.has(nx)||nx===','))cur.size=SIZE[w];else{if(has(cur))close();cur.size=SIZE[w]}continue}
  if(HOW.includes(w)){if(has(cur)&&!phraseAt(W,i+1,L))cur.how.push(w);else{if(has(cur)&&cur.l&&phraseAt(W,i+1,L))close();cur.how.push(w)}continue}
  if((w==='a'||w==='an')&&!has(cur)){if(cur.q==null)cur.q1=1;continue}
  if((w==='a'||w==='an')&&has(cur)&&cur.l){close();cur.q1=1;continue}
  if(w==='bit'||w==='little')cur.bit=1;
  if((w==='from'||w==='at')&&(has(cur)||(!sep&&out.length))){from=1;continue}
  if(FILL.has(w))continue;if(from)continue;if(w==='sum'||w==='sam')continue;
  cur.un.push(w);sep=false}
 close();
 let I=out;
 /* sandwiches and wraps: bread plus what came with it */
 I=boxes(I);
 /* leftover meal words: "a, b for lunch" where nothing led */
 for(const x of I){if(orgAll!=null&&x.org==null)x.org=orgAll}
 const tailMl=meal;if(!lead&&!I.some(x=>x.ml!=null)&&tailMl!=null)I.forEach(x=>x.ml=tailMl);
 I=blend(once(I,text));
 /* "I had Macca's, a big mac and fries": the shop isn't a food */if(I.length>1)I=I.filter(x=>x.l||!x.un.length||!/^(maccas?|mcdonalds?|kfc|hungry jacks?|hjs|subway|grilld|guzman|guzman y gomez|gyg|zambrero|oporto|takeaway|takeout|uber eats|menulog|doordash|delivery|woolies|coles|aldi)$/.test(x.un.join(' ')));
 for(const x of I)if(x.l&&x.l.id==='water')no.add('water');
 return{items:I.map(x=>settle(x)).filter(Boolean),no,same,usual,ml:meal,day,qty:cur.q!=null?{q:cur.q,u:cur.u}:cur.size?{size:cur.size}:null,org:orgAll!=null?orgAll:cur.org,W}}
/* "a smoothie with banana, milk and two eggs": the things in it are the smoothie, so it isn't counted on top of them */
const blend=I=>I.filter((x,i)=>{if(!x.l||x.l.as!=='smoothie')return 1;const in_=[];for(let j=i+1;j<I.length&&I[j].ml===x.ml&&I[j].day===x.day&&I[j].l&&(j>i+1||I[j].sep==='with')&&!/^(then|after|followed|alongside|also)$/.test(I[j].sep||'');j++)if(/milk|banana|berr|mango|peach|pineapple|apple|orange|fruit|honey|maple|yoghurt|kefir|protein|^egg|oats|date|butter|avocado|spinach|kale|cacao|cocoa|coconut|chia|flax|seed|juice|creatine|colostrum/.test(I[j].l.id+' '+I[j].l.as))in_.push(I[j]);return in_.length<2});
const SPREADY=/^(butter|margarine|avocado|peanut butter|almond butter|vegemite|jam|honey|nutella|ricotta|cream cheese|hummus)$/;
function boxes(I){const out=[];for(let i=0;i<I.length;i++){const x=I[i];if(!x.box){out.push(x);continue}
  /* fillings said before it, joined by "and" */const fill=[];while(out.length&&out[out.length-1].l&&!out[out.length-1].used&&(fill.length===0||I[I.indexOf(fill[0])].sep==='and')&&out[out.length-1].ml===x.ml&&!out[out.length-1].l.f.has('dr')){const y=out[out.length-1];if(y.q!=null&&fill.length===0&&y.q>1)break;fill.unshift(out.pop());if(y.sep!=='and'||y.q1||y.q!=null)break}
  const b=blank();b.l=byName('bread');b.q=2*(fill[0]&&fill[0].q>0&&fill[0].q<4?fill[0].q:1);b.u='slice';b.ml=x.ml;b.day=x.day;b.sand=1;b.asked={fill:fill.length||(I[i+1]&&I[i+1].link)?1:0};if(fill[0]){fill[0].q=null;b.org=null}
  out.push(b);for(const f of fill){f.inb=1;f.used=1;out.push(f)}
  for(let j=i+1;j<I.length&&I[j].l&&!I[j].box&&(I[j].link||I[j].sep==='and')&&I[j].ml===x.ml&&!I[j].l.f.has('dr');j++)I[j].inb=1}
 return out}
/* work out grams, or what's still missing */
const LASTQ=l=>{const r=TS.rec.find(x=>x.food.key===l.key);return r&&r.q>0?r:null};
const strict=n=>{if(!DB&&!BR)return null;const ws=words(n),L=search(n);return L.find(fd=>{const tw=new Set([...words(tidy(fd.n,fd.key).t),...(fd.bw||[]),...(fd.w1||[])]);return ws.every(w=>tw.has(w))&&(fd.w1||fd.w).length<=ws.length+2})||(/* "snickers", "red bull": the everyday list knows */typeof FIRST!=='undefined'&&FIRST.has(ws.join(' '))&&L[0])||null};
/* what they told it a word meant. Told once it's the first guess, told the same thing twice it stops asking */
/* a packet they've scanned or looked up before, said by its name */
const mineLike=n=>{const ws=words(n).filter(w=>w.length>2);if(!ws.length||!ws.some(w=>w.length>3))return null;const r=TS.rec.find(r=>{const f=r.food;if(!f||!(f.b||/^[obsu]:/.test(f.key||'')))return 0;const tw=new Set(words(f.n+' '+(f.b||'')));return ws.every(w=>tw.has(w))});return r?r.food:null};
const alias=n=>{const a=(VP.al||{})[key1(n)];if(!a)return null;const l=a.w?byName(a.w):a.fd?wrapFd(a.fd,tidy(a.fd.n,a.fd.key).t):null;return l?{l,n:a.n}:null},aliasOf=n=>{const a=alias(n);return a&&a.n>1?a.l:null};
function teach(n,l){const k=key1(n);if(k.length<3||!l||l.id==='my:')return;const o=VP.al=VP.al||{},was=o[k],e=byName(l.as||l.n)&&!l.fd?{w:l.as||l.n}:l.fd?{fd:snap(l.fd)}:null;if(!e)return;const same=was&&(e.w?was.w===e.w:was.fd&&was.fd.key===e.fd.key);delete o[k];o[k]={...e,n:same?was.n+1:1};const K=Object.keys(o);if(K.length>150)delete o[K[0]];saveVP()}
/* foods they log a lot, this meal first */
function oftens(ml,skip){const c={},from=addDays(todayK(),-45);for(const d in LOG.days){if(d<from)continue;for(const e of LOG.days[d].entries||[])for(const i of e.items||[e]){if(!i.key||/^(x:|r:x)/.test(i.key))continue;const o=c[i.key]=c[i.key]||{key:i.key,n:i.n||e.name,c:0};o.c+=(e.ml??-1)===ml?2:1}}
 return Object.values(c).filter(o=>o.c>=3&&!skip.has(o.key)).sort((a,b)=>b.c-a.c).map(o=>({fd:foodOf(o.key),n:o.n,d:'You have this a lot'})).filter(o=>o.fd)}
/* best guesses at words it didn't get: what they've told it before, what it sounds like, foods with that word in them, then what they usually eat */
function guesses(n,ml,o={}){n=clean(n).replace(/[^a-z0-9 ]/g,' ').trim();const out=[],seen=new Set(),skip=new Set((S?S.items:[]).filter(y=>y.l).map(y=>keyOf(y)));
 const add=(l,d,nme)=>{const t=nme||(l.fd?tidy(l.fd.n,l.fd.key).t:cap(l.as||l.n)),k=key1(t);if(seen.has(k)||seen.has(l.key)||out.length>=(o.max||5))return;seen.add(k);seen.add(l.key);out.push({l:t,d:d||'',food:l})};
 const a=alias(n);if(a)add(a.l,'What you picked last time');const ws=n.split(' ').filter(w=>w.length>2&&!FILL.has(w)&&!SIZE[w]),cn=ws.join(' ');
 if(cn){const R=[];for(const[k,l]of lex()){if(l.key==='0')continue;const kw=k.split(' ');let sc=near(st1(cn),k);
    if(ws.length>1||kw.length>1){/* each word they said against each word of the name */let hit=0;for(const w of ws){const b=Math.max(...kw.map(z=>{const v=near(st1(w),z);return z.length>3||v===1?v:0}));if(b>=.74)hit+=b*(w.length>4?1:.8)}sc=Math.max(sc,hit?hit/Math.max(ws.length,kw.length)*.9+.08:0)}
    if(l.key[0]==='?')sc-=.03;if(sc>=(kw.length>1||ws.length>1?.52:.62))R.push([sc,l])}
  R.sort((x,y)=>y[0]-x[0]);const top=R.length?R[0][0]:0;
  for(const[sc,l]of R)if(sc>=top-.2)add(l,'');
  if(DB||BR){const F=[],V=vocab(),cw=w=>{if(w.length<5||V.all.has(st1(w))||V.all.has(stem(w)))return w;let b=w,m=.76;for(const z of V.all)if(z[0]===w[0]&&Math.abs(z.length-w.length)<3){const v=near(w,z);if(v>m){m=v;b=z}}return b},cc=ws.map(cw).join(' ');for(const q of[cn,...(cc!==cn?[cc]:[]),...(ws.length>1?ws.filter(w=>w.length>3):[])])for(const fd of search(q).slice(0,8)){const T=tidy(fd.n,fd.key),tw=words(T.t+' '+(fd.b||'')),v=ws.reduce((s,w)=>s+(Math.max(0,...tw.map(z=>near(st1(w),z)))>=.74?1:0),0)/ws.length;if(v>=.5)F.push([v,fd,T])}
   F.sort((x,y)=>y[0]-x[0]);for(const[,fd,T]of F.slice(0,o.type?8:3))add(wrapFd(fd,T.t),fd.b||T.d)}}
 if(!o.type)for(const u of oftens(ml??-1,skip)){if(out.length>=4)break;add(wrapFd(u.fd,u.n),u.d,u.n)}
 return out}
function settle(x){
 if(x.l&&x.l.key==='0')return null;/* water */
 if(x.l&&x.l.key[0]==='+'){return{...x,multi:x.l.key.slice(1).split(',')}}
 if(!x.l){const n=x.un.join(' ');if(!n||x.un.every(w=>w.length<3))return null;x.guess=1;x.name=n;const al=aliasOf(n);if(al){x.l=al;x.usual=1;weigh(x);return x}const hit=mineLike(n)||strict(n);
  if(hit){x.fd=hit;x.l=wrapFd(hit,n)}else return x}
 else if(x.pre&&BR){/* a brand in front: "chobani yoghurt" */const ws=words(x.pre.join(' ')),bb=BR.list.filter(fd=>ws.some(w=>w.length>2&&fd.bw.includes(w)));if(bb.length){const c=search(x.pre.join(' ')+' '+x.l.as).filter(fd=>fd.key.startsWith('b:')&&ws.some(w=>fd.bw.includes(w)));if(c[0]){x.fd=c[0];const l=x.l;x.l={...wrapFd(c[0],tidy(c[0].n,c[0].key).t),u:{...l.u,...wrapFd(c[0],'').u},typ:l.typ,f:new Set([...l.f].filter(z=>z!=='o'&&z[0]!=='r'))};x.org=c[0].org?1:0}}}
 /* "spinach pie", "satay chicken": the words around it can name something more exact */
 if(x.l&&!x.fd&&DB&&!x.l.fd&&x.l.key[0]!=='0'&&((x.pre||[]).length||x.un.length)){const n=[...(x.pre||[]),x.said||x.l.as,...x.un].join(' '),fd=x.l.f.has('dr')||x.l.key==='?coffeemilk'?null:strict(n);if(fd&&fd.key[0]!=='b'){x.fd=fd;x.l=wrapFd(fd,n);x.name=n}}
 weigh(x);return x}
const wrapFd=(fd,n)=>{const u={};for(const[l,g]of fd.ms||[]){const m=/^1 ([a-z]+)/i.exec(l);if(!m)continue;const k=unitOf(m[1].toLowerCase());if(k&&!u[k])u[k]=+g;if(!u.e)u.e=+g}{/* a "mini" listed first isn't what "a Snickers" means */const us=unitsOf(fd),f1=us.find(x=>/^1 [a-z]/i.test(x.l)),d=us[defU(us)];if(u.e&&f1&&d&&d!==f1&&ODDU.test(f1.l)&&/^1 /.test(d.l))u.e=d.g}/* a whole family quiche isn't a serve */const one=(fd.ms||[]).map(m=>+m[1]).filter(g=>g>=60&&g<=400);if(u.e>450&&one.length)u.e=one[0];
 return{id:'fd:'+fd.key,n:cap(n||tidy(fd.n,fd.key).t),as:n,key:fd.key,u,typ:u.serve||u.slice||(u.e>=15&&u.e<=450?u.e:u.e>450?200:u.tbsp||(u.e?Math.max(10,u.e*3):100)),f:new Set(['a']),fd}};
const RAWW=x=>x.how.includes('raw')||x.how.includes('uncooked')||x.how.includes('dry');
function weigh(x){const l=x.l;if(!l)return;const u=l.u||{},q=x.q;x.g=0;x.est=0;x.need=0;
 if(l.fd&&l.key[0]==='r'){const s=(l.fd.ms[0]||[])[1]||100;x.g=(q||1)*s;x.lab=q&&q!==1?`${q} serves`:'1 serve';return}
 if(l.key[0]==='?'&&l.key!=='?coffeemilk'){x.lab='';return}
 if(x.u==='kcal'){/* "200 calories of chocolate" */const f=q>0&&fdOf(x);if(f&&f.k>0){x.g=Math.round(q/f.k*100);x.q=x.g;x.u='g';x.byg=0;return}x.u=''}
 if(q!=null&&U1[x.u]){x.g=q*U1[x.u];x.byg=1;return}
 const big=x.size,sz=big===1?'small':big===3?'large':big===2?'regular':'';
 if(x.u){const w=x.u==='serve'?(u.serve||l.typ):u[x.u]||(x.u==='piece'?u.fillet||(l.fd&&l.fd.b?u.serve:0):0)||(x.u==='spoon'?u.tbsp:0)||(x.u==='breast'||x.u==='thigh'?u.e:0)||UG[x.u]||l.typ;x.g=(q||1)*w*(sz&&!u[sz]?(big===1?.75:big===3?1.35:1):1);if(sz&&u[sz]&&/^(cup|mug|glass|bowl|serve)$/.test(x.u))x.g=(q||1)*u[sz];return}
 if(sz&&u[sz]){x.g=(q||1)*u[sz];return}
 if(q>=20&&!x.u&&u.e*q>2500){x.g=q;x.u='g';x.byg=1;return}/* "250" steak is grams */
 if(q!=null&&!x.u&&u.whole&&q<4){x.g=q*u.whole;return}/* half a watermelon */
 if((q!=null||x.q1)&&u.e){x.g=(q??1)*u.e*(big===1?.75:big===3?1.3:1);if(x.q==null)x.q=1;return}
 if(q!=null&&q>=20&&!u.e){x.g=q;x.u='g';x.byg=1;return}/* "150 rice" */
 if(q!=null&&u.cup&&q<5){x.g=q*(l.typ||u.cup);x.est=1;return}
 x.g=l.typ||u.e||100;x.est=1;
 /* said "eggs" with no number: worth asking. A bit of mayo isn't */
 if(l.f.has('a')&&!x.bit&&!x.inb)x.need=1;if(x.bit)x.g*=.6;
 if(x.inb&&u.slice)x.g=u.slice*(u.slice<30?2:1);if(x.inb&&l.typ>90)x.g=80}
const FAT=new Set(['butter','olive oil','ghee','tallow','coconut oil','margarine']);
const VPK='lab.voice.v1';let VP=(()=>{const v=load(VPK);return v&&v.p?v:{v:1,p:{},say:1}})();const saveVP=()=>put(VPK,VP);
/* an answer given twice running stops being asked */
const usualOf=k=>{const p=VP.p[k];return p&&p.n>=2?p.v:null},learn=(k,v)=>{const p=VP.p[k];VP.p[k]=p&&p.v===v?{v,n:p.n+1}:{v,n:1};saveVP()};

/* ================= one session: what's been said, what's still missing ================= */
let S=null;
const fresh=()=>({items:[],no:new Set(),day:0,ml:null,heard:[],asked:new Set(),said:'',phase:'listen',q:null,tap:0,name:''});
const nm=x=>x.l?low(x.n||x.l.as||x.l.n):x.name||'that',low=t=>/^[A-Z]{2}/.test(t)?t:t.charAt(0).toLowerCase()+t.slice(1);
const COUNT=/^(egg|egg white|egg yolk|sausage|chicken wing|drumstick|chicken nugget|chicken strip|chicken breast|chicken thigh|lamb chop|pork chop|lamb shank|rissole|meatball|fish finger|prawn|oyster|calamari|pancake|waffle|crumpet|bagel|bread roll|wrap|croissant|banana|apple|orange|mandarin|pear|grape|strawberry|blueberry|raspberry|kiwi fruit|peach|nectarine|plum|cherry|date|potato|carrot|tomato|mushroom|almond|cashew|walnut|macadamia|peanut|pistachio|brazil nut|tim tam|biscuit|donut|lolly|rice cake|cracker|sausage roll|meat pie|burger|taco|dumpling|spring roll|dim sim|arancini|falafel|hash brown|olive|protein bar|muesli bar|beer|full strength beer|mid strength beer|low carb beer|cider)$/;
const isC=x=>x.l&&COUNT.test(x.l.id),many=x=>{const n=nm(x);return isC(x)&&!/s$/.test(n)&&(x.l.u.e||99)<=130?plural(n):n};
const title=x=>{const n=nm(x),e=x.l&&x.l.u.e||0;return cap(isC(x)&&!/s$/.test(n)&&(x.u?e<20:(x.q!=null?x.q>1:x.g>e*1.4))?plural(n):n)};
const mlx=x=>x.ml??S.ml??S.slot??mlOf(nowMin()),dayx=x=>x.day||S.day||0,mates=x=>S.items.filter(y=>y!==x&&mlx(y)===mlx(x)&&dayx(y)===dayx(x)),isId=(x,re)=>!!x.l&&re.test(x.l.id);
const known=x=>x.l&&(x.l.key[0]!=='?'||x.key);
const keyOf=x=>{if(!x.l)return'';if(x.key)return x.key;if(x.l.raw&&x.byg&&x.raw)return x.l.raw;return x.l.key};
const fdOf=x=>x.l&&x.l.fd||x.fd&&x.l&&x.l.key===x.fd.key&&x.fd||foodOf(keyOf(x));
const setL=(x,name)=>{const l=byName(name);if(!l)return;const was=x.l;x.l=l;x.as=name;x.n=name;if(x.q1===undefined&&x.q==null&&was&&was.id==='bread'&&!x.sand)x.need=1;weigh(x);
 if(l.f.has('sp')&&(was&&was.id==='bread'))x.n=name.replace(/ bread$/,'')+(x.toast||/toast/.test(x.said||'')?' toast':/bread|dough/.test(name)&&!/bread$/.test(name)?'':' bread')};
const MILKY=/^(full cream milk|light milk|skim milk|lactose free milk|raw milk|almond milk|oat milk|soy milk|macadamia milk|milk)$/,COFM={'macadamia milk':'a:11202009','light milk':'a:11202002','skim milk':'a:11202003','almond milk':'a:11202009','oat milk':'a:11202009','soy milk':'a:11202009'};
const POUR=/^(oats|muesli|weetbix|corn flakes|nutrigrain|cereal|protein powder)$/;
/* tidy a batch before it joins the list */
function join(p){for(const n of p.no)S.no.add(n);let add=[];
 for(const x of p.items){if(x.multi){/* "big mac meal with a large coke": the drink they name is the meal's drink, and the same for the chips */const af=p.items.slice(p.items.indexOf(x)+1).filter(y=>y.l&&!y.multi&&y.ml===x.ml&&y.day===x.day),said=n=>n==='coke'?af.some(y=>y.l.f&&y.l.f.has('dr')||/^(water|milkshake|thickshake)$/.test(y.l.id))||p.no.has('water'):n==='hot chips'&&af.some(y=>/^hot chips?$/.test(y.l.id));for(const n of x.multi){if(said(n))continue;const y=blank();y.l=byName(n);y.ml=x.ml;y.day=x.day;if(x.multi[0]==='wrap')y.inb=n!=='wrap';weigh(y);if(n==='wrap'){y.q=1;weigh(y)}add.push(y)}continue}add.push(x)}
 for(let i=0;i<add.length;i++){const x=add[i],y=add[i-1];/* milk that belongs to the drink before it */
  if(y&&isId(x,MILKY)&&x.q==null&&mlOK(x,y)){if(isId(y,/^(coffee|flat white)$/)){if(y.l.id==='coffee')y.l=byName('flat white');if(x.l.id!=='milk')y.key=COFM[x.l.id]||'a:11202001';weigh(y);add.splice(i--,1);continue}
   if(isId(y,/^(tea|long black)$/)){x.g=30;x.pour=30;x.need=0;x.est=1}}
  if(isId(x,MILKY)&&x.q==null&&!x.pour){const z=[...S.items,...add].find(z=>z!==x&&isId(z,POUR)&&mlOK(x,z));if(z){x.pour=z.l.id==='protein powder'?250:150;x.g=x.pour;x.est=1;x.need=0}}}
 /* "3 egg omelette": the eggs are the omelette */
 {const o=add.find(x=>isId(x,/^omelette$/)),e=o&&add.find(x=>isId(x,/^egg$/)&&x.q>0&&!x.u&&mlOK(x,o));if(e&&o.q==null||e&&o.q===1){o.g=e.g||e.q*51;o.q=null;o.est=1;o.need=0;add.splice(add.indexOf(e),1)}}
 for(const x of add)if(x.l&&/toast/.test(x.said||''))x.toast=1;
 S.items.push(...add);if(p.ml!=null&&!add.length&&!p.same&&!p.usual)S.ml=p.ml;if(p.day&&!add.length)S.day=p.day;return add}
const mlOK=(a,b)=>(a.ml??-1)===(b.ml??-1)&&a.day===b.day;
const fromEntry=(i,n)=>{const f=itemFood(i,n),x=blank();x.l=wrapFd(f.food,i.n);x.n=i.n===f.food.n?tidy(f.food.n,f.food.key).t:i.n;x.g=i.g||f.g;x.done=1;x.org=i.org||(orgKey(i.key)&&TS.org[i.key])?1:0;return x};
function recall(o){/* "same as yesterday" and "the usual" */
 const ml=o.p.ml??S.ml??mlOf(nowMin()),day=addDays(todayK(),o.day??0);
 const es=((LOG.days[day]||{}).entries||[]).filter(e=>o.p.ml==null||(e.ml??mlOf(new Date(e.t).getHours()*60))===ml);
 const out=[];es.forEach((e,j)=>{(e.items||(e.key||e.g?[e]:[])).forEach((i,k)=>{const x=fromEntry({...i,n:i.n||e.name},j*50+k);if(o.p.ml==null)x.ml=e.ml??null;out.push(x)})});return out}
const usualMeals=ml=>{const R=TS.recipes.filter(r=>r.items.length),w=ml!=null?ML[ml].toLowerCase().slice(0,5):'',a=R.filter(r=>/usual/i.test(r.n)||(w&&r.n.toLowerCase().includes(w))).map(r=>({n:r.n,its:r.items.map(i=>({key:i.food.key,n:i.food.n,g:i.g/r.sv,q:i.q,ul:i.ul,kcal:0}))}));
 const cnt={},from=addDays(todayK(),-45);for(const k in LOG.days){if(k<from)continue;/* everything in that meal that day, as one */const E=LOG.days[k].entries.filter(e=>(e.ml??-1)===(ml??mlOf(nowMin())));if(!E.length)continue;const its=E.flatMap(e=>e.items||[{key:e.key,n:e.name,g:e.g,kcal:e.kcal,p:e.p,c:e.c,f:e.f}]),id=its.map(i=>i.n).sort().join('|'),c=cnt[id]=cnt[id]||{n:E.map(e=>e.name).join(', '),its,c:0};if(its.every(i=>i.key||i.g))c.c++}
 return[...a,...Object.values(cnt).sort((x,y)=>y.c-x.c)].slice(0,5)};
/* ---------- the questions. Only what's missing, most important first ---------- */
const andList=a=>listAnd(a);
function amtOpts(x){const l=x.l,u=l.u,o=[];const add=(t,g,q,un)=>{if(!o.some(z=>Math.abs(z.g-g)<g*.08))o.push({l:t,g,q,u:un})},last=LASTQ({key:keyOf(x)});
 const seen=(LOG.days[todayK()]||{}).entries;if(last){const g=last.ul==='g'?last.q:(unitsOf(last.food).find(z=>z.l===last.ul)||{g:0}).g*last.q;if(g>0&&g<2000)o.push({l:`Same as last time, ${Math.round(g)} g`,g,q:g,u:'g',last:1})}
 if(l.fd&&l.key[0]!=='r'&&(l.fd.ms||[]).length>1){for(const[t,g]of l.fd.ms.filter(m=>m[1]>=5&&m[1]<=700).slice(0,4)){const c=cap(String(t).replace(/^1 /,'').replace(/ \(.*\)$/,''));add(`${c}, ${Math.round(g)} g`,+g,+g,'g')}add('100 g',100,100,'g');add('200 g',200,200,'g')}
 else if(u.e&&(u.e<100||l.f.has('sp')||u.slice===u.e)){for(const n of u.e<10?[5,10,20,30]:l.typ/u.e>4?[3,5,8,10]:[1,2,3,4])add(String(n),n*u.e,n,'')}
 else if(l.f.has('dsh')||l.f.has('pm')){add('Small bowl, 300 g',300,300,'g');add('Normal bowl, 400 g',400,400,'g');add('Big bowl, 550 g',550,550,'g')}
 else if(u.schooner){add('Can or bottle',u.can||332,1,'can');add('Schooner',425,1,'schooner');add('Pint',570,1,'pint');if(u.can)add('Two',2*u.can,2,'can');add('Three',3*(u.can||332),3,'can')}
 else if(u.palm){add('Palm size, 120 g',120,1,'palm');if(u.e)add(`1 whole, ${u.e} g`,u.e,1,'');add('200 g',200,200,'g');add('300 g',300,300,'g')}
 else if(u.small&&u.large){add('Small',u.small,1,'');add('Medium',u.medium||u.regular||l.typ,1,'');add('Large',u.large,1,'')}
 else if(l.f.has('dr')){if(u.glass){if(l.f.has('a')&&!u.can&&!u.shot)add('Half a glass',u.glass/2,.5,'glass');add('A glass',u.glass,1,'glass')}if(u.can)add('A can',u.can,1,'can');if(u.bottle)add('A bottle',u.bottle,1,'bottle');if(u.shot){add('One',30,1,'shot');add('Two',60,2,'shot');add('Three',90,3,'shot')}if(u.cup&&!u.glass)add('A cup',u.cup,1,'cup')}
 else if(u.cup){add('Half a cup',u.cup/2,.5,'cup');add('1 cup',u.cup,1,'cup');add('1½ cups',u.cup*1.5,1.5,'cup');if(u.bowl)add('A bowl',u.bowl,1,'bowl')}
 else if(u.tbsp){add('1 tablespoon',u.tbsp,1,'tbsp');add('2 tablespoons',u.tbsp*2,2,'tbsp')}
 else if(u.e){const g=n=>', '+Math.round(u.e*n)+' g';add('Half'+g(.5),u.e/2,.5,'');add('One'+g(1),u.e,1,'');add('Two'+g(2),u.e*2,2,'')}
 else for(const[k,n]of Object.entries(u).slice(0,3))add('A '+k,n,1,k);
 if(l.id==='avocado'){o.length=0;add('Quarter',40,.25,'');add('Half',80,.5,'');add('A whole one',159,1,'')}
 if(!u.e&&o.length<3&&!l.f.has('dr'))for(const k of l.typ<60?[.5,1,2]:[0,0,0].map((z,i)=>(i+1)*100/l.typ)){const g=Math.max(5,Math.round(l.typ*k/5)*5);add(g+' g',g,g,'g')}
 return o.slice(0,5)}
const unitQ=x=>{const u=x.l.u,n=many(x);if(x.l.f.has('dsh')||x.l.f.has('pm'))return`How much ${nm(x)} all up?`;if(u.e&&!x.l.fd&&(u.e<100||u.slice===u.e)&&x.l.id!=='avocado')return x.l.id==='tuna'||x.l.id==='sardine'?`How many tins of ${nm(x)}?`.replace('tins of tinned','tins of'):/^oysters? kil/.test(nm(x))?'How many oysters?':x.l.id==='bacon'?'How many rashers of bacon?':/chocolate$/.test(x.l.id)&&u.square?`How many squares of ${nm(x)}?`:x.l.f.has('sp')||u.slice===u.e?`How many slices of ${nm(x)}?`:`How many ${/s$/.test(n)?n:plural(n)}?`;return/[^s]s$/.test(nm(x))||/chips|wedges|noodles/.test(nm(x))?`How big a serve of ${nm(x)}?`:`How much ${nm(x)}?`};
function applyAmt(x,o){x.q=o.q;x.u=o.u;x.size=0;if(o.u==='g'){x.byg=o.last?0:1;x.g=o.q;x.est=0;if(o.last&&x.l.raw&&TS.rec.find(r=>r.food.key===x.l.raw))x.byg=0}else{weigh(x);x.g=o.g||x.g;x.est=0}x.need=0}
/* understand an amount on its own: "two", "about 200 grams", "a cup and a half" */
function amtFrom(t,x){t=norm(t).replace(/(\d+(?:\.\d+)?) ?(?:oz|ounces?)\b/g,(m,a)=>Math.round(a*28.35)+' g').replace(/(\d+(?:\.\d+)?) ?(?:lbs?|pounds?)\b/g,(m,a)=>Math.round(a*454)+' g');
 const cal=/(\d+) ?(k?cals?|calories|kj|kilojoules)\b/.exec(t);if(cal){const f=fdOf(x),k=cal[1]/(/^k(j|ilo)/.test(cal[2])?4.184:1);if(!f||!(f.k>0))return false;x.g=Math.round(k/f.k*100);x.q=x.g;x.u='g';x.byg=0;x.size=0;x.need=0;x.est=0;return x.g>0}
 t=t.replace(/\b(heaps|lots|loads|plenty|massive|a lot|giant|full)\b/g,'large').replace(/\b(tiny|a bit|not much|not a lot|a touch)\b/g,'small').replace(/\b(normal|average|standard|usual)\b/g,'medium');const W=nums(t.replace(/\b(a|one) cup and a half\b/,'1.5 cups'));let q=null,u='',size=0;for(let i=0;i<W.length;i++){if(typeof W[i]==='number'&&q==null){q=W[i];u=unitOf(W[i+1])}else if(q==null&&unitOf(W[i])){q=1;u=unitOf(W[i])}else if(W[i]in SIZE&&!size)size=SIZE[W[i]]}
 if(q==null&&/\b(whole|one|a)\b/.test(W.join(' '))&&x.l.u.e&&!size)q=1;if(q==null&&/palm|hand/.test(t)){q=1;u='palm'}if(q==null&&!size)return false;x.q=q;x.u=u;x.size=size;x.need=0;x.est=0;x.q1=1;if(q==null&&!(x.l.u||{})[['','small','regular','large'][size]])x.g=(x.l.typ||x.l.u.e||100)*(size===1?.65:size===3?1.4:1);else weigh(x);x.est=q==null?1:0;x.need=0;return x.g>0}
/* "spaghetti and meatballs": one amount for the lot, then each part on its own line. Meatballs they counted stay counted */
const DISH=[['spaghetti',.45],['pasta sauce',.27],['meatball',.28]];
function split(x){const n=/^meatball/.test(x.said||'')&&x.q>0&&!x.u?x.q:0,i=S.items.indexOf(x),mb=n*25,tot=n?mb/.28:x.g,rest=n?Math.min(tot,550)-Math.min(mb,150):0,P=[];
 for(const[nme,sh]of DISH){const y=blank();y.l=byName(nme);y.n=nme==='meatball'?'meatballs':nme;y.ml=x.ml;y.day=x.day;y.org=x.org;y.dish=1;if(n&&nme==='meatball'){y.q=n;weigh(y)}else{weigh(y);y.g=Math.round((n?rest*sh/.72:tot*sh)/5)*5;y.est=1}y.need=0;P.push(y)}
 S.items.splice(i,1,...P)}
const resize=(L,g)=>{const t=L.reduce((a,x)=>a+x.g,0);for(const x of L){x.g=Math.round(x.g*g/t/5)*5;x.q=null;x.u='';x.est=1;x.need=0}};
const adds=(x,n,g)=>{const y=blank();y.l=byName(n);if(!y.l)return null;y.n=n;y.ml=x.ml;y.day=x.day;weigh(y);if(g)y.g=g;y.est=1;y.need=0;y.of=x.id;S.items.push(y);return y};
const Yn=/^(no|nope|nah|none|nothing|neither|not really|plain|dry|without|no thanks|didnt|nothing else)\b/,Ys=/^(yes|yeah|yep|yup|correct|all|both|everything|all of (them|it))\b/;
const uOpts=(q,x,t)=>[...guesses(t,mlx(x)).map(g=>({l:g.l,d:g.d,go(){q.put(g.food)}})),{l:'Leave it out',go(){drop(x)}}];
/* the kind they have most goes first */
const usedAt=n=>{const l=n.startsWith('a:')?{key:n}:byName(n),i=l?TS.rec.findIndex(r=>r.food.key===l.key||(l.raw&&r.food.key===l.raw)):-1;return i<0?999:i},byUse=(L,k)=>{const p=VP.p['w:'+k],f=n=>p&&p.v===n?-1:usedAt(n);return L.map((z,i)=>[f(z[1]),i,z]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(z=>z[2])};
/* any food at all, for a question whose own answers didn't cover it */
const anyFood=t=>{const y=parse(t).items.find(y=>y.l&&!y.multi&&y.l.key[0]!=='?');if(y)return y;const g=guesses(t,null,{type:1,max:1})[0];if(!g||g.food.key[0]==='?'||near(key1(clean(t)),key1(g.l))<.72)return null;const z=blank();z.l=g.food;weigh(z);return z};
/* put a food in beside another: a spread, a filling, what it was cooked in */
const beside=(x,l,g)=>{const y=blank();y.l=l;y.n='';y.ml=x.ml;y.day=x.day;y.inb=x.sand;weigh(y);if(g)y.g=g;y.est=1;y.need=0;y.of=x.id;S.items.push(y);return y};
function nextQ(){const A=S.asked,Q=(id,o)=>A.has(id)?null:{id,...o};let q;
 for(const x of S.items)if(!x.l){q=Q('u'+x.id,{x,t:`What was “${x.name}”?`,s:`I didn't catch ${x.name}. What was it?`,h:'Say it another way, or pick one.',food:1,put(l){teach(x.name,l);x.l=l;x.n='';weigh(x)},re(t){this.o=uOpts(this,x,t)},free(t){const p=parse(t).items.filter(y=>y.l&&!y.multi);if(!p.length)return false;const i=S.items.indexOf(x);p.forEach(y=>{y.ml=y.ml??x.ml;y.day=x.day;if(y.q==null&&x.q!=null){y.q=x.q;y.u=x.u;weigh(y)}});if(p.length===1)teach(x.name,p[0].l);S.items.splice(i,1,...p);return true},skip(){drop(x);(S.out=S.out||[]).push(x.name)}});if(q){q.o=uOpts(q,x,x.name);if(q.o.length>1)q.h='Is it one of these? Or say it another way.';return q}}
 for(const x of S.items){if(known(x)||!x.l||x.done)continue;const k=x.l.key.slice(1);
  if(k==='chicken'&&x.inb){setL(x,'chicken breast');x.g=80;x.q=null;x.need=0;x.est=1;continue}
  if(k==='milk'&&x.pour===undefined&&x.q==null&&mates(x).some(y=>isId(y,/^(tea)$/)))x.pour=30;
  const pick=n=>{if(n.startsWith('a:')){x.key=n;weigh(x)}else if(n==='_dash'){setL(x,'long black');adds(x,'full cream milk',30)}else{const p=x.pour;setL(x,n);if(p){x.g=p;x.need=0;x.est=1}else if(k==='milk'&&x.q==null)x.need=1}if(k==='coffee'&&n==='flat white'&&x.q==null){x.q=1}};
  const us=usualOf('w:'+k);if(us&&WHICH[k][1].some(z=>z[1]===us)){pick(us);x.usual=1;continue}
  const W=byUse(WHICH[k][1].filter(z=>!(z[1]==='soy milk'&&soyOff())),k),swap=l=>{const p=x.pour;x.l=l;x.key='';x.n='';if(x.q==null&&!p)x.need=1;weigh(x);if(p){x.g=p;x.need=0;x.est=1}};q=Q('w'+x.id+k,{x,...(k==='coffeemilk'?{}:{food:1,put:swap}),t:WHICH[k][0],o:W.map(([l,n])=>({l,go(){pick(n);learn('w:'+k,n)}})),free(t){const lw=norm(t).split(/[^a-z]+/),op=W.find(z=>norm(z[0]).split(/[^a-z]+/).some(w=>w.length>2&&!/^(with|like|flat|dash|milk|cream|and)$/.test(w)&&lw.includes(w)&&!W.some(y=>y!==z&&norm(y[0]).split(/[^a-z]+/).includes(w))));if(op){pick(op[1]);learn('w:'+k,op[1]);const am=nums(t);if(x.need&&am.some(z=>typeof z==='number'))amtFrom(t,x);return true}
    const lk=norm(t).replace(/[^a-z0-9 ]/g,' ').replace(/\b(it|was|were|its|just|a|an|the|some|with|and|on|one|kind|of|ones|had)\b/g,' ').trim();
    if(k==='fish'){const g=/\b(raw|sashimi)\b/.test(lk)?'sashimi':/\b(pan|steam\w*|poach\w*|bak\w*|oven|air|smoked)\b/.test(lk)?'grilled fish':'';if(g){pick(g);return true}}
    if(k==='mince'){const g=/wagyu|fat|chuck|cheap|butcher/.test(lk)?'regular mince':/star|premium|heart|extra|5|10/.test(lk)?'lean mince':'';if(g){pick(g);return true}}
    if(k!=='coffeemilk'&&k!=='coffee'&&lk&&!byName(lk+' '+k)&&!/\d/.test(lk)){/* "gluten free" bread, "prawn" pizza */const fd=strict(lk.includes(k)?lk:lk+' '+k);if(fd){swap(wrapFd(fd,lk.includes(k)?lk:lk+' '+k));return true}}
    if(k==='pizza'&&lk){pick(/meat|beef|lamb|sausage|salami|prawn|seafood|bacon|pepperoni|chorizo|bbq/.test(lk)?'meat pizza':/ham|pineapple/.test(lk)?'ham pizza':/chicken/.test(lk)?'chicken pizza':/cheese|garlic|marg/.test(lk)?'cheese pizza':'vegetable pizza');return true}
    const p=parse(t).items.find(y=>y.l&&y.l.id!==x.l.id&&(y.l.key[0]!=='?'||y.l.id==='flat white'));if(k==='coffeemilk'){const m=p&&MILKY.test(p.l.id)&&(COFM[p.l.id]||'a:11202001')||(/\b(soy|macadamia|coconut|almond|oat|rice|nut|plant)\b/.test(t)?'a:11202009':/\b(full|normal|regular|whole|cream|raw|a2|jersey|lactose|zymil|goats?)\b/.test(t)?'a:11202001':/\b(light|lite|low)\b/.test(t)?'a:11202002':'');if(!m)return false;pick(m);learn('w:'+k,m);return true}
    if(!p){const f=parse(t+' '+k).items.find(y=>y.l&&y.l.key[0]!=='?');if(!f||f.l.id===x.l.id||f.l.id==='bread'){const y=anyFood(t);if(!y)return false;swap(y.l);return true}if(f.l.fd){swap(f.l);return true}pick(f.l.id==='chicken'?'':f.l.as);return true}if(p.l.fd)swap(p.l);else pick(p.l.as);if(p.q!=null&&x.q==null){x.q=p.q;x.u=p.u;x.need=0;weigh(x)}return true},skip(){pick(W[0][1]);x.est=1}});if(q)return q}
 for(const x of S.items)if(x.l&&x.l.id==='pasta'&&!x.done&&!x.dish&&!x.saucd){const M=mates(x);if(M.some(y=>isId(y,/^meatball$/))){x.saucd=1;if(!S.no.has('*')&&!S.no.has('pasta sauce')&&!M.some(y=>isId(y,/sauce|pesto|^gravy$/)))adds(x,'pasta sauce',110)}}
 for(const x of S.items.slice())if(x.l&&x.l.f.has('dsh')&&!x.done&&/^meatball/.test(x.said||'')&&x.q>0&&!x.u)split(x);
 const need=S.items.filter(x=>x.need&&!x.done&&known(x));
 for(const x of need){q=Q('a'+x.id,{x,t:unitQ(x),o:[...amtOpts(x).map(o=>({l:o.l,go(){applyAmt(x,o)}})),{l:'Not sure',go(){x.need=0;x.est=1}}],amt:1,free:t=>amtFrom(t,x),skip(){x.need=0;x.est=1}});if(q)return q}
 for(const x of S.items.slice())if(x.l&&x.l.f.has('dsh')&&!x.done)split(x);
 if(!(avOn()&&av().g.includes('dairy'))&&!S.no.has('*')&&!S.no.has('parmesan')&&!S.no.has('cheese'))for(const x of S.items)if(!x.done&&x.l&&(x.l.f.has('pm')||(x.l.id==='pasta'&&(x.dish||x.saucd)))&&!mates(x).some(y=>isId(y,/parmesan|cheese|mozzarella|cheddar|pecorino/))){
  const put=g=>{if(+g)adds(x,'parmesan',+g)},us=usualOf('parm');if(us!=null&&!A.has('p'+x.id)){A.add('p'+x.id);put(us);if(+us)S.items[S.items.length-1].usual=1;continue}
  q=Q('p'+x.id,{x,t:'Any parmesan on top?',o:[['A sprinkle, 5 g',5],['A tablespoon, 10 g',10],['A handful, 20 g',20],['None',0]].map(([l,g])=>({l,go(){put(g);learn('parm',g)}})),
   free(t){const n=norm(t),p=parse(t).items.find(y=>y.l&&/cheese|parmesan|mozzarella|cheddar/.test(y.l.id));if(p&&p.l.id!=='parmesan'&&p.l.key[0]!=='?'&&p.l.id!=='cheese'){adds(x,p.l.as,p.est?0:p.g);return true}
    const g=/\b(sprinkle|little|bit|pinch|dash)\b/.test(n)?5:/\b(handful|heaps|lots|lot|loads|heap)\b/.test(n)?20:0;if(g){put(g);learn('parm',g);return true}
    const y=blank();y.l=byName('parmesan');if(/\d|spoon|gram|\b(one|two|three|four|five|ten|twenty|thirty|cup)\b/.test(n)&&amtFrom(t,y)){put(y.g);return true}if((p&&/parmesan|cheese/.test(p.l.id))||Ys.test(n)){put(10);learn('parm',10);return true}const z=anyFood(t);if(!z)return false;beside(x,z.l,z.q!=null?z.g:z.l.f.has('s')?0:20);return true},food:1,put(l){beside(x,l,l.f.has('s')?0:20)},none(){learn('parm',0)},skip(){}});if(q)return q}
 const bg=S.items.filter(x=>x.byg&&x.l&&x.l.raw&&x.raw==null&&!x.done&&x.g>=60);for(const x of bg){if(RAWW(x))x.raw=1;else if(x.how.some(h=>/cook|grill|roast|bak|fried|boil|steam|bbq/.test(h)))x.raw=0}
 const rw=bg.filter(x=>x.raw==null);if(rw.length){const us=usualOf('raw');if(us!=null)rw.forEach(x=>{x.raw=us;x.usual=1});else{const set=v=>{rw.forEach(x=>x.raw=v);learn('raw',v)};q=Q('raw'+rw.map(x=>x.id),{t:`Did you weigh the ${andList(rw.map(nm))} raw or cooked?`,h:'It changes the numbers a fair bit.',o:[{l:'Raw',go(){set(1)}},{l:'Cooked',go(){set(0)}}],free(t){t=norm(t);if(/\b(raw|uncooked|before|dry|frozen|thawed|defrosted|packet|pack|package|label|butcher|not cooked)\b/.test(t))set(1);else if(/\b(cooked|after|plate|grilled|fried|roasted|baked|boiled|leftovers?|ready made|restaurant|cafe|takeaway)\b/.test(t))set(0);else return false;return true},skip(){rw.forEach(x=>x.raw=0)}});if(q)return q}}
 for(const x of S.items)if(x.sand&&!x.done){const inn=mates(x).filter(y=>y.inb||SPREADY.test(y.l&&y.l.id||''));if(!inn.some(y=>y.inb)){q=Q('s'+x.id,{x,multi:1,t:'What was in the sandwich?',o:[['Ham','ham'],['Cheese','cheese'],['Chicken','chicken breast'],['Tuna','tuna'],['Egg','egg'],['Salad','salad'],['Butter','butter'],['Mayo','mayo']].map(([l,n])=>({l,go(){const y=adds(x,n,{'chicken breast':80,tuna:80,egg:51,salad:50,cheese:20}[n]);if(y)y.inb=1}})),free(t){const p=parse(t).items.filter(y=>y.l);if(!p.length)return false;p.forEach(y=>{y.inb=1;y.ml=x.ml;y.day=x.day;weigh(y);y.need=0});join({items:p,no:new Set()});return true},food:1,put(l){beside(x,l)},none(){}});if(q)return q}
  else if(!inn.some(y=>isId(y,/^(butter|mayo|avocado|margarine|pesto|hummus|cream cheese)$/))&&!S.no.has('*')&&!S.no.has('butter')){const us=usualOf('sand');if(us&&!A.has('sb'+x.id)){A.add('sb'+x.id);if(us!=='none')adds(x,us).usual=1;continue}q=Q('sb'+x.id,{x,t:'Butter or mayo on the sandwich?',o:[['Butter','butter'],['Mayo','mayo'],['Avocado','avocado'],['Neither','none']].map(([l,n])=>({l,go(){learn('sand',n);if(n!=='none')adds(x,n,n==='avocado'?40:0)}})),free:spoke(x),food:1,put(l){beside(x,l)},none(){learn('sand','none')}});if(q)return q}}
 for(const x of S.items)if(x.l&&x.l.f.has('mk')&&!x.done&&!x.of){const M=mates(x),k=x.l.id;if(S.no.has('water')||S.no.has('milk')||M.some(y=>isId(y,MILKY)||isId(y,/yoghurt|kefir|smoothie|coconut milk/))||(k==='protein powder'&&M.some(y=>isId(y,/^(oats|muesli|smoothie|pancake)$/)))||(k!=='protein powder'&&M.some(y=>y.l&&y.l.f.has('mk')&&S.items.indexOf(y)<S.items.indexOf(x))))continue;
  const g=k==='protein powder'?250:150,us=usualOf('mk:'+k),put=n=>{if(n==='none')return;const y=adds(x,n,g);return y};if(us&&!A.has('m'+x.id)){A.add('m'+x.id);const y=put(us);if(y)y.usual=1;continue}
  q=Q('m'+x.id,{x,t:k==='protein powder'?'Did you mix the protein with milk or water?':`What did you have with the ${nm(x)}?`,o:[['Full cream milk','full cream milk'],['Light milk','light milk'],...(A_milk()?[]:[['Almond milk','almond milk']]),['Yoghurt','greek yoghurt'],['Water','none']].filter(z=>!(k==='protein powder'&&z[0]==='Yoghurt')).map(([l,n])=>({l,go(){put(n);learn('mk:'+k,n)}})),free(t){if(/\bwater\b/.test(t)){learn('mk:'+k,'none');return true}const p=parse(t).items.find(y=>y.l);if(!p||p.multi)return false;if(p.l.fd){this.put(p.l);return true}let n=p.l.id==='milk'?'full cream milk':p.l.as;const y=adds(x,n,p.q!=null&&!p.est?p.g:g);learn('mk:'+k,n);return true},food:1,put(l){beside(x,l,l.f.has('dr')||l.fd&&/milk|beverage|yogh?urt/i.test(l.fd.n)?g:0)},none(){learn('mk:'+k,'none')}});if(q)return q}
 {const X=S.items.filter(x=>x.l&&x.l.f.has('f')&&!x.done&&(x.l.id==='omelette'||x.how.some(h=>/fried|scrambled|pan|saut/.test(h)))&&!x.how.some(h=>/deep|air/.test(h))&&!mates(x).some(y=>y.l&&FAT.has(y.l.id)&&!y.of)&&!S.no.has('*')&&!S.no.has('butter')&&!S.no.has('olive oil'));
  if(X.length){const x=X[0],id='f'+X.map(y=>y.id),us=usualOf('fat'),put=n=>n!=='none'?adds(x,n,10):null;if(us&&!A.has(id)){A.add(id);const y=put(us);if(y)y.usual=1}
   q=Q(id,{x,t:`What did you cook the ${andList(X.map(many))} in?`,o:[['Butter','butter'],['Olive oil','olive oil'],['Ghee','ghee'],['Tallow','tallow'],['Nothing','none']].map(([l,n])=>({l,go(){put(n);learn('fat',n)}})),free(t){if(/\b(air ?fryer|air fried|oven|grill|bbq|water|microwave|non ?stick|dry pan|spray)\b/.test(norm(t)))return true;const p=parse(t).items.find(y=>y.l&&FAT.has(y.l.id));if(!p){const z=anyFood(t.replace(/\b(in|with|some|the|a)\b/g,' ')),f=z&&fdOf(z);if(!f||z.l.key[0]==='?')return false;beside(x,z.l,z.q!=null?z.g:f.f>=50?10:0);return true}const y=adds(x,p.l.id,p.est?10:p.g);learn('fat',p.l.id);return true},food:1,put(l){const f=foodOf(l.key)||l.fd;beside(x,l,f&&f.f>=50?10:0)},none(){learn('fat','none')}});if(q)return q}}
 for(const x of S.items)if(x.l&&x.l.f.has('sp')&&!x.sand&&!x.done&&!mates(x).some(y=>isId(y,SPREADY))&&!S.no.has('*')&&!S.no.has('butter')){const n=/toast/.test(x.n||x.said||'')?'toast':nm(x);q=Q('t'+x.id,{x,multi:1,t:`Anything on the ${n}?`,o:[['Butter','butter'],['Avocado','avocado'],['Vegemite','vegemite'],['Peanut butter','peanut butter'],['Honey','honey'],['Jam','jam']].map(([l,n])=>({l,go(){adds(x,n,n==='avocado'?50:0)}})),nl:'Nothing',free:spoke(x),food:1,put(l){beside(x,l)},none(){}});if(q)return q}
 /* organic: once per food. After that it remembers, and the leaf on the row changes it */
 const O=S.items.filter(x=>x.l&&x.l.f.has('o')&&!x.done&&x.org==null&&fdOf(x)&&!(x.l.f.has('s')||x.g<50));for(const x of O){const v=TS.org[fdOf(x).key];if(v!=null){x.org=v?1:0;x.orgk=1}}
 const oq=O.filter(x=>x.org==null);if(oq.length){const one=oq.length===1,set=(f)=>{for(const x of oq){x.org=f(x)?1:0;const k=fdOf(x).key;if(orgKey(k))TS.org[k]=!!x.org}saveTS()};
  q=Q('o'+oq.map(x=>x.id),one?{org:1,t:`${/[^s]s$/.test(title(oq[0]))?'Were':'Was'} the ${low(title(oq[0]))} organic?`,o:[{l:'Organic',go(){set(()=>1)}},{l:'Regular',go(){set(()=>0)}}],free(t){if(/\b(not|non|regular|normal|no|nope|nah)\b/.test(t))set(()=>0);else if(/\b(yes|yeah|yep|yup|organic|biodynamic|home ?grown|garden|they were|it was)\b/.test(norm(t)))set(()=>1);else if(/\b(free range|grass ?fed|conventional|supermarket|woolies|coles|aldi|cage|barn|grain ?fed|spray ?free)\b/.test(norm(t)))set(()=>0);else return false;return true},skip(){set(()=>0)}}
   :{org:1,multi:1,all:1,t:'Which of these were organic?',s:`Were any of these organic? ${andList(oq.map(many))}.`,pre:A_org(),o:oq.map(x=>({l:cap(many(x)),x})),done(sel){set(x=>sel.some(o=>o.x===x))},nl:'None of them',free(t){t=norm(t);if(Yn.test(t)||/\bnone\b|^(not|non) organic|^regular|^normal/.test(t)){set(()=>0);return true}const but=/\b(except|but not|apart from|not the)\b/.test(t),ids=parse(t.replace(/\b(except|but not|apart from|not the|all|just|only|the|were|was|organic)\b/g,' ')).items.filter(y=>y.l).map(y=>y.l.id),hit=x=>ids.some(i=>i===x.l.id||x.l.id.includes(i)||(i==='bread'&&x.l.f.has('sp'))||(i==='milk'&&MILKY.test(x.l.id)));
     if(but){set(x=>!hit(x));return true}if(ids.length&&oq.some(hit)){set(hit);return true}if(Ys.test(t)||/\b(all|everything|both)\b/.test(t)){set(()=>1);return true}return false},none(){set(()=>0)},skip(){set(()=>0)}});if(q)return q}
 return null}
const A_org=()=>!!A.organic,A_milk=()=>avOn()&&av().g.includes('nuts');
const spoke=x=>t=>{const p=parse(t).items.filter(y=>y.l&&y.l.id!==x.l.id&&!mates(x).some(z=>z.l&&z.l.id===y.l.id));if(!p.length){const z=anyFood(t);if(!z||mates(x).some(y=>y.l&&y.l.key===z.l.key))return false;beside(x,z.l);return true}p.forEach(y=>{y.ml=x.ml;y.day=x.day;y.inb=x.sand;if(y.inb)weigh(y);if(y.l.id==='avocado'&&y.est)y.g=50;y.need=0;y.of=x.id;S.items.push(y)});return true};
const drop=x=>{S.items=S.items.filter(y=>y!==x&&y.of!==x.id)};
const kc=x=>{const f=fdOf(x);return f?f.k*x.g/100:0};
/* ---------- "actually make that three", "take off the toast", "the eggs were organic" ---------- */
const EDIT=/\b(remove|delete|take (off|out|away)|get rid of|scrap|scratch|didnt have|did not have|didnt eat|no longer|leave out|drop)\b/,CHG=/\b(change|make|swap|switch|should be|was actually|were actually|actually|instead|not|i meant|i mean|no wait|sorry)\b/;
const findX=y=>{const c=[...S.items].reverse();return c.find(x=>x.l&&y.l&&x.l.id===y.l.id)||c.find(x=>x.l&&y.l&&(nm(x).includes(y.l.id)||y.l.id.includes(x.l.id)||(y.l.id==='bread'&&x.l.f.has('sp'))||(y.l.id==='milk'&&MILKY.test(x.l.id))||(y.l.id==='steak'&&/fillet|rump|sirloin|steak/.test(x.l.id))||(y.l.id==='coffee'&&/flat white|long black/.test(x.l.id))))};
function fix(t){t=eggs(t).trim();if(!t)return'';const more=/\b(another|also|add|plus|as well|extra|and i had|i forgot|more)\b/.test(t);
 let m=/^(?:change|swap|switch|make|turn)?\s*(?:the\s+)?(.+?)\s+(?:to|for|into|with)\s+(.+)$/.exec(t);
 if(m&&/^(change|swap|switch|make|turn)\b/.test(t)){const a=parse(m[1]).items[0],x=a&&findX(a),b=parse(m[2]);if(x){const y=b.items[0];if(y&&y.l&&y.l.id!==x.l.id){const old=x;y.ml=old.ml;y.day=old.day;if(y.q==null&&old.q!=null&&!old.u===!y.l.u.e){y.q=old.q;weigh(y)}S.items.splice(S.items.indexOf(old),1,y);return`Swapped ${nm(old)} for ${nm(y)}`}if(amtFrom(m[2],x))return`${cap(nm(x))}: ${amt(x)}`}}
 if(EDIT.test(t)){const p=parse(t.replace(EDIT,' ')).items.filter(y=>y.l),h=p.map(findX).filter(Boolean);if(h.length){h.forEach(drop);return`Took off ${andList(h.map(nm))}`}const l=S.items[S.items.length-1];if(l&&/\b(that|last|it)\b/.test(t)){drop(l);return`Took off ${nm(l)}`}return''}
 const p=parse(t);if(/\borganic\b|\bregular\b/.test(t)&&!more){const v=/\b(not|non|regular)\b/.test(t)?0:1,h=p.items.filter(y=>y.l&&y.q==null).map(findX).filter(Boolean),all=/\b(all|everything|both)\b/.test(t)?S.items:h;if(all.length){all.forEach(x=>{if(x.l&&x.l.f.has('o')){x.org=v;const f=fdOf(x);if(f&&orgKey(f.key))TS.org[f.key]=!!v}});saveTS();return v?'Marked organic':'Marked regular'}}
 if(!p.items.length){if(p.same||p.usual)return'';if(p.qty&&p.qty.q!=null&&S.items.length){const x=S.items[S.items.length-1];if(amtFrom(t,x))return`${cap(nm(x))}: ${amt(x)}`}if(p.ml!=null||p.day){if(p.ml!=null){S.ml=p.ml;S.items.forEach(x=>x.ml=null)}if(p.day){S.day=p.day;S.items.forEach(x=>x.day=0)}return`Moved to ${p.day?'yesterday ':''}${ML[p.ml??S.ml??mlOf(nowMin())].toLowerCase()}`}return''}
 {/* "make the spaghetti and meatballs 300 grams" after it's been split up */const y=p.items.find(y=>y.l&&y.l.f.has('dsh')),L=S.items.filter(x=>x.dish);if(y&&L.length&&!more){if(y.need||!(y.g>0))return'';resize(L,y.g);return`Spaghetti and meatballs: about ${Math.round(y.g)} g`}}
 const done=[];const add=[];for(const y of p.items){const x=y.l&&!more&&findX(y);if(x&&y.q!=null&&(CHG.test(t)||x.l.id===y.l.id)){x.q=y.q;x.u=y.u;x.size=y.size;x.est=0;weigh(x);x.need=0;done.push(`${nm(x)}: ${amt(x)}`)}else if(x&&!more&&finer(x.l,y.l)){/* "they were egg whites" */if(y.q==null){y.q=x.q;y.u=x.u;y.size=x.size}y.ml=x.ml;y.day=x.day;y.how=[...new Set([...x.how,...y.how])];weigh(y);S.items.splice(S.items.indexOf(x),1,y);done.push(`${nm(y)}: ${amt(y)}`)}else if(x&&y.how.length){x.how.push(...y.how);done.push(nm(x))}else if(!x&&(more||y.l&&(S.phase!=='ask'||/\b(had|ate|with)\b/.test(t)))){const z=S.items[S.items.length-1];if(z){y.ml=y.ml??z.ml;y.day=y.day||z.day}add.push(y)}}
 if(add.length){const a=join({items:add,no:p.no});done.push('added '+andList(a.map(nm)))}return cap(done.join(', '))}
/* everything they've said so far, with corrections worked in as they go */
function take(t){const parts=(' '+t+' ').split(/\b(no wait|no sorry|oh wait|wait no|scratch that|scrap that|i mean|i meant|actually no|sorry no|actually make that|make that|sorry i mean|or actually)\b/i);
 for(let i=0;i<parts.length;i++){const s=parts[i].trim();if(i%2){const w=s.toLowerCase(),nx=(parts[i+1]||'').trim();if(/scratch|scrap/.test(w)&&!/^(the|that)\b/.test(nx)){const l=S.items.pop();if(!nx){i++;continue}}
   i++;if(!nx)continue;const ps=nx.split(/,|\band\b|\bthen\b|\bwith\b/),h=ps[0],p=parse(h),y=p.items[0],l=S.items[S.items.length-1];
   if(y&&y.l&&l&&!/scratch|scrap/.test(w)){const x=findX(y);if(x&&finer(x.l,y.l)){if(y.q==null){y.q=x.q;y.u=x.u;weigh(y)}y.ml=y.ml??x.ml;y.day=x.day;S.items.splice(S.items.indexOf(x),1,y)}else if(x&&y.q!=null){x.q=y.q;x.u=y.u;weigh(x);x.need=0}else if(!x){const k=S.items.pop();y.ml=y.ml??k.ml;y.day=k.day;if(y.q==null&&k.q!=null&&!y.q1){y.q=k.q;y.u=k.u;weigh(y)}S.items.push(y)}}
   else if(p.qty&&l)amtFrom(h,l);else if(y)join(p);
   const rest=nx.slice(h.length).replace(/^\s*(,|and|then|with)\s*/,'');if(rest)one(rest);continue}
  if(s)one(s)}}
function one(s){const p=parse(s);join(p);
 if(p.same){const L=recall({p:p.same,day:p.same.day||-1});if(L.length)S.items.push(...L);else S.msg='Nothing was logged then, so tell me what you had.'}
 if(p.usual){const L=usualMeals(p.usual.ml??p.ml);const put=m=>m.its.forEach((i,j)=>{const x=fromEntry(i,j);x.ml=p.usual.ml??null;S.items.push(x)});if(L.length===1)put(L[0]);else if(L.length)S.pick={id:'usual',t:'Which one?',s:'Which usual one?',o:L.map(m=>({l:m.n.slice(0,60),go(){put(m)}})),free(t){const w=words(t),b=L.map(m=>[w.filter(z=>words(m.n).includes(z)).length,m]).sort((a,b)=>b[0]-a[0])[0];if(!b[0]){const p=parse(t);if(!p.items.some(y=>y.l))return false;join(p);return true}put(b[1]);return true},skip(){}};else S.msg='I don\'t know your usual yet. Tell me what you had this time.'}}
/* ---------- amounts, in words ---------- */
function amt(x){const g=Math.round(x.g),q=x.q,l=x.l;if(x.done||(!x.u&&q==null)||x.est&&q==null)return`${x.done?'':'about '}${g} ${l&&l.f.has('dr')?'ml':'g'}`;if(x.u&&U1[x.u])return x.g>=1000?`${r1(g/1000)} kg`:`${g} ${/^(ml|mil|l|lit|mill)/.test(x.u)||l.f.has('dr')&&x.u!=='g'?'ml':'g'}`;
 const N={tbsp:'tbsp',tsp:'tsp'};if(x.u)return`${qtyS(q)} ${N[x.u]||(l.id==='bacon'&&x.u==='slice'?(q>1?'rashers':'rasher'):'')||(q>1?plural(x.u):x.u)}`;if(x.inb&&x.g<l.u.e*.9)return`about ${g} g`;if(l.id==='bacon')return`${qtyS(q)} ${q>1?'rashers':'rasher'}`;if(l.f.has('sp')||l.u.slice===l.u.e&&l.u.e)return`${qtyS(q)} ${q>1?'slices':'slice'}`.replace(/^(\S+) slices?$/,(m)=>/roll|bagel|muffin|crumpet/.test(l.id)?qtyS(q):m);return x.size===3?`${qtyS(q||1)} large`:x.size===1?`${qtyS(q||1)} small`:qtyS(q)}
const isPart=x=>x.l&&(x.usual||x.est);
/* what goes in the log */
function toItem(x){const fd=fdOf(x);if(!fd||!(x.g>0))return null;const g=r1(Math.min(x.g,5000)),v=calc(fd,g),n=title(x)+(fd.b&&!x.l.n.includes(fd.b)?' · '+fd.b:''),per=x.q>0&&x.u!=='g'&&!U1[x.u]?r1(g/x.q):0;let ul='g',q=g;
 if(per){const ms=(fd.ms||[]).find(m=>Math.abs(m[1]-per)<1.5);ul=ms?ms[0]:x.u?`1 ${{tbsp:'tablespoon',tsp:'teaspoon'}[x.u]||x.u}`:x.l.f.has('sp')&&x.l.u.slice?'1 slice':x.l.fd?'1 serve':`1 ${nm(x)}`.replace(/s$/,'');q=r1(x.q)}
 return{fd,g,n:n.slice(0,80),ul,q,org:x.org===1||!!fd.org,v}}
function sums(){const t={k:0,p:0,c:0,f:0};for(const x of S.items){const i=toItem(x);if(i){t.k+=i.v.kcal;t.p+=i.v.p;t.c+=i.v.c;t.f+=i.v.f}}return t}
function groups(){const G=new Map();for(const x of S.items){const i=toItem(x);if(!i)continue;const k=dayx(x)+'|'+mlx(x);G.has(k)||G.set(k,{day:dayx(x),ml:mlx(x),L:[]});G.get(k).L.push([x,i])}return[...G.values()].sort((a,b)=>a.day-b.day||a.ml-b.ml)}
const nameOf=L=>{const n=L.map(([x])=>title(x)),u=[...new Set(n)],m=u.slice().sort((a,b)=>0);return u.length>3?`${u[0]}, ${u.slice(1,3).map(low).join(', ')} and more`:u.length===1?u[0]:u[0]+(u.length>2?', '+u.slice(1,-1).map(low).join(', '):'')+' and '+low(u[u.length-1])};
function commit(){const R=[];let k=0;for(const G of groups()){const day=G.day?addDays(todayK(),G.day):viewK(),L=G.L;let r;
  for(const[x,i]of L){if(x.l&&!x.done)remember(i.fd,i.q,(i.fd.ms||[]).some(m=>m[0]===i.ul)?i.ul:'g')}
  /* every food is its own line in the log, the same as adding them one by one, so each can be changed or taken off */
  for(const[x,i]of L){r=addEntry({name:i.n,kcal:i.v.kcal,p:i.v.p,c:i.v.c,f:i.v.f,m:i.v.m,g:i.g,u:amtLabel(i.q,{l:i.ul,g:i.ul==='g'?1:i.g/i.q}),key:i.fd.key,src:'search',ml:G.ml,...(i.org?{org:1}:{})},day);k+=i.v.kcal;if(r)R.push(r)}}
 return{R,k}}
function saveMeal(n){const L=S.items.map(toItem).filter(Boolean);if(!L.length)return;TS.recipes=[{id:Date.now().toString(36),n:n.slice(0,60),sv:1,items:L.map(i=>({food:snap(i.fd),g:i.g,q:(i.fd.ms||[]).some(m=>m[0]===i.ul)?i.q:i.g,ul:(i.fd.ms||[]).some(m=>m[0]===i.ul)?i.ul:'g'}))},...TS.recipes.filter(r=>r.n.toLowerCase()!==n.toLowerCase())];saveTS()}
/* ================= speaking and hearing ================= */
const SR=()=>window.SpeechRecognition||window.webkitSpeechRecognition,cut27=()=>{/* opened from the Home Screen, an iPhone leaves its version out, so only a version known to be older is safe to cut */const u=navigator.userAgent,v=/Version\/(\d+)/.exec(u);return v?+v[1]>=27:/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)};
/* inside the app the voice belongs to the hub's page, which the + menu's tap has already woken up */
const SW=()=>{try{if(window.parent!==window&&window.parent.speechSynthesis)return window.parent}catch(e){}return window},SY=()=>SW().speechSynthesis;
/* the best Australian voice on the phone */
const voice=()=>{const V=SY().getVoices(),e=V.filter(v=>/^en/i.test(v.lang));return e.find(v=>/en.AU/i.test(v.lang)&&/premium|enhanced|natural|siri/i.test(v.name))||e.find(v=>/en.AU/i.test(v.lang))||e.find(v=>/en.GB/i.test(v.lang))||e[0]||null};
let SAYN=0;const hushV=()=>{SAYN++;try{SY().cancel()}catch(e){}};
function say(t){return new Promise(res=>{if(!VP.say||!(SY())||VL_T)return res();hushV();const me=++SAYN,u=new (SW().SpeechSynthesisUtterance)(t);u.lang='en-AU';u.rate=1.06;const v=voice();if(v)u.voice=v;const end=()=>{clearTimeout(tm);res()},tm=setTimeout(end,1500+t.length*95);u.onend=u.onerror=end;try{SY().speak(u)}catch(e){end()}})}
/* One listen at a time and it's never cut off: stopping one early leaves the microphone deaf on iOS 27. An old one that's still open and has heard
   nothing gets taken over. One that has heard something is left to finish first, so old words never land in the next answer. One that hangs is let go */
const M={r:null,h:null,cur:'',at:0,old:0,n:0};let VL_T=null;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&M.r)M.old=1});
function listen(h){if(VL_T){VL_T(h);return}M.h=h;const n=++M.n,w=M.r;
 if(w&&(M.old||(!M.cur&&Date.now()-M.at>30000)))M.r=null;
 else if(w){const had=!!M.cur;setTimeout(()=>{if(M.r!==w||M.n!==n||M.h!==h)return;if(had){M.r=null;return listen(h)}if(!M.cur){M.r=null;M.h=null;h.end('','stuck')}},had?3000:12000);if(had)M.wait=1;return}
 const R=SR();if(!R){M.h=null;return h.end('','none')}
 let r;try{r=new R()}catch(e){M.h=null;return h.end('','none')}M.r=r;M.cur='';M.old=M.wait=0;M.at=Date.now();let err='',began=0,tm=0;r.lang='en-AU';r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
 const fin=()=>{clearTimeout(tm);if(M.r!==r)return;M.r=null;const h=M.h,t=M.cur.trim(),w=M.wait;M.h=null;M.cur='';M.wait=0;if(h&&w)return void setTimeout(()=>{if(!M.r&&!M.h)listen(h)},150);h&&h.end(t,err)};
 r.onstart=r.onaudiostart=()=>{began=1;M.r===r&&M.h&&M.h.on&&M.h.on()};r.onresult=e=>{if(M.r!==r)return;began=1;let t='';for(let i=0;i<e.results.length;i++)t+=(t&&!/\s$/.test(t)?' ':'')+e.results[i][0].transcript;const same=t===M.cur;M.cur=t;if(!M.wait&&M.h&&M.h.text)M.h.text(t.trim());
  /* it ends itself a moment after the last words. If it never says so, carry on without it */
  const L=e.results[e.results.length-1];if(L&&L.isFinal){clearTimeout(tm);tm=setTimeout(fin,1500)}else if(!same){clearTimeout(tm);tm=setTimeout(fin,8000)}};
 r.onerror=e=>{err=e.error||'error'};r.onend=fin;
 try{r.start()}catch(e){M.r=null;M.h=null;return h.end('','start')}
 setTimeout(()=>{if(!began&&M.r===r){M.r=null;const h=M.h;M.h=null;h&&h.end('','stuck')}},5000)}
const ignore=()=>{M.h=null;if(M.r&&!cut27())try{M.r.stop()}catch(e){}};
/* ================= the screen ================= */
const MICI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg>',SPK=on=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/>${on?'<path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`;
const CSS=`.vox{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;overscroll-behavior:contain}.vox[hidden]{display:none}
.vxh{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 14px 6px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}.vxh span{flex:1;font-size:14px;color:var(--soft)}
.vxi{width:44px;height:44px;border:0;border-radius:99px;background:var(--fill);color:var(--ink);display:grid;place-items:center;font-size:22px;line-height:1;padding:0}.vxi svg{width:20px;height:20px}
.vxb{flex:1;overflow-y:auto;padding:10px 20px 20px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}
.vxb h2{font-size:32px;line-height:1.08;margin:8px 0 10px;text-wrap:balance}.vxb .sub{color:var(--soft);margin:0 0 18px;font-size:15px}
.vxt{font-size:24px;line-height:1.36;font-weight:500;margin:6px 0 18px;overflow-wrap:anywhere}.vxt.sm{font-size:16px;color:var(--soft);font-weight:400;min-height:24px;margin:14px 0 0}
.vxeg{list-style:none;margin:0;padding:0;display:grid;gap:12px;color:var(--soft);font-size:17px;line-height:1.4}
.vxf{display:flex;flex-wrap:wrap;gap:8px}.vxf span{background:var(--pan);box-shadow:0 0 0 1px var(--hair) inset;border-radius:99px;padding:7px 13px;font-size:14.5px;animation:vxin .22s ease-out}.vxf span.q{color:var(--soft)}
.vxo{display:grid;gap:9px;grid-template-columns:repeat(2,minmax(0,1fr))}.vxo button{border:0;background:var(--pan);color:var(--ink);box-shadow:0 0 0 1px var(--hair) inset;border-radius:15px;min-height:56px;padding:9px 14px;text-align:left;font-size:16.5px;font-weight:600;line-height:1.22}.vxo button small{display:block;font-weight:400;color:var(--soft);font-size:13px;margin-top:2px}.vxo button.w{grid-column:1/-1}.vxo button:active{transform:scale(.985)}
.vxo button[aria-pressed=true]{background:var(--gold);color:var(--accink)}
.vxb.end{display:flex;flex-direction:column}.vxb.end>:first-child{margin-top:auto}.vxb.end .vxt.sm{min-height:26px;text-align:center}.vxh span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vxd{padding:10px 20px calc(16px + env(safe-area-inset-bottom));max-width:640px;width:100%;margin:0 auto;box-sizing:border-box;display:grid;gap:10px}
.vxd .btn{min-height:54px;font-size:17px;border-radius:16px;margin:0;width:100%}.vxr{display:flex;gap:10px;align-items:center;justify-content:center}.vxr .lnk{min-height:44px;padding:0 12px}
.vxm{width:84px;height:84px;border-radius:99px;border:0;background:var(--gold);color:var(--accink);display:grid;place-items:center;margin:0 auto;position:relative;padding:0}.vxm svg{width:34px;height:34px}.vxm.s{width:58px;height:58px}.vxm.s svg{width:25px;height:25px}
.vxm.on::before,.vxm.on::after{content:"";position:absolute;inset:0;border-radius:99px;background:var(--gold);opacity:.32;z-index:-1;animation:vxp 1.9s ease-out infinite}.vxm.on::after{animation-delay:.95s}.vxm:not(.on){background:var(--fill2);color:var(--ink)}
.vxst{text-align:center;font-size:14px;color:var(--soft);margin:0;min-height:20px}
@keyframes vxp{to{transform:scale(1.75);opacity:0}}@keyframes vxin{from{opacity:0;transform:translateY(5px)}}
.vxl{list-style:none;margin:0 0 6px;padding:0}.vxl li{border-top:1px solid var(--hair)}.vxl li:first-child{border-top:0}.vxl .rw{display:flex;width:100%;gap:12px;align-items:center;border:0;background:none;color:var(--ink);padding:13px 0;text-align:left;min-height:58px}.vxl .rw .n{flex:1;min-width:0;font-weight:600;font-size:16.5px;line-height:1.25}.vxl .rw .n small{display:block;font-weight:400;color:var(--soft);font-size:14px;margin-top:2px}.vxl .rw .k{font-variant-numeric:tabular-nums;font-size:15px;color:var(--soft);flex:none}
.vxe{display:grid;gap:10px;padding:2px 0 16px}.vxe .st{display:grid;grid-template-columns:52px 1fr 52px;gap:8px;align-items:center;text-align:center;font-weight:600}.vxe .st button{border:0;border-radius:13px;background:var(--fill);color:var(--ink);min-height:48px;font-size:22px}.vxe .cs{display:flex;gap:8px;flex-wrap:wrap}.vxe .cs button{border:0;border-radius:99px;background:var(--fill);color:var(--ink);min-height:42px;padding:6px 16px;font-size:14.5px;font-weight:500}.vxe .cs button[aria-pressed=true]{background:var(--gold);color:var(--accink)}.vxe .cs .x{color:var(--danger);margin-left:auto;background:none}
.vxg{display:flex;justify-content:space-between;align-items:baseline;margin:16px 0 2px}.vxg h3{font-size:20px}.vxg span{color:var(--soft);font-size:14px}
.vxs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:0 0 14px}.vxs button{border:0;border-radius:12px;background:var(--fill);color:var(--ink);min-height:44px;font-size:14px;padding:4px;font-weight:500}.vxs button[aria-checked=true]{background:var(--ink);color:var(--bg);font-weight:600}
.vxk{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.vxk b{font:700 46px/1 "Barlow Condensed","Arial Narrow",sans-serif;font-variant-numeric:tabular-nums}.vxk small{color:var(--soft);font-size:15px}.vxk span{color:var(--soft);font-size:15px}
.vox textarea,.vox input{width:100%;box-sizing:border-box;border:0;border-radius:15px;background:var(--pan);box-shadow:0 0 0 1px var(--hair) inset;color:var(--ink);font-family:inherit;font-weight:500;font-size:18px;line-height:1.4;padding:14px;min-height:54px}.vox textarea{min-height:130px;resize:none}
.vxb .vxin{margin:0 0 14px;font-size:14.5px}
.vxdup{width:100%;min-height:46px;margin:0 0 14px;font-size:15.5px}
.vxok{font-size:14.5px;color:var(--gold);margin:0 0 6px;min-height:22px}.voxgo{display:flex;align-items:center;gap:14px;width:100%;border:0;text-align:left;border-radius:18px;padding:14px 16px;margin:0 0 10px;background:var(--gold);color:var(--accink)}.voxgo svg{width:26px;height:26px;flex:none}.voxgo b{display:block;font-size:17px;line-height:1.2}.voxgo small{font-size:13.5px;opacity:.82}
@media(prefers-reduced-motion:reduce){.vxm.on::before,.vxm.on::after,.vxf span{animation:none}.vxm.on{box-shadow:0 0 0 6px var(--tint)}}`;
let EL=null,OPENX=0,NOTE='',LIVE=0;const $v=q=>EL.querySelector(q);
function shell(){if(EL)return;const st=document.createElement('style');st.textContent=CSS;document.head.append(st);EL=document.createElement('div');EL.className='vox';EL.id='vox';EL.hidden=true;EL.setAttribute('role','dialog');EL.setAttribute('aria-modal','true');EL.setAttribute('aria-label','Say what you ate');document.body.append(EL);EL.addEventListener('click',tap);
 EL.addEventListener('input',e=>{if(e.target.id==='vxA'&&OTH){S.tap=1;ignore();micUI(0);othIn(e.target.value)}if(e.target.id==='vxT'){const b=$v('[data-v=tdone]');if(b)b.disabled=!e.target.value.trim()}});
 EL.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'&&e.target.id==='vxA'){e.preventDefault();sendO($v('#vxA').value)}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&EL&&!EL.hidden){hushV();micOff()}})}
const frame=(b,d,top,end)=>{EL.innerHTML=`<div class="vxh"><button type="button" class="vxi" data-v="x" aria-label="Close">&times;</button><span>${esc(top||'')}</span><button type="button" class="vxi" data-v="spk" aria-pressed="${!!VP.say}" aria-label="Read questions out loud">${SPK(VP.say)}</button></div><div class="vxb${end?' end':''}" aria-live="polite">${b}</div><div class="vxd">${d}</div>`};
const micBtn=(on,s)=>`<button type="button" class="vxm${s?' s':''}${on?' on':''}" data-v="mic" aria-label="${on?'Listening':'Tap to talk'}">${MICI}</button><p class="vxst" id="vxS" role="status">${on?'Listening':'Tap to talk'}</p>`;
function micUI(on,msg){LIVE=on;const b=EL&&$v('.vxm');if(b){b.classList.toggle('on',!!on);b.setAttribute('aria-label',on?'Listening':'Tap to talk')}const s=EL&&$v('#vxS');if(s)s.textContent=msg||(on?'Listening':'Tap to talk')}
const micOff=()=>{ignore();clearTimeout(QT_);micUI(0)};
/* ---- 1. they talk. It stays quiet until they're finished */
let HEARD='',PART='',QT_=0,QUIET=0;const ENDW=/[\s,.]*\b(and )?(that'?s (it|all|everything|about it|the lot)|that is (it|all|everything)|i'?m done|all done|i'?m finished|done|finished|end of list)( for (now|today|breakfast|lunch|dinner))?[\s.!]*$/i;
const sayIt=()=>(HEARD+' '+PART).trim();
function drawTalk(){const t=sayIt();if(!$v('#vxX')){const more=S.items.length;frame(`<h2 id="vxH">${more?'What else?':'What did you eat?'}</h2><div id="vxX"></div>`,`${micBtn(LIVE)}<button type="button" class="btn" data-v="done" hidden>Done</button><div class="vxr"><button type="button" class="lnk" data-v="type">Type it instead</button></div>`,S.day?'Yesterday':'')}
 const X=$v('#vxX');$v('[data-v=done]').hidden=!t;$v('[data-v=type]').hidden=!!t;$v('#vxH').hidden=!!t;
 if(!t){X.innerHTML=`<p class="sub">Say it all in one go, like you'd tell a mate. I'll ask about anything you missed.</p><ul class="vxeg"><li>“Four eggs on two slices of sourdough with butter, and a flat white.”</li><li>“For lunch, 200 grams of chicken with rice. Then a protein shake.”</li><li>“Same as yesterday.”</li></ul><p class="sub" style="margin-top:22px;font-size:13.5px">Your phone turns your voice into words. The app keeps the food, never the sound.</p>`;return}
 let f='';try{const keep=S,k=fresh();S=k;take(t.replace(ENDW,''));f=S.items.map(x=>`<span class="${x.l?'':'q'}">${esc(x.l?`${title(x)}${x.q!=null&&!x.done&&known(x)||x.u?' · '+amt(x):x.q!=null?' · '+qtyS(x.q):''}`:x.name+'?')}</span>`).join('');S=keep}catch(e){}
 X.innerHTML=`<p class="vxt">${esc(cap(t))}</p><div class="vxf">${f}</div>`;const b=$v('.vxb');b.scrollTop=b.scrollHeight}
function talk(){S.phase='listen';HEARD='';PART='';QUIET=0;LIVE=0;EL.innerHTML='';drawTalk();goTalk()}
function goTalk(){if(S.phase!=='listen'||EL.hidden)return;micUI(1);const me=S;let last=Date.now();
 const quiet=()=>{clearTimeout(QT_);QT_=setTimeout(()=>{if(S===me&&S.phase==='listen'&&sayIt())doneTalk()},9000)};
 listen({text(t){if(S!==me||S.phase!=='listen')return;PART=t;last=Date.now();QUIET=0;drawTalk();if(ENDW.test(t)){clearTimeout(QT_);QT_=setTimeout(()=>{if(S===me&&S.phase==='listen'&&ENDW.test(sayIt()))doneTalk()},900)}else quiet()},
  end(t,err){if(S!==me||S.phase!=='listen')return;PART='';if(t){HEARD=(HEARD+' , '+t).replace(/^ , /,'').trim();drawTalk()}if(ENDW.test(HEARD))return doneTalk();
   if(/not-allowed|service|none/.test(err||''))return type(err==='none'?'This browser can\'t listen, so type it or use the microphone on your keyboard.':'The microphone is blocked. Allow it in your phone\'s settings, or type it here.');
   if(err==='stuck')return micUI(0,'The microphone didn\'t open. Tap to try again');
   if(!t&&HEARD&&Date.now()-last>5000)return doneTalk();if(!t&&++QUIET>=(HEARD?2:3)){if(HEARD)return doneTalk();return micUI(0,'I didn\'t hear anything. Tap to talk')}setTimeout(goTalk,VL_T?0:150)}})}
function doneTalk(){clearTimeout(QT_);const t=sayIt().replace(ENDW,'').trim();ignore();S.phase='ask';HEARD=PART='';LIVE=0;if(t){S.heard.push(t);const more=S.items.length;if(!(more&&(NOTE=fix(t))))take(t)}if(!S.items.length&&!S.pick){const m=S.msg||'I didn\'t catch any food there.';S.msg='';S.phase='listen';EL.innerHTML='';drawTalk();micUI(0,m+' Tap to try again');say(m);return}next()}
/* typing works everywhere, and so does the keyboard's own microphone */
function type(msg){clearTimeout(QT_);S.phase='type';ignore();LIVE=0;const t=sayIt();frame(`<h2>What did you eat?</h2>${msg?`<p class="sub">${esc(msg)}</p>`:''}<textarea id="vxT" aria-label="What you ate" placeholder="4 eggs, 2 slices of sourdough with butter, flat white">${esc(t)}</textarea>`,`<button type="button" class="btn" data-v="tdone"${t?'':' disabled'}>Done</button>${SR()&&!msg?'<div class="vxr"><button type="button" class="lnk" data-v="talk">Say it instead</button></div>':''}`);$v('#vxT').focus()}
/* ---- 2. only what's missing */
let ASKN=0,TRY=0,SEL=new Set();
const left=()=>{/* count what's still to ask, without asking it */return 0};
function next(){if(!S||EL.hidden)return;let q;for(let i=0;i<30;i++){q=S.pick||nextQ();S.pick=null;if(!q||ASKN<9||q.x&&!known(q.x))break;S.asked.add(q.id);(q.skip||q.none||(()=>{}))();q=null}
 if(!q)return review();S.asked.add(q.id);S.phase='ask';S.q=q;ASKN++;TRY=0;SEL=new Set();if(q.pre)q.o.forEach((o,i)=>SEL.add(i));drawQ();askLoud()}
function drawQ(){const q=S.q,o=q.o.map((o,i)=>`<button type="button" data-o="${i}"${q.multi?` aria-pressed="${SEL.has(i)}"`:''}${o.last||(o.d&&o.d.length>26)?' class="w"':''}>${esc(o.l)}${o.d?`<small>${esc(o.d)}</small>`:''}</button>`).join('')+`<button type="button" data-v="oth" aria-label="Other, tell me in your own words">Other</button>`;OTH=0;
 frame(`<h2>${esc(q.t)}</h2>${q.h?`<p class="sub">${esc(q.h)}</p>`:''}<div class="vxo">${o}${q.all?`<button type="button" class="w" data-v="all">All of them</button>`:''}</div><p class="vxt sm" id="vxA0"></p>`,`${q.multi?`<button type="button" class="btn" data-v="sel">${selT()}</button>`:''}${SR()||VL_T?micBtn(0,1):''}<div class="vxr"><button type="button" class="lnk" data-v="skip">Skip the questions</button></div>`,S.items.filter(x=>x.l&&known(x)).slice(0,3).map(x=>title(x)).join(', ')+(S.items.length>3?' and more':''),1)}
/* ---- "Other": their own words, typed or said. Foods show matches as they type, everything else is read when they press Done */
let OTH=0,OL=[];
const othH=q=>q.amt?'An amount, any way you like: 250 g, two, half a cup, a big one, 300 calories.':q.food?'Type it, or tap the microphone and say it.':'Tell me in your own words.';
function drawO(say){const q=S.q;OTH=1;OL=[];hushV();frame(`<h2>${esc(q.t)}</h2><p class="sub" id="vxOh" role="status">${esc(othH(q))}</p><input id="vxA" aria-label="Your answer" placeholder="${q.amt?'250 g':q.food?'Type a food':'Your answer'}" autocomplete="off" autocapitalize="off" enterkeyhint="done"><div class="vxo" id="vxOl" style="margin-top:12px"></div><p class="vxt sm" id="vxA0"></p>`,`<button type="button" class="btn" data-v="osend" disabled>Done</button>${SR()||VL_T?micBtn(0,1):''}<div class="vxr"><button type="button" class="lnk" data-v="oback">Back to the choices</button></div>`,'');if(!say)$v('#vxA').focus()}
function othIn(v){const b=$v('[data-v=osend]'),q=S&&S.q,l=$v('#vxOl');if(b)b.disabled=!v.trim();if(!q||!q.food||!l)return;OL=v.trim().length>1?guesses(v,null,{type:1,max:6}):[];l.innerHTML=OL.map((g,i)=>`<button type="button" data-g="${i}">${esc(g.l)}${g.d?`<small>${esc(g.d)}</small>`:''}</button>`).join('')}
/* the choices they had already ticked still count */
const ticked=(q,t)=>{if(!q.multi||!SEL.size||Yn.test(norm(t)))return;const L=q.o.filter((o,i)=>SEL.has(i));L.forEach(o=>{if(o.go)o.go();else if(o.x)o.x.org=1})};
function sendO(t){t=String(t||'').trim();const q=S.q;if(!t||!q)return;let ok='';try{ok=hearAns(t,q)}catch(e){}if(ok==='log')return skipAll();if(ok==='ok'){ticked(q,t);return next()}
 const i=$v('#vxA');if(i&&i.value.trim()!==t)i.value=t;othIn(t);const m=q.amt?'I need an amount for that one. Try 200 g, two, or half a cup.':q.food?(OL.length?`I don't have “${t}”. Is it one of these?`:`I can't find “${t}”. Try a simpler name for it, like pork, soup or curry.`):q.org?'Was that organic, or regular?':/raw or cooked/.test(q.t)?'Was that weighed before cooking, or after?':'I didn\'t get that. Try it another way.';const h=$v('#vxOh');if(h)h.textContent=m;micUI(0)}
const selT=()=>SEL.size?'Next':S.q.nl||'None of these';
async function askLoud(){const q=S.q,me=S;if(S.tap||(!SR()&&!VL_T))return;await say(q.s||q.t);if(S!==me||S.q!==q||S.phase!=='ask'||S.tap)return;hearA()}
function hearA(){const q=S.q,me=S;let quietN=0;const go=()=>{micUI(1);listen({text(t){if(S===me&&S.q===q&&S.phase==='ask'){const e=$v('#vxA0');if(e)e.textContent='“'+t+'”'}},end(t,err){if(S!==me||S.q!==q||S.phase!=='ask')return;if(/not-allowed|service|none/.test(err||''))return micUI(0,'Tap an answer');if(!t){if(++quietN<2&&err!=='stuck')return setTimeout(go,150);return micUI(0)}answer(t)}})};go()}
const optHit=(t,q)=>{const w=norm(t).replace(/[^a-z0-9 ]/g,' ').split(/\s+/),c=q.o.map(o=>{const k=norm(o.l).replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);return[k.every(z=>w.includes(z)),k.length,o]}).filter(x=>x[0]).sort((a,b)=>b[1]-a[1]);return c[0]&&c[0][2]};
/* what they said back. An answer first, then a skip, then a change to something else */
function hearAns(t,q){const z=t.replace(ENDW,'').trim();if(!z&&t.trim()){(q.none||q.skip||(()=>{}))();return'ok'}t=z;const n=norm(t).replace(/['’.,!?]/g,'').trim();if(!n)return'';
 if(/^(just )?(log|save) (it|that|everything)|^skip (the|all)( the)? questions/.test(n))return'log';if(/^(what|repeat|say that again|pardon|sorry|come again|repeat that|say again)$/.test(n))return'again';
 if(/^(skip|next|pass|not sure|dont know|i dont know|no idea|im not sure|unsure|cant remember|whatever)\b/.test(n)){(q.skip||q.none||(()=>{}))();return'ok'}
 if(/^(change|make (the|that|it)|swap|switch|remove|delete|take (off|out)|get rid|scrap|actually|no wait|also|add|i also|i forgot|and i had|i mean the)\b/.test(n)){const f=fix(t);if(f){NOTE=f;S.asked.delete(q.id);return'ok'}}
 if(!q.org&&Yn.test(n)&&q.none&&!/\b(but|just|only)\b/.test(n)){q.none();return'ok'}
 if(!q.org&&!q.amt&&!q.multi){const o=optHit(n,q),lw=o?norm(o.l).split(/[^a-z0-9]+/):[],more=q.food&&o&&n.split(/\s+/).some(w=>!lw.includes(w)&&vocab().food.includes(st1(w)));/* "coconut yoghurt" isn't just yoghurt */if(o&&o.go&&!more){o.go();return'ok'}}
 if(q.amt&&/\bsame\b/.test(n)&&q.o[0].last){q.o[0].go();return'ok'}
 if(q.free&&q.free(t))return'ok';const o=q.org?null:optHit(n,q);if(o&&o.go){o.go();return'ok'}
 const f=fix(t);if(f){NOTE=f;S.asked.delete(q.id);return'ok'}return''}
function answer(t){if(OTH)return sendO(t);const q=S.q,n=norm(t).replace(/[^a-z ]/g,'').trim();if(/^(its |it was |they were )?(other|something else|something different|another one|none of (these|those|them)|not (one of )?(these|those))$/.test(n)&&!(q.multi&&/none|not/.test(n))){S.tap=0;drawO(1);return hearA()}const r=hearAns(t,q);if(r==='log')return skipAll();if(r==='again'){return askLoud()}if(r==='ok'){try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}return next()}
 if(++TRY<3){if(q.re&&TRY===1){/* new words, new guesses */q.re(t);if(q.o.length>1){drawQ();say('Is it one of these?').then(()=>{if(S&&S.q===q&&S.phase==='ask'&&!S.tap)hearA()});return}}const m=TRY===1?'Sorry, say that another way.':'I still didn\'t get that. You can tap one, or say skip.';const e=$v('#vxS');micUI(0,m);say(m).then(()=>{if(S&&S.q===q&&S.phase==='ask'&&!S.tap)hearA()})}else{(q.skip||q.none||(()=>{}))();say('No worries, I\'ll move on. You can fix it at the end.').then(()=>S&&S.q===q&&S.phase==='ask'&&next())}}
function skipAll(){micOff();hushV();if(S.phase==='ask'&&S.q)(S.q.skip||S.q.none||(()=>{}))();for(let i=0;i<40;i++){const q=S.pick||nextQ();S.pick=null;if(!q)break;S.asked.add(q.id);(q.skip||q.none||(()=>{}))()}review()}
/* ---- 3. have a look, change anything, log it */
function review(quiet){S.phase='review';S.q=null;ASKN=0;for(const x of S.items.slice())if(!x.l||!known(x)||!toItem(x)){/* never leave a food out without saying so */x.bad=1;(S.out=S.out||[]).push(x.name||nm(x))}
 S.items=S.items.filter(x=>!x.bad);if(S.out){NOTE=(NOTE?NOTE+'. ':'')+`Left out “${S.out.join('”, “')}”, I couldn't work out what it was`;S.out=null}if(!S.items.length){const m=NOTE;NOTE='';talk();if(m)micUI(1,m);return}drawR();if(quiet||S.tap)return;const t=sums();say(`${Math.round(t.k)} calories, ${Math.round(t.p)} grams of protein. Say log it, or tell me what to change.`).then(()=>{if(S&&S.phase==='review'&&!S.tap)hearR()})}
/* telling the whole day at night repeats what was logged at breakfast. Say which ones are in already, and offer to take them out */
let DUP=new Map();
const dupIs=(y,e,i)=>(y.key&&i.fd&&y.key===i.fd.key||String(y.n||e.name)===i.n)&&y.g&&i.g&&Math.min(y.g,i.g)/Math.max(y.g,i.g)>=.8;
function findDup(){DUP=new Map();const used=new Set(),GR=groups(),dayE=g=>(LOG.days[g.day?addDays(todayK(),g.day):viewK()]||{}).entries||[],its=e=>e.items||[e];
 for(const g of GR)for(const[x,i]of g.L)for(const e of dayE(g)){if((e.ml??mlOf(new Date(e.t).getHours()*60))!==g.ml)continue;const k=its(e).findIndex((y,j)=>!used.has(e.t+'|'+j)&&dupIs(y,e,i));if(k>=0){used.add(e.t+'|'+k);DUP.set(x.id,1);break}}
 /* no meal named: two foods or more that match the same earlier meal. A second coffee is just a second coffee */
 for(const g of GR)for(let ml=0;ml<4;ml++){if(ml===g.ml)continue;const P=dayE(g).filter(e=>(e.ml??mlOf(new Date(e.t).getHours()*60))===ml).flatMap(e=>its(e).map(y=>[y,e])),hit=[];
  for(const[x,i]of g.L){if(DUP.has(x.id))continue;const k=P.findIndex(([y,e])=>dupIs(y,e,i));if(k>=0){P.splice(k,1);hit.push(x.id)}}if(hit.length>1)hit.forEach(id=>DUP.set(id,1))}}
/* dinner was ticked off the plan, now it's said in other words: the foods don't match, so just say what that meal has in it */
function inMeal(g){if(ML[g.ml]==='Snacks')return'';const E=((LOG.days[g.day?addDays(todayK(),g.day):viewK()]||{}).entries||[]).filter(e=>(e.ml??mlOf(new Date(e.t).getHours()*60))===g.ml);if(!E.length)return'';
 const N=E.map(e=>e.name).filter(Boolean),k=E.reduce((a,e)=>a+(+e.kcal||0),0);return`<p class="sub vxin">${ML[g.ml]} already has ${esc(listAnd(N.slice(0,3)))}${N.length>3?' and more':''}, ${fmt(k)} kcal. This adds to it.</p>`}
function rowX(x){const i=toItem(x),am=amt(x),bits=[am,/^[\d½¼¾. ]+$/.test(am)?`${Math.round(x.g)} ${x.l.f.has('dr')?'ml':'g'}`:'',x.byg&&x.l.raw&&x.raw!=null?(x.raw?'weighed raw':'cooked'):'',x.usual?'your usual':'',x.orgk?(x.org?'organic, like last time':'not organic, like last time'):'',DUP.has(x.id)?'already logged':''].filter(Boolean),op=OPENX===x.id;
 return`<li><button type="button" class="rw" data-row="${x.id}" aria-expanded="${op}"><span class="n">${esc(i.n)}${i.org?' '+LEAF:''}<small>${esc(bits.join(' · '))}</small></span><span class="k">${fmt(i.v.kcal)} kcal</span></button>${op?`<div class="vxe"><div class="st"><button type="button" data-st="-1" aria-label="Less">−</button><span>${esc(amt(x))}${x.u==='g'||/ g$|ml$/.test(amt(x))?'':` <small class="muted">${Math.round(x.g)} g</small>`}</span><button type="button" data-st="1" aria-label="More">+</button></div><div class="cs">${x.l.f.has('o')&&!x.l.fd?`<button type="button" data-eo aria-pressed="${x.org===1}">Organic</button>`:''}${x.byg&&x.l.raw?`<button type="button" data-er aria-pressed="${!!x.raw}">Weighed raw</button>`:''}<button type="button" class="x" data-ex>Remove</button></div></div>`:''}</li>`}
function drawR(){findDup();const G=groups(),t=sums(),one=G.length===1,m=G[0];const w=S.day?'yesterday':lowDay(viewK());
 frame(`<div class="vxk"><b>${fmt(t.k)}</b><small>kcal</small>${mchips(t.p,t.c,t.f)}</div><p class="vxok" id="vxN" role="status">${esc(NOTE)}</p>${DUP.size?`<button type="button" class="btn ghost vxdup" data-v="dupx">Take out ${DUP.size===1?'the one':`the ${DUP.size}`} already logged</button>`:one?inMeal(m):''}${one?`<div class="vxs" role="radiogroup" aria-label="Which meal">${ML.map((n,i)=>`<button type="button" role="radio" aria-checked="${i===m.ml}" data-ml="${i}">${n==='Snacks'?'Snack':n}</button>`).join('')}</div>`:''}${G.map(g=>`${one?'':`<div class="vxg"><h3>${g.day?'Yesterday\'s '+ML[g.ml].toLowerCase():ML[g.ml]}</h3><span>${fmt(g.L.reduce((a,z)=>a+z[1].v.kcal,0))} kcal</span></div>`}<ul class="vxl">${g.L.map(([x])=>rowX(x)).join('')}</ul>`).join('')}<p class="vxt sm" id="vxA0"></p>`,
 `<button type="button" class="btn" data-v="log">Log to ${esc(w)}</button>${SR()||VL_T?micBtn(0,1).replace('Tap to talk</p>','Add or change something</p>'):''}<div class="vxr"><button type="button" class="lnk" data-v="add">${SR()?'Type':'Add or change something'}</button><button type="button" class="lnk" data-v="save">Save as a meal</button></div>`,'Does this look right?');NOTE=''}
function hearR(){const me=S;let n=0;const go=()=>{micUI(1,'Say “log it”, or what to change');listen({text(t){const e=$v('#vxA0');if(S===me&&S.phase==='review'&&e)e.textContent='“'+t+'”'},end(t,err){if(S!==me||S.phase!=='review')return;if(!t){if(++n<2&&!err.match(/allowed|service|none|stuck/))return setTimeout(go,150);return micUI(0,'Add or change something')}fixR(t)}})};go()}
function fixR(t){const n=norm(t).replace(/['’.,!?]/g,'').trim(),sv=/\bsave (?:it|this|that)?\s*as (?:my |a |an )?(.+)$/.exec(n);
 if(sv){const m=cap(sv[1].replace(/\bmeal$/,'').trim()||'My meal');saveMeal(m);S.name=m;NOTE=`Saved as ${m}`;drawR();return say(NOTE+'. Say log it when you\'re ready.').then(()=>S&&S.phase==='review'&&!S.tap&&hearR())}
 if(/^(ok |okay |yes |yeah |yep |perfect |great |good )*(log (it|that|this|them)?|save it|yes|yeah|yep|yup|looks good|thats right|all good|correct|perfect|done|good|send it|thats it|lock it in)( please| thanks)?$/.test(n))return logIt();
 if(/^(cancel|close|never mind|forget it|stop)$/.test(n))return close();const c=S.items.length,r=fix(t);if(r){NOTE=r;const q=nextQ();if(q){ASKN=0;return next()}drawR();const T=sums();return say(`${r}. ${Math.round(T.k)} calories. Log it?`).then(()=>S&&S.phase==='review'&&!S.tap&&hearR())}
 micUI(0,'I didn\'t get that. Tap to try again');say('Sorry, I didn\'t get that. Try, add a banana, or, make it three eggs.').then(()=>S&&S.phase==='review'&&!S.tap&&!S.miss&&(S.miss=1,hearR()))}
function logIt(){if(S.phase==='done')return;S.phase='done';micOff();hushV();const{R,k}=commit();const p=sums().p;close(1);refreshPlanCards();if(R.length)toast(`Logged ${fmt(k)} kcal, ${Math.round(p)} g protein`,()=>R.forEach(r=>removeEntry(r.day,r.t)));say('Logged.')}
/* ---- taps. Once they start tapping it stops talking over them */
function tap(e){const t=e.target.closest('button');if(!t||!S)return;const d=t.dataset,v=d.v;const quiet=()=>{S.tap=1;hushV();ignore();micUI(0)};
 if(v==='x')return close();if(v==='spk'){VP.say=VP.say?0:1;saveVP();t.innerHTML=SPK(VP.say);t.setAttribute('aria-pressed',!!VP.say);if(!VP.say)hushV();return}
 if(v==='mic'){hushV();if(LIVE){if(S.phase==='listen'){if(sayIt())return doneTalk();return micOff()}return micOff()}S.tap=0;if(S.phase==='listen'){QUIET=0;return goTalk()}if(S.phase==='ask'){TRY=0;return hearA()}if(S.phase==='review')return hearR();return}
 if(v==='done')return doneTalk();if(v==='type')return type();if(v==='talk')return talk();if(v==='tdone'){HEARD=$v('#vxT').value.trim();PART='';if(S.items.length){const h=HEARD;HEARD='';S.phase='ask';S.tap=1;const r=fix(h);if(r)NOTE=r;else take(h);return next()}S.tap=1;return doneTalk()}
 if(v==='oth'){quiet();return drawO()}if(v==='oback'){quiet();return drawQ()}if(v==='osend'){quiet();return sendO($v('#vxA').value)}if(d.g!=null){const q=S.q,g=OL[+d.g];quiet();if(!g)return;q.put(g.food);ticked(q,'');return next()}
 if(v==='skip'){S.tap=1;return skipAll()}if(d.o!=null){const q=S.q,i=+d.o;quiet();if(q.multi){SEL.has(i)?SEL.delete(i):SEL.add(i);t.setAttribute('aria-pressed',SEL.has(i));$v('[data-v=sel]').textContent=selT();return}q.o[i].go();return next()}
 if(v==='all'){const q=S.q;quiet();q.done?q.done(q.o):q.o.forEach(o=>o.go());return next()}
 if(v==='sel'){const q=S.q,L=q.o.filter((o,i)=>SEL.has(i));quiet();if(q.done)q.done(L);else if(L.length)L.forEach(o=>o.go());else(q.none||(()=>{}))();return next()}
 if(v==='dupx'){quiet();const D=S.items.filter(x=>DUP.has(x.id));S.items=S.items.filter(x=>!DUP.has(x.id));OPENX=0;if(!S.items.length){toast(`${D.length===1?'That was':'All of it was'} already logged`);try{parent!==window&&parent.postMessage({mc:'allin'},location.origin)}catch(e){}return close(1)}NOTE=D.length===1?'Took out the one already logged':`Took out the ${D.length} already logged`;return drawR()}
 if(v==='log')return logIt();if(v==='add'){quiet();return type()}if(v==='save'){quiet();const n=nameOf(groups().flatMap(g=>g.L));S.phase='name';frame(`<h2>Name this meal</h2><p class="sub">Next time, say the name and it's logged.</p><input id="vxM" maxlength="60" aria-label="Meal name" placeholder="My usual breakfast" autocomplete="off" enterkeyhint="done">`,`<button type="button" class="btn" data-v="sgo">Save</button><div class="vxr"><button type="button" class="lnk" data-v="back">Back</button></div>`);$v('#vxM').focus();return}
 if(v==='sgo'){const n=$v('#vxM').value.trim()||'My usual';saveMeal(n);S.name=n;NOTE=`Saved as ${n}`;return review(1)}if(v==='back')return review(1);
 if(d.ml!=null){quiet();S.ml=+d.ml;S.items.forEach(x=>x.ml=null);return drawR()}
 if(d.row){quiet();OPENX=OPENX===+d.row?0:+d.row;const y=$v('.vxb').scrollTop;drawR();$v('.vxb').scrollTop=y;return}
 const x=S.items.find(z=>z.id===OPENX);if(!x)return;const y=$v('.vxb').scrollTop;if(d.st)step(x,+d.st);else if(d.eo!=null){x.org=x.org===1?0:1;const f=fdOf(x);if(f&&orgKey(f.key)){TS.org[f.key]=!!x.org;saveTS()}}else if(d.er!=null){x.raw=x.raw?0:1;learn('raw',x.raw);x.usual=0}else if(d.ex!=null){drop(x);OPENX=0;if(!S.items.length)return talk()}else return;x.est=0;drawR();$v('.vxb').scrollTop=y}
function step(x,d){const cnt=x.q!=null&&x.u!=='g'&&!U1[x.u]&&!x.done&&!(x.est&&!x.u&&x.q==null);if(cnt){const per=x.g/x.q,s=x.q<2||(d<0&&x.q<=2&&x.q%1)?.5:1;x.q=Math.max(.5,r1(x.q+d*(d<0&&x.q<=1?.5:s)));x.g=per*x.q;return}
 const s=x.g>=300?50:x.g>=100?25:x.g>=30?10:5,g=Math.max(s,Math.round((x.g+d*s)/s)*s);x.g=g;if(!x.done){x.q=g;x.u='g'}}
function open(o={}){shell();S=fresh();NOTE='';OPENX=0;ASKN=0;S.slot=o.slot??null;EL.hidden=false;document.body.style.overflow='hidden';tellHub(1);
 /* inside the tap: this is what lets the phone speak later on */
 if(VP.say&&!VL_T&&SY())try{const u=new (SW().SpeechSynthesisUtterance)(' ');u.volume=0;SY().speak(u)}catch(e){}
 loadFoods().then(()=>{LEX=null;loadBrands()}).catch(()=>{});if(o.text){const me=S,go=()=>{if(S!==me)return;LEX=null;S.phase='type';S.tap=1;HEARD=o.text;PART='';doneTalk()};frame('<h2>Working out your food</h2>','');loadFoods().then(go,go);return}
 if(o.type||(!SR()&&!VL_T))type();else talk()}
function close(done){if(!EL||EL.hidden)return;if(!done&&S&&S.items.length&&S.phase!=='done'&&!S.sure){S.sure=1;const n=S.items.length;toast('Nothing was logged',()=>{const k=S0;open();S=k;S.sure=0;micOff();S.tap=1;review(1)})}S0=S;hushV();clearTimeout(QT_);ignore();EL.hidden=true;S.phase='done';tellHub(0);lockScroll();if(done)setTimeout(snapFlush,0)}
let S0=null;
return{T,WHICH,lex,byName,foodOf,nums,parse,settle,weigh,blank,unitOf,U1,U2,UG,NUM,FAT,VP,usualOf,learn,saveVP,key1,phraseAt,RAWW,LASTQ,SIZE,MEALW,SPREADY,wrapFd,HOW,FILL,take,nextQ,fix,sums,groups,commit,title,amt,toItem,saveMeal,open,close,hearAns,css:CSS,guesses,near,clean,sendO,fake(f){VL_T=f},get S(){return S},set S(v){S=v},fresh,log:()=>LOG.days,test(){TS.org={};TS.rec=[];A.organic=false;VP.p={};VP.al={};S=fresh()}}})();
