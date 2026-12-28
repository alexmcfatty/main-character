# Show day: how it all fits (read before touching any of it)

Haven is the women's version of the app's game. Men win battles, women win ribbons at the local show, and the ribbons bring the town across the bay back to life. She earns goes by ticking off real goals in the main app. Phone first (390x844, must also work at 320 wide), light and dark, no libraries, no network, no AI calls, Australian English.

## What the owner has said (these are rules)
- "Frickin perfect". Premium and clean, warm, real depth. Flat vector drawings of the place were called not good enough, so things she handles are **3D renders from haven/render** (see shoot.py). No emoji as the main art in the show.
- Never draw or sculpt a woman's face up close (he called it "disgusting"). People appear only as the small walking sprites already in the app (`person(...)`, 'walk-*'), or not at all.
- Fun first. Play with your hands, **no quizzes**, nothing that feels like homework. One line of how-to at most, then it teaches itself.
- She never loses anything she has built, won or learnt. No lost streak, no guilt. The one exception he asked for: fresh food has a use-by date and really does go off if it isn't used (it goes to the compost, which feeds the garden). Animals and kids are never hungry, unwell or upset. A quiet week only means fewer entries. An entry that doesn't place still gets "Commended" and a kind, specific tip.
- Her looks, body and kids are never judged. Kids may help and cheer. Don't mention weight, calories, or "being good" around food.
- No gimmicks, no clutter: no walls of text, no duplicate cards, no rows of messy tabs, no theme-park colours, no confetti storms. Tracking and starting anything takes a couple of taps.
- Words: plain, short, warm Aussie. No em dashes. Buttons say what they do.
- Don't name real shows, brands or organisations. No copied characters.

## Files (one owner each; only edit your own)
| part | js/css in haven/src | models in haven/render |
|---|---|---|
| Show rules, Show tab, show day, ribbon wall | 26-show.js, 26-show.css | show_s.h |
| Games: fruit, cake, groom, flowers | 27-games-a.js, .css | show_a.h |
| Games: jam, basket, jump, display | 27-games-b.js, .css | show_b.h |
| The bay and its town | 28-bay.js, 28-bay.css | bay.h |
| The farm: collecting, pantry, use-by dates, skills, orders, farm gate | 24-farm.js, 24-farm.css | farm.h |
| Making things: butter, cheese and so on, plus the Dairy class | 24-make.js, 24-make.css | make.h |
| Friends' stalls, team table, app hookup, everything else | 29-friends.js, 30-app.js, 05-base.js, hub/ | |

All scripts join into **one shared scope** in filename order, and 30-app.js starts the app at the end. So: prefix every top-level name with your part's letters (SHW_, GA_, GB_, BAY_, FARM_, MK_), prefix CSS classes the same way in lower case (shw-, ga-, gb-, bay-, farm-, mk-), and don't call anything from 30-app.js (S, save, sheet, hd, say, credits, head, paint, shut, cur, T, things...) at load time, only inside functions. Another part may be missing while you work, so check `typeof` before you call it.

Useful things already there: `$`, `esc`, `QS`, `get/put`, `NIGHT`, `PICS` (name -> [w,h,originX,originY,pxPerUnit]), `img(name)`, `pic(name)` (canvas-ready, handles night: uses name+'n' if it exists, otherwise a dimmed copy), `mid(name,src)`, `seeded(n)` -> random function, `person(...)`, `sheet(html,full)`, `hd(title,sub)`, `say(text)` toast, `credits()`, CSS variables in 00-style.css (`--rose --card --fill --ink --soft --gold --serif`...), `CALM` (reduced motion).
Buttons: `<button type="button" data-k="name:value">` runs `HOOK.name(value, button)`. Register with `HOOK.name=...`. Picture files are `pics/NAME.webp` relative to the page; write exactly `pics/` because the site build rewrites it.

## Classes
| id | name | first show | upgrade that helps |
|---|---|---|---|
| fruit | Fruit | 0 Village | orchard |
| cake | Baking | 0 Village | home |
| groom | Best groomed | 0 Village | barn |
| flowers | Flowers | 0 Village | garden |
| dairy | Butter and cheese | 1 District | barn |
| jam | Preserves | 1 District | orchard |
| basket | Harvest basket | 1 District | garden |
| jump | Pony jumping | 2 State | barn |
| display | The grand display | 3 Royal | studio |

## A game
```
GAMES.cake={
 id:'cake', n:'Baking', tier:0, up:'home', how:'Stop the mixer when the batter is just smooth.',
 play(el,o){...; return stop},   // draw into el (a full-height box, about 390x620 or 320x500). o={seed,tier,up,calm,night,best}
                                  // up = level of the helping upgrade, 0..6. It should visibly help (better fruit, more time, a finer brush)
                                  // finish with o.done({s,crit,art}). stop() must remove timers, listeners and sound
 view(art,o){return html}         // the finished entry as a picture, at any size (o.size px square), used on the stall, on show day and at friends' places
}
```
- `s` 0..100, honest skill: a careless first go lands around 35 to 50, a decent one 60 to 75, a great one 85+, perfect is rare. `crit` = exactly three judged things `[['Even bake',7.5],['Height',9],['Finish',8]]`, each 0..10, that truly come from what she did, in words a show judge would use.
- `art` = a tiny plain object (under 160 characters as JSON) with only small whole numbers, enough for `view` to redraw what **she** made. It comes from friends' phones too, so `view` must clamp and default every value and never put art into HTML unchecked.
- 25 to 45 seconds a go. One clear verb, two or three beats, and a moment of delight at the end when her entry is shown off. Different every time from `seed`. Harder with `tier` (0..3), never unfair.
- Works by touch (use pointer events, `touch-action:none` on the play area), mouse and keyboard. Targets at least 44 px. Text at least 14 px. `calm` means no big movement. Respect `night`.
- Sound is optional: use `SHW_snd(name)` if it exists.
- A half-played go costs nothing if she backs out.

## Rules (26-show.js owns these)
- Goes: `get('hub.today.v1').wt` = {'YYYY-MM-DD': goals done that day} for the last 14 days, written by the main app. Goes this week = sum over the week of min(6, n), less those used. A go is used when a game finishes. She can play any unlocked class, as often as she has goes; the best entry in each class is kept for the week.
- The week is Monday to Sunday. Show day is Sunday, and an unjudged show waits as long as it takes. Her very first show opens as soon as she has three entries, whatever the day. After a show is judged the table is clear until the next week.
- On show day she takes her three best (she can swap). Each is judged against three neighbours, whose scores come from the week's seed and the level of the show. First = blue ribbon, second = red, third = white, otherwise a green Commended. If her best entry beats every entry at the show it also takes Best in Show, a purple and gold rosette.
- Final score (changed: the owner wants her to have to do the work and get good to win) = hands 0..75 (the game's s x .75) + practice 0..12 (her level in that class's craft) + produce 0..8 (how good and fresh what she used was) + helping upgrade 0..5. Show the four parts plainly on the result. Rivals are tuned so a craft level of about 2 is needed to win firsts at the Village, 4 at District, 6 at State, 8 at the Royal; a beginner still places.
- Entries are made from her own produce (see The farm). Starting a game takes the ingredients; if she's short she can use shop-bought at a flat produce score of 2 out of 8, so she's never locked out.
- Shows: 0 Village, 1 District, 2 State, 3 Royal. She moves up on ribbon points: Commended 1, third 2, second 3, first 5, Best in Show +5. She never moves down.
- Saved in `S.show={v:1,wall:[...],wk:{w,used,best:{id:{s,crit,art}},pick:[ids]},town:[ids in the order she chose]}`. `wall` holds one short row for each judged entry `[week, tier, id, place 1..4, bestInShow 0/1, score]`. **Everything else is worked out from the wall** (points, level, credits won, how many times she has won), so two phones can merge by joining walls and nothing is ever lost.
- Functions other parts use: `SHW_goes()`, `SHW_state()` -> {tier,pts,need,wins,won,n,ribbons:{1,2,3,4,b}}, `SHW_open()` (the Show tab), `SHW_ribbon(kind,size,label)` -> html for 'b',1,2,3,4, `SHW_snd(name)`, `SHW_week(date)` -> Monday, `SHW_card()` -> what friends see `{v:1,w,t,r:[b,1,2,3,4],e:[[id,score,place,art]...up to 3],n}`.
- `won` = credits from ribbons (Commended 3, third 6, second 9, first 14, Best in Show +20; times 1, 1.5, 2, 3 by show). credits() adds it.

## The bay
Every show where she wins at least one first, and every Best in Show, brings one thing back (`wins` = shows with a first + Best in Shows, plus one for every three shows without either, so nobody's town stands still). She chooses which of three. 14 places, two steps each (open again, then thriving), so 28 in all: about a year. `S.town` lists her choices in order, so a place's step is how many times it appears. `BAY_open()` shows it, `BAY_due()` = how many choices are waiting. Boarded-up places are gently empty, never bleak.

## Building and looking
- Your own copy: `python3 haven/build.py --out WORK/index.html --skip <parts you don't need>`, with `ln -s "$PWD/haven/pics" WORK/pics`. Don't write haven/index.html. `?demo&cr=2500&theme=dark&s={...}` loads a demo save (S merged with your JSON); `&goes=12&sunday=1` give goes and make it show day.
- Pictures: `python3 haven/render/shoot.py WORK --mine show_a.h --draft cake:1`, look at WORK/cake-1.png, fix, repeat. Then without --draft (add `--night` only for things with lights). Names must start with your letters: `ga`, `gb`, `gs`, `bay`, `bayland`, `fm`, `mk`. Keep each webp under about 60 KB and the whole part under 1.5 MB (the bay 4 MB).
- The Mac is an M1 with 8 GB shared by five people. One headless Chrome at a time each, always killed by its own process id, checks in under a minute, never `killall`. Don't touch git, the live site, other people's files or anything outside your part.
- Look at real screenshots at 390 and 320, light and dark, before you call anything done, and be a harsh critic: would someone pay for this?

## The farm (24-farm.js owns the rules, 24-make.js the making)
The owner's words: she has to "collect eggs every day, and collect milk when it's ready and then use the milk before an off date and turn it into other stuff if they have excess milk the family won't use in time like cheese, cottage cheese, butter, and actual goods. And carry that system into all aspects of the haven farmstead". And she must "actually have to do the tasks and get good at the skills to win the shows".

**One loop for everything:** something is ready on the land -> she collects it with her hands -> it's in the pantry with a date -> the family uses some every day -> she turns the spare into something that keeps -> goods feed the family, fill neighbours' orders, sell at the farm gate, or go in the show.

| where | ready | keeps about | spare becomes |
|---|---|---|---|
| hens (barn 1+) | eggs every day, wait in the nest up to 3 days | 3 weeks | custard, meringues, cakes |
| cow (barn 2+) | milk each day, waits up to 2 days | 5 days | butter (+ buttermilk), cottage cheese, yoghurt, ice cream, hard cheese that gets better as it ages, milk soap |
| orchard | fruit every 2 to 3 days once it fruits, a few pieces before | 10 days | jam, bottled fruit, dried fruit, pies |
| garden | vegetables every 2 days, by season | 7 days | pickles, relish, soup for the freezer |
| flowers and lavender | every 3 days | 4 days | dried bunches, lavender bags, soap |
| sheep (barn 2+) | wool now and then | for good | yarn, beanies, a blanket |
| bees (once the land has them) | honey every week | for good | candles, balm |

- Real dates and shelf lives must be sensible and checked against Australian food safety sources where they'd matter to a real person. No health claims for or against anything, no raw milk debate.
- A morning round takes 60 to 90 seconds in all and feels good in the hand (lift eggs from straw, a steady milking rhythm, a twist of fruit). Nothing needs more than one visit a day. If she skips days, things wait or simply stop building up; she comes back to a full nest, not a telling-off.
- The pantry says it plainly: "8 bottles of milk. The family will use 3 before Friday. 5 to spare" with one obvious button for the best thing to make. Household size (her, any kids, pet) sets what the family uses. The family eats the oldest first, on its own. If the pantry is empty they simply shop in town.
- Making is a real hands-on craft of 10 to 25 seconds (churn, cut curd, press, stir). Quality 0..100 comes from her hands plus the freshness of what went in. Some things take real days (yoghurt overnight, hard cheese 2 weeks and up). Once she's good at one (three makes at 75+), "Make it the usual way" does it in one tap at her average, a bit lower than a careful go.
- Crafts, level 0..10, only ever go up, by doing: `grow` (fruit, basket), `bake` (cake), `dairy` (dairy), `preserve` (jam), `animals` (groom, jump), `flowers` (flowers, display). Farm work teaches them too. Level 10 is most of a year of good weeks. Practice should show in her hands as well as in points: a level or two makes each game's hard part a little steadier (`o.skill` 0..10).
- Credits: farm gate and neighbours' orders pay a little, at most about 60 a week together, so real life stays the main way to earn (a good day in the app is about 55). Orders come from the town cast (one or two a week, no penalty if missed, more as the bay fills).
- Goes at the show still come only from real goals ticked in the app. Farm work and making are free.
- Saved in `S.farm` (one compact object, under 6 KB, old rows pruned). Must survive junk data, clock changes and weeks away.
- Used by others: `FARM_ready()` -> [{id,pin:[x,y,z],label}] for the map markers; `FARM_do(id)` starts that chore; `FARM_open()` the pantry; `FARM_has(needs)`; `FARM_take(needs)` -> produce quality 0..100 and removes them (freshest, best first), or null; `FARM_need(classId)` -> needs for a show class, e.g. {eggs:3,milk:1,butter:1}; `FARM_skill(craft)` 0..10; `FARM_craftOf(classId)`; `FARM_learn(craft,score)`; `FARM_line()` -> one short line for the card on Today, e.g. "6 eggs to collect, milk to use by Friday"; `FARM_name(k)`, `FARM_pic(k,size)` -> html picture of any produce or goods.
- `MAKE.butter={id,n,craft,uses:{milk:2},gives:{butter:2,buttermilk:1},wait:0,how,play(el,o)}` with the same play contract as a game (done({s,crit,art})). `wait` in days. MAKE is declared in 05-base.js. FARM_ owns the shelf lives and the result; MK_ owns the hands-on part and the pictures of goods (`mk-NAME`), FARM_ the pictures of raw produce (`fm-NAME`).
- Game options now also carry `o.skill` (0..10) and `o.ing` (produce quality 0..100, for how good the raw things look).

## A house for every animal (replaces the one barn)
- `S.lv.hens/cows/sheep/pony`, 0..4 (hens start at 1). `S.lv.barn` is only the old save: `STUD_fix(S)` turns it into houses at least as good, every load, so nothing is ever lost. Data in 23-barns.js: `STUD[k].b[level-1]=[breed, one line]`. Pictures: houses `hens-1..4 sheep-1..4 pony-1..4 cows-4` (cows 1..3 are the old `barn-2..4`), breeds `beast-I-L` (I: 0 hen, 1 sheep, 2 cow, 3 pony). Models in render/barns.h.
- Score is now hands 0..72 + practice 0..12 + produce 0..8 + upgrades 0..8. Hens and kitchen together lift Baking, cows Butter and cheese, the pony Best groomed and Pony jumping, sheep and studio The grand display. Better breeds also give better eggs, milk and wool (`STUD_q`).

## Five looks for everything (the owner: "even the products look better and better as you level up and get better")
- Pictures `lk-GOOD-L` and `lk-crate-L-KIND` (L 0..4: first go, neat, country kitchen, little shop, show table). Models in render/looks.h, all five of a good in one place. Render with `shoot.py WORK lk-jam:3` or `lk-crate:3:0`.
- `FARM_look(k,q)` picks the look. Made goods follow the craft level (looks open at levels 1, 3, 5, 8). Eggs, milk and wool follow their animal house, and animals level 8 adds one. Fruit, veggies and flowers follow the orchard or garden level. A made good of 90+ looks one step finer, under 45 one step plainer.
- Every picture goes through `FARM_pic(k,size,kind,quality,look)`. Without an `lk-` picture it falls back to the old `mk-`/`fm-` one.
- Show entries stand on `gsplinth-N`, finer with the craft behind the class (`SHW_lk`, `SHW_onst`). The fifth value in a card's entry row is that look, so friends see it too. Neighbours' entries never get a stand. Ponies, the cheese board and the tiered display don't either.
- Looks change nothing in the scores.
