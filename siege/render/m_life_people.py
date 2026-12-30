"""Villagers: group 'folk', names folk.<who>.<move>_<look>_<frame>. Looks: 1 poor (hall 1 to 3), 2 comfortable (4 to 7), 3 rich (8 to 10).
Moves: walkf and walkb (6 frames), idlef (2), actf (3, or 4 for the hammer and the wooden sword). Built with rig.py at its own size (.8 tall), drawn smaller by 28-life.js."""
from vk import *
from rig import *
C = .6
# ---------- things they carry (hand frame: shaft along +z, edge towards +x) ----------
def fish(s=1., c='#6fa8c9'):
    """Big fish hanging by the tail from the fist."""
    sweep([(0, 0, .0), (0, 0, -.05*s), (.0, 0, -.14*s), (0, 0, -.25*s), (0, 0, -.31*s)], [.016*s, .022*s, .062*s, .056*s, .022*s], c, .62, up=(0, 1, 0)); sweep([(.018*s, .0, -.09*s), (.036*s, 0, -.17*s), (.022*s, 0, -.27*s)], [.012*s, .03*s, .012*s], '#f0f4f2', .9)
    for q in (1, -1): sweep([(0, 0, -.02*s), (q*.05*s, 0, .05*s)], [.02*s, .014*s], c, .5, up=(0, 1, 0)); ball(.012*s, q*.036*s, -.265*s, .012*s, '#17131a')
def rodpole(L=.75):
    rod((0, 0, -.12), (0, 0, L*.8), .015, 'wood', .009); sweep([(0, 0, L*.8), (.03, 0, L*.86), (.10, 0, L*.84)], [.009, .008, .007], 'wood')
def fork(L=.7, c='wood', tine='iron'):
    rod((0, 0, -L*.42), (0, 0, L*.42), .018, c); rod((0, -.075, L*.42), (0, .075, L*.42), .017, tine)
    for y in (-.07, 0, .07): rod((0, y, L*.42), (0, y, L*.42+.15), .016, tine, .006)
def broom(L=.6, tie='red'):
    rod((0, 0, -.1), (0, 0, .16), .018, 'wood'); rod((0, 0, -.1), (0, 0, -L*.5), .018, 'wood'); loft([(-L*.5-.17, 0, .05, .085), (-L*.5-.1, 0, .052, .078), (-L*.5, 0, .028, .03), (-L*.5+.02, 0, .02, .02)], 'thatch'); rod((0, 0, -L*.5-.035), (0, 0, -L*.5-.01), .042, tie)
def woodsword(c='end', hilt='wood'): sword(.36, c, hilt, 'leather', .03)
def lute(c='#c9772f', top='#f0c98a', neck='dark', trim=None):
    """Held flat against the body: neck along +z, strings facing +x."""
    ball(-.015, 0, -.07, .1, c, .55, .95, 1.12); disc((.036, 0, -.07), (1, 0, 0), .088, .02, top); disc((.05, 0, -.055), (1, 0, 0), .028, .012, 'deep'); rod((.02, 0, .02), (.02, 0, .24), .021, neck); box(-.015, -.03, .235, .045, .06, .06, neck, .01)
    for y in (-.012, .012): rod((.052, y, -.13), (.044, y, .24), .004, 'cream', n=6)
    if trim: ball(.02, 0, .31, .022, trim)
def coin(s=.045): disc((0, 0, .09), (1, .4, 0), s, .018, 'gold')
def purse(c='leather'): ball(0, 0, -.055, .058, c, 1, 1, 1.05); rod((0, 0, -.015), (0, 0, .02), .024, 'rope')
def pack(c='hide', roll='red', rich=False):
    """Pedlar's pack, on the back."""
    box(-.29, -.12, .0, .16, .24, .25, c, .045); box(-.30, -.125, .17, .18, .25, .09, 'leather', .035); rod((-.21, -.17, .3), (-.21, .17, .3), .055, roll)
    for y in (-.172, .172): disc((-.21, y, .3), (0, 1, 0), .034, .012, 'cream')
    box(-.312, -.03, .1, .03, .06, .07, 'gold' if rich else 'bronze', .01)
def backshield(c='blue', c2='cream', boss='steel'): shield(-.17, 0, .13, .165, (-1, 0, .12), c, c2, boss)
def patch(x, y, z, c, s=.045): box(x, y-s/2, z-s/2, .012, s, s, c, .004)
def necklace(c='gold'):
    for i in range(7): a = -1.0+2.0*i/6; ball(.035+.092*math.cos(a), .105*math.sin(a), .235-.028*math.cos(a), .016, c)
def strawhat(c='thatch', band='red', k=1.):
    loft([(.175, -.01, .235*k, .235*k), (.19, -.01, .23*k, .23*k), (.205, -.01, .15*k, .15*k), (.27, -.012, .115*k, .118*k), (.285, -.012, .06*k, .06*k)], c); _r(.215, .142*k, .02, band)
def softcap(c='green', band=None, feather=None):
    loft([(.165, -.006, .152, .156), (.215, -.012, .16, .163), (.262, -.03, .125, .128), (.288, -.045, .05, .05)], c); _r(.176, .153, .02, band or c)
    if feather: sweep([(.02, .15, .2), (-.03, .165, .28), (-.11, .15, .36)], [.012, .026, .006], feather, .4)
def furcap(c='#7a5234', top='red'):
    loft([(.2, -.01, .14, .143), (.262, -.012, .115, .118), (.295, -.014, .04, .04)], top)
    for i in range(13): a = 2*math.pi*i/13; ball(-.008+.147*math.cos(a), .152*math.sin(a), .192, .042, flat(c, .8), 1, 1, .85, 2)
def band(c='gold', gem=None):
    _r(.2, .143, .014, c)
    if gem: ball(.142, 0, .2, .02, gem)
import rig; _r = rig._ring
def under(c, long=False):
    """Hair that shows below a hat (the rig's own fringe would poke through the hat)."""
    f = flat(c, .6, .1); loft([(.045, -.055, .085, .118), (.10, -.05, .112, .147), (.17, -.028, .134, .152), (.2, -.02, .134, .147)], f)
    for q in (1, -1):
        sweep([(.05, q*.135, .185), (.068, q*.147, .13), (.05, q*.15, .07)], [.03, .031, .012], f)
        if long: sweep([(-.03, q*.145, .15), (-.03, q*.165, .05), (.0, q*.16, -.05)], [.038, .04, .012], f)
    for i in range(4): a = math.pi*(.68+.64*i/3); x, y = math.cos(a), math.sin(a); L = -.09 if long else .02; sweep([(x*.12-.01, y*.13, .13), (x*.15-.01, y*.145, .06), (x*.15-.01, y*.13, L)], [.04, .038, .012], f)
def girdle(P, L):
    """Belt and hem that sit snugly on the cloth."""
    b = {**dict(w=1., belly=0., tall=1.), **L.get('build', {})}; w, by = b['w'], b['belly']; rx, ry = .099*(.6+.4*w)+.03*by, .119*w+.02*by
    with frame(P.M['chest']): _r(.006, rx, .021, 'leather', ry, .0); X = rx+.016; box(X-.012, -.03, -.018, .02, .06, .05, L.get('buckle', 'bronze'), .01)
    if L.get('apron'):
        x = .025*(w-1)+.05*by
        with frame(P.M['chest']): sweep([(.108+x*.6, 0, .165), (.119+x, 0, .09), (.120+x, 0, .02), (.128+x*.8, 0, -.045)], [.062*w, .078*w, .092*w, .098*w], L['apron'], .22, up=(1, 0, 0))
    if L.get('hem') and L.get('skirt'):
        with frame(P.M['hips']): _r(-L.get('skirtl', .12)+.014, .117+.02*by, .014, L['hem'], .144*w+.012*by, -.03*P.sway)
def scarf(c): loft([(.225, 0, .1, .125), (.255, .004, .105, .125), (.285, .004, .075, .08)], c)
def anvil(rich=1):
    """Stump and anvil standing in front of the smith (game ground, before turning)."""
    x = .33; cyl(x, 0, 0, .095, .1, 'log', .09); cyl(x, 0, .097, .078, .012, 'end'); c = 'iron' if rich < 3 else 'steel'; box(x-.05, -.06, .105, .1, .12, .05, c, .015); box(x-.065, -.1, .15, .13, .2, .055, c, .015); rod((x, .09, .178), (x, .19, .183), .034, c, .01)
    box(x-.02, -.07, .205, .04, .13, .022, 'fire', .006)

# ---------- who they are: three looks each ----------
B = dict
def F(l, a, b, c): return (a, b, c)[l-1]
def fisher(l): return B(hair=F(l, 'short', None, None), hairc='#7a4a28', beard='full', beardc='#8a5530', eye='#3b7ea5', brow=2, mouth='smile', skin='#e8a77c',
    top=F(l, '#8f8f86', 'blue', '#1f6f9c'), sleeve=F(l, '#8f8f86', 'cream', 'cream'), skirt=F(l, '#8f8f86', 'blue', '#1f6f9c'), hem=F(l, None, 'cream', 'gold'), trousers=F(l, '#75664f', '#5a4a3c', '#3c4152'), boots='#4a3b2e', bootfur=None, apron=F(l, None, '#d9a441', None),
    chest=F(l, lambda: patch(.118, .05, .1, 'rope'), None, lambda: (vest('#e3b23c', 'gold'), necklace('ice'))), helmet=F(l, None, lambda: (softcap('#d9a441', '#b8812c'), under('#7a4a28')), lambda: (softcap('#e3b23c', 'gold', 'cream'), under('#7a4a28'))), cloak=F(l, None, None, '#24465f'), cloakl=.26)
def farmer(l): return B(hair=None, hairc='#d8a040', beard=F(l, 'stubble', 'tash', 'tash'), beardc='#c98f35', eye='#4f8a3a', brow=-4, mouth='smile', build=B(w=1.04, belly=F(l, 0, .3, .6)),
    top=F(l, '#a5855c', 'green', '#2f7a3d'), sleeve=F(l, None, 'cream', 'cream'), skirt=F(l, '#a5855c', 'green', '#2f7a3d'), hem=F(l, None, 'end', 'gold'), trousers=F(l, '#7d6a4e', 'leather', '#6b4326'), boots='deep', chest=F(l, lambda: patch(.112, -.04, .12, '#c9b48a'), lambda: straps('leather', 'bronze'), lambda: vest('#a34a26', 'gold')), helmet=F(l, lambda: (strawhat('#c9a45a', '#8a7a52'), under('#d8a040')), lambda: (strawhat('thatch', 'red'), under('#d8a040')), lambda: (strawhat('#ffd25a', 'purple'), under('#d8a040'))))
def maid(l): return B(female=True, hair='braid', hairc=F(l, '#c2502a', '#c9522a', '#d2562a'), eye='#3f9a4d', brow=-3, mouth='smile', build=B(w=.92, arm=.92), top=F(l, '#9a7b63', 'red', '#b01f3a'), sleeve=F(l, None, 'cream', 'cream'), skirt=F(l, '#9a7b63', 'red', '#b01f3a'), skirtl=.16, hem=F(l, None, 'end', 'gold'), trousers='#6b5a4c', boots=F(l, 'leather', 'dark', 'dark'), bootfur=None,
    chest=F(l, None, lambda: vest('leather', 'bronze'), lambda: (vest('#e8eef4', 'gold'), necklace('gold'))), bracer=F(l, None, 'leather', 'gold'), back=F(l, lambda: backshield('drift', 'wood', 'iron'), lambda: backshield('blue', 'cream', 'steel'), lambda: backshield('purple', 'gold', 'rune')), helmet=F(l, None, None, lambda: band('gold', 'rune')))
def smith(l): return B(hair=F(l, None, 'mohawk', 'topknot'), hairc='#2e2420', beard=F(l, 'full', 'full', 'braid'), beardc='#352822', brow=10, skin='#d9996c', build=B(w=1.18, arm=1.25, belly=.35, hand=1.1), top=F(l, None, '#d8cbb0', '#38506e'), sleeve=None, skirt=F(l, '#6e5c49', '#5a4a3c', '#38506e'), trousers='#4a4038', boots='#2f2824', apron=F(l, '#8a6d4c', 'leather', '#7a2f22'),
    bracer=F(l, 'leather', 'iron', 'gold'), belt='leather', buckle=F(l, 'iron', 'bronze', 'gold'), shoulder=F(l, None, None, lambda: pauldron('steel', 'gold', .07)), helmet=F(l, lambda: _r(.182, .133, .018, '#c9b48a'), None, None))
def elder(l): return B(hair='long', hairc='#e9e6df', beard='long', beardc='#f3f0ea', eye='#5a7fa0', brow=-14, lid=.45, skin='#eeb796', build=B(w=.9, tall=.96), top=F(l, '#8b8478', '#4d6f8f', '#5b3a9c'), sleeve=F(l, '#8b8478', '#4d6f8f', '#5b3a9c'), sleevel=.8, skirt=F(l, '#8b8478', '#4d6f8f', '#5b3a9c'), skirtl=.17, hem=F(l, None, 'cream', 'gold'), trousers='#5a5148', boots='leather',
    cloak=F(l, '#6d6455', '#35506b', '#3a2470'), cloakl=.4, fur=F(l, None, '#b9b0a0', 'snow'), helmet=F(l, lambda: hood('#6d6455'), None, lambda: band('gold', 'rune')))
def child(l): return B(hair=F(l, 'wild', None, None), hairc='#e8b545', eye='#3b7ea5', brow=8, mouth='open', noses=.7, build=B(head=1.22, w=.84, legh=.82, tall=.86, arm=.9), top=F(l, '#a8936f', '#e08a2c', '#2f79c9'), sleeve=F(l, '#a8936f', '#e08a2c', 'cream'), skirt=F(l, '#a8936f', '#e08a2c', '#2f79c9'), hem=F(l, None, 'cream', 'gold'), trousers=F(l, '#7d6a4e', '#6b4a30', '#4a3b60'), boots='leather',
    chest=F(l, lambda: patch(.112, .03, .1, '#d9c79a', .05), None, lambda: vest('#8a5a34', 'gold')), helmet=F(l, None, lambda: (cap('iron', 'bronze', True, None, False, 1.06), under('#e8b545')), lambda: (horned('steel', 'gold', .8), under('#e8b545'))), cloak=F(l, None, None, 'red'), cloakl=.24)
def merchant(l): return B(hair=None, hairc='#3a2a22', beard=F(l, 'short', 'fork', 'fork'), beardc='#46322a', eye='#7a5a2a', brow=0, mouth='grin', skin='#cf8f62', build=B(w=1.08, belly=F(l, .4, .9, 1.)), top=F(l, '#9b7d55', '#8a3fa0', '#7a2fb0'), sleeve=F(l, '#9b7d55', '#8a3fa0', '#7a2fb0'), skirt=F(l, '#9b7d55', '#8a3fa0', '#7a2fb0'), skirtl=.15, hem=F(l, None, 'end', 'gold'), trousers='#4f4334', boots=F(l, 'leather', 'deep', '#5a1f3a'), buckle=F(l, 'iron', 'gold', 'gold'),
    chest=F(l, None, None, lambda: necklace('gold')), back=F(l, lambda: pack('drift', 'rope'), lambda: pack('hide', 'red'), lambda: pack('red2', 'gold', True)), fur=None, helmet=F(l, lambda: (softcap('#7d6a4e'), under('#3a2a22')), lambda: (furcap('#7a5234', '#8a3fa0'), under('#3a2a22')), lambda: (furcap('#f3ead8', '#7a2fb0'), under('#3a2a22'))))
def bard(l): return B(hair=F(l, 'long', None, None), hairc='#a8562a', beard='tash', beardc='#8f4722', eye='#3f9a4d', brow=-8, mouth='open', build=B(w=.9, arm=.88), top=F(l, '#8f9a72', '#2fa08c', '#d23f6b'), sleeve=F(l, '#8f9a72', '#f0c14a', '#ffd25a'), skirt=F(l, '#8f9a72', '#2fa08c', '#d23f6b'), hem=F(l, None, '#f0c14a', 'gold'), trousers=F(l, '#6e6350', '#c0503a', '#3b3f7a'), boots='leather',
    chest=F(l, None, lambda: scarf('#f0c14a'), lambda: scarf('gold')), helmet=F(l, None, lambda: (softcap('#2fa08c', '#f0c14a', 'red'), under('#a8562a', True)), lambda: (softcap('#d23f6b', 'gold', 'snow'), under('#a8562a', True))), cloak=F(l, None, None, '#3b3f7a'), cloakl=.27)

# ---------- what they carry and do. mv: walk, idle, act; t 0..1 round the loop ----------
def pose_fisher(L, l, mv, t):
    over = B(hr=(.02, .2, .19), gr=(-.75, .12, .75))
    if mv == 'act': L['hand_r'] = lambda: fish(1.25); L['hand_l'] = None; s = S_(t); return stand(t, hr=(.13, .25, .34+.02*s), gr=(.12*s, .16*s, 1), hl=(.1, -.24, .13), head=(-6, 10), lean=-3)
    L['hand_r'] = lambda: rodpole(.8); L['hand_l'] = lambda: fish(.8); return walk(t, **over, gl=(0, 0, 1)) if mv == 'walk' else stand(t, **over, gl=(0, 0, 1), hl=(.1, -.24, .07))
def pose_farmer(L, l, mv, t):
    if mv == 'act': L['hand_r'] = lambda: broom(.62, F(l, 'rope', 'red', 'gold')); u = S_(t); return stand(t, lean=11, twist=-14*u, hr=(.18, .1-.03*u, .05), gr=(-.35, .3*u, 1), hl=(.15, .0-.03*u, .15), head=(10, -6*u))
    L['hand_r'] = lambda: fork(.72, 'wood', F(l, 'wood', 'iron', 'steel')); k = B(hr=(.1, .21, .1), gr=(.06, 0, 1)); return walk(t, **k) if mv == 'walk' else stand(t, **k)
def pose_maid(L, l, mv, t):
    if mv == 'act': s = S_(t); return stand(t, hr=(.05, .24+.07*s, .42), gr=(0, .4*s, 1), er=(-.2, 1, -.6), hl=(.03, -.17, .03), head=(-4, 8+4*s), lean=0)
    return walk(t) if mv == 'walk' else stand(t, hr=(.02, .17, .03), hl=(.02, -.17, .03), er=(-.4, 1, 0), el=(-.4, -1, 0))
def pose_smith(L, l, mv, t):
    L['hand_r'] = lambda: hammer(.24, F(l, 'iron', 'iron', 'steel'), 'wood', .85, F(l, None, None, 'gold'))
    if mv == 'act': k = int(round(t*4)) % 4; return stand(0, lean=[0, 8, 17, 9][k], hr=[(.06, .2, .40), (.16, .15, .36), (.24, .1, .07), (.2, .14, .22)][k], gr=[(-.5, 0, 1), (.4, 0, 1), (1, -.05, -.05), (.9, 0, .5)][k], fr=[(1, 0, .4), (1, 0, -.4), (0, 0, -1), (.4, 0, -1)][k], hl=(.17, -.13, .05), head=(12, 0), bob=[.01, 0, -.02, 0][k])
    return walk(t, gr=(.55, .1, .8)) if mv == 'walk' else stand(t, gr=(.55, .1, .8))
def pose_elder(L, l, mv, t):
    L['hand_r'] = lambda: staff(.86, F(l, 'drift', 'wood', 'dark'), F(l, 'rock', 'ice', 'rune'), F(l, .9, 1, 1.15)); s = S_(t); k = B(hr=(.17, .19, .13), gr=(.05, 0, 1))
    if mv == 'act': return stand(t, lean=-2, hr=(.16, .19, .22+.05*s), gr=(.05, .08*s, 1), hl=(.12, -.2, .3+.03*s), head=(-8, 0))
    return walk(t, st=.055, lift=.03, lean=11, **k) if mv == 'walk' else stand(t, lean=9, **k)
def pose_child(L, l, mv, t):
    L['hand_r'] = lambda: woodsword('end', F(l, 'wood', 'red', 'gold'))
    if mv == 'act': k = int(round(t*4)) % 4; return stand(0, lean=[-6, 4, 16, 6][k], twist=[14, 0, -18, -6][k], hr=[(-.02, .2, .36), (.13, .16, .36), (.2, .08, .08), (.14, .18, .06)][k], gr=[(-.5, .3, .8), (.6, 0, 1), (1, -.2, -.1), (.7, .4, .3)][k], hl=(.05, -.22, .12), footr=(-.05, 0, 0, .09), footl=(.08, [0, .03, 0, 0][k], 0, -.08), bob=[0, .02, -.01, 0][k])
    return run(t, st=.1, lift=.06, lean=9, arm=.09, hr=(.1, .2, .24+.02*S_(t)), gr=(.25, .1, 1)) if mv == 'walk' else stand(t, hr=(.1, .2, .1), gr=(.3, .15, 1))
def pose_merchant(L, l, mv, t):
    L['hand_l'] = lambda: purse(F(l, 'leather', 'red2', 'purple')); 
    if mv == 'act': L['hand_r'] = lambda: xform_coin(t); s = S_(t); return stand(t, lean=-2, hr=(.17, .16, .15+.03*max(0, s)), gr=(.1, 0, 1), hl=(.13, -.19, .08), head=(-4, 8))
    return walk(t, st=.07, gl=(0, 0, 1)) if mv == 'walk' else stand(t, gl=(0, 0, 1), hl=(.1, -.22, .05))
def xform_coin(t): z = .05+.12*max(0, math.sin(math.pi*t)); a = math.pi*t; disc((0, 0, z), (math.cos(a), .3, math.sin(a)), .05, .02, 'gold')
def pose_bard(L, l, mv, t):
    L['hand_l'] = lambda: xf(lambda: lute(F(l, '#a8763f', '#c9772f', '#a8322c'), '#f0c98a', 'dark', F(l, None, None, 'gold'))); s = S_(t); k = B(hl=(.14, -.17, .15), gl=(-.0, -1, .42), fl=(1, 0, .15), hr=(.16, .06+.02*s, .06+.03*s), gr=(0, 1, .3))
    if mv == 'act': return stand(t, **{**k, 'hr': (.165, .06, .06+.055*s)}, lean=-4, side=5*s, head=(-8, 10*s), bob=.012*abs(s))
    return walk(t, **k) if mv == 'walk' else stand(t, **k)
def xf(fn):
    """Slide the lute along its neck so the hand holds the neck."""
    with frame(Tr(.02, 0, -.15)): fn()
WHO = dict(fisher=(fisher, pose_fisher, 1., 3), farmer=(farmer, pose_farmer, 1., 4), maid=(maid, pose_maid, .97, 4), smith=(smith, pose_smith, 1.06, 4), elder=(elder, pose_elder, .96, 2), child=(child, pose_child, .72, 4), merchant=(merchant, pose_merchant, 1., 3), bard=(bard, pose_bard, 1., 4))
def add(who):
    look, pose, k, na = WHO[who]
    for mv, n, back in (('walkf', 6, 0), ('walkb', 6, 1), ('idlef', 2, 0), ('actf', na, 0)):
        def f(l, v, mv=mv, n=n, back=back):
            L = look(l); p = pose(L, l, mv[:-1], v/n); tn = -78 if back else 18
            P = person({**L, 'hem': None, 'belt': None, 'apron': None}, p, tn, (C, C, 0), k); P.sway = p.get('sway', .1); girdle(P, L)
            if who == 'smith' and mv == 'actf':
                with frame(Tr(C, C, 0) @ yaw(tn)): anvil(l)
        sprite(f'folk.{who}.{mv}', s=2*C, up=1.45, levels=[1, 2, 3], variants=n, side=.15, down=.05, shadow=False)(f)
for w in WHO: add(w)
if __name__ == '__main__': main()
