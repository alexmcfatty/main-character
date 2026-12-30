"""Walls (every way of joining), traps, and what's left of buildings and walls once they're knocked down."""
from vk import *
import vk
C = .25                                   # a wall piece's middle
DIRS = {1: (-1, 0), 2: (0, -1), 4: (1, 0), 8: (0, 1)}
def ink(s, fn, c='#1a1410', n=30, lo=0., hi=None, z=.003):
    """Soft dark paint on the ground: fn(x,y) -> 0..1 strength. Stops dead at the cell edge, so it never darkens a neighbour."""
    hi = s if hi is None else hi; me = bpy.data.meshes.new('ink'); k = (hi-lo)/n
    v = [G(lo+i*k, lo+j*k, z) for j in range(n+1) for i in range(n+1)]; me.from_pydata(v, [], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)])
    at = me.color_attributes.new('a', 'FLOAT_COLOR', 'POINT')
    for q, p in enumerate(me.vertices): t = max(0, min(1, fn(p.co.x, -p.co.y))); at.data[q].color = (t, t, t, 1)
    m = bpy.data.materials.new('ink'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new
    a = N('ShaderNodeAttribute'); a.attribute_name = 'a'; tr = N('ShaderNodeBsdfTransparent'); em = N('ShaderNodeEmission'); em.inputs[0].default_value = (*hx(c), 1); mx = N('ShaderNodeMixShader'); o = N('ShaderNodeOutputMaterial')
    L = nt.links.new; L(a.outputs['Fac'], mx.inputs[0]); L(tr.outputs[0], mx.inputs[1]); L(em.outputs[0], mx.inputs[2]); L(mx.outputs[0], o.inputs[0]); return _add_plain(me, m)
def _add_plain(me, m):
    o = bpy.data.objects.new('ink', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; return o
def contact(mask, r=.13, w=.09, a=.5):
    """The wall's own shade on the grass, a touch longer to the lower right."""
    def d(x, y):
        x -= .012; q = math.hypot(x-C, y-C)-r
        for b, (dx, dy) in DIRS.items():
            if mask & b: t = max(0, min(.4, (x-C)*dx+(y-C)*dy)); q = min(q, math.hypot(x-C-dx*t, y-C-dy*t)-w)
        return q
    ink(.5, lambda x, y: a*max(0, 1-max(0, d(x, y))/.085)**1.6, hi=.504)
def arms(mask):
    """Each joined side as (dx,dy, slab) where slab(a,b,t,z,h,...) builds a block from a to b out along the arm, t half thick. Links towards the
    viewer run a hair past the edge so the next piece covers the seam."""
    for b, (dx, dy) in DIRS.items():
        if mask & b: yield b, dx, dy
OVER = .012
def slab(dx, dy, a, b, t, z, h, c, bevel=.012, off=0):
    """off pushes the block towards the viewer's side of the wall."""
    if b >= .249: b = .25+(OVER if dx+dy > 0 else 0)
    x0, x1 = sorted((C+dx*a, C+dx*b)); y0, y1 = sorted((C+dy*a, C+dy*b))
    return box(x0, C-t+off, z, x1-x0, 2*t, h, c, bevel) if dx else box(C-t+off, y0, z, 2*t, y1-y0, h, c, bevel)
def bar(dx, dy, a, b, z, r, c, off=0, n=14):
    if b >= .249: b = .25+(OVER if dx+dy > 0 else 0)
    p = lambda k: (C+dx*k, C+off, z) if dx else (C+off, C+dy*k, z)
    return rod(p(a), p(b), r, c, n=n, bevel=0)
def flat(c, **k): return mat(c, edge=0, var=0, **k)     # no worn edge, no colour wobble: for bands that must run on through the next piece
def stake(x, y, r, h, c, tip, lean=0):
    a = R.uniform(0, 6.3); q = (x+math.cos(a)*lean, y+math.sin(a)*lean); k = h-r*2.1
    rod((x, y, 0), (*q, k), r, c, r*.94, n=11, bevel=.006); rod((*q, k-.004), (q[0], q[1], h), r*.97, tip, .008, n=11, bevel=0)

# ---------- the six walls ----------
def w1(m):                                                    # sharpened stakes lashed to a rail
    cs = ['#b98d5c', '#a97d50', '#c49a68']
    for b, dx, dy in arms(m):
        stake(C+dx*.167, C+dy*.167, .058, .335+R.uniform(-.015, .025), R.choice(cs), '#f2d49a', .006); bar(dx, dy, 0, .25, .175, .024, flat('#8a5c34'), .062)
    stake(C, C, .092, .475, '#a87848', '#f7dca6')
    for z in (.15, .185): cyl(C, C, z, .102, .034, 'rope', bevel=.01)
    if m: ball(C+.068, C+.078, .185, .032, 'rope')
def w2(m):                                                    # stacked logs, fat banded posts
    for b, dx, dy in arms(m):
        for i, z in enumerate((.052, .148, .243)): bar(dx, dy, 0, .25, z, .056, flat(['#a5602c', '#b86e34', '#c97d3e'][i]))
    cyl(C, C, 0, .125, .43, '#b0662e', .118, n=22, bevel=.018); cyl(C, C, .425, .098, .016, '#f0c684', n=22); cyl(C, C, .436, .055, .01, '#d59a52', n=18); cyl(C, C, .441, .024, .01, '#f0c684', n=12)
    for z in (.085, .315): cyl(C, C, z, .134, .05, '#4b5262', .133, n=22, bevel=.01)
    for z in (.11, .34):
        for a in (.15, .78, 1.42): ball(C+.134*math.cos(a), C+.134*math.sin(a), z, .017, 'steel')
def w3(m):                                                    # cut stone
    for b, dx, dy in arms(m):
        slab(dx, dy, 0, .249, .06, 0, .25, 'stone2', 0)
        slab(dx, dy, .1, .247, .082, .0, .125, '#a9aab0'); slab(dx, dy, .1, .247, .078, .13, .115, '#bcbcc0'); slab(dx, dy, .1, .248, .098, .245, .055, '#dcd8d0', .016)
    box(C-.12, C-.12, 0, .24, .24, .4, 'stone2', 0)
    for i, (z, h, w) in enumerate(((0, .13, .145), (.135, .12, .135), (.26, .12, .132))): box(C-w, C-w, z, 2*w, 2*w, h, ['#9c9fa7', '#b4b5ba', '#c0c0c3'][i], .02)
    box(C-.158, C-.158, .38, .316, .316, .055, '#e3ded3', .018); box(C-.115, C-.115, .435, .23, .23, .065, '#d2cec6', .02, .055)
    for k in (0, 1):                                          # a red band of carved diamonds under the cap
        n = (lambda u: (C+u, C+.135)) if k == 0 else (lambda u: (C+.135, C+u))
        box(C-.12, C+.12, .262, .24, .022, .1, '#b52a24', .006) if k == 0 else box(C+.12, C-.12, .262, .022, .24, .1, '#b52a24', .006)
        for u in (-.06, .06): x, y = n(u); xx = .0; disc((x+(.008 if k else 0), y+(0 if k else .008), .312), (1, 0, 0) if k else (0, 1, 0), .042, .016, '#ffd05a', n=4, bevel=0)
def spike(x, y, z, r, h, c='steel'): cyl(x, y, z, r*1.25, .022, '#2f3440', n=14); rod((x, y, z+.015), (x, y, z+h), r, c, .004, n=10, bevel=0)
def w4(m):                                                    # dark stone, iron bands, steel spikes
    dk = ['#4c515c', '#5d636f', '#434853']
    for b, dx, dy in arms(m):
        slab(dx, dy, 0, .249, .06, 0, .26, '#2c313d', 0)
        slab(dx, dy, .1, .247, .086, 0, .14, dk[0]); slab(dx, dy, .1, .247, .08, .145, .12, dk[1]); slab(dx, dy, .1, .25, .096, .262, .045, flat('#a9b6c9', metal=.2, rough=.35), 0)
        spike(C+dx*.182, C+dy*.182, .3, .042, .17, '#e6eef8')
    box(C-.145, C-.145, 0, .29, .29, .15, dk[2], .022); box(C-.132, C-.132, .15, .264, .264, .24, dk[1], .022, .008)
    for z in (.135, .335): box(C-.148, C-.148, z, .296, .296, .05, '#a3b0c4', .01)
    for z in (.159, .359):
        for k in (-.09, .09): ball(C+k, C+.15, z, .02, '#dfe8f4'); ball(C+.15, C+k, z, .02, '#dfe8f4')
    box(C-.12, C-.12, .383, .24, .24, .035, '#333a48', .012); cyl(C, C, .415, .1, .03, '#a3b0c4', .085, n=16); rod((C, C, .43), (C, C, .635), .078, '#e6eef8', .004, n=8, bevel=0)
def ice(c, e=.12): 
    m = mat(c, rough=.12, edge=.9, var=.05); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*hx(c), 1); b.inputs['Emission Strength'].default_value = e; return m
def crystal(x, y, z, r, h, c, n=6, tip=.35, rot=.3, lean=(0, 0)):
    """Faceted ice column with a cut point."""
    v = []; 
    for rr, zz in ((r, 0), (r*1.06, h*(1-tip))):
        for i in range(n): a = rot+2*math.pi*i/n; k = zz/h; v.append((x+rr*math.cos(a)+lean[0]*k, y+rr*math.sin(a)+lean[1]*k, z+zz))
    v.append((x+lean[0]+r*.12, y+lean[1]-r*.1, z+h)); f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[(n+i, n+(i+1) % n, 2*n) for i in range(n)]+[tuple(range(n))]
    return mesh(v, f, c, .008)
def w5(m):                                                    # ice blocks and crystal posts in snow
    a, b_, c = ice('#58b8f2'), ice('#86d6ff'), ice('#c4efff', .2)
    for b, dx, dy in arms(m):
        slab(dx, dy, .06, .247, .088, 0, .155, a, .016); slab(dx, dy, .06, .247, .076, .15, .14, b_, .016); slab(dx, dy, .06, .25, .086, .28, .04, flat('snow'), 0)
        ball(C+dx*.16, C+dy*.16, .313, .062, 'snow', 1.15, 1.15, .42)
        for k, s in ((.205, .055), (.13, .045)): ball(C+(dx*k if dx else .1), C+(dy*k if dy else .1), .006, s, 'snow', 1.1, 1.1, .6)
    crystal(C, C, 0, .142, .59, b_, 6, .3, .26)
    crystal(C-.085, C+.1, 0, .068, .31, c, 5, .42, .2, (-.02, .015)); crystal(C+.115, C+.055, 0, .062, .25, c, 5, .42, .9, (.02, .01))
    for x, y, s in ((-.02, .14, .062), (.14, .0, .055), (.09, .125, .06), (-.125, .06, .045)): ball(C+x, C+y, .008, s, 'snow', 1.15, 1.15, .62)
def w6(m):                                                    # white stone, gold and runes
    g = mat('#ffc32e', rough=.3, metal=.45); gf = flat('#ffc32e', rough=.3, metal=.45)
    for b, dx, dy in arms(m):
        slab(dx, dy, .06, .249, .092, 0, .07, flat('#d9d3c8'), 0); slab(dx, dy, .06, .249, .074, .07, .19, flat('#f6f1e6'), 0); slab(dx, dy, .06, .25, .094, .255, .05, gf, 0)
        slab(dx, dy, .06, .25, .05, .3, .028, flat('#fff3d2'), 0)
        for s in (1,): (box(C+dx*.25-.0-(.03 if dx > 0 else 0), C+.066, .135, .03, .016, .06, 'rune', 0) if dx else box(C+.066, C+dy*.25-(.03 if dy > 0 else 0), .135, .016, .03, .06, 'rune', 0))
    box(C-.155, C-.155, 0, .31, .31, .07, '#e0dacf', .016); box(C-.147, C-.147, .065, .294, .294, .035, g, .01)
    box(C-.128, C-.128, .1, .256, .256, .28, '#fbf7ee', .02)
    for sx, sy in ((1, 1), (-1, 1), (1, -1)): cyl(C+sx*.122, C+sy*.122, .1, .024, .28, g, n=10)
    for f in (lambda u, z: (C+u, C+.134, z), lambda u, z: (C+.134, C-u, z)):   # Fehu, the rune of wealth
        for p, q in (((-.035, .15), (-.035, .345)), ((-.035, .268), (.055, .345)), ((-.035, .2), (.055, .277))): rod(f(*p), f(*q), .0125, 'rune', n=8, bevel=0)
    box(C-.16, C-.16, .375, .32, .32, .05, g, .015); box(C-.122, C-.122, .425, .244, .244, .035, '#fbf7ee', .012, .015)
    rod((C, C, .455), (C, C, .56), .1, g, .03, n=4, bevel=.006); ball(C, C, .578, .042, 'rune')
WALLS = [None, w1, w2, w3, w4, w5, w6]
@sprite('wall', s=.5, up=.64, levels=6, variants=16, side=.14, down=.06, shadow=False, tw=190)
def wall(l, m): contact(m, .145 if l > 2 else .115, .095 if l > 2 else .07); WALLS[l](m)

# ---------- ruins ----------
AGE = [None,                                                  # rubble, rubble 2, beam, roof bits, shield, glow, kind of standing stump
 dict(a='#a98f6d', b='#8d7352', beam='#5d4632', roof='hide', sh='hide', glow='fire', st='poles'),
 dict(a='#a5602c', b='#c07a3c', beam='#4a2e1e', roof='thatch', sh='red', glow='fire', st='logs'),
 dict(a='#b4b5ba', b='#8f939c', beam='#54331f', roof='red', sh='red', glow='fire', st='stone'),
 dict(a='#5d636f', b='#434853', beam='#38251c', roof='slate', sh='blue', glow='fire', st='stone'),
 dict(a='#86d6ff', b='#a3a7ad', beam='#4d4a50', roof='ice2', sh='blue', glow='rune', st='stone'),
 dict(a='#f6f1e6', b='#d9d3c8', beam='#5a3a26', roof='purple', sh='gold', glow='rune', st='stone')]
def scorch(s, a=.78):
    c = s/2; w = [(R.uniform(0, 6.3), R.uniform(.03, .07)) for _ in range(4)]
    def f(x, y):
        an = math.atan2(y-c, x-c); q = math.hypot(x-c, y-c)/(s*.5)+sum(k*math.sin(an*(i+2)+p) for i, (p, k) in enumerate(w)); return a*max(0, min(1, (1.0-q)*2.6))
    ink(s, f, '#2a1a10', 44)
def lump(x, y, z, q, c, flatten=.75):
    """One broken block, turned any old way, sitting on z."""
    with group() as g: box(x-q/2, y-q*.42, z, q, q*.84, q*flatten, c, q*.13, q*.05)
    spin(g.objs, x, y, R.uniform(0, 90)); xform(g.objs, tilt=R.uniform(-16, 16), tiltaxis=R.choice('xy'), about=(x, y, z+q*.2)); return g.objs
def heap(x, y, r, n, q, cs, h=.12):
    """A pile of broken blocks, higher in the middle."""
    for i in range(n): a, k = R.uniform(0, 6.3), math.sqrt(R.random()); lump(x+math.cos(a)*r*k, y+math.sin(a)*r*k, max(0, h*(1-k)-.02), q*R.uniform(.65, 1.15), R.choice(cs))
def coals(x, y, n, sp, c): 
    for i in range(n): ball(x+R.uniform(-sp, sp), y+R.uniform(-sp, sp), .02, R.uniform(.022, .036), mat(c, emit=1.6), 1.2, 1.2, .7)
def beam(p, q, r, c, glow=None):
    """A burnt timber; its high end is charred and still hot."""
    rod(p, q, r, c, r*.92, n=9, bevel=.006); d = [q[i]-p[i] for i in range(3)]; e = lambda t: tuple(p[i]+d[i]*t for i in range(3)); rod(e(.72), e(1.0), r*1.06, '#231b1a', r*.98, n=9, bevel=.006)
    if glow: rod(e(.985), e(1.03), r*.7, mat(glow, emit=1.3), r*.5, n=9, bevel=0)
def shard(x, y, z, w, d, c, rot, tilt):
    """A slab of fallen roof, still in its tiles."""
    with group() as g:
        box(x-w/2, y-d/2, z, w, d, .035, 'deep', .006); n = max(2, round(w/.13)); m = max(2, round(d/.13))
        for j in range(m):
            for i in range(n):
                if R.random() < .16 and (i in (0, n-1) or j in (0, m-1)): continue
                box(x-w/2+i*w/n+.004, y-d/2+j*d/m-.01, z+.03+.008*(j % 2), w/n-.008, d/m+.015, .035, c, .012)
    spin(g.objs, x, y, rot); xform(g.objs, tilt=tilt, about=(x, y+d/2, z))
def broken_shield(x, y, z, r, c, n=(.25, .5, .85)):
    shield(x, y, z, r, n, c, 'cream', 'steel')
def stump(x, y, L, h, along, A):
    """What still stands of a wall: broken top, tallest at the back corner. along 'x' or 'y'."""
    st = A['st']; t = .1
    if st == 'stone':
        rows = max(2, round(h/.13)); rh = h/rows
        for j in range(rows):
            LL = L*(1-j/rows*R.uniform(.72, .95)); n = max(1, round(LL/.2)); o = .5*(j % 2)
            for i in range(n):
                a0, a1 = max(0, (i-o)*LL/n), (i+1-o)*LL/n; w = a1-a0-.01; c = A['a'] if R.random() < .72 else A['b']
                box(x+a0, y, j*rh, w, t*1.3, rh-.008, c, .02) if along == 'x' else box(x, y+a0, j*rh, t*1.3, w, rh-.008, c, .02)
    else:
        n = max(2, round(L/.12))
        for i in range(n):
            k = (i+.5)*L/n; hh = h*max(.25, (1-.75*i/n))*R.uniform(.8, 1.1); px, py = (x+k, y+t/2) if along == 'x' else (x+t/2, y+k)
            q = (px+R.uniform(-.02, .02), py+R.uniform(-.02, .02), hh); rod((px, py, 0), q, .056, A['a'] if i % 2 else A['b'], .05, n=10, bevel=.006); rod((q[0], q[1], hh-.05), (q[0], q[1], hh+.03), .053, '#2b201c', .02, n=8, bevel=0)
def trophies(l, s, A):
    """The one grand thing left lying about, by age."""
    if l == 3: dragon(.74*s, .6*s, 0, .36+.05*s, 'plank', (.6, 1))
    if l == 4:
        for a in range(5): k = .3+.13*a; rod((s*k, s*.86, .03), (s*k+.02, s*.86-.02, .13+.03*(a % 2)), .025, 'steel', .004, n=8, bevel=0)
        dragon(.76*s, .58*s, 0, .36+.05*s, '#4c515c', (.6, 1), mane='blue')
    if l == 5:
        for x, y, r, h in ((.74, .6, .085, .4), (.84, .68, .06, .26), (.66, .7, .055, .22)): crystal(s*x, s*y, 0, r*(.7+s*.3), h, ice('#86d6ff'), 6, .35, x*9, (.04, .02))
    if l == 6:
        x, y = .72*s, .62*s; r = .085+.02*s
        cyl(x, y, 0, r*1.35, .06, 'gold'); cyl(x, y, .06, r, .26, '#fbf7ee', n=16); cyl(x, y, .3, r*1.12, .045, 'gold'); lump(x, y, .33, r*1.1, '#fbf7ee'); rod((x-.36*s, y+.26*s, r*.8), (x+.02, y+.3*s, r*.8), r*.85, '#fbf7ee', n=16); rod((x+.0, y+.3*s, r*.8), (x+.06, y+.305*s, r*.8), r*1.1, 'gold', n=16)
def ruin(s, l):
    A = AGE[l]; R.seed(l*31+int(s*10)); cs = [A['a'], A['a'], A['b']]; scorch(s)
    if s <= .5:
        heap(.24, .22, .12, 6, .1, cs, .08); beam((.12, .36, .03), (.34, .14, .24), .03, A['beam'], A['glow']); beam((.14, .16, .03), (.4, .3, .08), .026, A['beam']); coals(.3, .33, 3, .08, A['glow']); broken_shield(.34, .35, .05, .085, A['sh']); return
    m = .1*s; stump(m, m, s*.62, .2+.13*s, 'x', A); stump(m, m+.12, s*.54, .2+.13*s, 'y', A)
    heap(s*.36, s*.36, s*.2, round(8*s), .15, cs, .13); heap(s*.6, s*.4, s*.24, round(6*s), .12, cs, .05); heap(s*.38, s*.68, s*.2, round(5*s), .11, cs, .03)
    r = .035+.012*s
    beam((s*.2, s*.62, .03), (s*.42, s*.2, .3+.1*s), r, A['beam'], A['glow']); beam((s*.62, s*.5, .04), (s*.3, s*.3, .26+.1*s), r, A['beam'], A['glow']); beam((s*.18, s*.78, r), (s*.62, s*.72, r+.03), r*.95, A['beam'])
    if s > 1: beam((s*.52, s*.76, .04), (s*.62, s*.36, .24), r*.9, A['beam'], A['glow'])
    shard(s*.42, s*.55, .08, .3*s**.7, .28*s**.7, A['roof'], R.uniform(15, 35), 20)
    if s > 1: shard(s*.66, s*.26, .06, .34, .3, A['roof'], 60, 14)
    if s > 1.6: shard(s*.24, s*.8, .03, .34, .3, A['roof'], -20, 10)
    if l == 5: [ball(s*R.uniform(.15, .85), s*R.uniform(.2, .85), .0, R.uniform(.05, .1), 'snow', 1.3, 1.2, .45) for _ in range(round(6*s))]
    trophies(l, s, A); broken_shield(s*.5, s*.84, .07, .1+.03*s, A['sh'])
    if s > 1: broken_shield(s*.86, s*.46, .06, .12, 'cream', (.5, .3, .8))
    coals(s*.5, s*.6, round(7*s), s*.24, A['glow'])
for _n, _s in (('a', .5), ('b', 1), ('c', 1.5), ('d', 2)):
    sprite('ruin.'+_n, s=_s, up=.35+.22*_s, side=.2, down=.12, shadow=_s > .5, tw=190 if _s < 1 else TW)(lambda l, s=_s: ruin(s, l))
@sprite('ruin.wall', s=.5, up=.4, side=.14, down=.08, shadow=False, tw=190)
def ruin_wall(l):
    A = AGE[l]; R.seed(l*7); scorch(.5, .6); heap(C, C, .15, 7, .088, [A['a'], A['a'], A['b']], .06)
    if l == 1: [rod((x, y, .03), (x+dx, y+dy, .05), .036, '#b98d5c', n=10) or rod((x+dx, y+dy, .05), (x+dx*1.4, y+dy*1.4, .055), .036, '#f2d49a', .004, n=10, bevel=0) for x, y, dx, dy in ((.1, .3, .22, .05), (.34, .12, -.04, .22))]; cyl(.2, .2, 0, .07, .15, '#a87848', .066); cyl(.2, .2, .15, .05, .012, '#f2d49a')
    if l == 2: rod((.08, .36, .05), (.38, .3, .05), .05, '#b86e34'); disc((.385, .299, .05), (1, -.2, 0), .042, .012, '#f0c684'); cyl(.22, .2, 0, .1, .17, '#a5602c', .096); cyl(.22, .2, .165, .078, .012, '#f0c684'); cyl(.22, .2, .06, .108, .045, '#4b5262')
    if l == 3: box(.13, .13, 0, .2, .2, .14, '#9c9fa7', .02); lump(.33, .32, 0, .15, '#e3ded3', .4); box(.19, .335, .0, .1, .05, .07, '#b52a24', .01)
    if l == 4: box(.13, .13, 0, .2, .2, .15, '#434853', .02); box(.12, .12, .1, .22, .22, .04, '#a3b0c4', .01); rod((.22, .37, .05), (.42, .29, .06), .05, '#e6eef8', .004, n=8, bevel=0)
    if l == 5: crystal(.21, .21, 0, .1, .26, ice('#86d6ff'), 6, .2, .3, (.03, .02)); crystal(.36, .3, 0, .05, .15, ice('#c4efff'), 5, .4); [ball(x, y, 0, .055, 'snow', 1.2, 1.2, .55) for x, y in ((.12, .34), (.3, .38), (.38, .18))]
    if l == 6: box(.12, .12, 0, .22, .22, .05, 'gold', .01); box(.14, .14, .05, .18, .18, .13, '#fbf7ee', .02); lump(.34, .31, 0, .13, 'gold', .35); ball(.2, .38, .04, .04, 'rune')
    if l != 5: coals(.3, .3, 2, .1, 'ember' if l < 6 else 'rune')

# ---------- traps ----------
@sprite('mine', s=.5, up=.42, levels=1, side=.2, down=.12, shadow=False, tw=190)
def mine(l):                                                  # a clay pot of fire sunk in the dirt, fuse trailing
    ink(.5, lambda x, y: .75*max(0, min(1, (1-math.hypot(x-.25, y-.25)/.235)*3)), '#5a3a20')
    for i in range(9): a = i*.7+.2; ball(.25+.165*math.cos(a), .25+.165*math.sin(a), .0, .05*R.uniform(.8, 1.15), 'dirt', 1.2, 1.2, .7)
    cyl(.25, .25, -.02, .125, .075, '#c4552d', .15, n=24, bevel=.0); cyl(.25, .25, .055, .15, .075, '#c4552d', .1, n=24, bevel=.0); cyl(.25, .25, .045, .154, .022, '#ffc75a', .154, n=24, bevel=.004); cyl(.25, .25, .125, .112, .035, '#e07a45', n=24, bevel=.012); cyl(.25, .25, .15, .085, .014, mat('ember', emit=1.6), n=20)
    flame(.25, .25, .13, .11); ball(.25, .25, .16, .06, mat('#ffd34a', emit=1.8), 1, 1, .7)
    tube([(.36, .3, .15), (.42, .33, .13), (.43, .4, .03), (.34, .45, .015), (.24, .43, .015)], .013, 'cream'); ball(.23, .43, .02, .024, mat('#ffe07a', emit=2.2))
@sprite('spikes', s=.5, up=.3, levels=1, side=.16, down=.1, shadow=False, tw=190)
def spikes(l):                                                # sharpened stakes in a pit
    ink(.5, lambda x, y: .9*max(0, min(1, (1-max(abs(x-.25), abs(y-.25))/.225)*6)), '#2e1c10')
    for i in range(12): a = i/12*6.283; q = min(1/max(abs(math.cos(a)), .01), 1/max(abs(math.sin(a)), .01)); q = min(q, 1.25)*.2; ball(.25+q*math.cos(a), .25+q*math.sin(a), 0, .035*R.uniform(.85, 1.2), 'dirt', 1.2, 1.2, .7)
    for x, y, h in ((.15, .15, .2), (.27, .13, .23), (.37, .17, .19), (.13, .27, .22), (.25, .25, .27), (.37, .29, .22), (.17, .38, .19), (.29, .37, .23)):
        a = (x-.25)*.25; b = (y-.25)*.25; rod((x, y, 0), (x+a*.5, y+b*.5, h*.45), .034, '#a5703c', .032, n=10, bevel=0); rod((x+a*.5, y+b*.5, h*.44), (x+a, y+b, h), .033, '#f7dca6', .003, n=10, bevel=0)
@sprite('oil', s=.5, up=.16, levels=1, side=.16, down=.1, shadow=False, tw=190)
def oil(l):                                                   # a slick of black ice with a frosty rim
    def blob(k, z, th, c, w=0): n = 26; return poly([(.25+k*(1+.13*math.sin(3*a+.6)+.07*math.sin(5*a))*math.cos(a), .25+k*(1+.13*math.sin(3*a+.6)+.07*math.sin(5*a))*math.sin(a), z) for a in [6.2832*i/n for i in range(n)]], th, c, .006, 'z')
    ink(.5, lambda x, y: .3*max(0, min(1, (1-math.hypot(x-.25, y-.25)/.25)*4)), '#1a2a40')
    blob(.205, 0, .014, mat('#d8f3ff', rough=.4)); blob(.182, .008, .012, mat('#1f3f66', rough=.08, edge=0)); blob(.12, .012, .011, mat('#16304f', rough=.05, edge=0))
    for x0, y0, x1, y1, r in ((.14, .24, .26, .17, .008), (.2, .33, .36, .22, .011), (.27, .35, .35, .295, .007)): rod((x0, y0, .021), (x1, y1, .021), r, mat('#c9efff', emit=.5), r*.4, n=6, bevel=0)
    for x, y, r, h in ((.115, .3, .03, .11), (.14, .345, .022, .075), (.385, .17, .026, .09)): crystal(x, y, 0, r, h, ice('#9fe4ff', .3), 5, .5, x*20)

if __name__ == '__main__': main()
