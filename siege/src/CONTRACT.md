# Siege: how the parts fit (read before editing)

Siege is one page built from `siege/src/` by `python3 siege/build.py` → `siege/index.html`.
All `.js` files are joined in name order into **one script block with one shared scope**, so a name defined in one file is visible in the others. Never edit `siege/index.html` directly.

Theme: a bright, chunky Viking village in permanent daytime (`siege/VIKING.md`). All artwork and names are our own: never copy a game character, logo or name.
Rules that never change: no AI or API calls; nothing bought with real money; gold (`credits()` in code) only comes from real-life XP and raids; works offline; save key `sg.v1` (synced; old saves must keep loading); A$/metric/Australian English in text.

## Viking names (30 Dec 2026)
Siege is a Viking village now (`siege/VIKING.md` has the design). Only names, words and looks changed: every key, number, size and save field is as before.
Older sections below still use the old names. What a player reads today:

| Key or old word | Name now | | Key or old word | Name now |
|---|---|---|---|---|
| credits | gold | | Intel | runes (1 rune, 2 runes) |
| `th` Manor | Hall | | `barracks` Armoury | War Lodge |
| `yard` Crew yard | War Camp | | `vault` Vault | Treasure Hoard |
| `flats` Flats | Hut | | `gym` / `diner` / `dojo` | The Forge / The Feast Hall / The Shield Ring |
| `office` / `study` | The Trading Post / The Seer's Hut | | `cannon` Turret | Ballista |
| `tower` Sniper nest | Archer Tower | | `mortar` Mortar pit | Stone Thrower |
| `kennel` Guard kennel, dogs | Wolf Den, wolves | | `flak` Flak gun | Sky Harpoon |
| `hose` Water cannon | Frost Horn | | `coil` Fuse box | Thor's Stone (hidden: Mossy mound) |
| `gat` Gatling nest | Dragon's Breath | | `wall` Barricade | Wall |
| `mine` / `spikes` / `oil` | Fire Pot / Spike Pit / Black Ice | | `tree` / `lamp` / `bench` | Pine / Torch / Log Bench |
| `flag` / `gargoyle` / `statue` | Raven Banner / Dragon Post / Odin Statue | | `fountain` / `truck` / `board` | Sacred Spring / Roast Spit / Rune Stone |
| `court` / `garage` / `helipad` | Duelling Ring / Boat Shed / Stone Circle | | field kit | war paint |
| `brawler` Davo | Bjorn | | `archer` Nev | Astrid |
| `breaker` Smoko | Olaf | | `heavy` Merv | Halvar |
| `blur` Tina | Sigrun | | `warden` The Landlord, Rent's due (`slam`) | The Jarl, Thunder Call |
| `glider` Squeegee | Brynhild | | `mender` Doc Fetlock | Eir |
| `shade` The Audit | Skuld | | `spark` Tripswitch | Thora |
| `titan` Roadworks | Grimnir | | `thief` Des and Kevin | Ketil (and Muninn the raven) |
| city, block, base | village | | restored district (`G.proj`) | beacon |

Your own troops are "warriors" or "crew"; "raiders" is anyone attacking a village. Leagues: Oar, Shield, Axe, Wolf, Raven, Dragon, Valhalla (same list in `hub/index.html`).
Chapters: The Fishing Coast, The Pine March, The Iron Hills, The Frozen Reach, Valhalla's Gate. Plurals go through `plur()` and `uiN()`.

## Who owns what (updated 24 Dec 2026)
| File | What's in it |
|---|---|
| `10-economy.js` | buildings `B`, troops `T`, costs, power, story and rival bases, save migration |
| `30-game.js` | game state, battle sim, deploying, taps on the map, layout editor |
| `33-menus.js`, `32-ui.js` | all HUD, dock and screen markup; pictures, info text, `recommend()` |
| `50-input.js` | taps and buttons, resize, test hooks |
| `20-art.js` | projection, camera, shared drawing helpers, sprite cache, `drawB`, `arKey` (keep in step with the painters) |
| `25-art-extra.js`, `26-art-*.js` | building, trap and decor painters; `buildPic(t,l,S)` for menu cards |
| `22-city.js`, `23-city-props.js` | plaza, city, weather, night and day palettes |
| `45-fx-troops.js`, `46-heroes.js` | `drawTroop(u)`, the raiders, `heroPortrait(k,lv,S)` |
| `40-fx.js`, `41-fx-battle.js` | scene draw order, battle effects, placement overlays, end screens |
| `style.css`, `economy.css`, `zz-ui.css`, `zz-light.css` | look of the HUD and menus; light mode only swaps colour tokens |
Raiders are original designs. Never make one recognisable as a Marvel or DC character.

## Fixed roster (both Art and Economy build to this)
Buildings (`o.t`), each with levels **1 to 5** (`o.l`); every level must look visibly different (Art) and cost/do more (Economy):
- `th` Manor (2×2, the HQ; its level caps every other building's level and how many of each you can own)
- `cannon` Turret (single target, short range)
- `tower` Sniper nest (single target, long range, searchlight)
- `mortar` Mortar pit (NEW: slow splash damage, can't hit raiders right next to it)
- `wall` Barricade
- `vault` Vault (protects/boosts loot)
- `barracks` Armoury (army size, and where troops get upgraded)
Troops (`u.k`): `brawler` Enforcer, `archer` Marksman, `breaker` Breacher (targets barricades), `heavy` Bruiser (NEW: very tough, slow, only targets defences: cannon/tower/mortar). Troops may have levels (`u.lv`, 1 to 5) set by the Economy part.

Building fields Art can read: `o.t, o.x, o.y, o.l, o.hp, o.max, o.dead, o.ang` (aim angle in screen radians or null), `o.flash` (>0 just fired), `o.hit` (>0 just took damage). `B[t].sz`, `B[t].h` (height factor; may be an array by level), `B[t].c` (accent colour).
Troop fields FX can read: `u.k, u.x, u.y, u.dx, u.dy` (move direction), `u.hp, u.max, u.lv, u.cd` (attack cooldown), `u.atk` (>0 just attacked, Economy sets it).

## Battle effects (Economy pushes into `BATTLE.fx`, FX draws them)
Positions are grid units (`x,y`) plus height in px (`z`). Every effect has `t` (seconds left).
- `{k:'shot', x,y,z, x2,y2,z2, c, t}` tracer
- `{k:'shell', x,y, x2,y2, t, T, c}` mortar shell arcing from (x,y) to (x2,y2); `T` is total flight time
- `{k:'ring', x,y, t, big}` explosion ring
- `{k:'p', x,y,z, vx,vy,vz, g, c, r, t}` particle (`c:'smoke'` = smoke puff)
- `{k:'no', x,y, t}` can't deploy here
- `{k:'dmg', x,y,z, n, c, t}` floating damage number (optional)
FX may add new kinds; Economy only emits the ones above unless both agree via this file.

## Checks every part must pass before finishing
1. `python3 siege/build.py` then a syntax check:
   `python3 -c "import re;s=open('siege/index.html').read();open('/tmp/sg.js','w').write(re.findall(r'<script>(.*?)</script>',s,re.S)[0])" && /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -e "checkSyntax('/tmp/sg.js');print('OK')"`
2. Look at it: `cp siege/index.html /private/tmp/claude-501/s/208362943717/scratchpad/sitecopy/siege.html`, then open `http://localhost:8479/siege.html` in your **own new tab** in the built-in browser (a server is already running on 8479). Test a phone held sideways (812×375) and a desktop size. Use `window.siegeFast(secs)` to fast-forward battles. Close your tab when done.
3. No console errors.

## Economy additions
Appended by Economy. Full design and tables are in `ECONOMY.md`.

**Grid**: `N = 18` (was 11). `layout()` should fit any N.

**Manor** `th` levels go **1 to 8** (other buildings stay 1 to 5, except the Armoury `barracks`, which goes 1 to 8). Art: levels 6 to 8 of the Manor and Armoury can reuse level 5 with extra flourishes (more spires and lit windows, gold trim, a beacon).

**New building types** (`o.t`, size, `B[t].h` height factor, `B[t].c` colour, look). Unknown types must still draw with a generic fallback using `B[t].sz/h/c`.
| t | name | sz | h | c | look |
|---|---|---|---|---|---|
| `mine` | Proximity mine | 1 | .06 | #ff6a3d | flat disc with a blinking red light. Drawn on your own base; **hidden in battle** (Economy keeps enemy mines out of `BATTLE.b` until they blow) |
| `spikes` | Spike strip | 1 | .05 | #c9ced6 | low steel strip of teeth across the tile (raiders walk over it) |
| `lamp` | Street lamp | 1 | 1.1 | #ffd994 | thin iron post with a warm glowing head and a light pool |
| `bench` | Park bench | 1 | .18 | #9a7b55 | wooden slat bench, iron legs |
| `flag` | Banner | 1 | 1.3 | #c23b3b | tall pole with a dark red banner, gold trim, sways |
| `gargoyle` | Gargoyle | 1 | .7 | #8d939c | stone gargoyle crouched on a plinth (not a bat) |
| `statue` | Statue | 1 | 1.4 | #d6b56d | caped figure on a stone plinth, brass highlights |
| `garage` | Garage | 2 | .55 | #5b6270 | low brick garage, roller door with a strip of light, an armoured car's nose |
| `helipad` | Helipad | 2 | .12 | #7aa7ff | flat pad with an H ring and corner lights |
`B[t].walk` = raiders walk over it (traps and decor): it doesn't block deployment or movement and isn't a target. `B[t].cat` is def, core, trap or deco.

**New troop kinds** (`u.k`). Unknown kinds must still draw with a fallback (a generic crew member tinted `T[k].c`). New troop fields: `u.air` (1 = flying: draw about 0.75 tile up with a shadow on the ground), `u.cloak` (>0 seconds = hidden: draw it faint, about 25% alpha, shimmering), `u.hero` (1 = the hero).
| k | name | colour | silhouette and signature |
|---|---|---|---|
| `blur` | Blur (speedster) | #ffd23f | lean runner in a dark suit, yellow streaks, motion trail and after-images when moving |
| `warden` | The Warden (hero) | #d6b56d | big armoured figure, long dark coat, gold visor, slightly bigger than the Bruiser. On Slam (`u.atk`=.3) a big ground shockwave (Economy emits `ring` big:2) |
| `glider` | Glider (flyer) | #5fd0ff | figure with rigid wing-cape spread (not a bat shape), flies (`u.air`) |
| `mender` | Mender (medic) | #6be3a0 | backpack with a glowing green cross, calm stance; heal pulse when `u.atk` > 0 |
| `shade` | Shade | #a48cff | hooded, thin, violet eyes; faint while `u.cloak` > 0, then a violet flash on its first hit |
| `spark` | Arc | #9fe8ff | figure with crackling blue hands; chain lightning between buildings (sent as `shot` tracers with `c:'#9fe8ff'`) |
| `titan` | Colossus | #ff8a5c | huge hulking brute (about 1.6× Bruiser size), glowing orange seams; screen shake on hits |
Existing: `brawler`, `archer`, `breaker`, `heavy`.

**New effect kind** (Economy emits):
- `{k:'heal', x,y, t, r}`: Mender heal pulse at (x,y), radius `r` tiles, lasts 0.5 s. Draw an expanding soft green ring. Economy also sends a few green `p` particles, so it isn't invisible if this kind isn't drawn yet.
Lightning, Slam and mortar landings use existing kinds (`shot`, `ring`, `p`, `shell`).

**Building fields**: `o.stun` (>0 seconds = stunned by the Warden's Slam: no fire, draw a small spark or daze icon). `o.mul` is internal.

**Battle object** (read only): `BATTLE.hero` (the Warden or null), `BATTLE.slamT` (seconds until Slam is ready), `BATTLE.slamUsed`, `BATTLE.traps` (hidden mines, don't draw), `BATTLE.sim` (true only in headless simulations: draw nothing).
**Deploy zone**: only buildings without `B[t].walk` block deployment. FX's red no-deploy overlay should use `occ(BATTLE.b.filter(o=>!B[o.t].walk))`.

**HUD/UI**: Economy adds a goal bar (`.ec-goal`), Power stat (`.ec-pow`), shop categories (`.ec-cats`), an Armoury screen, a Goals screen, a Power screen and bounty cards, all styled in `economy.css` (classes start with `ec-`). New buttons: `#slam` in the battle dock, `data-tab="army|goals|power"`, `data-cat`, `data-tup`, `data-claim`, `data-act="debrief|slam|goal"`.
**Hooks**: `siegeFast`, `siegeState` unchanged; new `siegeDeploy(k,x,y)`, `siegeEcon()`, `siegeSim(opts)`, `siegeSimGrid(opts)`, `siegeArmy(M)`, `siegeBal`.
**Hub data used**: `hub.today.v1` {date, done, total, cd, ct, zd, yd:{date,cd,ct}, mode, tot, streak, lv, zx, dz, dayXP}, `sn.v1`.mind.bonus (read only) and `hub.game.v1`.zones. Useful later (optional): `a7` = number of days with XP in the last 7. Until then, Siege logs the days it sees and uses the streak.

### Economy additions, round 2 (story, rivals, crews, layout editor)
- **Raid ids**: story levels 0..49 (`enemy(i)`), rivals 200..202 (`hideout(id)`). `BATTLE.e.rival` = {uid, tr, lv, bot} for rival raids, otherwise undefined. Max raid time is 60 s.
- **sg.v1** now also holds `tr` (trophies), `trBest`, `rv` (rival wins). `G.b` is always the saved layout; the edit mode only writes on Save. The hub can publish `{b: G.b, m: Manor level, tr: G.tr}` as this player's rival snapshot.
- **mc.opp** (written by the hub, read by Siege): `[{uid, tag, lv, sb:{b:[{t,x,y,l}], m, tr}}]`. Missing or empty → bot rivals.
- **hub.today.v1 optional `next`**: the name of the next unfinished directive (string), used in "Finish 'Morning run' to train another crew". Without it, Siege says "Finish a directive".
- **Layout editor**: Economy adds `<canvas id="ec-edit">` (fixed, z-index 4, above `#cv`, below the HUD) while editing. It takes the pointer events, so Art's canvas pan doesn't fire. It calls Art's `camPan(dx,dy)` and `camZoom(z,x,y)` (if defined) for drags on empty ground and the wheel. The dragged building has `o.moving=true` and `SEL=o` (FX already shows free tiles and the ghost). The footprint highlight is drawn on `#ec-edit`.
- **UI**: raid screen tabs `data-rtab="story|rival"`, a crew card `.ec-crew`, and chapter blocks `.ec-ch`. The HUD stat "Raids" is now "Crews" (n/max, tap opens raids).

### Taps and buttons (round 3)
- **Tap picking** (`30-game.js` `pickAtXY`): a barricade whose own ground cell is under the finger beats small decor, traps and the outer edge of a building's picture; a second tap on the same spot picks the barricade behind the selected building. Otherwise: front-most first in the same order `scene()` draws (`x+y+2*sz-1`), testing the painted pixels of each building's cached sprite (Art's `arKey(o)` / `arSpriteHit(o,x,y)` in `20-art.js`), then footprints, then the nearest outline/centre within ~22 px. Keep `arKey` in step with `drawB`. All pointer maths goes through `scr(e)` (canvas CSS px).
- **Panels** `#top #bar #dock #modal` only touch the DOM when their markup changes (32-ui.js), and `storage` events only react to `sg.v1 hub.today.v1 hub.game.v1 mc.opp`, deferred while a press is held. Don't add timers that rebuild panels.
- **Disabled buttons** explain themselves on tap (`whyOff` + `#ec-toast`). Give a new disabled button a `title` or a case in `whyOff`.
- **Safe areas**: CSS uses `var(--sat/--sar/--sab/--sal, env(...))`; `safeAreas()` fills them from the hub page because iOS reports 0 inside the frame.
- Test hooks: `siegeItems()` (every placed item with screen centre) and `siegeSel()` (selected index or -1).

## Siege 2 engine (24 Dec 2026; wins over the older Economy additions above)
#### Grid and plot (10-economy.js)
- `PLOT=[26,28,30,32,34,36,38,40,42,44]` cells by Manor level. `plotOf(M)` → `{n,a,b}` in units (n = width, land is `a..b` on both axes).
- `myPlot()` → plotOf(your Manor). `curPlot()` → the plot on screen (the battle's, else yours): use it for the camera fit, ground, fence. `BATTLE.plot` = plotOf(e.tl).
- `inPlot(x,y,sz,p)` → does a building of size sz at x,y sit inside plot p (default yours).
- Raiders can be dropped up to `DEPLOY_OUT=1.5` units outside the plot.

#### Battle object (read only for art, FX, menus)
Kept: `b.e b.b b.tr b.fx b.t b.space b.pick b.started b.over b.hero b.slamT b.slamUsed b.traps b.land b.sim`.
New:
- `b.T` raid length in seconds (60 / 75 / 90 by tier, + up to 8 from Mind and the Helipad). `b.t` counts down only once `b.started`.
- `b.plot` {n,a,b}. `b.dogs` `[{x,y,dx,dy,hp,max,atk,lv,home,jump}]`: guard dogs. `atk`>0 just bit; `jump`=1 while crossing a barricade (they hop over). Dead dogs stay with hp<=0 (`dt` counts seconds since death), draw or skip.
- `b.stolen` credits Kevin has carried off. `b.stats[k]` = `{n,lost,dmg,kills}` per raider kind.
- `deployMask(b)` → Uint8Array(44*44), index `cy*44+cx`, 1 = can't drop here (within 1 unit of a standing building, or closed in by walls). `b.ver` goes up whenever something falls: use it as the cache key.
Building fields new in battle: `o.up` (Fuse box: false = hidden, draw the harmless street box; true = popped up; on your own base it is undefined, draw it as the box), `o.stun`, `o.mul`, `o.dk`.
Raider fields new: `u.slip`>0 seconds on the ground after an oil slick (can't act); `u.slow`>0 seconds slowed by water; `u.kb`>0 seconds being shoved; `u.foe` the dog it is fighting or null; `u.hitW`=1 while attacking a barricade.
Raider `thief` (Des and Kevin): Des walks (`air:0`) and stops up to 4 units away; Kevin (the ibis) flies over the walls, effect `bird` below.

#### New effects in `BATTLE.fx` (all have `t` = seconds left, `T` = total)
- `{k:'spray',x,y,z,x2,y2,t,T}` water cannon jet. `{k:'burst',x,y,z,r,t,T,c}` flak burst in the air. `{k:'slip',x,y,r,t,T}` oil slick going off.
- `{k:'pop',x,y,t,T}` Fuse box popping up. Its zap is `{k:'shot',...,c:T.spark.c,zap:1}` (drawn as lightning already).
- `{k:'bird',x,y,x2,y2,t,T,got}` Kevin: out for the first half of T, back for the second; `got`=1 carries cash home.
- `{k:'bite',x,y,t,T}` a dog bite. `{k:'bark',x,y,t,T}` a kennel letting its dogs out.
- Every defence `shot` also has `src` (building type) so tracers can differ (`src:'gat'` is rapid).

#### Result: `RESULT` (menus)
Kept: `e stars pct loot intel fw rm better dtr`. New: `time` (s used), `T` (raid length), `end` ('all' everything down, 'time', 'out' no raiders left, 'quit'), `manor` (bool, Manor fell), `best` `{k,n,dmg,kills}` or null, `crew` `[{k,n,used,lost,dmg,kills}]` best first, `stolen` (credits included in loot).

#### Building and wall tools (30-game.js). Each returns a result object: `{ok, why, ...}`; `why` is a ready-to-show sentence when ok is false
- `fits(t,x,y,skip)` → bool; `fitWhy(t,x,y,skip)` → '' or the reason. `skip` may be a building or an array/Set of buildings.
- `cellFor(t,e)` → {x,y} under a finger, clamped to the plot. `cellAt(e)`.
- `placeAt(t,x,y)` → `{ok,why,o,cost}` buys and places one (makes an undo step).
- `paintStart(t)` then `paintWalls(cells,t)` with `cells=[[x,y],...]` (each move event; repeats are fine) then `paintEnd()`. `paintWalls` → `{n,cost,why,stop}`; `why` set when it stopped at the limit or out of credits (`stop:1`). One undo step per stroke. `lineCells(x1,y1,x2,y2)` → cells of a straight line, longest axis wins (for drag-to-draw).
- `wallRow(o)` → the straight connected line through a wall (array, in order; at a corner the longer line). `wallAll()` → every wall.
- `rowCost(list)` → `{n,up,cost,can,capped,maxed,lv}`: pieces, how many can go up a level, credits for one level on all of them, how many of those you can afford now, how many need a higher Manor, how many are at max, lowest level.
- `upgradeMany(list)` → `{ok,n,cost,left,why}` lowest level first, as many as you can afford.
- `canMoveMany(list,dx,dy)` → `{ok,why}`; `moveMany(list,dx,dy)` same, and does it. `rotateMany(list)` turns a row 90 degrees round its middle.
- `moveTo(o,x,y)` → `{ok,why}` one building.
- `upgrade(o)` → true/false as before.
- `pushUndo(label)`, `undo()` → `{ok,label,why}`, `undoLabel()` → '' or what Undo would reverse. 30 steps; cleared when a raid starts. The functions above push their own steps.
- Layouts: `G.lay=[slot|null x3]`, slot `{n,b:[[t,x,y]...]}`. `saveLayout(i,name)`, `loadLayout(i)` → `{ok,why,placed,extra}`, `clearLayout(i)`. `STYLES=[['ring','Ring'],['boxes','Compartments'],['fort','Fortress']]`, `applyStyle(style,seed)` → `{ok,why}` rearranges everything you own; undoable. Nothing is ever lost; what a slot doesn't know about is put in a free spot.
- Barricades and landmarks can't be sold (nothing can). Landmarks (`o.life=1`) move but have no cost: `upCost(o)` is null.

#### Economy (10-economy.js)
- `cityValue()` → credits' worth of everything standing. `residents()` people. `lifeLv(t)` landmark level 1 to 6 from the zone's power. `syncLife()` places missing landmarks (runs by itself).
- `raidTime(tl)` base raid seconds. `T[k].n` short card name, `T[k].full` full name, `T[k].q` the one-line joke, `T[k].role`, `T[k].counter`, `T[k].c` main colour, `T[k].c2` accent. `T.warden.sp1='Rent\'s due'` is the special's name.
- `armySize()` crew space (10 + yards). The Armoury no longer adds space: say "unlocks raiders and training".
- `CATS` shop tabs: def, wall, trap, core, deco. `cat:'life'` is never in the shop.

#### Added after the first version
- `buyWhy(t)` → '' or why you can't buy one more of t (locked, limit, credits), ready to show. `myPlot()`, `inPlot()`. `PLACE_MANY` = types that stay in placing mode.
- `pickAtXY(x,y)`: a barricade whose own ground cell is under the finger beats small decor, traps and the outer edge of a building's picture. **A second tap on the same spot** while the building in front is selected picks the barricade behind it, so call `pickAt(e)` on every base tap and let it decide (don't treat "tapped the selected building again" as close).
- `finish(why)`: call `finish('quit')` (or with no argument) from End raid.
- `camRefit()` (20-art.js patch): call after the plot grows; `upgrade()` already does for the Manor.
- Undo also covers upgrades (`undoLabel()` = 'Upgrade 12 pieces'). Claiming a goal or starting a raid clears it.
- Raid length: `BATTLE.T`; tiers 1-2 60 s, 3-5 75 s, 6-10 90 s, plus up to 8.
- Hub publish format: `{v:4,b,m,tr}`. Snapshots without `v` are still read correctly.
- `BATTLE` art flags: kennel `o.out===true` once its dogs are loose; Fuse box `o.up` false → true.
- `siegeFit(seeds)` re-fits the balance after layout or raider changes.
- Rival snapshots may also send items as `[t,x,y,l]` (half the size).
- `enemy(i)` returns a fresh copy of `storyBase(i)` (13-story.js), `tip` included.
- Before the first drop `step()` runs `navWarm(b)`: one route a frame while the player scouts, so the first drop has no path-building hitch.
