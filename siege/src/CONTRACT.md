# Siege: how the parts fit (read before editing)

Siege is one page built from `siege/src/` by `python3 siege/build.py` → `siege/index.html`.
All `.js` files are joined in name order into **one script block with one shared scope**, so a name defined in one file is visible in the others. Never edit `siege/index.html` directly.

Theme: a dark, gritty night city (Gotham-style mood: rain, searchlights, gothic stone, brass and gold on black). Serious and premium, never campy. **Don't use DC names, logos or the bat symbol** (trademark).
Rules that never change: no AI or API calls; nothing bought with real money; credits only come from real-life XP and raids; works offline; save key `sg.v1` (synced; old saves must keep loading); A$/metric/Australian English in text.

## Who owns what
| File | Owner | What's in it |
|---|---|---|
| `10-economy.js` | Economy | `B` (buildings), `T` (troops), `ARMY`, `START`, currencies, costs, `life()`, `credits()`, raid allowance, boosts, `enemy(i)` + `NAMES`, any upgrade/research tables, save migration |
| `30-game.js` | Economy | state, `hud()`, `modal()`, base editing, battle sim `step()`, `startRaid`, `finish`, particle *emitters* (`sparks`, `boom`, `burst`) |
| `50-input.js` | Economy | click/pointer handlers, resize, visibility, test hooks |
| `20-art.js` | Art | `layout`, projection `P`/`inv`/`foot`/`prism`/`HU`/`poly`/`onFace`/`windows`, `paintBg`, `weather`, `drawB(o,opt)`, `ruin(o)`, `hpBar`, `cellsOf`, `occ` |
| `40-fx.js` | FX/UI | `drawTroop(u)`, `scene(dt)` (draw order, fx drawing, overlays), `loop` |
| `style.css`, `body.html` | FX/UI | look of the HUD, dock, modals, rotate screen. Keep existing ids/classes working: `#cv #top #bar #dock #modal #turn .glass .card .btn .note .stat .stats .tabs .map .modal .res .big .row .ib .st` |
| `00-base.js` | shared, don't change | helpers `$ esc ymd today get put RM buzz` |
An owner may add a new file with a new number (for example `25-art-extra.js`, `economy.css`) but never edits another owner's file. If you need something from another part, use the interface below; if it's missing, write a safe fallback and note it in your final report.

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
- **Tap picking** (`30-game.js` `pickAtXY`): front-most first in the same order `scene()` draws (`x+y+2*sz-1`), testing the painted pixels of each building's cached sprite (Art's `arKey(o)` / `arSpriteHit(o,x,y)` in `20-art.js`), then footprints, then the nearest outline/centre within ~22 px. Keep `arKey` in step with `drawB`. All pointer maths goes through `scr(e)` (canvas CSS px).
- **Panels** `#top #bar #dock #modal` only touch the DOM when their markup changes (32-ui.js), and `storage` events only react to `sg.v1 hub.today.v1 hub.game.v1 mc.opp`, deferred while a press is held. Don't add timers that rebuild panels.
- **Disabled buttons** explain themselves on tap (`whyOff` + `#ec-toast`). Give a new disabled button a `title` or a case in `whyOff`.
- **Safe areas**: CSS uses `var(--sat/--sar/--sab/--sal, env(...))`; `safeAreas()` fills them from the hub page because iOS reports 0 inside the frame.
- Test hooks: `siegeItems()` (every placed item with screen centre) and `siegeSel()` (selected index or -1).
