# Siege is a Viking village

Asked for by Alex, 30 December 2026: "turn the siege into purely a Viking village ... fully redo all the graphics ... thought out really well with how
the levels will progress ... sooo visually appealing ... copy the exact style of [Clash of Clans] for every base but make it fully Viking themed".

**The look.** The Clash of Clans style: bright permanent daytime on lush green grass, chunky rounded pre-rendered 3D buildings seen from the same high
corner angle, oversized parts, saturated colour, warm light from the left, short soft shadows, one glance tells you what a building is and what level it is.
All artwork, names and shapes are our own: match the style, never copy a Supercell building, character, logo or name.
**Nothing modern survives**: no city, neon, glass, cars, trams, helicopters, guns, street lamps, business people, billboards, tradies.

## Rules that don't move
- Building keys, raider keys, sizes (`sz`), costs, limits, health, damage, save data (`sg.v1`), economy: unchanged. Only looks, names and words.
- A level up must be obvious at 80 px wide: new silhouette (taller, more roofs, a new feature) AND new material. Never just a recolour.
- Levels only add: a feature that arrives at one level stays or gets grander after it.

## The level language (every ordinary building, levels 1 to 6; `LV` in render/vk.py)
| | Age | Walls | Roof | Base | Signature |
|---|---|---|---|---|---|
| 1 | Driftwood | lashed poles, gaps, rope | hides and canvas | dirt | crooked, patched, poor |
| 2 | Timber | sound round logs | golden thatch | logs | tidy and warm |
| 3 | Stone | planks on a stone footing | red shingles | cut stone | round shields, first carving |
| 4 | Iron | dark timber, iron bands and studs | blue slate, iron ridge | dark stone | chains, spikes, blue banners |
| 5 | Frost | pale stone | ice-blue tiles, snow, icicles | snow | glowing blue fires |
| 6 | Gold | white stone, gold trim | royal purple with gold | white stone | glowing runes, gold dragons |

**Telling buildings apart (Alex asked for this, 30 December):** each kind of building tints its age's roof with its own colour (`BRAND` in render/vk.py: forge orange,
hut straw, feast hall red, shield ring teal, trading post blue, seer purple, hoard green, lodge navy). It is only a tint: the roof must still belong to the
hall's age. pack.py also draws a thin dark edge round every building and warrior.
**Sharpness:** phones draw a tile about 260 px wide, so buildings are rendered at 240 a tile (`VK_ALLTW=240`) and warriors at 192; pack.py notes the scale and all sizes stay in 128s.

## The hall, `th` (2 x 2), the star of the village. Ten levels, ten different buildings
1 **Shipwreck Camp**: an upturned longship hull on posts as the roof, hide walls, oar and shield leaning, campfire. up about 1.3
2 **Turf House**: long low house under a thick grass-and-flower sod roof, log front, smoke hole, a goat on the roof. 1.5
3 **Thatched Longhouse**: golden thatch, timber walls, antlers over the door, fish drying. 1.7
4 **Shield Hall**: red shingles, stone footing, a row of painted shields, first dragon heads on the gables, torches. 2.1
5 **Great Hall**: two crossing red roofs, carved pillars at a grand porch with steps, banners, gold finials. 2.5
6 **Iron Hall**: dark timber and iron bands, blue slate, two square corner towers with spiked tops, chained gate. 2.9
7 **Stave Keep**: stacked stave-church roofs, four tiers stepping up to a spire, dragon heads on every tier. 3.6
8 **Frost Hall**: pale stone fortress, ice-blue roofs, snow and icicles, giant frozen dragon skull over the gate, blue fires. 4.0
9 **Dragon Hall**: black stone and ember-red roofs, glowing lava cracks, a great dragon coiled round the tower with its head over the door. 4.5
10 **Valhalla**: white stone and gold, a roof of golden shields, giant spear pillars, runes, the golden world tree rising behind and above it. 5.2

## The other buildings
| key | New name | What it is |
|---|---|---|
| barracks (10 lv) | War Lodge | weapon hall: crossed axes, weapon racks, practice post; follows the hall's materials levels 1 to 10; must look different from the hall: tall and narrow, a giant axe or helmet as its sign |
| yard | War Camp | open ground: central fire, tents to pavilions, log seats, banner poles; warriors stand here, so keep the middle walkable |
| vault | Treasure Hoard | round squat strongroom with an open top or front so the gold shows; the pile grows from a small chest to a dragon-guarded mountain |
| flats | Hut | cosy little home, 3 looks (variants 0..2) per level |
| gym (Forge) | The Forge | smithy: anvil, glowing furnace, chimney, hammer sign |
| diner (Lab) | The Feast Hall | open-sided mead hall: long table, roast, barrels, cauldron |
| dojo (Dojo) | The Shield Ring | training ring: round fighting floor, straw dummies, shield fence, small dojo-like porch hall |
| office (Vault) | The Trading Post | market: stall, scales, crates, furs, a small trading ship's prow and sail |
| study (Mind) | The Seer's Hut | tall crooked hut under a tree or on a rock, rune stones, candles, raven, blue or purple glow |
| cannon | Ballista | giant crossbow on a turning base (`cannon.head`) |
| tower | Archer Tower | tall tower with a platform, one shield-maiden archer on top (drawn by code from the raider art, so leave the platform clear and flat) |
| mortar | Stone Thrower | catapult with a loaded bucket (`mortar.head`) |
| kennel | Wolf Den | cave or log den with bones, wolf-head carving |
| flak | Sky Harpoon | twin harpoon launcher aimed up at the sky (`flak.head`) |
| hose | Frost Horn | giant curled war horn that blows an icy gale: pushes back and slows (`hose.head`) |
| coil | Thor's Stone | hidden: a mossy mound that looks harmless (`coil`), and a rune stone that rises and throws lightning (`coil.up`) |
| gat | Dragon's Breath | carved dragon head on a turning base that spits a stream of fire bolts (`gat.head`) |
| wall (.5) | Wall | 1 sharpened stakes, 2 banded logs, 3 cut stone, 4 dark stone with iron spikes, 5 ice blocks, 6 white stone with gold and runes |
| mine | Fire Pot | half-buried clay pot of fire with a fuse |
| spikes | Spike Pit | sharpened stakes and caltrops |
| oil | Black Ice | a slick frozen puddle |
| tree / lamp / bench | Pine / Torch / Log Bench | .5 tile decor |
| flag / gargoyle / statue | Raven Banner / Dragon Post / Odin Statue | statue is 1 tile |
| fountain / truck / board | Sacred Spring / Roast Spit / Rune Stone | 1 tile |
| court / garage / helipad | Duelling Ring / Boat Shed / Stone Circle | 2 tiles; the shed holds a longship; the circle is a glowing ritual ring |

## The warriors (keys stay). Levels 1 to 5 go from rags and wood to gold and runes, bigger each time
| key | Name | Look | Power that fits it |
|---|---|---|---|
| brawler | Bjorn | massive berserker, wild orange mane and beard, fur on one shoulder, two axes | the angrier (more hurt) the faster the swing |
| archer | Astrid Longshanks | shield-maiden on stilts, big bow | long range; steps over spike pits and black ice |
| breaker | Olaf the Fuse | wearing the powder barrel, lit fuse on the head | runs at a wall and goes off |
| heavy | Halvar the Hill | giant hiding behind somebody's front door, swinging a leg of ham | the door takes a good part of bolts and arrows |
| blur | Sigrun Ramrider | wild red hair, riding the ram Gruff, hits with a frying pan | jumps straight over walls |
| warden | The Jarl | inside a whole bear skin, sword and great horn | hero: **Thunder Call** stops everything |
| glider | Brynhild | opera singer with big white wings, a winged gold helmet, spear and shield | flies; defences hit by the song slow down |
| mender | Eir | granny with a cauldron of glowing stew and a ladle | heals |
| shade | Skuld | disguised as a berry bush until the daggers come out | hidden until the first hit |
| spark | Thora | hair standing on end, forked staff, lightning | chain lightning; Thor's Stone barely tickles |
| titan | Grimnir the Empty | walking suit of armour with a furnace inside and nobody in it, swings an anchor | shrugs off fire; Frost Horn hurts far more |
| thief | Ketil and Muninn | tall, thin, big nose, ochre hood, sack; the raven does the stealing | robs stores |
**The look (Alex, 30 December):** heroic cartoon builds, not toys. Small heads, real muscle, sharp faces, big hands, layered leather and steel, everything clean, smooth and bright.
Big-headed, stumpy, vinyl-toy versions were turned down. Weapons have to be used: bows draw and let go, axes and clubs swing from behind the head to the ground.

**How they are made:** `render/m_glb.py` and `render/crew.py`. A picture of each warrior (drawn from a written description, empty hands, arms held out) was turned into a 3D model with a skeleton in Meshy.
The run and walk belong to each model; the idle, win and fall come from one shared set (`lib.*.glb`) put on every skeleton. `fists()` curls the open hands round a handle.
`crew.py` says who carries what and holds the attack poses. Weapons, stilts, wings, the raven, the bush and the furnace glow are made in code, so they change with the level; the leather and iron
in the model's own colours are repainted per level (`LEATHER`, `IRON`). Level 1 raw hide, 2 brown, 3 as drawn, 4 blue, 5 red and gold; the Jarl's bear goes black, then white.
The models are too big for the repo. They sit in the project files (`viking-village/models/final/warriors-glb.tar`); unpack them into a folder and set `GLB_DIR` to it.
Render with `VK_OUT=/tmp/crew python render/m_glb.py --final archer:3`, pictures and portrait of one warrior at one level, about a minute.

Friendly dry Australian humour stays; the jokes just live in a Viking village now. No Marvel looks for Thor, Odin or Loki.

## Words
Credits are **gold** (coin icon). Intel ◆ is **runes** (rune icon ᚱ). A raid stays a raid. Raiders are your **crew** or warriors. Manor is the **Hall**,
"Hall level". City is **village**. The Landlord's Rent's due is the Jarl's **Thunder Call**. Doc Fetlock is Eir. Guard dogs are wolves. Kevin the ibis is Muninn the raven.
Chapters: The Fishing Coast, The Pine March, The Iron Hills, The Frozen Reach, Valhalla's Gate. The rest of the app stays as it is outside Siege.

## How the pictures get into the game
`render/m_*.py` (Blender models in code, using the kit `render/vk.py`) -> PNGs in /tmp/vk -> `python3 siege/render/pack.py` -> `siege/vk/<building>.pack` and
`siege/src/19-vk-data.js` (generated). `siege/src/19-vk.js` loads and draws them: `vkBlit(name,x,y)`.
