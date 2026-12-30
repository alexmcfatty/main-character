"""The twelve warriors, five levels each (VIKING.md). Pictures '<key>.<pose>_<level>_<frame>', portraits 'face.<key>_<level>' (Muninn in flight: m_beasts.py).
    m_crew.py --look out.png brawler archer        standing, levels 1-5 of each (quick)
    m_crew.py --poses out.png brawler 3            every pose of one warrior (quick)
    m_crew.py --faces out.png brawler              portraits (quick)
    m_crew.py --final brawler archer ...           real pictures into /tmp/vk (skips ones already there unless --again).
                                                   One process per warrior and level (brawler:3) keeps memory down
People are modelled twice life size (S), so 128 packed pixels a tile gives a warrior about 125 px tall. Feet at (.5,.5)."""
import vk, sys, os, json, glob, zlib, math
from vk import *
from rig import *
import rig
_K = {}
def _steady(c, rough=.6, metal=0., emit=0., edge=.35, var=0.):
    """vk.mat without the random shade per object (frames of one run must match) and without worn edges (too small to see, slow to render)."""
    if c in ('gold', 'gold2', 'steel', 'bronze') and not metal and not emit: metal, rough = .5, .34
    if c in ('rune', 'fire', 'ember') and not emit: emit = 1.2
    k = (c, rough, metal, emit); m = _K.get(k)
    try:
        if m and m.name: return m
    except ReferenceError: pass
    m = _K[k] = bpy.data.materials.new('c'+str(k)); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*hx(c), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*hx(c), 1); b.inputs['Emission Strength'].default_value = emit
    return m
vk.mat = rig.mat = mat = _steady
WK = 1.32; S = 2.; LS = [0, .86, .93, 1., 1.08, 1.17]; SPP = 11
def pick(l, *a): return a[l-1]
STEEL = [0, '#8f8a80', '#8f98a6', '#9aa6b8', 'steel', 'gold']

# ---------- poses: attack is wind-up, peak, strike (the blow lands), follow through, recover ----------
RD = dict(footr=(-.09, 0, 0, .085), footl=(.10, 0, 0, -.085)); LG = dict(footr=(-.05, 0, 10, .085), footl=(.17, 0, 0, -.085))
def swing2(i):         # two weapons coming down together
    return [stand(0, lean=-6, hr=(.02, .24, .36), hl=(.02, -.24, .36), gr=(-.3, .2, 1), gl=(-.3, -.2, 1), sway=.2, head=(0, 0), **RD),
            stand(0, lean=-14, bob=.03, hr=(-.04, .18, .46), hl=(-.04, -.18, .46), gr=(-1, .1, .5), gl=(-1, -.1, .5), sway=.1, head=(8, 0), **RD),
            stand(0, lean=26, bob=-.03, shift=.05, hr=(.28, .11, .10), hl=(.28, -.11, .10), gr=(1, 0, .12), gl=(1, 0, .12), sway=.7, head=(-16, 0), **LG),
            stand(0, lean=32, bob=-.04, shift=.05, hr=(.20, .06, -.03), hl=(.20, -.06, -.03), gr=(.8, -.4, -.5), gl=(.8, .4, -.5), sway=.5, head=(-18, 0), **LG),
            stand(0, lean=10, hr=(.13, .22, .04), hl=(.13, -.22, .04), gr=(.7, .2, .7), gl=(.7, -.2, .7), sway=.2, **RD)][i]
def over(i):           # one big weapon in both hands, over the shoulder
    return [stand(0, lean=-4, twist=22, hr=(-.02, .20, .28), hl=(.10, .06, .22), gr=(-.7, .5, .8), gl=(-.7, .5, .8), sway=.2, **RD),
            stand(0, lean=-15, bob=.02, twist=10, hr=(-.05, .11, .46), hl=(.04, -.02, .44), gr=(-1, .1, .35), gl=(-1, .1, .35), sway=.1, head=(8, 0), **RD),
            stand(0, lean=30, bob=-.04, shift=.06, twist=-10, hr=(.27, .05, .08), hl=(.20, -.05, .05), gr=(1, -.05, .0), gl=(1, -.05, 0), sway=.8, head=(-16, 0), **LG),
            stand(0, lean=36, bob=-.05, shift=.05, twist=-14, hr=(.24, .03, -.0), hl=(.17, -.06, -.02), gr=(1, -.1, -.4), gl=(1, -.1, -.4), sway=.5, head=(-20, 0), **LG),
            stand(0, lean=12, twist=8, hr=(.15, .16, .08), hl=(.14, .02, .06), gr=(.5, .1, 1), gl=(.5, .1, 1), sway=.2, **RD)][i]
def slash(i):          # one weapon swept across; the free hand balances
    return [stand(0, lean=2, twist=25, hr=(-.06, .27, .26), gr=(-.5, .5, .9), hl=(.18, -.12, .14), sway=.2, **RD),
            stand(0, lean=-8, twist=38, hr=(-.12, .24, .36), gr=(-1, .5, .5), hl=(.22, -.10, .20), sway=.1, **RD),
            stand(0, lean=22, twist=-14, shift=.05, bob=-.02, hr=(.29, .08, .16), gr=(1, .15, .12), hl=(.02, -.27, .12), sway=.8, head=(-12, 0), **LG),
            stand(0, lean=26, twist=-38, shift=.05, bob=-.03, hr=(.16, -.14, .08), gr=(.3, -1, -.1), hl=(-.10, -.26, .14), sway=.6, head=(-14, 10), **LG),
            stand(0, lean=8, twist=-5, hr=(.14, .18, .06), gr=(.6, 0, .8), hl=(.07, -.24, .06), sway=.2, **RD)][i]
def stab(i):           # spear or knives thrust forward
    return [stand(0, lean=0, twist=22, hr=(-.04, .22, .14), gr=(1, -.05, .1), hl=(.18, -.10, .16), gl=(1, 0, .1), sway=.2, **RD),
            stand(0, lean=-7, twist=34, hr=(-.14, .22, .16), gr=(1, -.05, .06), hl=(.22, -.08, .18), gl=(1, 0, .2), sway=.1, **RD),
            stand(0, lean=24, twist=-22, shift=.07, bob=-.03, hr=(.31, .06, .16), gr=(1, 0, .0), hl=(-.04, -.24, .10), gl=(.6, -.6, .3), sway=.8, head=(-14, 0), **LG),
            stand(0, lean=20, twist=-14, shift=.05, bob=-.02, hr=(.24, .07, .14), gr=(1, 0, .05), hl=(.0, -.24, .10), gl=(.6, -.5, .4), sway=.6, head=(-12, 0), **LG),
            stand(0, lean=6, twist=8, hr=(.06, .22, .09), gr=(1, 0, .4), hl=(.13, -.15, .10), gl=(1, 0, .4), sway=.2, **RD)][i]
def knives(i):
    return [stab(0), stab(1), stab(2), stand(0, lean=26, twist=24, shift=.07, bob=-.03, hr=(.0, .24, .10), gr=(.3, .8, .3), hl=(.30, -.05, .16), gl=(1, .1, .1), sway=.6, head=(-14, 0), **LG), stab(4)][i]
def shootbow(i):
    q = [(.05, .20), (.16, .20), (0, .30), (0, .30), (0, .28)][i]; d = [.02, .16, .0, -.02, 0][i]
    return stand(0, lean=[4, -4, -6, -3, 2][i], twist=[30, 46, 40, 36, 24][i], hl=[(.22, -.05, .16), (.285, -.0, .215), (.27, -.01, .24), (.26, -.02, .22), (.2, -.10, .12)][i], gl=(0, .12, 1), fl=(1, .0, .0), hr=[(.14, .06, .16), (.055, .14, .235), (-.09, .20, .27), (-.02, .22, .16), (.08, .20, .06)][i], er=(-.6, 1, .3), sway=[.1, .1, .4, .3, .1][i], head=(0, 0), **RD)
def cast(i):
    return [stand(0, lean=-2, twist=14, hr=(.10, .19, .22), gr=(-.2, .1, 1), hl=(.14, -.14, .16), sway=.2, **RD),
            stand(0, lean=-10, bob=.02, twist=16, hr=(.03, .17, .40), gr=(-.35, .1, 1), hl=(.05, -.24, .34), sway=.45, head=(-6, 0), **RD),
            stand(0, lean=18, bob=-.02, twist=-12, shift=.04, hr=(.28, .08, .20), gr=(.95, -.1, .5), hl=(.24, -.14, .26), sway=.8, head=(-10, 0), **LG),
            stand(0, lean=14, bob=-.02, twist=-10, shift=.03, hr=(.26, .09, .18), gr=(.8, -.1, .7), hl=(.18, -.18, .22), sway=.6, head=(-10, 0), **LG),
            stand(0, lean=4, hr=(.14, .19, .10), gr=(.15, 0, 1), hl=(.10, -.2, .06), sway=.2, **RD)][i]
def bless(i): u = [.2, .7, 1, .8, .3][i]; return stand(0, lean=2-8*u, bob=.03*u, hr=(.10, .25, .10+.24*u), gr=(.1*u, .1, 1), hl=(.10+.06*u, -.16-.06*u, .10+.26*u), head=(-10*u, 0), sway=.2+.5*u)
def heave(i):          # Olaf's keg: held overhead, then slammed down
    return [stand(0, lean=-6, hr=(.02, .10, .47), hl=(.02, -.10, .47), er=(0, 1, .2), el=(0, -1, .2), sway=.1, **RD), stand(0, lean=-18, bob=.02, hr=(-.05, .10, .47), hl=(-.05, -.10, .47), er=(0, 1, .2), el=(0, -1, .2), **RD),
            stand(0, lean=30, bob=-.03, shift=.03, hr=(.27, .10, .22), hl=(.27, -.10, .22), er=(0, 1, .2), el=(0, -1, .2), head=(-20, 0), sway=.8, **LG), stand(0, lean=38, bob=-.05, shift=.0, hr=(.26, .10, .08), hl=(.26, -.10, .08), head=(-22, 0), sway=.5, **LG),
            stand(0, lean=4, hr=(.05, .10, .47), hl=(.05, -.10, .47), er=(0, 1, .2), el=(0, -1, .2), **RD)][i]
def send(i):           # Ketil points the bird at something nice
    return [stand(0, lean=0, hr=(.10, .2, .2), hl=(-.05, -.17, .28), **RD), stand(0, lean=-8, twist=20, hr=(.02, .22, .34), hl=(-.05, -.17, .28), **RD), stand(0, lean=14, twist=-12, shift=.03, hr=(.30, .10, .24), hl=(-.05, -.17, .28), head=(-8, 0), sway=.4, **LG),
            stand(0, lean=10, twist=-10, hr=(.29, .10, .26), hl=(-.05, -.17, .28), head=(-8, 0), sway=.3, **LG), stand(0, lean=2, hr=(.14, .2, .12), hl=(-.05, -.17, .28), **RD)][i]
DOWN = dict(pitch=-84, lift=.13, back=.42, bob=0, lean=-4, hr=(.02, .30, .20), hl=(.02, -.30, .24), gr=(.2, 1, .3), gl=(.2, -1, .3), footr=(.03, .03, -10, .12), footl=(.09, .06, -10, -.12), head=(8, 14), sway=0)

# ---------- extra parts ----------
def quiver(c='leather', n=4, fl='red'):
    rod((-.14, -.05, .03), (-.15, .07, .25), .042, c, .048); 
    for i in range(n): a = i*1.7; x, y = -.15+.02*math.cos(a), .075+.02*math.sin(a); rod((x, y, .24), (x-.004, y+.035, .32), .007, 'end'); poly([(x-.006, y+.012, .28), (x-.006, y+.06, .30), (x-.006, y+.075, .345), (x-.006, y+.028, .325)], .012, fl, 0, 'x')
def keg(l, smoke=True):
    r, h = pick(l, .125, .14, .155, .17, .185), pick(l, .18, .20, .22, .235, .25); c, hp = pick(l, 'drift', 'wood', 'red', 'dark', 'purple'), pick(l, 'rope', 'leather', 'iron', 'steel', 'gold')
    barrel(0, 0, -.02, r, h, c, hp)
    if l == 4:
        for a in range(6): rod((r*math.cos(a*1.05), r*math.sin(a*1.05), h*.45), (r*1.35*math.cos(a*1.05), r*1.35*math.sin(a*1.05), h*.45), .022, 'steel', .003)
    if l == 5:
        for a in (0, 1.2, 2.4, -1.2): ball(r*1.02*math.cos(a), r*1.02*math.sin(a), h*.42, .028, glow('fire', 2), .5, .5, 1.3) if a else disc((r*1.03, 0, h*.42), (1, 0, 0), .05, .02, glow('fire', 2), 16)
    sweep([(0, 0, h-.03), (.01, .01, h+.04), (.045, .02, h+.065)], [.011]*3, 'rope'); ball(.052, .02, h+.072, .026 if l < 4 else .034, glow('#ffd23a', 3)); ball(.052, .02, h+.072, .045, glow('fire', 1.4), .6, .6, 1.2)
    for x, y, z, q in ((.0, .0, .15, .034), (-.045, -.02, .185, .042), (-.015, -.045, .215, .034), (-.075, -.045, .235, .03)) if smoke else (): ball(x, y, h+z, q, flat('#cfc9cf', .9))
def zig(p, q, r=.012, n=5, amp=.05, c='#bff4ff', e=2.4, seed=1):
    g = random.Random(seed); P = [Vector(p)+(Vector(q)-Vector(p))*i/n+(Vector([g.uniform(-1, 1)*amp for _ in 'xyz']) if 0 < i < n else Vector((0, 0, 0))) for i in range(n+1)]
    for a, b in zip(P, P[1:]): rod(tuple(a), tuple(b), r, glow(c, e), r*.8, n=8, bevel=0)
def wing(q, l, up):
    """q +1 right, -1 left. up: degrees above level."""
    n = pick(l, 4, 5, 6, 6, 7); L = pick(l, .30, .39, .47, .55, .64); c = pick(l, '#cfc3ae', '#efe8da', 'snow', 'snow', '#ffffff'); tipc = pick(l, '#a89878', '#cfc3ae', '#cfe6f6', '#8fd0f4', 'gold')
    with frame(Tr(-.10, q*.05, .19) @ tip(-q*0) @ tip(q*(90-up)) @ yaw(-q*0)):               # local +z runs along the wing, -x is the trailing side
        sweep([(0, 0, 0), (.02, 0, L*.35), (-.01, 0, L*.72)], [.036, .040, .022], c, .7, up=(0, 1, 0))
        for i in range(n):
            t = i/(n-1); z0 = L*(.08+.62*t); a = math.radians(8+78*(1-t)**1.0); ln = L*(.42+.34*t); dx, dz = -math.sin(a), math.cos(a); m = (dx*ln, dz*ln)
            sweep([(-.0, q*.004*i, z0), (m[0]*.55-.01, q*.004*i, z0+m[1]*.55), (m[0], q*.004*i, z0+m[1])], [.032, .044*(.8+L*.6), .014], c, .28, up=(0, 1, 0))
            sweep([(m[0]*.72, q*.004*i, z0+m[1]*.72), (m[0]*1.03, q*.004*i, z0+m[1]*1.03)], [.032*(.8+L*.6), .010], tipc, .34, up=(0, 1, 0))
        if l == 5: sweep([(.03, 0, 0), (.045, 0, L*.35), (.015, 0, L*.72)], [.022, .026, .016], 'gold')
def wolf(l, t=0, mode='run', c=None):
    """Sigrun's wolf, facing +x, back at about z .34. mode run (gallop), stand, bite, lie."""
    c = flat(pick(l, '#8d8a86', '#7f858f', '#6f7887', '#5f6b80', '#e9eef6')); c2 = flat(pick(l, '#d8d0c0', '#cfd2d6', '#d5dce4', '#c4d2e2', '#ffffff')); dk = flat(pick(l, '#5f5b58', '#4f545e', '#3f4755', '#333d50', '#9fc4e8')); s = S_(t); k = C_(t); run_ = mode == 'run'
    b = (.035*max(0, s) if run_ else -.13 if mode == 'lie' else 0); pt = -8*k if run_ else 0; hd = dict(run=0, stand=0, bite=-.05, lie=-.05).get(mode, 0)
    with frame(Tr(0, 0, .25) @ fwd(pt) @ Tr(0, 0, -.25+b)):
        sweep([(-.24, 0, .27), (-.08, 0, .265), (.08, 0, .265), (.19, 0, .30)], [.085, .098, .112, .10], c, 1.05); sweep([(-.1, 0, .225), (.08, 0, .215), (.2, 0, .25)], [.07, .085, .075], c2)
        for i in range(8): a = -2.2+4.4*i/7; sweep([(.17, .055*math.sin(a), .31+.05*math.cos(a)), (.12, .125*math.sin(a), .30+.115*math.cos(a)), (.05, .15*math.sin(a), .29+.125*math.cos(a))], [.05, .045, .008], c if i % 2 else dk)
        with frame(Tr(.23, 0, .36+hd) @ fwd(6 if mode != 'bite' else 14)):
            sweep([(-.06, 0, -.02), (.02, 0, .02)], [.09, .09], c); ball(.055, 0, .03, .098, c, 1, 1.04, .92); sweep([(.09, 0, .0), (.215, 0, -.012)], [.062, .040], c2); sweep([(.10, 0, .035), (.21, 0, .012)], [.046, .030], c); ball(.248, 0, .010, .026, '#1d1820')
            if mode in ('bite', 'run'): sweep([(.09, 0, -.05), (.19, 0, -.075 if mode == 'bite' else -.055)], [.036, .022], c2); sweep([(.1, 0, -.03), (.2, 0, -.045)], [.02, .016], '#c8403a')
            for q in (1, -1):
                sweep([(.02, q*.055, .10), (.0, q*.075, .155), (-.015, q*.082, .195)], [.036, .026, .005], c, .7); sweep([(.035, q*.057, .10), (.018, q*.074, .15)], [.018, .008], '#e0a090', .5)
                ball(.128, q*.052, .052, .021, flat('#ffd23a') if l < 5 else glow('rune', 2)); ball(.142, q*.052, .052, .011, '#15101c'); sweep([(.146, q*.022, .062), (.112, q*.062, .083)], [.010, .012], dk); sweep([(.03, q*.09, .02), (-.04, q*.12, -.02), (-.09, q*.11, -.07)], [.04, .04, .006], c2)
            if l >= 4: loft([(.075, .035, .085, .080), (.115, .03, .055, .05), (.125, .03, .02, .02)], pick(l, 0, 0, 0, 'steel', 'gold')); sweep([(.05, 0, .125), (.13, 0, .085), (.19, 0, .05)], [.022, .026, .012], pick(l, 0, 0, 0, 'steel', 'gold'), .6)
            if l == 5: rod((.075, 0, .11), (.10, 0, .19), .022, 'gold', .003)
        sweep([(-.27, 0, .29), (-.38, .02*s, .33+.03*k), (-.50, .05*s, .30-.05*k)] if mode != 'lie' else [(-.27, 0, .25), (-.36, .1, .2), (-.36, .22, .18)], [.04, .068, .016], c); sweep([(-.45, .035*s, .325), (-.53, .055*s, .29-.05*k)] if mode != 'lie' else [(-.37, .18, .18), (-.33, .27, .17)], [.045, .008], c2)
        cl = pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'); _r = [(.165+.0*math.cos(a), .125*math.sin(a), .30+.125*math.cos(a)) for a in [2*math.pi*i/10 for i in range(11)]]; sweep(_r, [.02 if l < 3 else .026]*11, cl, m=2)
        if l >= 3:
            for a in (-1.3, 0, 1.3): rod((.17, .13*math.sin(a), .30+.13*math.cos(a)), (.185, .185*math.sin(a), .30+.185*math.cos(a)), .02, pick(l, 0, 0, 'steel', 'steel', 'rune'), .003)
        loft([(.24, -.03, .13, .118), (.31, -.03, .12, .112), (.365, -.03, .09, .07)], pick(l, '#a98f6d', '#8a4f2a', '#a32626', '#2f4f86', '#7a2fb0')); 
        if l >= 3: rig._ring(.246, .13, .012, cl, .118, -.03)
    for q, x0, ph in ((1, .15, .0), (-1, .15, .12), (1, -.2, .5), (-1, -.2, .62)):
        fr = x0 > 0
        if run_:
            u = (t+ph) % 1; st = .19; fx = x0+(st*(1-4*u) if u < .5 else -st+st*4*(u-.5)); fz = 0 if u < .5 else .11*math.sin((u-.5)*2*math.pi)
        elif mode == 'lie': fx, fz = x0+(.17 if fr else .12), 0
        elif mode == 'bite': fx, fz = x0+(.10 if fr and q > 0 else .02 if fr else -.06), (.07 if fr and q > 0 else 0)
        else: fx, fz = x0+(.02 if q > 0 else -.02), 0
        y = q*.075; top = (x0, y, .24+b+(.0 if fr else .02)); kn = ((x0+fx)/2+(.045 if fr else -.055), y*1.1, .13+b*.6+fz*.5); 
        if not fr: ball(x0+.01, y*.95, .235+b, .085, c, 1.05, .75, 1.1)
        sweep([top, kn, (fx, y*1.15, .05+fz)], [.06 if fr else .066, .043, .034], c); sweep([(fx-.01, y*1.15, .034+fz), (fx+.035, y*1.15, .03+fz)], [.040, .036], c2, .85)
def raven(flap=None, l=1, cash=False):
    """Muninn, about .3 long, facing +x with the feet at 0. flap None = perched, else 0..1 round the wing beat."""
    k, g2 = '#262a38', '#3f4a6a'; sweep([(-.075, 0, .055), (0, 0, .085), (.055, 0, .125)], [.04, .062, .05], k); ball(.085, 0, .165, .052, k); sweep([(.12, 0, .168), (.165, 0, .158), (.195, 0, .138)], [.023, .019, .005], '#e8a02a')
    for q in (1, -1): ball(.105, q*.036, .182, .017, flat('#fff6d8')); ball(.117, q*.038, .182, .009, '#15101c'); sweep([(.125, q*.012, .205), (.09, q*.045, .206)], [.008, .008], k)
    for i in range(3): sweep([(.0-.02*i+.06, 0, .20), (.02-.03*i, 0, .235-.012*i)], [.018, .004], k)
    for i in (-1, 0, 1): sweep([(-.07, 0, .055), (-.17, i*.035, .04)], [.028, .018], k if i else g2, .45)
    for q in (1, -1):
        if flap is None: sweep([(.03, q*.055, .12), (-.04, q*.066, .085), (-.125, q*.04, .05)], [.03, .042, .008], g2, .55, up=(0, 1, 0))
        else:
            a = math.radians(48*S_(flap)+8)
            with frame(Tr(.0, q*.035, .11) @ tip(q*(90-math.degrees(a)))):
                for i in range(5): t = i/4; sweep([(.02, 0, .03+.03*i), (-.03-.05*(1-t), 0, .10+.045*i), (-.05-.09*(1-t), 0, .15+.055*i)], [.028, .034, .010], k if i % 2 else g2, .35, up=(0, 1, 0))
        rod((.0, q*.022, .04), (.012, q*.024, .0), .008, '#e8a02a')
    if cash: ball(.02, 0, -.045, .062, 'hide', 1, 1, 1.05); rod((.02, 0, 0), (.02, 0, .02), .03, 'rope'); [ball(.02+x, y, .0, .02, 'gold') for x, y in ((.02, .02), (-.02, .01), (.0, -.02))]
def sack(l):
    c = pick(l, '#b59a6a', '#c79b6b', '#a8743e', '#7d5a3a', '#8a3d8a'); r = pick(l, .13, .155, .175, .195, .22)
    loft([(-r*.95, 0, r*.5, r*.5), (-r*.7, 0, r*.95, r*1.0), (-.1*r, 0, r*1.08, r*1.12), (r*.5, 0, r*.8, r*.85), (r*.85, 0, r*.36, r*.38), (r*1.02, 0, r*.27, r*.28), (r*1.25, 0, r*.48, r*.5)], c, sub=2); rig._ring(r*.98, r*.30, .016, pick(l, 'rope', 'rope', 'red', 'gold', 'gold'), cx=0)
    box(-r*.3, r*.98, -r*.35, r*.55, .03, r*.55, pick(l, 'drift', 'leather', 'red', 'steel', 'gold'), .008)
    if l >= 3:
        for i in range(3+l): a = i*2.4; ball(r*.3*math.cos(a), r*.3*math.sin(a), r*1.28, .034, 'gold')
def spikesh(c, trim, n=3):
    pauldron(c, trim)
    for i in range(n): a = -1+i; rod((0, .02, .03), (.055*a, .05, .12-.02*abs(a)), .02, trim if trim != 'gold' else c, .003)
def runes(l, c='rune'):   # glowing marks down the shaft of a held thing
    for z in (.10, .17, .24): ball(0, 0, z, .026, glow(c, 2), .9, .9, .6)

# ---------- the cast. look(l) -> (look, scale, more) ----------
def brawler(l):
    a = lambda: axe(pick(l, .27, .30, .32, .34, .37), STEEL[l], pick(l, 'drift', 'wood', 'dark', 'dark', 'deep'), s=pick(l, .85, 1., 1.15, 1.05, 1.2), double=l >= 4, trim=pick(l, 'rope', 'leather', 'iron', 'bronze', 'gold2'), glowc=None if l < 5 else 'fire')
    L = dict(build=dict(w=1.12+.03*l, belly=.25, arm=1.12+.05*l, hand=1.1), skin='#f2b184', hair='wild', hairc='#dc4a16', beard='full', brow=20, mouth='grin' if l > 1 else 'flat', trousers=pick(l, '#7a6248', '#6b4a3a', '#5a3a30', '#4a3440', '#5a1f24'), boots=pick(l, '#7a5a3a', 'leather', 'deep', '#3a2a26', '#4a1f1a'),
        belt=pick(l, 'rope', 'leather', 'deep', 'deep', 'gold'), skirt=pick(l, '#9a7b52', '#8a4f2a', '#a83226', '#8f2420', '#c42a24'), skirtl=pick(l, .06, .08, .1, .1, .11), hand_r=a, hand_l=a, bracer=pick(l, None, 'leather', 'iron', 'steel', 'gold'), bracert=pick(l, None, None, 'bronze', 'bronze', 'gold2'))
    if l == 2: L['chest'] = lambda: straps('leather', 'bronze')
    if l == 3: L.update(chest=lambda: vest('#7a3f22', 'iron'), shoulder=lambda: pauldron('iron', 'bronze'), bootfur='#b59a78')
    if l == 4: L.update(chest=lambda: plate('steel', 'bronze'), fur='#6a4630', shoulder=lambda: spikesh('steel', 'bronze'), bootfur='#8a6a4a', bootcap='steel')
    if l == 5: L.update(chest=lambda: plate('gold', '#c42a24', glow('fire', 2)), fur='#fff2dc', cloak='#c42a24', cloakl=.24, cloakw=1.15, shoulder=lambda: spikesh('gold', 'gold'), bootfur='#fff2dc', bootcap='gold', hem='gold')
    O = dict(fr=(.25, 1, 0), fl=(.25, -1, 0))
    return L, 1.0, dict(run=lambda t: run(t, arm=.13, lean=20, gr=(.35, .45, 1), gl=(.35, -.45, 1), **O), atk=swing2, win=lambda i: cheer(.25*i, **O), idle=lambda t: stand(t, hr=(.13, .25, .09), hl=(.13, -.25, .09), gr=(.05, .32, 1), gl=(.05, -.32, 1), **O))
def archer(l):
    B = lambda p=0., ar=False: bow(pick(l, .46, .52, .58, .64, .70), pick(l, 'drift', 'wood', 'dark', 'steel', 'gold'), pick(l, 'rope', 'leather', 'red', 'gold', 'red'), p, ar, pick(l, 1, 1, 1.1, 1.2, 1.3), 'cream' if l < 5 else glow('rune', 2), r=pick(l, .015, .018, .021, .022, .024))
    blue = pick(l, '#a08a68', '#4a90c8', '#2f79c9', '#2560b4', '#2456c0')
    L = dict(build=dict(w=.82+.015*l, arm=.82, leg=.9, hand=.88, boot=.95), female=True, skin='#f8caa2', hair='braid', hairc='#ffc83a', eye='#2f8a5a', brow=10, mouth='smile', top=blue, sleeve=pick(l, None, 'cream', 'cream', '#dfe8f4', 'cream'), skirt=blue, skirtl=.12, trousers=pick(l, '#7a6248', '#6e4a30', '#5a4030', '#33405a', '#3a2a5a'),
        boots=pick(l, '#8a6a48', 'leather', '#7a4426', '#4a5468', 'gold'), belt=pick(l, 'rope', 'leather', 'leather', 'steel', 'gold'), hand_l=B, back=lambda: quiver(pick(l, 'drift', 'leather', 'leather', 'iron', 'gold'), fl=pick(l, 'cream', 'red', 'red', 'cream', 'rune')), bracer=pick(l, None, 'leather', 'leather', 'steel', 'gold'), hem=pick(l, None, 'cream', 'gold', 'steel', 'gold'))
    if l >= 2: L['chest'] = pick(l, 0, lambda: vest('leather'), lambda: vest('#7a4426', 'gold'), lambda: plate('steel', 'gold'), lambda: plate('gold', 'cream', glow('rune', 2)))
    if l >= 3: L['shoulder'] = lambda: pauldron(pick(l, 0, 0, 'iron', 'steel', 'gold'), 'gold' if l < 5 else 'cream', .062)
    if l >= 4: L.update(fur='#f2ead8', cloak=pick(l, 0, 0, 0, '#2560b4', '#2456c0'), cloakl=.22+.04*(l-3), cloakw=1.2)
    if l >= 2: L['helmet'] = pick(l, 0, lambda: rig._ring(.205, .146, .012, 'leather'), lambda: (rig._ring(.205, .147, .015, 'gold')), lambda: (cap('steel', 'gold', nose=False)), lambda: crown('gold', glow('rune', 2), 5, .06))
    def atk(i): L['hand_l'] = lambda: B([.03, .17, 0, 0, 0][i], i < 2); return shootbow(i)
    return L, .97, dict(run=lambda t: run(t, lean=12, gl=(.75, -.1, .7), fl=(.7, 0, -.7), hl=(.10+.05*C_(t), -.22, .06)), atk=atk, win=lambda i: cheer(.25*i, hr=(.06, .22, .08)), idle=lambda t: stand(t, hl=(.13, -.19, .08), gl=(.05, .05, 1), fl=(1, 0, 0)))
def breaker(l):
    L = dict(build=dict(w=.86+.02*l, arm=.78, leg=.85, legh=1.04, hand=1.05), skin='#eeb087', hair='mohawk', hairc=pick(l, '#4a3a34', '#3a2c2a', '#33262a', '#2b2028', '#2b2028'), beard='fork' if l > 1 else 'short', brow=-14, lid=0, mouth='open', eye='#7a5a20', cheek='#5a4a44', nose='#e8875f', top=pick(l, '#b09468', '#e0962a', '#e88a1c', '#e8801c', '#f08a1c'), sleeve=pick(l, None, '#e0962a', '#e88a1c', '#4a3a34', '#5a1f6a'),
        trousers=pick(l, '#7a6248', '#5a4636', '#4a3a40', '#3a3444', '#4a2a6a'), boots=pick(l, '#7a5a3a', 'deep', 'deep', 'black', 'black'), skirt=pick(l, '#9a7b52', '#c4781c', '#c8701a', '#4a3a34', '#5a1f6a'), skirtl=.09, belt=pick(l, 'rope', 'leather', 'leather', 'iron', 'gold'), glove=pick(l, None, None, '#5a3a28', '#3a2e34', 'gold'))
    if l >= 2: L['apron'] = pick(l, 0, 'leather', '#6e3a22', '#4a4e5a', '#8a5a1c')
    if l == 3: L['helmet'] = lambda: rig._ring(.20, .148, .016, 'leather')
    if l >= 4: L.update(helmet=lambda: rig._ring(.20, .148, .018, pick(l, 0, 0, 0, 'steel', 'gold')), shoulder=lambda: pauldron(pick(l, 0, 0, 0, 'steel', 'gold'), pick(l, 0, 0, 0, 'bronze', 'purple'), .062))
    K = dict(hr=(.03, .165, .425), hl=(.03, -.165, .425), er=(0, 1, .2), el=(0, -1, .2)); 
    def more(P):       # the keg sits between the hands
        c = (Vector(gp(P.M['hand_r']))+Vector(gp(P.M['hand_l'])))/2; M = P.M['chest'].copy(); M.translation = G(*c)
        with frame(M @ Tr(0, 0, .02)): keg(l, not P.face)
    return L, .98, dict(run=lambda t: run(t, lean=8, st=.12, **{**K, 'bob': -.01+.04*abs(S_(t+.07))}), atk=heave, win=lambda i: stand(.25*i, bob=.03*i, **K), idle=lambda t: stand(t, **K), more=more, extra_up=.25)
def heavy(l):
    H = lambda: hammer(pick(l, .40, .43, .46, .5, .54), pick(l, 'rock', 'dark', 'iron', 'steel', 'gold'), pick(l, 'drift', 'wood', 'dark', 'deep', 'deep'), pick(l, 1.35, 1.5, 1.65, 1.8, 1.95), pick(l, 'rope', 'iron', 'bronze', 'gold', glow('rune', 1.6)), r=.026)
    L = dict(build=dict(w=1.42+.03*l, belly=.7-.1*l, arm=1.55+.06*l, leg=1.25, hand=1.35, boot=1.18, head=.88, tall=1.12), skin='#d9925f', hair=None, hairc='#3a2622', browc='#3a2622', beard='braid', brow=16, mouth='flat', trousers=pick(l, '#7a6248', '#5a6a4a', '#3f6a5a', '#2f5a5a', '#1f5a62'), boots=pick(l, '#7a5a3a', 'leather', 'deep', '#3a3a44', '#3a2a26'), belt=pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'), buckle=pick(l, 'drift', 'bronze', 'bronze', 'gold', glow('rune', 1.8)),
        skirt=pick(l, '#9a8a68', '#5f8a5a', '#2f8a6a', '#1f8a7a', '#148a8a'), skirtl=.09, hem=pick(l, None, None, 'bronze', 'steel', 'gold'), hand_r=H, bracer=pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'), bracert=pick(l, None, 'bronze', 'bronze', 'gold', 'cream'))
    if l >= 2: L['chest'] = pick(l, 0, lambda: straps('leather', 'bronze'), lambda: straps('#5a3a28', 'iron'), lambda: (vest('#1f8a7a', 'steel', 0, .13), straps('iron', 'gold')), lambda: (vest('#148a8a', 'gold', 0, .13), straps('gold', glow('rune', 2))))
    if l >= 3: L['shoulder'] = pick(l, 0, 0, lambda: pauldron('iron', 'bronze'), lambda: (furpad('#6a4a34'), pauldron('steel', 'gold')), lambda: (furpad('#fff2dc'), spikesh('gold', 'gold')))
    if l >= 4: L['bootfur'] = pick(l, 0, 0, 0, '#6a4a34', '#fff2dc')
    two = dict(hr=(.10, .19, .14), hl=(.17, -.05, .06), gr=(-.35, .5, 1), gl=(-.35, .5, 1))
    if l == 5: L['helmet'] = lambda: rig._ring(.20, .143, .02, 'gold')
    return L, 1.26, dict(run=lambda t: walk(t, st=.10, lean=10, bob=.02, **{**two, 'hl': (.05+.09*C_(t), -.27, .06)}), atk=over, win=lambda i: stand(.25*i, bob=.02*i, lean=-6, hr=(.04, .24, .40+.04*i), gr=(-.1, .2, 1), hl=(.05, -.28, .36)), idle=lambda t: stand(t, hr=(.10, .27, .08), gr=(-.25, .28, 1), hl=(.10, -.28, .02)))
def blur(l):
    L = dict(build=dict(w=.80, arm=.8, leg=.85, hand=.9, boot=.9), female=True, skin='#f4bd93', hair='twin', hairc='#a8482a', eye='#4a8ac8', brow=18, mouth='open' if l > 1 else 'smile', top=pick(l, '#a08a68', '#d0553a', '#c42a24', '#c42a24', '#d42a3a'), sleeve=pick(l, None, 'cream', '#5a3a30', '#3f4a5e', 'cream'), skirt=pick(l, '#8a7250', '#9a4a34', '#8f2420', '#8f2420', '#a81f30'), skirtl=.08, trousers=pick(l, '#7a6248', '#6b4a3a', '#5a3a30', '#3f3a4a', '#4a1f2a'), boots=pick(l, '#7a5a3a', 'leather', 'deep', 'iron', 'gold'),
        belt=pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'), hand_r=lambda: spear(pick(l, .58, .62, .66, .72, .8), STEEL[l], pick(l, 'drift', 'wood', 'dark', 'deep', 'deep'), pick(l, .9, 1.05, 1.2, 1.35, 1.5), pick(l, 'rope', 'red', 'red', 'cream', glow('rune', 1.8))), bracer=pick(l, None, 'leather', 'iron', 'steel', 'gold'))
    if l >= 2: L['chest'] = pick(l, 0, lambda: vest('leather'), lambda: vest('#7a3f22', 'iron'), lambda: plate('steel', 'gold'), lambda: plate('gold', 'cream', glow('rune', 2)))
    if l >= 3: L.update(shoulder=lambda: pauldron(pick(l, 0, 0, 'iron', 'steel', 'gold'), 'bronze' if l == 3 else 'gold', .06), fur=pick(l, 0, 0, '#8a8f98', '#e9eef6', '#ffffff'), cloak=pick(l, 0, 0, None, '#8f2420', '#d42a3a'), cloakl=.26, cloakw=1.2)
    if l >= 4: L['helmet'] = lambda: cap(pick(l, 0, 0, 0, 'steel', 'gold'), 'gold' if l == 4 else 'red', nose=False)
    seat = dict(footr=(.02, .02, 10, .19), footl=(.02, .02, 10, -.19)); Z = .215*WK-.0
    def R_(p, b=0, x=-.05): return {**p, **seat, 'lift': Z+b, 'back': x, 'bob': -.03, 'shift': 0}
    def atk(i): p = stab(i); p['hr'] = (p['hr'][0], .19 if i != 2 else .15, p['hr'][2]); p['gr'] = (1, 0, -.12); return R_(p)
    return L, .86, dict(run=lambda t: R_(stand(0, lean=26, hr=(.10, .22, .10), gr=(1, .05, .25), hl=(.20, -.08, .04), sway=.8, head=(-16, 0)), .045*max(0, S_(t))), atk=atk, idle=lambda t: R_(stand(t, hr=(.10, .24, .08), gr=(.15, .15, 1), hl=(.16, -.08, .03))), win=lambda i: R_(cheer(.25*i, hl=(.16, -.08, .03))), fall={**seat, 'lift': .085*WK, 'back': -.04, 'lean': 38, 'hr': (.2, .26, -.05), 'gr': (.4, 1, .1), 'hl': (.2, -.16, -.05), 'head': (20, 10)},
        wolf=lambda pose, i: wolf(l, *dict(run=(i/8, 'run'), atk=(0, 'bite' if i in (2, 3) else 'stand'), idle=(i/2, 'stand'), win=(i/2, 'stand'), fall=(0, 'lie'))[pose]), extra_up=.2)
def warden(l):
    r = pick(l, '#7a4a3a', '#a03028', '#b01f24', '#a8141e', '#b8101e')
    L = dict(build=dict(w=1.2+.03*l, arm=1.18+.04*l, hand=1.15, boot=1.08, head=.97), skin='#eaa877', hairc=pick(l, '#8a6a4a', '#8a7a68', '#9a948e', '#c4c2c0', '#f2efe8'), hair='long', beard='long', brow=16, mouth='flat', top=pick(l, '#8a7250', r, r, '#33363f', r), sleeve=pick(l, '#8a7250', '#5a4a40', '#5a5f6a', '#6a7484', '#8f1018'), skirt=r, skirtl=.13, hem=pick(l, None, 'bronze', 'gold', 'gold', 'gold'), trousers=pick(l, '#7a6248', '#5a4636', '#4a3a40', '#33363f', '#3a1f24'), boots=pick(l, '#7a5a3a', 'leather', 'deep', 'iron', 'gold'), bootfur=pick(l, None, '#8a6a4a', '#7a5a42', '#d8d2c8', '#fff7ea'),
        belt=pick(l, 'rope', 'leather', 'iron', 'gold', 'gold'), cloak=pick(l, '#7a5a3a', '#8a3a2c', r, r, r), cloakl=.33+.015*l, cloakw=1.32, fur=pick(l, '#9a8060', '#8a6644', '#7a5238', '#d8d2c8', '#fff7ea'), lining=pick(l, None, None, 'gold', 'gold', 'gold'),
        hand_r=lambda: (sword(pick(l, .44, .50, .56, .62, .70), pick(l, '#9c958a', '#a9b2bf', 'steel', 'steel', '#dff6ff'), pick(l, 'drift', 'bronze', 'gold', 'gold', 'gold'), w=pick(l, .036, .042, .046, .052, .058), glowc=None if l < 5 else 'rune')), bracer=pick(l, None, 'leather', 'iron', 'steel', 'gold'), bracert=pick(l, None, None, 'gold', 'gold', 'red'),
        helmet=pick(l, lambda: horned('#8a7a64', 'leather', .8, '#c9b48a'), lambda: horned('#7d838d', 'bronze', .95), lambda: (horned('iron', 'gold', 1.1), crown('gold', 'red', 6, .05, .195, .152)), lambda: (horned('steel', 'gold', 1.25), crown('gold', 'red', 7, .065, .195, .153)), lambda: (horned('gold', 'gold', 1.45, '#fff7ea'), crown('gold', glow('rune', 2), 8, .085, .195, .155))))
    if l >= 2: L['chest'] = pick(l, 0, lambda: vest('leather', 'bronze'), lambda: mail(), lambda: plate('steel', 'gold', neck=False), lambda: plate('gold', 'red', neck=False))
    if l >= 3: L['shoulder'] = pick(l, 0, 0, lambda: pauldron('iron', 'gold'), lambda: spikesh('steel', 'gold'), lambda: spikesh('gold', 'gold'))
    return L, 1.18, dict(run=lambda t: run(t, lean=12, arm=.10, hr=(.03-.05*C_(t), .26, .08), gr=(-.35, .35, 1)), atk=over, win=lambda i: stand(.25*i, bob=.015*i, lean=-5, hr=(.06, .22, .42+.03*i), gr=(.05, .12, 1), hl=(.05, -.20, .02), head=(-8, 0)), idle=lambda t: stand(t, hr=(.12, .25, .10), gr=(.05, .18, 1), hl=(.09, -.25, .02)), extra_up=.3)
def glider(l):
    g = pick(l, 'drift', 'bronze', 'gold2', 'gold', 'gold'); w = pick(l, '#cfc3ae', '#f0e6d2', '#ffffff', '#ffffff', '#ffffff')
    L = dict(build=dict(w=.86+.01*l, arm=.88, leg=.9, hand=.9), female=True, skin='#fbd2ae', hair='long', hairc=pick(l, '#e8c884', '#f2cf7a', '#f6d673', '#f9dc78', '#ffe48a'), eye='#3a78d8', brow=12, mouth='smile', top=w, skirt=w, skirtl=.17, hem=pick(l, None, 'bronze', 'gold', 'gold', 'gold'), trousers='#fbd2ae', boots=g, belt=pick(l, 'rope', 'leather', 'gold', 'gold', 'gold'), bracer=pick(l, None, 'bronze', 'gold2', 'gold', 'gold'), sole='bronze',
        hand_r=lambda: spear(pick(l, .62, .7, .78, .84, .92), pick(l, '#9c958a', 'steel', 'steel', 'gold', glow('#bff4ff', 1.3)), pick(l, 'drift', 'wood', 'cream', 'cream', 'gold'), pick(l, 1, 1.15, 1.3, 1.45, 1.65), g), hand_l=(lambda: disc((.02, -.05, .02), (.35, -1, .1), .10+.012*l, .035, g) and None) if l >= 3 else None,
        helmet=pick(l, lambda: rig._ring(.205, .147, .014, 'rope'), lambda: rig._ring(.205, .147, .017, 'bronze'), lambda: winged('gold2', 'snow', .8), lambda: winged('gold', 'snow', 1.05), lambda: (winged('gold', '#ffffff', 1.35), ball(.155, 0, .205, .026, glow('rune', 2)))))
    if l >= 2: L['chest'] = pick(l, 0, lambda: vest('bronze', 'leather', .05), lambda: plate('gold2', 'cream'), lambda: plate('gold', 'cream', 'blue'), lambda: plate('gold', '#ffffff', glow('rune', 2)))
    if l >= 4: L['shoulder'] = lambda: pauldron('gold', 'cream', .064)
    U = [None]
    def fly(t, **k): U[0] = 20+36*S_(t); return {**dict(bob=.02-.025*S_(t), lean=30, hr=(.12, .21, .08), gr=(1, 0, .35), hl=(.12, -.21, .10), footr=(-.17, .10, 55, .06), footl=(-.24, .15, 65, -.06), head=(-20, 0), sway=.7), **k}
    def atk(i): p = stab(i); U[0] = [40, 62, -12, 4, 26][i]; p.update(footr=(-.15, .10, 50, .06), footl=(-.20, .14, 60, -.06), lean=p['lean']+10); p['gr'] = (1, 0, -.25); return p
    def idle(t, **k): U[0] = 26+22*S_(t); return {**dict(bob=.02, lean=6, hr=(.12, .26, .10), gr=(-.1, .42, 1), hl=(.10, -.22, .06), footr=(-.04, .04, 35, .06), footl=(-.09, .08, 45, -.06), sway=.2), **k}
    def back(): [wing(q, l, U[0]) for q in (1, -1)]
    L['back'] = back
    def fall(): U[0] = 4; return {**DOWN, 'lift': .16}
    return L, 1.0, dict(run=fly, atk=atk, idle=lambda t: idle(t), win=lambda i: idle(.25*i+.1, hr=(.05, .22, .42), lean=-2), fall=fall, extra_up=.35, still=lambda: idle(.22))
def mender(l):
    g = pick(l, '#7f9060', '#4f9a52', '#2f9a55', '#1f8a52', '#12a060'); o = pick(l, '#8ade4a', '#5fe85a', '#35f060', '#2af06a', '#2aff62')
    L = dict(build=dict(w=.92+.01*l, belly=.12, arm=.88, hand=.95), female=True, skin='#e8a878', hair='bun', hairc='#6e3a24', eye='#3a8a4a', brow=-8, mouth='smile', top=pick(l, '#cbb48a', 'cream', 'cream', 'cream', '#ffffff'), sleeve=pick(l, '#cbb48a', 'cream', 'cream', g, '#ffffff'), skirt=pick(l, '#b59a6a', 'cream', 'cream', 'cream', '#ffffff'), skirtl=.165, hem=pick(l, None, g, g, 'gold', 'gold'), trousers='#8a6a48', boots=pick(l, '#7a5a3a', 'leather', 'leather', g, 'gold'),
        belt=pick(l, 'rope', 'leather', g, 'gold', 'gold'), cloak=g, cloakl=.30+.015*l, cloakw=1.25, fur=pick(l, None, None, '#b59a6a', '#f2ead8', '#ffffff'), lining=pick(l, None, None, 'gold', 'gold', 'gold'), hand_r=lambda: staff(pick(l, .74, .8, .86, .92, 1.0), pick(l, 'drift', 'wood', 'wood', '#efe3c6', 'gold'), glow(o, 2.0), pick(l, 1., 1.15, 1.3, 1.5, 1.75), r=pick(l, .017, .019, .02, .021, .022)))
    leafs = lambda: [ball(.147*math.cos(a), .15*math.sin(a), .212, .026, pick(l, 'leaf', 'leaf', '#3fae4a', 'gold', 'gold'), .8, .8, .55) for a in [i*.52 for i in range(12)]]
    L['helmet'] = pick(l, lambda: rig._ring(.205, .146, .012, 'rope'), leafs, leafs, lambda: (leafs(), ball(.155, 0, .215, .024, glow(o, 2))), lambda: (crown('gold', glow(o, 2), 9, .055)))
    if l >= 3: L['chest'] = pick(l, 0, 0, lambda: vest(g, 'gold', 0, .17), lambda: vest(g, 'gold', 0, .225), lambda: plate('gold', '#ffffff', glow(o, 2)))
    if l >= 2: L['back'] = lambda: (ball(.02, .15, .0, .055, 'leather', .8, .6, 1), box(-.02, .175, -.01, .075, .02, .024, 'red', .004), box(.005, .175, -.035, .024, .02, .075, 'red', .004))
    return L, .98, dict(run=lambda t: run(t, st=.10, lift=.06, lean=10, hr=(.13-.03*C_(t), .22, .12), gr=(.2, .1, 1), sway=.5), atk=bless, win=lambda i: bless(1+i), idle=lambda t: stand(t, hr=(.13, .23, .10), gr=(.02, .1, 1)), extra_up=.2)
def shade(l):
    v = pick(l, '#5a5068', '#5a4590', '#4c3596', '#3f2a86', '#3a1f8a'); e = pick(l, '#ffffff', '#e8d8ff', '#d8a8ff', '#d070ff', '#ff60ff')
    L = dict(build=dict(w=.86+.015*l, arm=.85, leg=.88, hand=.92), skin='#c99a80', female=True, hair=None, hairc='#241a34', eye=v, brow=24, lid=.35, mouth=None, top=pick(l, '#4a4454', '#3a3250', '#2c2644', '#262040', '#221a40'), sleeve=pick(l, '#4a4454', '#3a3250', '#2c2644', '#262040', '#221a40'), trousers=pick(l, '#4a4454', '#33304a', '#2a2640', '#24203a', '#1f1a38'), boots=pick(l, '#5a4a48', '#3a2c34', '#2a2430', '#24202c', '#3a1f6a'), skirt=v, skirtl=.10, hem=pick(l, None, None, 'steel', 'steel', 'gold'), belt=pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'),
        cloak=v, cloakl=.31+.012*l, cloakw=1.25, lining=pick(l, None, None, '#8a6ae0', '#a06aff', 'gold'), glove='#241f34', bracer=pick(l, None, '#3a2c34', 'iron', 'steel', 'gold'))
    D_ = lambda: dagger(pick(l, .21, .25, .29, .33, .38), pick(l, '#9c958a', 'steel', 'steel', 'steel', 'steel'), pick(l, 'drift', 'bronze', 'iron', 'gold', 'gold'), w=pick(l, .028, .032, .036, .04, .046), glowc=None if l < 4 else pick(l, 0, 0, 0, '#b070ff', '#f070ff')); L['hand_r'] = L['hand_l'] = D_
    def hd():
        hood(v, pick(l, None, '#7a62b8', '#8a6ae0', 'steel', 'gold'), .075); loft([(-.0, .03, .10, .11), (.04, .028, .128, .134), (.082, .024, .137, .143), (.10, .018, .128, .138)], pick(l, '#3a3444', '#241f34', '#241f34', '#1c1830', '#1c1830'))
        if l >= 3:
            for q in (1, -1): ball(.142, q*.054, .134, .026, glow(e, 1.5 if l < 5 else 2.6), .6, 1.0, .75)
    L['helmet'] = hd
    if l >= 3: L['chest'] = pick(l, 0, 0, lambda: straps('#5a3a6a', 'steel'), lambda: (vest('#2c2644', 'steel'), straps('#6a4ab0', 'steel')), lambda: (plate('#33285e', 'gold', glow('#f070ff', 2))))
    if l >= 4: L['shoulder'] = lambda: spikesh(pick(l, 0, 0, 0, '#4a4f66', '#4a2f9a'), pick(l, 0, 0, 0, 'steel', 'gold'))
    N = dict(gr=(.75, .2, -.5), gl=(.75, -.2, -.5))
    return L, .95, dict(run=lambda t: run(t, st=.17, lean=32, bob=.02, hr=(-.10, .24, .12), hl=(-.10, -.24, .12), gr=(-.9, .35, .15), gl=(-.9, -.35, .15), sway=.95, head=(-26, 0)), atk=knives, win=lambda i: stand(.25*i, hr=(.17, .05, .16), hl=(.17, -.05, .19), gr=(.1, -.7, 1), gl=(.1, .7, 1), head=(4, 0)), idle=lambda t: stand(t, lean=10, bob=-.02+.006*S_(t), hr=(.14, .24, .09), hl=(.14, -.24, .09), gr=(.1, .75, .8), gl=(.1, -.75, .8), fr=(0, -.8, .75), fl=(0, .8, .75), head=(-6, 0)))
def spark(l):
    n = pick(l, '#7a7f96', '#4a6ab0', '#2f55b0', '#23479e', '#1f3fb0'); z = '#4fd4ff'
    L = dict(build=dict(w=.86+.01*l, arm=.85, hand=.92, belly=.0), female=True, skin='#f0c3a4', hair='wild', hairc=pick(l, '#b8b8c4', '#c6cad8', '#d6dcea', '#e2eaf8', '#f4f8ff'), browc='#8a90a4', eye='#2fa8e8', brow=16, mouth='smile', top=n, sleeve=pick(l, n, '#dfe8f4', n, n, n), skirt=n, skirtl=.165, hem=pick(l, None, 'cream', 'steel', 'steel', 'gold'), trousers='#3a3f5a', boots=pick(l, '#6a5a5a', '#4a4a5e', 'iron', 'steel', 'gold'), belt=pick(l, 'rope', 'leather', 'steel', 'steel', 'gold'), bracer=pick(l, None, '#4a4a5e', 'steel', 'steel', 'gold'))
    k = pick(l, .9, 1.1, 1.25, 1.45, 1.7); Ln = pick(l, .72, .78, .84, .9, .98); fx = [0]
    def st():
        r = .019; H = Ln*.58; c = pick(l, 'drift', 'dark', 'iron', 'steel', 'gold'); rod((0, 0, -Ln*.42), (0, 0, H-.03), r, c)
        for q in (1, -1): sweep([(0, 0, H-.07), (q*.075*k, 0, H-.02), (q*.085*k, 0, H+.06*k), (q*.05*k, 0, H+.13*k)], [r, r*1.1, r*.9, .005], c)
        zig((0, 0, H-.03), (0, 0, H+.14*k), .017*k, 4, .035, z, 2.6, l); ball(0, 0, H+.04*k, .032*k, glow('#d8f8ff', 1.2))
        if l >= 2: zig((.07*k, 0, H), (-.06*k, .02, H+.10*k), .008*k, 4, .03, z, 2.4, l+5)
        if fx[0]:
            for i in range(3+l//2): a = i*1.7+l; zig((0, 0, H+.05*k), (.2*k*math.cos(a), .2*k*math.sin(a), H+.05*k+.14*k*math.sin(i*2.3)), .011*k, 4, .045, z, 2.6, i+l*7)
    L['hand_r'] = st
    if l >= 2: L.update(cloak=pick(l, 0, '#8a90a8', '#8fa8c8', '#c8d8ec', '#eef6ff'), cloakl=.20+.03*l, cloakw=1.2, fur=pick(l, 0, None, '#c6cad8', '#ffffff', '#ffffff'))
    if l >= 3: L['chest'] = pick(l, 0, 0, lambda: vest('#23407e', 'steel'), lambda: plate('steel', n, glow(z, 2)), lambda: plate('gold', n, glow(z, 2.4)))
    if l >= 4: L['shoulder'] = lambda: (spikesh(pick(l, 0, 0, 0, 'steel', 'gold'), 'gold'), zig((-.03, 0, .06), (.03, .05, .16), .009, 4, .03, z, 2.4, l))
    L['helmet'] = pick(l, None, lambda: rig._ring(.205, .150, .013, 'steel', cx=.0), lambda: (rig._ring(.205, .150, .016, 'steel', cx=0), ball(.158, 0, .207, .022, glow(z, 2))), lambda: crown('steel', glow(z, 2.2), 7, .06, .20, .153), lambda: crown('gold', glow(z, 2.4), 9, .085, .20, .155))
    def atk(i): fx[0] = i in (1, 2, 3); return cast(i)
    return L, .98, dict(run=lambda t: run(t, st=.12, lift=.06, lean=12, hr=(.13-.03*C_(t), .22, .12), gr=(.35, .1, 1), sway=.6), atk=atk, win=lambda i: (fx.__setitem__(0, 1), cast(1), cheer(.25*i, hl=(.05, -.25, .30)))[2], idle=lambda t: stand(t, hr=(.14, .23, .11), gr=(.03, .1, 1)), extra_up=.3, reset=lambda: fx.__setitem__(0, 0))
def titan(l):
    sk = pick(l, '#8fa3b0', '#7f9db4', '#6f98ba', '#5f90c0', '#4f8ccc'); ice = '#c6f0ff'
    def club():
        L_ = pick(l, .46, .5, .54, .58, .64); w = pick(l, 'drift', 'log', 'dark', 'deep', '#5a4a6a')
        rod((0, 0, -.13), (0, 0, L_), .042, w, .092); ball(0, 0, L_, .092, 'end' if l < 4 else 'ice', 1, 1, .35)
        for i, (a, z) in enumerate(((.3, .3), (2.4, .38), (4.2, .26), (5.4, .44))): rod((.05*math.cos(a), .05*math.sin(a), z), (.13*math.cos(a), .13*math.sin(a), z+.04), .026, pick(l, w, w, 'iron', ice, 'gold'), .012 if l < 3 else .003)
        if l >= 3:
            for z in (.2, .44): rod((0, 0, z), (0, 0, z+.04), .066+z*.06, pick(l, 0, 0, 'iron', 'steel', 'gold'))
        if l == 1: tuft(0, 0, L_-.02, .12, 'leaf')
        if l >= 4:
            for i in range(5): a = i*1.3; rod((.03*math.cos(a), .03*math.sin(a), L_-.02), (.10*math.cos(a), .10*math.sin(a), L_+.11), .035, glow('#8fe4ff', .7) if l == 5 else ice, .004)
    fur = pick(l, '#9a8a70', '#8a7a68', '#6a5a58', '#e6eef6', '#ffffff')
    L = dict(build=dict(w=1.55+.03*l, belly=.45, arm=1.75+.05*l, leg=1.4, hand=1.5, boot=1.25, head=.80, tall=1.15), skin=sk, pale=1, nose=sk, hair='long', hairc=pick(l, '#c4d2da', '#cfe2ec', '#d8f0fa', '#e4f8ff', '#f4fcff'), browc='#e4f4ff', beard='long', eye='#2fc8ff', brow=20, mouth='grit' if l > 2 else 'flat', trousers=pick(l, '#6a5f58', '#5a5a68', '#4a5068', '#3a4668', '#33306a'), boots=sk if l < 3 else pick(l, 0, 0, 'deep', '#33405a', '#33306a'), sole=sk if l < 3 else 'black', bootfur=fur,
        belt=pick(l, 'rope', 'leather', 'iron', 'steel', 'gold'), buckle=pick(l, 'bone', 'bone', 'iron', 'ice', glow('rune', 2)), skirt=fur, skirtl=.10, hand_r=club, bracer=pick(l, None, 'leather', 'iron', 'steel', 'gold'), fur=fur if l >= 2 else None)
    def hats():
        h = pick(l, 0, .7, .95, 1.2, 1.5)
        if h: horns(ice if l < 5 else glow('#8fe4ff', .55), h, sk)
        if l == 5: crown('gold', glow('rune', 2), 7, .07, .20, .15)
        if l == 4: rig._ring(.20, .148, .02, 'steel')
    L['helmet'] = hats
    if l >= 2: L['chest'] = pick(l, 0, lambda: straps('leather', 'bone'), lambda: straps('iron', 'steel'), lambda: (vest('#33405a', 'steel', 0, .13), straps('steel', 'ice')), lambda: (vest('#33306a', 'gold', 0, .13), straps('gold', glow('rune', 2.2)), [ball(-.0, q*.0, 0, .001, 'rune') for q in (1,)]))
    if l >= 3: L['shoulder'] = lambda: [furpad(fur, .056)]+[rod((.05*(i-1), .02, .02), (.075*(i-1), .055, .16-.03*abs(i-1)), .034, ice if l < 5 else glow('#8fe4ff', .7), .004) for i in range(3)]
    return L, 1.62, dict(run=lambda t: walk(t, st=.095, lean=10, bob=.022, hr=(.04-.05*C_(t), .30, .12), gr=(-.5, .35, 1), hl=(.05+.10*C_(t), -.31, .06), sway=.15), atk=over, win=lambda i: stand(.25*i, lean=-7, hr=(.04, .27, .42+.03*i), gr=(-.1, .2, 1), hl=(.05, -.31, .42+.03*i), head=(-12, 0)), idle=lambda t: stand(t, hr=(.12, .31, .06), gr=(-.3, .32, 1), hl=(.10, -.32, .0)))
def thief(l):
    g = pick(l, '#7a8a52', '#5a9a3a', '#3f8a34', '#2f7a3a', '#1f7a3f')
    L = dict(build=dict(w=.80+.01*l, tall=1.12, legh=1.28, arm=.76, leg=.8, hand=.98, head=.93), skin='#ecb48a', beard='tash', hairc='#5a3a22', brow=-10, lid=.42, noses=1.25, mouth='smile', eye='#6a5a20', top=pick(l, '#a08a5a', '#c79a4b', '#8a5a30', '#4a4038', '#f0e2c0'), sleeve=pick(l, '#a08a5a', '#c79a4b', '#8a5a30', '#4a4038', '#f0e2c0'), skirt=g, skirtl=.12, trousers=pick(l, '#7a6248', '#6b4a3a', '#5a4030', '#3a3430', '#5a3a1c'), boots=pick(l, '#7a5a3a', 'leather', 'leather', 'deep', 'gold'), belt=pick(l, 'rope', 'leather', 'leather', 'gold', 'gold'), cloak=g, cloakl=.18, cloakw=1.15, hem=pick(l, None, None, 'gold', 'gold', 'gold'),
        helmet=lambda: hood(g, pick(l, None, '#8ab85a', 'gold', '#d8d2c8', 'gold'), .085), chest=pick(l, None, lambda: straps('leather', 'bronze'), lambda: vest(g), lambda: vest('#2f7a3a', 'gold'), lambda: vest('#1f7a3f', 'gold')), hand_l=None, glove=None if l < 4 else '#3a2c24')
    if l == 5: L['bracer'] = 'gold'
    hold = dict(hl=(-.05, -.17, .28))
    def more(P, pose, i):
        M = P.M['chest']
        with frame(M @ Tr(-.15, -.20, .10+.012*l) @ tip(-20)): sack(l)
        sweep([gp(M, -.12, -.21, .22+.03*l), gp(P.M['hand_l'])], [.034, .022], pick(l, '#b59a6a', '#c79b6b', '#a8743e', '#7d5a3a', '#8a3d8a'))
        if pose in ('idle', 'win', 'face'):
            with frame(M @ Tr(.0, .20, .265) @ yaw(42) @ Matrix.Scale(1.2, 4)): raven(None if pose != 'win' else .25+.5*i, l)
    return L, .99, dict(run=lambda t: run(t, st=.13, lift=.10, lean=14, arm=.12, **hold), atk=send, win=lambda i: cheer(.25*i, **hold), idle=lambda t: stand(t, hr=(.09, .19, .02), **hold), more3=more)
CAST = dict(brawler=brawler, archer=archer, breaker=breaker, heavy=heavy, blur=blur, warden=warden, glider=glider, mender=mender, shade=shade, spark=spark, titan=titan, thief=thief)
FR = dict(runf=8, runb=8, atkf=5, atkb=5, idlef=2, winf=2, fallf=1)

def build(key, l, pose, i, scale=1., at=(.5, .5, 0), extra=None):
    L, k, A = CAST[key](l); pz, back = pose[:-1], pose[-1] == 'b'; turn = (-68 if back else 20) if key != 'blur' else (-62 if back else -8)
    if key == 'archer' and pose == 'atkf': turn = -12              # side on, so the bow shows
    if A.get('reset'): A['reset']()
    f = A.get(pz)
    if pz == 'fall': p = f() if callable(f) else f or DOWN
    elif pz == 'run': p = f(i/8)
    elif pz == 'idle': p = (f or stand)(.25+i*.5)
    elif pz == 'face': p = {**(A.get('still') or (lambda: (A.get('idle') or stand)(0)))(), 'head': (-7, 0), 'lean': 0}; turn = 24
    else: p = f(i)
    if key == 'blur' and pz == 'face': p.update(lift=0, back=0)
    if key == 'breaker' and pz == 'face': p.update(hr=(.20, .15, -.09), hl=(.20, -.15, -.09), er=(-.4, 1, -.5), el=(-.4, -1, -.5))
    s = S*k*LS[l]*scale; P = person(L, p, turn, at, s); P.face = pz == 'face'
    if A.get('more'): A['more'](P)
    if A.get('more3'): A['more3'](P, pz, i)
    if A.get('wolf') and pz != 'face':
        with frame(Tr(*at) @ yaw(turn) @ Matrix.Scale(s*WK, 4)): A['wolf'](pz, i)
    return P
def bounds(objs):
    """Screen box of some objects, in tiles from the ground point (0,0,0): left, top, right, bottom."""
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); xs, ys = [], []
    for o in objs:
        if o.type not in ('MESH', 'CURVE'): continue
        e = o.evaluated_get(dg); M = e.matrix_world
        for c in e.bound_box: v = M @ Vector(c); x, y, z = v.x, -v.y, v.z; xs.append((x-y)/2); ys.append((x+y)/4-z*.6124)
    return min(xs), min(ys), max(xs), max(ys)
def shots(todo, tw, out, spp=SPP, box=None, wide=13):
    """Many pictures in one render, then cut apart: todo = [(name, function that models it), ...]. Far quicker than one render each."""
    from PIL import Image
    reset(1); sc = bpy.context.scene; c = sc.cycles; c.samples = spp; c.use_adaptive_sampling = False; c.denoising_quality = 'FAST'; c.denoising_prefilter = 'FAST'; c.max_bounces = 2; sc.render.threads = 1; os.makedirs(out, exist_ok=True); m = 17/tw; x = y = high = W = 0; cells = []
    for name, fn in todo:
        vk.R.seed(3)
        with vk.group() as g: fn()
        l, t, r, b = full = bounds(g.objs)
        if box: l, t, r, b = [f(p, q) for f, p, q in zip((min, min, max, max), full, box)]      # keep clear of the neighbours' feet
        if x and x+r-l+2*m > wide: x = 0; y += high; high = 0
        sx, sy = x+m-l, y+m-t; M = Tr(sx+2*sy, 2*sy-sx, 0); x += r-l+2*m; high = max(high, b-t+2*m); W = max(W, x)
        for o in g.objs: o.matrix_basis = M @ o.matrix_basis
        cells.append((name, sx, sy, *(box or full)))
    px, py = math.ceil(W*tw), math.ceil((y+high)*tw); sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = px, py, 100
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); sc.collection.objects.link(o); sc.camera = o; cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = px/tw*math.sqrt(2); cam.clip_end = 300
    el = math.radians(30); d = Vector((math.cos(el)/math.sqrt(2), -math.cos(el)/math.sqrt(2), math.sin(el))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.view_layer.update(); q = o.matrix_world.to_quaternion()
    o.location = d*100+q @ Vector((1, 0, 0))*(px/2/tw*math.sqrt(2))-q @ Vector((0, 1, 0))*(py/2/tw*math.sqrt(2)); f = f'{out}/_batch{os.getpid()}.png'; sc.render.filepath = f
    with vk._slot(): bpy.ops.render.render(write_still=True)
    im = Image.open(f); im.load(); os.remove(f); files = []
    for name, sx, sy, l, t, r, b in cells:
        X, Y = round((sx+l)*tw)-15, round((sy+t)*tw)-3; w, h = math.ceil((r-l)*tw)+30, math.ceil((b-t)*tw)+6; p = f'{out}/{name}.png'; im.crop((X, Y, X+w, Y+h)).save(p); files.append(p)
        json.dump(dict(ax=round(sx*tw-X, 2), ay=round(sy*tw-Y, 2), w=w, h=h, tw=tw, s=1, z=0), open(p[:-3]+'json', 'w'))
    return files
SHR = .9        # warriors are packed at nine tenths (48-vk-crew.js draws them back up); keeps all twelve near 7 MB
def slim(f):
    """Shrink a finished picture to its packed size and round its soft edge to a few steps, which packs a third smaller and looks the same."""
    import numpy as np; from PIL import Image
    d = json.load(open(f[:-3]+'json'))
    if d['tw'] == 128: return f
    k = 128/d['tw']*(1 if os.path.basename(f).startswith('face.') else SHR); im = Image.open(f).convert('RGBa'); w, h = round(im.width*k), round(im.height*k); a = np.asarray(im.resize((w, h), Image.LANCZOS).convert('RGBA')).copy()
    al = a[..., 3].astype('f4')/255; al = np.clip((al-.10)/.90, 0, 1); al = np.round(al*6)/6; a[..., 3] = np.where(al > 0, (al*.9+.1)*255+.5, 0).astype('u1')
    m = 15; a = np.pad(a, ((0, 0), (m, m), (0, 0))); Image.fromarray(a).save(f); json.dump(dict(ax=round(d['ax']*w/im.width+m, 2), ay=round(d['ay']*h/im.height, 2), w=w+2*m, h=h, tw=128, s=1, z=0), open(f[:-3]+'json', 'w')); return f
FACE = dict(titan=(.98, .02), heavy=(.98, .0), glider=(.98, 0), warden=(.9, -.03), breaker=(1, .04), thief=(.92, 0), spark=(.92, -.02), blur=(1, 0))
def model(name):
    a, l, *i = name.split('_'); key, pose = a.split('.'); l = int(l)
    if key != 'face': return build(key, l, pose, int(i[0]))
    A, k, _ = CAST[pose](l); b = A.get('build', {}); s = 3.25*FACE.get(pose, (1, 0))[0]/(b.get('head', 1)**.6); hz = .195*b.get('legh', 1)+.262*b.get('tall', 1)+.13; build(pose, l, 'facef', 0, s/(S*k*LS[l]), (.5, .5, 1.05+FACE.get(pose, (0, 0))[1]-hz*s))
def make(ns, out, spp=SPP): return [slim(f) for f in shots([(n, lambda n=n: model(n)) for n in ns], 140, out, spp)]
def faces(ns, out, spp=SPP+6): return [slim(f) for f in shots([(n, lambda n=n: model(n)) for n in ns], 140, out, spp, (-.86, -1.22, .86, .5), 9.5)] if ns else []
def names(key): return [f'{key}.{p}_{l}_{i}' for l in range(1, 6) for p, n in FR.items() for i in range(n)]
def sheet(files, out, cols=8, z=1.):
    """Cropped, on grass, at z times real size; a second row shows each at 45 px high."""
    from PIL import Image, ImageDraw
    ims = [grade(Image.open(f)) for f in files]; ims = [i.crop(i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()) for i in ims]; W = max(i.width for i in ims)+12; H = max(i.height for i in ims)+66; n = len(ims); cols = min(cols, n); rows = -(-n//cols)
    c = Image.new('RGB', (cols*W, rows*H), (122, 188, 70)); d = ImageDraw.Draw(c)
    for j, i in enumerate(ims):
        x, y = j % cols*W, j//cols*H; c.paste(i, (x+(W-i.width)//2, y+H-60-i.height), i); q = 45/i.height; t = i.convert('RGBa').resize((max(1, round(i.width*q)), 45), Image.LANCZOS).convert('RGBA'); c.paste(t, (x+(W-t.width)//2, y+H-50), t); d.text((x+3, y+2), os.path.basename(files[j])[:-4], fill=(20, 50, 10))
    if c.width > 1900: c = c.resize((1900, round(c.height*1900/c.width)))
    c.save(out)
if __name__ == '__main__':
    a = sys.argv[1:]; out = vk.OUT+'/crewprev'; m = a[0]
    if m == '--look': sheet(make([f'{k}.idlef_{l}_0' for k in a[2:] for l in range(1, 6)], out, 6), a[1], 5)
    elif m == '--row': sheet(make(a[2:], out, 6), a[1], 6)
    elif m == '--poses': sheet(make([f'{k}.{p}_{a[3]}_{i}' for k in [a[2]] for p, n in FR.items() for i in range(n)], out, 4), a[1], 8)
    elif m == '--faces': sheet(faces([f'face.{k}_{l}' for k in a[2:] for l in range(1, 6)], out, 6), a[1], 5)
    elif m == '--slim':
        for f in glob.glob('/tmp/vk/*.png'):
            if os.path.basename(f).split('.')[0] in (*CAST, 'face') and os.path.exists(f[:-3]+'json'): slim(f)
    elif m == '--final':
        import time; t = time.time(); again = '--again' in a; O = os.environ.get('VK_OUT', '/tmp/vk'); left = lambda ns: [n for n in ns if again or not os.path.exists(f'{O}/{n}.json')]
        for k in [q for q in a[1:] if q[0] != '-']:
            if k == 'face':
                for l in range(1, 6): faces(left([f'face.{c}_{l}' for c in CAST]), O)
            else:
                k, _, lv = k.partition(':')                    # brawler:3 = level 3 only
                for l in [int(lv)] if lv else range(1, 6):
                    ns = left([n for n in names(k) if f'_{l}_' in n]); ns and make(ns, O)
            print(k, round(time.time()-t), 's', flush=True)
