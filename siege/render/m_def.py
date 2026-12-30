"""The eight defences, six levels each: bases, turning heads, the tower's front rail and Thor's Stone. See VIKING.md."""
from vk import *
C = .75                                                # middle of a 1.5 footprint
BZ = [0, .20, .25, .30, .35, .39, .43]                 # top of the turntable by level: heads stand here (22-vk-def.js knows these too)
TZ = [0, 1.15, 1.32, 1.5, 1.68, 1.86, 2.02]            # archer tower platform height
def F(f, s, z): return (C+f, C+s, z)                   # head space: forward, side, height
def pt(cx, cy, r, a, z=0): return (cx+r*math.cos(a), cy+r*math.sin(a), z)
def pbox(cx, cy, r, a, z, d, w, h, c, bevel=.02, taper=0):
    """Block on a ring: d deep (radial), w wide, centred at radius r and angle a."""
    ca, sa = math.cos(a), math.sin(a); v = []
    for zz, t in ((z, 0), (z+h, taper)):
        for p, q in ((-d/2+t, -w/2+t), (d/2-t, -w/2+t), (d/2-t, w/2-t), (-d/2+t, w/2-t)): v.append((cx+(r+p)*ca-q*sa, cy+(r+p)*sa+q*ca, zz))
    return mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, bevel)
def bar(p, q, w, h, c, bevel=.015, w2=None, h2=None):
    """Square beam between two points: w across, h deep."""
    P0, Q0 = Vector(p), Vector(q); d = (Q0-P0).normalized(); s = d.cross(Vector((0, 0, 1)))
    s = Vector((0, 1, 0)) if s.length < .01 else s.normalized(); u = s.cross(d); v = []
    for o, a, b in ((P0, w, h), (Q0, w2 or w, h2 or h)):
        for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): v.append(tuple(o+s*i*a/2+u*j*b/2))
    return mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, bevel)
def htube(pts, rad, c, res=4):
    """Pipe with its own thickness at every point."""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = res; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = 4; s.resolution_u = 8
    for i, p in enumerate(pts): s.points[i].co = (*G(*p), 1); s.points[i].radius = rad[i]
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c) if isinstance(c, str) else c); return o
def loft(secs, c, bevel=.03):
    """Solid through upright sections (f, half width, z low, z high[, side shift])."""
    v = []; f = []
    for q in secs: g, w, a, b = q[:4]; v += [F(g, -w, a), F(g, w, a), F(g, w*.8, b), F(g, -w*.8, b)]
    n = len(secs); f = [(0, 1, 2, 3), tuple(4*(n-1)+i for i in range(4))]
    for k in range(n-1): f += [(4*k+i, 4*k+(i+1) % 4, 4*k+4+(i+1) % 4, 4*k+4+i) for i in range(4)]
    return mesh(v, f, c, bevel)
def torus(p, normal, r, th, c, n=20):
    """Ring round a point facing `normal`: ropes, hoops, collars."""
    me = bpy.data.meshes.new('t'); nn = Vector(G(*normal)).normalized(); q = nn.to_track_quat('Z', 'Y').to_matrix(); m = 8; v = []; f = []
    for i in range(n):
        a = 2*math.pi*i/n
        for j in range(m): b = 2*math.pi*j/m; k = r+th*math.cos(b); v.append(G(*p)+q @ Vector((k*math.cos(a), k*math.sin(a), th*math.sin(b))))
    for i in range(n):
        for j in range(m): f.append((i*m+j, ((i+1) % n)*m+j, ((i+1) % n)*m+(j+1) % m, i*m+(j+1) % m))
    me.from_pydata(v, [], f); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return _add_(me, c)
from vk import _add as _add_
def crystal(x, y, z, r, h, c='ice', lean=(0, 0)): rod((x, y, z), (x+lean[0], y+lean[1], z+h*.68), r, c, r*.8, 6, .01); rod((x+lean[0], y+lean[1], z+h*.67), (x+lean[0]*1.45, y+lean[1]*1.45, z+h), r*.8, c, .004, 6, .006)

# ---------- the turning base every gun shares, one build per age ----------
def drum(l, r=.6, h=None, accent='red'):
    h = h or BZ[l]
    if l == 1:
        cyl(C, C, 0, r+.06, .035, 'dirt', r+.02, 24)
        for i in range(15): a = i*2*math.pi/15; cyl(*pt(C, C, r-.05, a)[:2], 0, .085, h-.035+R.uniform(-.03, .05), 'drift', .078, 10, .015)
        torus((C, C, h*.55), (0, 0, 1), r+.03, .022, 'rope', 28); cyl(C, C, 0, r-.1, h, 'dark')
    elif l == 2:
        cyl(C, C, 0, r+.07, .04, 'dirt', r+.03, 24)
        for i in range(18): a = i*2*math.pi/18; x, y, _ = pt(C, C, r-.03, a); cyl(x, y, 0, .1, h-.02, 'log', .1, 12, .015); cyl(x, y, h-.022, .08, .014, 'end', n=12)
        cyl(C, C, 0, r-.08, h, 'plank'); torus((C, C, h*.5), (0, 0, 1), r+.06, .024, 'rope', 28)
    else:
        c, m = {3: ('stone', 'stone2'), 4: ('stone2', 'black'), 5: ('stone', 'slate'), 6: ('marble', 'gold2')}[l]
        cyl(C, C, 0, r-.02, h-.02, m); n = 14 if l < 6 else 12
        for j in range(2):
            for i in range(n):
                a = (i+j*.5)*2*math.pi/n; hh = h/2; pbox(C, C, r-.03+(.05 if j == 0 else 0)+R.uniform(0, .012), a, j*hh, .13, 2*math.pi*r/n-.012, hh-.012, 'snow' if l == 5 and j == 1 and i % 3 == 0 else c, .025)
        cyl(C, C, 0, r-.07, h, {3: 'plank', 4: 'dark', 5: 'slate2', 6: 'purple'}[l])
        if l == 4:
            torus((C, C, h*.5), (0, 0, 1), r+.045, .028, 'iron', 28)
            for i in range(10): a = (i+.5)*2*math.pi/10; rod(pt(C, C, r+.02, a, h*.5), pt(C, C, r+.2, a, h*.62), .05, 'steel', .004, 8)
        if l == 5:
            for i in range(9): a = i*2*math.pi/9+.2; x, y, _ = pt(C, C, r-.01, a); ball(x, y, h, .12, 'snow', 1.1, 1.1, .45)
            for i in range(12): a = i*2*math.pi/12; x, y, _ = pt(C, C, r+.07, a); rod((x, y, h-.01), (x, y, h-.18), .028, 'ice', .003, 8, 0)
        if l == 6:
            torus((C, C, h), (0, 0, 1), r-.0, .042, 'gold', 32); torus((C, C, .03), (0, 0, 1), r+.08, .035, 'gold', 32)
            for i in range(12): a = (i+.5)*2*math.pi/12; ball(*pt(C, C, r+.035, a, h*.5), .04, mat('rune', emit=1.6))
    torus((C, C, h), (0, 0, 1), r*.66, .025, {1: 'rope', 2: 'dark', 3: accent, 4: 'iron', 5: 'steel', 6: 'gold'}[l], 28)
def corner(l, x, y, s=.1):
    """Age-coloured foot block at a corner of the plot."""
    if l >= 4: box(x-s, y-s, 0, 2*s, 2*s, .16, {4: 'stone2', 5: 'stone', 6: 'marble'}[l], .025); (rod((x, y, .15), (x, y, .42), .06, 'iron', .004) if l == 4 else crystal(x, y, .14, .06, .34) if l == 5 else (ball(x, y, .24, .09, 'gold')))

# ---------- Ballista ----------
@sprite('cannon', s=1.5, up=1.0)
def cannon(l):
    drum(l, .6, accent='red'); m = LV[l]
    # spare bolts at the left corner, seen under the bow
    if l == 1: rod((.12, 1.42, .05), (.5, 1.5, .05), .035, 'drift'); rod((.2, 1.5, .05), (.52, 1.38, .1), .035, 'drift')
    else:
        barrel(.16, 1.36, 0, .12, .24, {4: 'dark', 5: 'slate', 6: 'marble'}.get(l, 'wood'), 'gold' if l == 6 else 'iron')
        for i, (dx, dy) in enumerate(((-.05, 0), (.05, .03), (0, -.06))): rod((.16+dx, 1.36+dy, .1), (.16+dx*1.6, 1.36+dy*1.6, .44), .022, 'end' if l < 5 else 'steel'); rod((.16+dx*1.6, 1.36+dy*1.6, .42), (.16+dx*2, 1.36+dy*2, .56), .045, {2: 'stone', 3: 'iron', 4: 'steel', 5: 'ice', 6: 'rune'}[l], .003, 8)
    if l >= 3:
        for i, a in enumerate((.25, .785, 1.32)): n = (math.cos(a), math.sin(a), .05); shield(*pt(C, C, .66, a, BZ[l]*.55), .15, n, ['red', 'gold', 'red'][i] if l < 5 else ['blue', 'ice2', 'blue'][i] if l == 5 else 'purple', 'cream', 'gold' if l == 6 else 'steel')
    if l >= 4: corner(l, 1.36, .14)
@sprite('cannon.head', s=1.5, up=1.6, dirs=16, shadow=False, side=.12, down=0, tw=120)
def cannon_head(l):
    z = BZ[l]; y = z+.42; k = [0, .98, 1.08, 1.18, 1.25, 1.32, 1.38][l]; wood = {1: 'drift', 2: 'plank', 3: 'wood', 4: 'dark', 5: 'slate2', 6: 'marble'}[l]; m = {1: 'rope', 2: 'dark', 3: 'iron', 4: 'steel', 5: 'steel', 6: 'gold'}[l]
    bowc = {1: 'log', 2: 'wood', 3: 'red', 4: 'iron', 5: 'ice2', 6: 'gold'}[l]; T = -.04
    cyl(C, C, z, .24, .07, 'dark' if l < 6 else 'gold2', .2)
    for s in (-1, 1): bar(F(-.1, s*.17, z+.04), F(0, s*.1, y-.02), .1, .08, wood)
    bar(F(-.02, 0, z+.04), F(0, 0, y), .16, .16, wood)
    # stock
    bar(F(-.62*k, 0, y-.02), F(.52*k, 0, y+.02), .21, .18, wood, .025); 
    for s in (-1, 1): bar(F(-.45*k, s*.07, y+.075), F(.5*k, s*.07, y+.1), .045, .05, m if l > 2 else 'end')
    # bow arms, thick in the middle, tips swept back then flicking out
    def bow(f0, zz, sc, c, th):
        for s in (-1, 1):
            pts = [(f0, 0), (f0+.05, s*.22*sc), (f0-.06, s*.46*sc), (f0-.26, s*.62*sc), (f0-.24, s*.74*sc)]
            htube([F(a, b, zz+i*.012) for i, (a, b) in enumerate(pts)], [th*1.2, th*1.25, th*1.05, th*.8, th*.45], c); e = pts[-2]
            rod(F(e[0], e[1], zz+.04), F(-.34*k, 0, y+.13), .017, 'sail' if l < 6 else 'rune', n=8)
            if l >= 3: torus(F(f0+.03, s*.2*sc, zz+.01), (-.1, s, 0), th*1.05, .02, m, 14)
            if l >= 5: ball(*F(pts[-1][0], pts[-1][1], zz+.05), .06, 'gold' if l == 6 else 'ice')
    bow(.4*k, y+.08, k, bowc, .07+.006*l)
    if l >= 4: bow(.24*k, y-.1, k*.8, 'steel' if l < 6 else 'purple', .055)
    if l < 3: torus(F(.4*k, 0, y+.05), (1, 0, 0), .12, .03, 'rope', 14); torus(F(.33*k, 0, y+.05), (1, 0, 0), .12, .03, 'rope', 14)
    else: loft([(.33*k, .13, y-.05, y+.17), (.5*k, .11, y-.03, y+.16)], m, .02)
    # bolt(s)
    hc = {1: 'bone', 2: 'stone', 3: 'steel', 4: 'steel', 5: 'ice', 6: 'rune'}[l]; fc = {1: 'hide', 2: 'red', 3: 'cream', 4: 'blue', 5: 'snow', 6: 'purple'}[l]
    for s in ((0,) if l < 5 else (-.085, .085)):
        zz = y+.19; rod(F(-.36*k, s, zz), F(.62*k, s, zz+.02), .043, 'end' if l < 5 else 'steel' if l == 5 else 'gold'); rod(F(.56*k, s, zz+.02), F(.86*k, s, zz+.03), .105, hc, .004, 6 if l > 3 else 8)
        for a in (0, 2.1, 4.2): q = (math.cos(a+1.57), math.sin(a+1.57)); mesh([F(-.4*k, s+q[0]*.02, zz+q[1]*.02), F(-.18*k, s+q[0]*.02, zz+q[1]*.02), F(-.28*k, s+q[0]*.12, zz+q[1]*.12), F(-.46*k, s+q[0]*.12, zz+q[1]*.12), F(-.4*k, s+q[0]*.02+.018, zz+q[1]*.02+.01), F(-.18*k, s+q[0]*.02+.018, zz+q[1]*.02+.01), F(-.28*k, s+q[0]*.12+.018, zz+q[1]*.12+.01), F(-.46*k, s+q[0]*.12+.018, zz+q[1]*.12+.01)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], fc, .004)
    # winch wheels at the back
    if l >= 2:
        rod(F(-.5*k, -.24, y), F(-.5*k, .24, y), .035, m)
        for s in (-.24, .24):
            disc(F(-.5*k, s, y), (0, 1, 0), .17, .06, wood if l > 2 else 'dark'); ball(*F(-.5*k, s*1.12, y), .05, m)
            for a in range(4): q = a*math.pi/2+.4; rod(F(-.5*k, s, y), F(-.5*k+.21*math.cos(q), s, y+.21*math.sin(q)), .022, 'end' if l < 5 else m)
    if l >= 4:
        for s in (-1, 1): disc(F(.02, s*.12, y), (0, s, 0), .075, .05, m)
    if l == 5:
        for f in (-.3, 0): ball(*F(f, .1, y+.07), .07, 'snow', 1.2, .8, .5); ball(*F(f, -.1, y+.07), .07, 'snow', 1.2, .8, .5)
    if l == 6:
        with group() as g: dragon(C-.66*k, C, y+.02, .4, 'gold', (-1, 0), 'rune', 'purple')

# ---------- Stone Thrower ----------
@sprite('mortar', s=1.5, up=1.0)
def mortar(l):
    h = BZ[l]; m = LV[l]; a, b = .13, 1.24
    if l == 1:
        pad(1.5, 'dirt', .03, .05)
        for i in range(8): rod((a-.02+R.uniform(-.03, .03), .22+i*.15, h-.09), (a+b+R.uniform(-.03, .05), .22+i*.15, h-.09), .085, 'drift'); disc((a+b+.0, .22+i*.15, h-.09), (1, 0, 0), .07, .09, 'end')
        for x in (.35, 1.15): rod((x, .12, h+.0), (x, 1.4, h+.0), .03, 'rope')
    elif l == 2:
        pad(1.5, 'dirt', .03, .05); wall_logs(a+.04, a+.04, 0, b-.08, b-.08, h-.03, 'log', .062)
        for i in range(8): box(a+.02, a+.02+i*.15, h-.05, b-.04, .143, .05, 'plank', .012)
    else:
        c, mo = {3: ('stone', 'stone2'), 4: ('stone2', 'black'), 5: ('stone', 'slate'), 6: ('marble', 'gold2')}[l]
        wall_stone(a, a, 0, b, b, h-.02, c, .15, .25, mo); box(a+.05, a+.05, h-.05, b-.1, b-.1, .05, {3: 'plank', 4: 'dark', 5: 'slate2', 6: 'purple'}[l], .01)
        t = {3: 'stone', 4: 'iron', 5: 'snow', 6: 'gold'}[l]
        for x, y, w, d in ((a-.03, a+b-.08, b+.08, .12), (a+b-.08, a-.03, .12, b+.08), (a+.06, a-.03, b-.1, .1), (a-.03, a-.03, .1, b)): box(x, y, h-.05-(w < d)*.004, w, d, .085, t, .02)
        for x, y in ((a+b-.02, a+b-.02), (a, a+b-.02), (a+b-.02, a)):
            fr = x == y
            box(x-.1, y-.1, 0, .2, .2, h+.1, c, .03)
            if l == 4 and not fr: rod((x, y, h+.08), (x, y, h+.34), .065, 'steel', .004, 8)
            if l == 5 and not fr: ball(x, y, h+.11, .12, 'snow', 1, 1, .5); icicles((x-.08, y+.11, h+.05), (x+.1, y+.11, h+.05), 3, .14)
            if l == 6 and not fr: ball(x, y, h+.17, .1, 'gold')
        if l == 5: icicles((a+.1, a+b+.05, h-.04), (a+b-.1, a+b+.05, h-.04), 7, .15); icicles((a+b+.05, a+.1, h-.04), (a+b+.05, a+b-.1, h-.04), 7, .15)
        if l == 6:
            for i, u in enumerate((.42, .72, 1.02)): rune(u, a+b+.035, .12, .2, 'l', i); rune(a+b+.035, u, .12, .2, 'r', i+2)
        if l == 3: shield(.75, a+b+.05, h*.5, .15, (0, 1, 0), 'gold', 'red'); shield(a+b+.05, .75, h*.5, .15, (1, 0, 0), 'gold', 'red')
        if l == 4: [shield(u, a+b+.05, h*.5, .15, (0, 1, 0), 'blue', 'steel') or shield(a+b+.05, u, h*.5, .15, (1, 0, 0), 'blue', 'steel') for u in (.5, 1.0)]
    # spare shot: a pile on the ground, then one proudly on the front corner
    if l < 3: [ball(x, y, zz+.1, .12, 'rock', 1, .95, .92, 1) for x, y, zz in ((1.42, 1.42, 0), (1.2, 1.46, 0), (1.45, 1.18, 0), (1.35, 1.34, .16))[:2+2*(l > 1)]]
    else:
        q = (a+b-.02, a+b-.02, h+.2)
        if l == 3: ball(*q, .14, 'stone2', 1, .97, .95, 2)
        if l == 4: spiky(q, .12)
        if l == 5: ball(*q, .14, 'ice', 1, 1, 1, 1)
        if l == 6: ball(*q, .13, mat('rune', emit=.7)); torus(q, (.4, .3, 1), .135, .022, 'gold', 20); torus(q, (1, .2, 0), .135, .022, 'gold', 20)
def spiky(q, r):
    ball(*q, r, 'black')
    for d in ((1, 0, .2), (-1, 0, .2), (0, 1, .2), (0, -1, .2), (.6, .6, .8), (-.6, .6, .8), (.6, -.6, .8), (-.6, -.6, .8), (0, 0, 1.1)): n = Vector(d).normalized(); rod(tuple(Vector(q)+n*r*.7), tuple(Vector(q)+n*r*1.55), r*.3, 'steel', .004, 8)
@sprite('mortar.head', s=1.5, up=1.75, dirs=16, shadow=False, side=.16, down=0, tw=120)
def mortar_head(l):
    z = BZ[l]; k = [0, .84, .92, 1, 1.05, 1.1, 1.15][l]; wood = {1: 'drift', 2: 'plank', 3: 'wood', 4: 'dark', 5: 'slate2', 6: 'marble'}[l]; m = {1: 'rope', 2: 'dark', 3: 'iron', 4: 'steel', 5: 'steel', 6: 'gold'}[l]; H = z+.62*k; w = .27
    # sledge
    for s in (-w, w): bar(F(-.56*k, s, z+.09), F(.52*k, s, z+.09), .11, .13, wood, .02)
    for f in (-.46, .42): rod(F(f*k, -w-.09, z+.1), F(f*k, w+.09, z+.1), .05, 'end' if l < 4 else m)
    # A frames and the padded bar the arm slams into
    for s in (-w, w): bar(F(.42*k, s, z+.1), F(.14, s, H), .1, .1, wood); bar(F(-.2*k, s, z+.1), F(.12, s, H-.03), .09, .09, wood)
    rod(F(.13, -w-.12, H), F(.13, w+.12, H), .055, wood if l < 4 else m); rod(F(.13, -.17, H), F(.13, .17, H), .09, 'hide' if l < 3 else {3: 'red', 4: 'blue', 5: 'snow', 6: 'purple'}[l])
    # twisted rope skein
    rod(F(-.02, -w+.04, z+.18), F(-.02, w-.04, z+.18), .1, 'rope')
    for i in range(5): torus(F(-.02, -.17+i*.085, z+.18), (0, 1, .15), .1, .02, 'sail', 14)
    # arm and bucket, cocked back
    e = (-.56*k, z+.68*k); bar(F(.02, 0, z+.16), F(e[0]+.06, 0, e[1]-.08), .13, .11, wood if l < 6 else 'gold2', .02, .09, .09)
    for t in ((.35, .55) if l < 3 else (.3, .5, .7)): p = (.02+(e[0]-.02)*t, z+.16+(e[1]-z-.2)*t); torus(F(p[0], 0, p[1]), (e[0], 0, e[1]-z-.16), .085, .024, m, 14)
    r = .2*k+.02; cyl(*F(e[0], 0, e[1]-.07)[:2], e[1]-.1, r*.55, .15, {1: 'hide', 2: 'leather', 3: 'iron', 4: 'iron', 5: 'steel', 6: 'gold'}[l], r*1.02, 18); torus(F(e[0], 0, e[1]+.05), (0, 0, 1), r, .028, 'rope' if l == 1 else m, 20)
    if l < 4: ball(*F(e[0], 0, e[1]+.12), r*.92, 'rock' if l < 3 else 'stone', 1, .95, .95, 1 if l == 1 else 2)
    elif l == 4:
        q = F(e[0], 0, e[1]+.13); ball(*q, r*.88, 'black')
        for dx, dy, dz in ((1, 0, .2), (-1, 0, .2), (0, 1, .2), (0, -1, .2), (.6, .6, .8), (-.6, .6, .8), (.6, -.6, .8), (-.6, -.6, .8), (0, 0, 1.1)): n = Vector((dx, dy, dz)).normalized(); rod(tuple(Vector(q)+n*r*.7), tuple(Vector(q)+n*r*1.4), .05, 'steel', .004, 8)
    elif l == 5: ball(*F(e[0], 0, e[1]+.13), r*.95, 'ice', 1, 1, 1, 1); [crystal(*F(e[0]+a, b, e[1]+.2), .06, .24, 'ice', (a*.5, b*.5)) for a, b in ((.07, .05), (-.08, .04), (0, -.09))]
    else:
        ball(*F(e[0], 0, e[1]+.13), r*.95, mat('rune', emit=1.1), 1, 1, 1, 2); torus(F(e[0], 0, e[1]+.13), (.4, .3, 1), r*.98, .025, 'gold', 20); torus(F(e[0], 0, e[1]+.13), (1, .2, 0), r*.98, .025, 'gold', 20)
    # wheels from level 2, bigger with age
    if l >= 2:
        rr = .15+.012*l
        for f in (-.36, .32):
            for s in (-1, 1):
                q = F(f*k, s*(w+.13), z+rr*.95); disc(q, (0, 1, 0), rr, .07, {2: 'dark', 3: 'dark', 4: 'black', 5: 'slate', 6: 'gold'}[l], 18); disc(q, (0, 1, 0), rr*.74, .085, {2: 'end', 3: 'red', 4: 'blue', 5: 'snow', 6: 'purple'}[l], 18); disc(q, (0, 1, 0), rr*.3, .12, m if l > 2 else 'dark')
    if l == 5: [ball(*F(-.5*k+i*.2, s, z+.16), .07, 'snow', 1.3, .8, .5) for i in range(5) for s in (-w, w)]
    if l == 4: [rod(F(.5*k, s, z+.09), F(.76*k, s, z+.12), .07, 'steel', .004, 8) for s in (-w, w)]
    if l == 6: [dragon(C+.5*k, C+s, z+.06, .4, 'gold', (1, 0), 'rune', 'purple') for s in (-w, w)]

# ---------- Sky Harpoon ----------
def harpoon(p, q, r, shaft, head, sz, band=None):
    """Shaft from p to q with a big barbed head past q."""
    P0, Q0 = Vector(p), Vector(q); d = (Q0-P0).normalized(); rod(p, q, r, shaft); s = d.cross(Vector((0, 0, 1))); s = Vector((0, 1, 0)) if s.length < .02 else s.normalized(); u = s.cross(d)
    rod(tuple(Q0-d*.02), tuple(Q0+d*sz), sz*.3, head, .004, 8)
    for v, t in ((s, 1), (-s, 1), (u, .5), (-u, .5)): rod(tuple(Q0+d*sz*.55), tuple(Q0-d*sz*.35+v*sz*.55*t), sz*.17, head, .006, 7)
    if band: torus(tuple(Q0-d*.06), tuple(d), r*1.3, r*.55, band, 12)
@sprite('flak', s=1.5, up=1.1)
def flak(l):
    drum(l, .56, accent='green'); m = {1: 'bone', 2: 'stone', 3: 'steel', 4: 'steel', 5: 'ice', 6: 'gold'}[l]; h = [0, .62, .68, .74, .8, .86, .92][l]
    # harpoons stuck in the ground, and coiled line
    P0 = [(.12, 1.28), (.26, 1.42), (1.42, .2), (1.3, .08)][:1+(l > 1)+(l > 2)+(l > 3)]
    for i, (x, y) in enumerate(P0): harpoon((x, y, 0), (x+(.03 if i % 2 else -.03), y+.02, h*(1-.12*(i % 2))-.16), .026, 'drift' if l == 1 else 'end' if l < 4 else 'dark' if l == 4 else 'snow' if l == 5 else 'marble', m, .17)
    x, y = 1.36, 1.36
    for i in range(2+(l > 2)): torus((x, y, .035+i*.055), (0, 0, 1), .11-.012*i, .034, 'rope' if l < 6 else 'gold', 18)
    if l >= 4: [banner(.1, .5, 0, .85, .2, .36, 'green' if l == 4 else 'ice2' if l == 5 else 'purple', 'cream' if l < 6 else 'gold', 'dark' if l < 6 else 'gold', (0, 1))]
@sprite('flak.head', s=1.5, up=2.45, dirs=16, shadow=False, side=.0, down=0, tw=120)
def flak_head(l):
    z = BZ[l]; k = [0, 1.05, 1.15, 1.25, 1.32, 1.4, 1.48][l]; wood = {1: 'drift', 2: 'plank', 3: 'wood', 4: 'dark', 5: 'slate2', 6: 'marble'}[l]; m = {1: 'rope', 2: 'dark', 3: 'iron', 4: 'steel', 5: 'steel', 6: 'gold'}[l]; ac = {1: 'hide', 2: 'green', 3: 'green', 4: 'green', 5: 'ice2', 6: 'purple'}[l]
    cyl(C, C, z, .3, .07, 'dark' if l < 6 else 'gold2', .27); piv = z+.42
    for s in (-1, 1): loft_side(s*.37, z+.05, piv+.1, wood); disc(F(0, s*.43, piv), (0, 1, 0), .09, .06, m if l > 1 else 'end')
    rod(F(0, -.4, piv), F(0, .4, piv), .06, m if l > 1 else 'log')
    # tilted cradle, about 52 degrees up
    a = math.radians(56); dx, dz = math.cos(a), math.sin(a); L = lambda u, s, v: F(u*dx-v*dz, s, piv+u*dz+v*dx)
    S = (-.2, .2); rows = (0,) if l < 4 else (0, .22)
    for s in S:
        bar(L(-.36, s, -.02), L(.42*k, s, -.02), .17, .1, wood, .02)
        for q in (-1, 1): bar(L(-.34, s+q*.075, .06), L(.4*k, s+q*.075, .06), .035, .1, ac, .012)
        for v in rows:
            if v: bar(L(-.3, s, v-.03), L(.36*k, s, v-.03), .16, .06, wood, .015)
            harpoon(L(-.4, s, v+.07), L(.6*k-.1*(v > 0), s, v+.07), .05, {1: 'drift', 2: 'end', 3: 'end', 4: 'end', 5: 'snow', 6: 'marble'}[l], {1: 'bone', 2: 'stone', 3: 'steel', 4: 'steel', 5: 'ice', 6: 'gold'}[l], .29*k, 'red' if 1 < l < 5 else None)
    for u in ((-.2, .25) if l > 2 else (.1,)): bar(L(u*k, -.33, -.04), L(u*k, .33, -.04), .1, .1, m if l > 1 else 'log')
    # line drum behind
    rod(L(-.34, -.24, -.14), L(-.34, .24, -.14), .13, 'rope'); [disc(L(-.34, s, -.14), (0, 1, 0), .17, .04, m if l > 2 else 'dark') for s in (-.25, .25)]
    if l == 3 or l == 4: [shield(*F(0, s*.47, piv-.03), .17, (0, s, 0), 'green' if l == 3 else 'black', 'cream' if l == 3 else 'green', 'gold' if l == 3 else 'steel') for s in (-1, 1)]
    if l == 4: [rod(F(.02, s*.36, piv+.1), F(.02, s*.44, piv+.34), .06, 'steel', .004, 8) for s in (-1, 1)]
    if l == 5: [crystal(*F(0, s*.36, piv+.08), .07, .3, 'ice', (0, s*.06)) for s in (-1, 1)]; [ball(*F(-.12+.12*i, s*.35, piv+.12), .07, 'snow', 1.1, 1, .6) for i in range(3) for s in (-1, 1)]
    if l == 6:                                              # golden wings and rune lamps
        for s in (-1, 1):
            for i in range(4): t = math.radians(100+i*24); n = .62-.09*i; poly([F(.02, s*.46, piv), F(.02+n*.6*math.cos(t-.16), s*.46, piv+n*.6*math.sin(t-.16)), F(.02+n*math.cos(t), s*.46, piv+n*math.sin(t)), F(.02+n*.6*math.cos(t+.16), s*.46, piv+n*.6*math.sin(t+.16))], .05*s, 'gold' if i % 2 == 0 else 'marble', .012, 'y')
            ball(*F(0, s*.5, piv), .08, mat('rune', emit=1.5))
def loft_side(s, z0, z1, c):
    v = []
    for q in (s-.045, s+.045): v += [F(-.24, q, z0), F(.24, q, z0), F(.1, q, z1), F(-.1, q, z1)]
    return mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, .025)

# ---------- Frost Horn ----------
@sprite('hose', s=1.5, up=.9)
def hose(l):
    drum(l, .56, accent='ice2'); n = 3+l*2; s = .1+.03*l
    for i in range(n):                                       # ice creeping out of the ground, more each level
        a = .785+(i-(n-1)/2)*(4.4/n); rr = .7+R.uniform(-.02, .03); x, y, _ = pt(C, C, rr, a); crystal(x, y, 0, .045+.006*l, s*R.uniform(.8, 1.5)+.06, 'ice' if i % 2 else 'ice2', (math.cos(a)*.05, math.sin(a)*.05))
    if l > 1:
        for i in range(l+1): a = .2+i*1.2/l; x, y, _ = pt(C, C, .72, a+.1); ball(x, y, .02, .1, 'snow', 1.2, 1.2, .45)
def spiral(l):
    """Points and thickness of the horn: bell in front, then one big open curl up, over and back down, drifting sideways."""
    k = [0, .84, .92, 1, 1.05, 1.1, 1.15][l]; z = BZ[l]+.42*k; pts, rad = [], []
    for t, r in ((.70, .36), (.64, .30), (.52, .225), (.36, .185), (.16, .165)): pts.append((t*k, -.14*k, z+.03*(t-.2))); rad.append(r*k)
    R0 = .43; n = 15; cz = z+R0*k
    for i in range(1, n):
        a = -math.pi/2-i*(math.pi*2.55/n); q = R0*k*(1-.34*i/n); pts.append((-.08*k+q*math.cos(a), (-.14+.36*i/n)*k, cz+q*math.sin(a))); rad.append((.162-.125*i/n)*k)
    return pts, rad, k, z
@sprite('hose.head', s=1.5, up=2.12, dirs=16, shadow=False, side=.14, down=0, tw=120)
def hose_head(l):
    pts, rad, k, z = spiral(l); z0 = BZ[l]; horn = {1: 'hide', 2: '#d9b98a', 3: 'bone', 4: '#4b4a5c', 5: 'ice', 6: 'marble'}[l]; wood = {1: 'drift', 2: 'plank', 3: 'wood', 4: 'dark', 5: 'slate2', 6: 'gold2'}[l]; m = {1: 'rope', 2: 'dark', 3: 'red', 4: 'steel', 5: 'steel', 6: 'gold'}[l]
    cyl(C, C, z0, .28, .07, 'dark' if l < 6 else 'gold2', .24)
    for f in (-.16, .26): [bar(F(f*k, s*.24-.08, z0+.04), F(f*k, s*.17-.12*k, z+.04), .1, .09, wood) for s in (-1, 1)]; bar(F(f*k, -.3, z-.2*k), F(f*k, .14, z-.2*k), .1, .1, wood)
    htube([F(*p) for p in pts], rad, horn, 6)
    # bell mouth: rim, dark throat, cold light
    x, y0 = pts[0][:2]; torus(F(x, y0, z), (1, 0, 0), rad[0]*.98, .045, m, 26); disc(F(x+.012, y0, z), (1, 0, 0), rad[0]*.9, .02, {1: '#6b4a30', 2: '#8a5a35'}.get(l, '#1f3a66')); disc(F(x+.024, y0, z-.02), (1, 0, 0), rad[0]*.72, .02, '#1b4675' if l > 2 else '#4a3040'); disc(F(x+.034, y0, z-.035), (1, 0, 0), rad[0]*.5, .02, '#16355c' if l > 2 else '#33222e')
    for i in range(3+l): a = math.pi*(1.12+.76*i/(2+l)); rod(F(x+.03, y0+math.cos(a)*rad[0], z+math.sin(a)*rad[0]), F(x+.05, y0+math.cos(a)*rad[0], z+math.sin(a)*rad[0]-.09-.012*l-.04*(i % 2)), .03, 'ice', .003, 8, 0)
    # bands round the horn
    for i in ((3, 10) if l < 3 else (3, 6, 10, 14) if l < 5 else (3, 6, 8, 12, 15)):
        p, q = Vector(pts[i-1]), Vector(pts[min(i+1, len(pts)-1)]); d = q-p; torus(F(*pts[i]), tuple(d), rad[i]*1.02, .03*k, m, 20)
    e = pts[-1]; ball(*F(*e), .06*k, m if l > 1 else 'dark')
    if l == 3 or l == 4: [shield(*F(.3*k, (s*.2-.14)*k, z), .14, (0, s, 0), 'blue' if l == 4 else 'red', 'cream') for s in (-1, 1)]
    if l >= 4:                                               # crest of spikes round the curl
        for i in (7, 9, 11, 13): q = Vector(pts[i])-Vector((-.08*k, pts[i][1], z+.43*k)); q.normalize(); p = Vector(pts[i])+q*rad[i]*.8; rod(F(*p), F(*(p+q*(.2 if l > 4 else .17))), .055, {4: 'steel', 5: 'snow', 6: 'gold'}[l], .004, 8)
    if l == 5:
        for i in range(5): a = .5+i*.53; ball(*F(x-.02, y0+math.cos(a)*rad[0], z+math.sin(a)*rad[0]), .08, 'snow', .9, 1, .7)
    if l == 6:
        for i in range(10): a = 2*math.pi*i/10; ball(*F(x+.01, y0+math.cos(a)*rad[0]*.98, z+math.sin(a)*rad[0]*.98), .042, mat('rune', emit=1.6))
        for s in (-1, 1): disc(F(.3*k, (s*.19-.14)*k, z), (0, s, 0), .11, .04, 'purple'); ball(*F(.3*k, (s*.215-.14)*k, z), .05, mat('rune', emit=1.6))

# ---------- Dragon's Breath ----------
@sprite('gat', s=1.5, up=.9)
def gat(l):
    drum(l, .6, accent='ember'); h = BZ[l]; fc = 'fire' if l != 5 else 'rune'
    for a in ((.785,) if l == 1 else (.3, 1.27) if l < 4 else (.12, .785, 1.45)):          # hearth mouths glowing in the base
        pbox(C, C, .64, a, .0, .14, .3, h*.86, {1: 'stone2', 2: 'stone2', 3: 'stone2', 4: 'iron', 5: 'steel', 6: 'gold'}[l], .03); pbox(C, C, .715, a, .02, .03, .19, h*.6, mat(fc, emit=1.5), .03)
        for t in (-.05, .05): pbox(C, C, .735, a+t/.73, .015, .03, .026, h*.66, {1: 'dark', 2: 'dark', 3: 'iron', 4: 'black', 5: 'slate2', 6: 'gold2'}[l], .006)
    for i in range(2+l): a = .35+i*(4.6/(2+l))-1.1; x, y, _ = pt(C, C, .74, a); ball(x, y, .03, .05, 'black' if i % 2 else mat('ember' if l != 5 else 'rune', emit=1.2), 1, 1, .8, 1)
    for x, y in ((.1, 1.36), (1.4, .12))[:1+(l > 2)]: brazier(x, y, 0, .1+.008*l, 'dark' if l < 3 else 'iron' if l < 5 else 'steel' if l == 5 else 'gold', fc)
    if l in (3, 4): shield(*pt(C, C, .69, .785, h*.55), .15, (1, 1, .05), 'red' if l == 3 else 'black', 'gold' if l == 3 else 'ember') if l == 3 else None
@sprite('gat.head', s=1.5, up=2.02, dirs=16, shadow=False, side=.0, down=0, tw=120)
def gat_head(l):
    z = BZ[l]; k = [0, .84, .92, 1, 1.05, 1.1, 1.16][l]; q = z+.5*k; S = lambda f, s, u: F(f*k, s*k, z+u*k)
    c = {1: 'drift', 2: 'plank', 3: 'red', 4: '#3a3d4a', 5: 'ice2', 6: 'gold'}[l]; c2 = {1: 'hide', 2: 'end', 3: 'cream', 4: 'iron', 5: 'snow', 6: 'marble'}[l]; hn = {1: 'bone', 2: 'bone', 3: 'bone', 4: 'steel', 5: 'ice', 6: 'marble'}[l]; mane = {1: 'log', 2: 'red', 3: 'gold2', 4: 'ember', 5: 'snow', 6: 'purple'}[l]; fr = 'fire' if l != 5 else 'rune'
    cyl(C, C, z, .32*k, .08, 'dark' if l < 4 else 'iron' if l == 4 else 'steel' if l == 5 else 'gold2', .28*k); torus((C, C, z+.08), (0, 0, 1), .27*k, .035, {1: 'rope', 2: 'rope', 3: 'iron', 4: 'steel', 5: 'snow', 6: 'purple'}[l], 24)
    # neck, belly plates, skull
    htube([S(-.02, 0, .04), S(-.12, 0, .2), S(-.16, 0, .38), S(-.12, 0, .55), S(.0, 0, .64)], [x*k for x in (.25, .23, .21, .2, .19)], c, 5)
    for i, (f, u) in enumerate(((.17, .1), (.09, .2), (.05, .3))): bar(S(f, -.12, u), S(f, .12, u), .1, .09, c2, .02)
    def V(secs): return [(a*k, b*k, z+cc*k, d*k+z) for a, b, cc, d in secs]
    loft(V([(-.24, .15, .56, .78), (-.06, .235, .52, .9), (.14, .22, .54, .87), (.34, .15, .57, .76), (.62, .125, .58, .74), (.7, .09, .6, .7)]), c, .045)
    loft(V([(-.12, .17, .40, .53), (.1, .17, .33, .45), (.36, .12, .24, .34), (.6, .095, .19, .28), (.66, .06, .21, .27)]), c, .03)
    loft(V([(.0, .12, .42, .53), (.2, .12, .4, .5), (.34, .08, .34, .42)]), mat('ember' if l != 5 else 'blue', emit=1.2), .02)
    ball(*S(.2, 0, .49), .115*k, mat(fr, emit=2), 1.3, 1, .75); ball(*S(.3, 0, .47), .065*k, mat('#ffe58a' if l != 5 else '#e8fbff', emit=2.4), 1.2, 1, .8)
    for s in (-1, 1):
        ball(*S(.6, s*.085, .75), .055*k, c); ball(*S(.65, s*.09, .755), .028*k, 'black')                     # nostrils
        bar(S(-.02, s*.18, .9), S(.26, s*.15, .815), .09*k, .08*k, mane if l > 1 else 'dark', .02)          # brow
        ball(*S(.15, s*.175, .79), .062*k, mat('gold' if l < 5 else 'rune', emit=1.5)); ball(*S(.195, s*.195, .79), .028*k, 'black')
        htube([S(-.08, s*.15, .84), S(-.24, s*.24, .98), S(-.42, s*.3, 1.02), S(-.56, s*.31, 1.14+.03*l)], [x*k for x in (.085, .072, .05, .012)], hn)
        for i in range(4): f = .28+i*.11; rod(S(f, s*(.135-.012*i), .6), S(f+.01, s*(.13-.012*i), .6-(.13 if i in (0, 3) else .09)), .03*k, 'bone' if l != 4 else 'steel', .003, 7)
        for i in range(3): f = .34+i*.11; rod(S(f, s*(.1-.012*i), .33-.05*i), S(f+.01, s*(.1-.012*i), .43-.05*i), .025*k, 'bone' if l != 4 else 'steel', .003, 7)
        if l >= 2:                                                                                           # cheek fins
            for i in range(2+(l > 3)): bar(S(-.06, s*.18, .62-.07*i), S(-.32-.02*i, s*(.34+.02*i), .68-.15*i), .05*k, .1*k, mane, .015, .02, .03)
        if l >= 4: htube([S(-.16, s*.17, .66), S(-.3, s*.3, .7), S(-.44, s*.38, .82)], [.05*k, .04*k, .008], hn)
    for i in range(3+(l > 2)+(l > 4)):                                                                        # crest down the neck
        t = i/4; f, u = -.14-.2*t+.02*i*i*.4, .88-.2*i; rod(S(f+.05, 0, u-.03), S(f-.17, 0, u+.1), .075*k, mane, .004, 7)
    if l >= 3: torus(S(-.14, 0, .3), (.1, 0, 1), .23*k, .04*k, {3: 'gold', 4: 'steel', 5: 'steel', 6: 'purple'}[l], 22)
    if l == 6: [ball(*S(-.14+.24*math.cos(a), .24*math.sin(a), .31), .045, mat('rune', emit=1.6)) for a in (0, .8, 1.6, 2.4, 3.9, 4.7, 5.5)]; rod(S(.3, 0, .8), S(.26, 0, 1.0), .05, 'marble', .004, 8)
    if l == 5: [ball(*S(-.05+i*.13, 0, .9-.035*i), .075, 'snow', 1.2, 1.4, .5) for i in range(3)]; [rod(S(.3+i*.1, s*.09, .3-.04*i), S(.3+i*.1, s*.09, .15-.04*i), .025, 'ice', .003, 8, 0) for i in range(4) for s in (-1, 1)]

# ---------- Archer Tower ----------
PW = [0, .5, .52, .54, .56, .58, .6]                      # half width of the platform
def rail(l, front=True, back=True):
    """The parapet. The front half is also drawn over the archer's feet."""
    z = TZ[l]; w = PW[l]; a, b = C-w, C+w; c = {1: 'drift', 2: 'plank', 3: 'plank', 4: 'stone2', 5: 'stone', 6: 'marble'}[l]; t = {1: 'rope', 2: 'log', 3: 'red', 4: 'iron', 5: 'snow', 6: 'gold'}[l]; h = [0, .13, .15, .17, .17, .17, .17][l]
    def side(face):
        L = b-a
        if l <= 3:
            n = [0, 6, 7, 8][l]
            for i in range(n):
                u = a+L*(i+.5)/n; ww = L/n-.012; hh = h*(R.uniform(.7, 1.15) if l == 1 else 1)
                (box(u-ww/2, b-.05, z-.1, ww, .06, hh+.1, c, .014) if face == 'l' else box(b-.05, u-ww/2, z-.1, .06, ww, hh+.1, c, .014) if face == 'r' else box(u-ww/2, a-.01, z-.1, ww, .06, hh+.12, c, .014) if face == 'b' else box(a-.01, u-ww/2, z-.1, .06, ww, hh+.12, c, .014))
            p, q = {'l': ((a, b+.015, 0), (b, b+.015, 0)), 'r': ((b+.015, a, 0), (b+.015, b, 0)), 'b': ((a, a, .02), (b, a, .02)), 's': ((a, a, .02), (a, b, .02))}[face]
            rod((p[0], p[1], z+h*.6+p[2]), (q[0], q[1], z+h*.6+q[2]), .032, t)
        else:
            {'l': lambda: box(a, b-.09, z-.12, L, .11, h*.55+.12, c, .02), 'r': lambda: box(b-.09, a+.003, z-.123, .113, L-.006, h*.55+.12, c, .02), 'b': lambda: box(a, a-.02, z-.12, L, .11, h*.55+.12, c, .02), 's': lambda: box(a-.023, a+.003, z-.123, .113, L-.006, h*.55+.12, c, .02)}[face]()
            for i in range(3 if face in 'lr' else 4):
                u = a+L*(i+.5)/(3 if face in 'lr' else 4); x, y = {'l': (u, b-.035), 'r': (b-.035, u), 'b': (u, a+.035), 's': (a+.035, u)}[face]; ww = .17
                box(x-(ww/2 if face in 'lb' else .062), y-(ww/2 if face in 'rs' else .062), z+h*.5, ww if face in 'lb' else .124, ww if face in 'rs' else .124, h*.6, c, .025)
                if l == 5: ball(x, y, z+h*1.1, .085, 'snow', 1.05, 1.05, .5)
                if l == 4: rod((x, y, z+h*1.08), (x, y, z+h*1.08+.15), .042, 'steel', .004, 8)
                if l == 6: box(x-(ww/2+.01 if face in 'lb' else .07), y-(ww/2+.01 if face in 'rs' else .07), z+h*1.05, ww+.02 if face in 'lb' else .14, ww+.02 if face in 'rs' else .14, .04, 'gold', .012)
            if l == 5: icicles(*(((a, b+.03, z-.1), (b, b+.03, z-.1)) if face == 'l' else ((b+.03, a, z-.1), (b+.03, b, z-.1))), 8, .18) if face in 'lr' else None
            if l in (4, 6) and face in 'lr': (box(a-.01, b-.1, z-.13, L+.03, .13, .06, t, .015) if face == 'l' else box(b-.1, a-.013, z-.134, .134, L+.036, .066, t, .015))
    if back: side('b'); side('s')
    if front:
        side('l'); side('r')
        if l == 3: [shield(C+u, b+.045, z+.03, .13, (0, 1, 0), 'red', 'cream') or shield(b+.045, C+u, z+.03, .13, (1, 0, 0), 'red', 'cream') for u in (-.27, .27)]
def post(l, x, y, z0, z1, c, r=.05): rod((x, y, z0), (x, y, z1), r, c)
@sprite('tower', s=1.5, up=3.05)
def tower(l):
    z = TZ[l]; w = PW[l]; a, b = C-w, C+w
    if l == 1:                                                                      # crooked lookout on poles
        pad(1.5, 'dirt', .03, .12)
        for (x0, y0), (x1, y1) in (((.24, .24), (.36, .36)), ((1.26, .24), (1.14, .36)), ((.24, 1.26), (.36, 1.14)), ((1.28, 1.28), (1.14, 1.14))): rod((x0, y0, 0), (x1, y1, z-.04), .07, 'drift', .055); torus((x0*.4+x1*.6, y0*.4+y1*.6, z*.6), (0, 0, 1), .07, .022, 'rope', 12)
        for u, v in ((.12, .5), (.5, .86)):
            rod((.28, 1.24, z*u), (1.2, 1.2, z*v), .04, 'log'); rod((1.24, .28, z*u), (1.2, 1.2, z*v), .04, 'log')
        for i in range(6): box(a, a+i*w/3, z-.08, 2*w, w/3-.012, .08, 'drift', .012)
        for i in range(8): rod((1.4, .72, z*(i+.6)/8.6), (1.4-.02*i, .98, z*(i+.7)/8.6), .022, 'end')
        for y in (.72, .98): rod((1.46, y, 0), (1.28, y, z), .032, 'log')
        rail(1); post(1, a+.04, a+.04, z, z+.85, 'drift'); banner(a+.04, a+.04, z+.3, .75, .24, .34, 'hide', 'red', 'drift')
        rocks(1.35, 1.36, 4, .08, .08)
    elif l == 2:                                                                    # sound log tower with a ladder
        pad(1.5, 'dirt', .03, .08, 'log'); wall_logs(.36, .36, .02, .78, .78, z*.5, 'log', .075)
        for x, y in ((.36, .36), (1.14, .36), (.36, 1.14), (1.14, 1.14)): rod((x, y, z*.45), (x, y, z), .075, 'wood')
        for p, q in (((.36, 1.16), (1.14, 1.16)),): rod((p[0], p[1], z*.55), (q[0], q[1], z*.92), .045, 'plank'); rod((p[0], p[1], z*.92), (q[0], q[1], z*.55), .045, 'plank'); rod((1.16, p[0], z*.55), (1.16, q[0], z*.92), .045, 'plank'); rod((1.16, p[0], z*.92), (1.16, q[0], z*.55), .045, 'plank')
        box(.4, .4, z*.48, .7, .7, z*.46, 'deep', 0)
        box(a+.03, a+.03, z-.094, 2*w-.06, 2*w-.06, .09, 'plank'); rail(2); door(.75, 1.2, .04, .3, .44, 'l')
        for y in (.62, .88): rod((1.4, y, 0), (1.3, y, z+.1), .032, 'end')
        for i in range(8): q = (i+.7)/8.4; rod((1.4-.1*q, .62, z*q), (1.4-.1*q, .88, z*q), .024, 'end')
        for x, y in ((a+.05, a+.05), (b-.05, a+.05), (a+.05, b-.05)): post(2, x, y, z-.05, z+.34, 'wood', .055); ball(x, y, z+.36, .06, 'end')
        banner(a+.05, a+.05, z+.3, .72, .28, .4, 'red', 'cream')
    elif l == 3:                                                                    # stone foot, plank tower, shields
        pad(1.5, 'dirt', .03, .05, 'stone'); wall_stone(.27, .27, .03, .96, .96, .5, 'stone'); box(.23, .23, .5, 1.04, 1.04, .07, 'stone2'); wall_planks(.36, .36, .56, .78, .78, z-.66, 'plank', trim='dark')
        door(.75, 1.25, .04, .32, .46, 'l', metal='gold'); window(1.13, .75, .85, .16, .24, 'r'); window(.75, 1.13, .85, .16, .24, 'l')
        for u in (.42, 1.08): rod((u, 1.13, z-.4), (u, b, z-.08), .05, 'dark'); rod((1.13, u, z-.4), (b, u, z-.08), .05, 'dark')
        box(a+.01, a+.01, z-.1, 2*w-.02, 2*w-.02, .1, 'wood'); rail(3)
        for x, y in ((a+.04, a+.04), (b-.04, a+.04), (a+.04, b-.04)): post(3, x, y, z-.05, z+.4, 'dark', .06); rod((x, y, z+.38), (x, y, z+.54), .07, 'red', .004, 8)
        banner(a+.04, a+.04, z+.4, .72, .32, .44, 'red', 'gold'); torch(1.38, 1.36, 0, .5)
    elif l == 4:                                                                    # dark keep, iron and spikes
        pad(1.5, 'stone2', .04, .04); wall_stone(.2, .2, .03, 1.1, 1.1, .34, 'stone2', mortar='black'); wall_stone(.29, .29, .36, .92, .92, z-.5, 'stone2', .14, .24, 'black')
        for zz in (.38, z*.62): box(.265, .265, zz, .97, .97, .07, 'iron', .012)
        for x, y in ((1.21, 1.21), (.29, 1.21), (1.21, .29)): box(x-.06, y-.06, .3, .12, .12, z-.42, 'dark', .015)
        door(.75, 1.29, .04, .34, .5, 'l', 'deep', 'iron', 'steel'); [window(.75, 1.2, zz, .15, .22, 'l', 'iron') or window(1.2, .75, zz, .15, .22, 'r', 'iron') for zz in (z*.71,)]
        for u, f in ((.75, 'l'), (.75, 'r')): (box(.6, 1.22, .53, .3, .03, .0, 'blue') if 0 else None)
        poly([(1.235, .6, 1.02), (1.235, .9, 1.02), (1.235, .9, .56), (1.235, .75, .46), (1.235, .6, .56)], .025, 'blue', .006); disc((1.27, .75, .8), (1, 0, 0), .08, .012, 'steel')
        box(a, a, z-.14, 2*w, 2*w, .14, 'dark'); [rod((u, 1.2, z-.36), (u, b, z-.1), .055, 'iron') or rod((1.2, u, z-.36), (b, u, z-.1), .055, 'iron') for u in (.36, 1.14)]
        rail(4); [post(4, x, y, z-.08, z+.42, 'iron', .065) or rod((x, y, z+.4), (x, y, z+.66), .075, 'steel', .004, 8) for x, y in ((a+.03, a+.03), (b-.03, a+.03), (a+.03, b-.03))]
        banner(a+.03, a+.03, z+.42, .74, .34, .46, 'blue', 'steel', 'iron'); [rod((.2+i*.22, 1.36, .02), (.2+i*.22, 1.48, .26), .035, 'steel', .003, 8) for i in (0, 1, 4, 5)]
    elif l == 5:                                                                    # round frost tower
        pad(1.5, 'snow', .04, .04); r = .47; n = 13
        cyl(C, C, 0, .6, .22, 'stone', .55, 24); cyl(C, C, .1, r-.05, z-.15, 'slate'); rows = 9; hh = (z-.35)/rows
        for j in range(rows):
            for i in range(n): aa = (i+j*.5)*2*math.pi/n; pbox(C, C, r-.05+R.uniform(0, .015), aa, .2+j*hh, .12, 2*math.pi*r/n-.012, hh-.012, 'stone' if R.random() < .8 else 'steel', .025)
        torus((C, C, .24), (0, 0, 1), .53, .05, 'snow', 28); torus((C, C, z*.6), (0, 0, 1), r+.02, .05, 'ice2', 28)
        for aa in (.35, 1.22): x, y, _ = pt(C, C, r+.0, aa); n2 = (math.cos(aa), math.sin(aa)); disc((x, y, z*.76), (*n2, 0), .1, .06, 'slate2'); disc((x+n2[0]*.03, y+n2[1]*.03, z*.76), (*n2, 0), .07, .03, mat('rune', emit=1.8))
        with group() as g: door(C, C+.53, .1, .34, .5, 'l', 'slate2', 'steel', 'steel')
        spin(g.objs, C, C, -45)
        cyl(C, C, z-.34, r, .24, 'stone', w*1.05, 24); box(a, a, z-.12, 2*w, 2*w, .12, 'slate2'); rail(5)
        for x, y in ((a+.03, a+.03), (b-.03, a+.03), (a+.03, b-.03)): crystal(x, y, z, .09, .62 if x+y < 1 else .5, 'ice')
        banner(a+.12, a+.12, z+.1, .85, .32, .46, 'ice2', 'snow', 'steel'); [crystal(x, y, 0, .06, h, 'ice2') for x, y, h in ((.16, 1.3, .36), (.3, 1.42, .22), (1.38, .2, .34), (1.36, 1.36, .2))]
    else:                                                                           # white and gold, dragons on the corners
        pad(1.5, 'marble', .05, .03, 'gold'); wall_stone(.18, .18, .05, 1.14, 1.14, .3, 'marble', .15, .3, 'gold2'); box(.15, .15, .34, 1.2, 1.2, .06, 'gold', .015); wall_stone(.29, .29, .4, .92, .92, z-.56, 'marble', .2, .34, 'cream')
        for x, y in ((1.21, 1.21), (.29, 1.21), (1.21, .29)): cyl(x, y, .4, .085, z-.6, 'marble', n=16); [cyl(x, y, zz, .11, .07, 'gold', n=16) for zz in (.4, z*.62, z-.24)]
        box(.27, .27, z*.62, .96, .96, .05, 'gold', .012); door(.75, 1.31, .06, .36, .52, 'l', 'purple', 'gold', 'gold')
        rune(.75, 1.235, z*.69, .34, 'l', 1); rune(1.235, .75, z*.69, .34, 'r', 3)
        poly([(1.235, .57, 1.2), (1.235, .93, 1.2), (1.235, .93, .62), (1.235, .75, .48), (1.235, .57, .62)], .025, 'purple', .006); disc((1.27, .75, .92), (1, 0, 0), .11, .015, 'gold')
        box(a-.0, a-.0, z-.15, 2*w, 2*w, .15, 'purple'); [box(x, y, z-.24, ww, d, .1, 'gold', .02) for x, y, ww, d in ((.2, .2, 1.1, 1.1),)]; rail(6)
        dragon(b-.03, a+.03, z+.02, .52, 'gold', (1, -.2), 'rune', 'purple'); dragon(a+.03, b-.03, z+.02, .52, 'gold', (-.2, 1), 'rune', 'purple')
        cyl(a+.06, a+.06, z, .08, .5, 'marble'); banner(a+.06, a+.06, z+.1, .82, .36, .5, 'purple', 'gold', 'gold')
@sprite('tower.rail', s=1.5, up=2.6, shadow=False)
def tower_rail(l): rail(l, True, False)

# ---------- Wolf Den ----------
def wolfhead(x, y, z, s, c, c2, eye='gold', open_=True, ear=None):
    """Big carved wolf head looking along +y."""
    ball(x, y, z, .5*s, c, 1.05, .9, .88); P1 = lambda a, b, u: (x+a*s, y+b*s, z+u*s)
    for q in (-1, 1): ball(*P1(q*.36, .02, -.18), .3*s, c2, .9, .9, 1.0, 2); rod(P1(q*.42, .0, -.2), P1(q*.66, -.02, -.42), .16*s, c2, .01, 7)
    rod(P1(0, .3, -.03), P1(0, .86, -.1), .25*s, c, .17*s, 14, .03); rod(P1(0, .3, -.2), P1(0, .72, -.34 if open_ else -.24), .15*s, c2, .1*s, 12, .02); ball(*P1(0, .88, -.04), .095*s, 'black')
    for q in (-1, 1):
        rod(P1(q*.3, -.06, .3), P1(q*.42, -.1, .86), .2*s, ear or c, .01, 5, .012); rod(P1(q*.3, .02, .34), P1(q*.4, -.02, .7), .11*s, 'dark' if c != 'gold' else 'purple', .01, 5, .004)
        ball(*P1(q*.22, .4, .16), .085*s, mat(eye, emit=1.6)); bar(P1(q*.1, .44, .2), P1(q*.36, .34, .36), .08*s, .08*s, c2 if c2 != c else 'dark', .01)
        rod(P1(q*.1, .76, -.16), P1(q*.1, .78, -.4), .045*s, 'bone', .004, 7)
def bone(x, y, z, L, a, c='bone', r=.024):
    dx, dy = math.cos(a)*L/2, math.sin(a)*L/2; rod((x-dx, y-dy, z), (x+dx, y+dy, z), r, c)
    for s in (-1, 1): [ball(x+s*dx-t*dy/L*.06, y+s*dy+t*dx/L*.06, z, r*1.35, c) for t in (-1, 1)]
@sprite('kennel', s=1, up=1.42, side=.25)
def kennel(l):
    c = .5; m = LV[l]
    base = {1: 'dirt', 2: 'dirt', 3: 'dirt', 4: 'stone2', 5: 'snow', 6: 'marble'}[l]; cyl(c, c, 0, .53, .035, base, .5, 24)
    with group() as g:
        def mouth(y, w, h, frame, th=.06):
            n = 9; pts = [(math.cos(math.pi*i/n)*w/2, h*.5+math.sin(math.pi*i/n)*h*.5) for i in range(n+1)]; pts = [(w/2, 0)]+pts+[(-w/2, 0)]
            poly([(c+u, y, .03+v) for u, v in pts], th, 'black', .004, 'y'); fr = [(u*1.12, v*1.08) for u, v in pts]
            htube([(c+u, y+th*.6, .03+v) for u, v in fr], [.05]*len(fr), frame)
            for s in (-.05, .05): ball(c+s, y+th+.005, .03+h*.52, .02, mat('gold', emit=2.5))
        if l == 1:                                          # burrow under roots and a hide
            ball(c, c-.08, .02, .42, 'dirt', 1.05, .95, .95); mouth(c+.26, .34, .32, 'log')
            for a0 in (-.34, -.12, .14, .36): rod((c+a0, c+.34, .02), (c+a0*.3, c-.05, .56), .04, 'drift', .03)
            loft2 = [(c-.33, c-.05, .4), (c+.33, c-.05, .4), (c+.25, c+.2, .42), (c, c+.26, .43), (c-.25, c+.2, .42)]
            ball(c, c-.02, .36, .28, 'hide', 1.15, 1.05, .5); tuft(c-.4, c+.2); tuft(c+.38, c-.1, s=.1); wolfhead(c, c+.2, .57, .28, 'bone', 'bone', 'black', False)
        elif l == 2:                                        # log den, thatch
            wall_logs(c-.34, c-.36, .03, .68, .66, .36, 'log', .055); mouth(c+.3, .32, .32, 'end'); gable(c-.34, c-.36, .39, .68, .66, .32, 'thatch', .09, 'y', style='thatch', wallc='wood'); wolfhead(c, c+.35, .62, .3, 'wood', 'end')
        elif l == 3:                                        # stone cave, red shingles
            wall_stone(c-.37, c-.38, .03, .74, .7, .4, 'stone', .11, .2); mouth(c+.32, .34, .36, 'dark'); gable(c-.37, c-.38, .43, .74, .7, .38, 'red', .1, 'y', wallc='plank'); wolfhead(c, c+.38, .7, .38, 'plank', 'cream'); [shield(c+s*.3, c+.36, .27, .1, (0, 1, 0), 'red', 'cream') for s in (-1, 1)]
        elif l == 4:                                        # iron-toothed gate, slate roof
            wall_stone(c-.4, c-.4, .03, .8, .74, .46, 'stone2', .12, .22, 'black'); mouth(c+.34, .38, .42, 'iron'); [rod((c+u, c+.44, .47), (c+u, c+.44, .3), .035, 'steel', .003, 7) for u in (-.12, -.04, .04, .12)]
            gable(c-.4, c-.4, .49, .8, .74, .42, 'slate', .1, 'y', wallc='dark', ridge='iron'); wolfhead(c, c+.42, .78, .46, 'iron', 'steel', 'ember'); [rod((c, c-.36+i*.2, .9), (c, c-.36+i*.2, 1.1), .04, 'steel', .004, 8) for i in range(3)]; [rod((c+s*.4, c+.34, .03), (c+s*.4, c+.34, .72), .055, 'dark') or rod((c+s*.4, c+.34, .7), (c+s*.4, c+.34, .88), .06, 'steel', .004, 8) for s in (-1, 1)]
        elif l == 5:                                        # ice cave
            ball(c, c-.06, .06, .5, 'stone', 1, .9, 1.05, 2); mouth(c+.36, .38, .42, 'ice')
            ball(c, c-.12, .4, .37, 'snow', 1.12, 1, .55); [crystal(c+x, c+y, .1, .1, h, 'ice' if i % 2 else 'ice2', (x*.25, y*.15)) for i, (x, y, h) in enumerate(((-.4, .05, .72), (.4, .05, .72), (-.26, -.18, 1.0), (.27, -.18, 1.0), (0, -.26, 1.22)))]
            wolfhead(c, c+.36, .72, .5, 'snow', 'ice2', 'rune'); icicles((c-.2, c+.46, .5), (c+.2, c+.46, .5), 5, .16)
        else:                                               # white shrine, golden wolf
            wall_stone(c-.4, c-.42, .03, .8, .76, .5, 'marble', .16, .27, 'gold2'); mouth(c+.34, .4, .46, 'gold'); box(c-.45, c-.45, .53, .9, .84, .06, 'gold', .015); gable(c-.4, c-.42, .59, .8, .76, .44, 'purple', .09, 'y', wallc='marble', ridge='gold', curve=.08); wolfhead(c, c+.44, .88, .56, 'gold', 'marble', 'rune')
            for s in (-1, 1): cyl(c+s*.4, c+.38, .03, .07, .5, 'marble'); cyl(c+s*.4, c+.38, .03, .095, .06, 'gold'); ball(c+s*.4, c+.38, .66, .075, mat('rune', emit=1.3))
    spin(g.objs, c, c, -45)
    for i in range(min(4, 1+l//2)): x, y, a = ((.9, .98, .4), (.3, 1.02, -.5), (1.02, .55, 1.4), (.6, 1.08, .1))[i]; bone(x, y, .06, .18, a, 'gold' if l == 6 and i == 0 else 'bone')

# ---------- Thor's Stone: the innocent mound, and what comes out of it ----------
MZ = [0, .2, .23, .26, .29, .31, .33]                     # mound tops
def flower(x, y, z, c, s=.035):
    rod((x, y, z-.03), (x, y, z+.06), .012, 'turf2', n=6)
    for i in range(5): a = i*1.257; ball(x+math.cos(a)*s*.8, y+math.sin(a)*s*.8, z+.07, s*.6, c, 1, 1, .7, 1)
    ball(x, y, z+.08, s*.55, 'gold2', n=1)
@sprite('coil', s=1, up=.82, side=.2)
def coil(l):
    c = .5; h = MZ[l]; r = .36+.018*l; g1, g2 = ('turf', 'turf2') if l != 5 else ('snow', 'ice')
    ball(c, c, 0, r, g1, 1, 1, h/r); [ball(*pt(c, c, r*.78, a, .0), r*.42, g2 if i % 2 else g1, 1, 1, .5) for i, a in enumerate((.2, 1.1, 2.1, 3.2, 4.2, 5.3))]
    if l != 5: [tuft(*pt(c, c, r*R.uniform(.55, .95), a)[:2], h*.5, .1, 'grass') for a in (.1, .9, 1.6, 2.6, 5.6)]
    def onm(a, q): return (c+r*q*math.cos(a), c+r*q*math.sin(a), h*math.sqrt(max(0, 1-q*q)))
    if l == 1: ball(*onm(.8, .8), .09, 'rock', 1.1, 1, .8, 1); ball(*onm(1.7, 1.05), .06, 'rock', 1, 1, .8, 1)
    if l == 2: [flower(*onm(a, q), k) for a, q, k in ((.3, .6, 'cream'), (1.0, .8, 'red'), (1.5, .5, 'cream'), (5.8, .7, 'red'))]; ball(*onm(.75, 1.05), .08, 'rock', 1.2, 1, .8, 1)
    if l >= 3 and l != 5 or l == 5:                          # a ring of stones from level 3
        n = 9; cc = {3: 'stone', 4: 'stone2', 5: 'stone', 6: 'marble'}[l]
        for i in range(n): a = i*2*math.pi/n+.2; x, y, _ = pt(c, c, r+.05, a); pbox(c, c, r+.05, a, 0, .11, .17, {3: .11, 4: .2, 5: .17, 6: .2}[l]*R.uniform(.85, 1.15), cc, .03, .02); (ball(x, y, .18, .07, 'snow', 1, 1, .5) if l == 5 else ball(x, y, .23, .035, 'gold') if l == 6 else None)
    if l == 3: [flower(*onm(a, q), k) for a, q, k in ((.4, .55, 'cream'), (1.1, .6, 'blue'), (5.9, .5, 'blue'))]; [cyl(*onm(a, .45)[:2], h*.8, .02, .1, 'cream') or ball(*onm(a, .45)[:2], h*.8+.1, .055, 'red', 1, 1, .7) for a in (1.7, 2.2)]
    if l == 4: rod((c-.04, c+.04, h-.04), (c-.04, c+.04, h+.17), .12, 'log', .1); cyl(c-.04, c+.04, h+.165, .085, .015, 'end'); rod((c-.02, c+.04, h+.05), (c+.17, c+.1, h+.2), .035, 'log', .02); [cyl(c+x, c+y, h-.05, .02, .11, 'cream') or ball(c+x, c+y, h+.06, .05, 'red', 1, 1, .7) for x, y in ((.2, .02), (.1, .18))]
    if l == 5: rod((c, c, h-.05), (c, c, h+.15), .025, 'dark'); [rod((c, c, h+.06+i*.11), (c, c, h+.24+i*.12), .13-.03*i, 'pine', .02, 9) for i in range(3)]; ball(c, c, h+.43, .05, 'snow'); [flower(*onm(a, .65), 'ice2') for a in (.4, 1.2)]
    if l == 6: [flower(*onm(a, q), 'gold', .045) for a, q in ((.2, .6), (.8, .72), (1.4, .6), (2.0, .7), (5.7, .65))]; [flower(*onm(a, .3), 'purple', .045) for a in (.6, 1.9, 5)]; rune(c, c+r+.12, .04, .12, 'l', 1)
@sprite('coil.up', s=1, up=1.85, side=.3, shadow=False)
def coil_up(l):
    c = .5; z = MZ[l]-.06; H = [0, .62, .72, .8, .9, 1.0, 1.08][l]; w = .15+.012*l; st = {1: 'rock', 2: 'rock', 3: 'stone', 4: '#4c5160', 5: 'ice2', 6: 'marble'}[l]; glow = mat('rune', emit=1.8)
    for i in range(9): a = i*.7; ball(*pt(c, c, .22+.02*(i % 2), a, z+.02), .075, 'dirt' if l != 5 else 'snow', 1.1, 1.1, .8, 1)
    # the stone: a tapering slab whose two flat faces look left and right
    secs = [(1.12, 0), (1., .3), (.92, .75), (.7, .93), (.3, 1.)]; v = []; f = []
    for k, u in secs: v += [(c-w*k, c-w*k, z+H*u), (c+w*k, c-w*k, z+H*u), (c+w*k, c+w*k, z+H*u), (c-w*k, c+w*k, z+H*u)]
    n = len(secs); f = [(0, 1, 2, 3), tuple(4*(n-1)+i for i in range(4))]
    for q in range(n-1): f += [(4*q+i, 4*q+(i+1) % 4, 4*q+4+(i+1) % 4, 4*q+4+i) for i in range(4)]
    mesh(v, f, st, .035)
    for i in range(2): zz = z+H*(.2+i*.36); s = min(w*1.25, H*.27); rune(c, c+w*1.0, zz, s, 'l', i+l); rune(c+w*1.0, c, zz, s, 'r', i+l+2)
    if l == 2: torus((c, c, z+H*.2), (0, 0, 1), w*1.45, .035, 'rope', 18)
    if l >= 3: box(c-w*1.2, c-w*1.2, z+H*.05, w*2.4, w*2.4, .07, {3: 'iron', 4: 'iron', 5: 'snow', 6: 'gold'}[l], .015)
    if l >= 4: [((crystal(*pt(c, c, .27, a, z), .07, H*.55, 'ice', (math.cos(a)*.08, math.sin(a)*.08))) if l == 5 else pbox(c, c, .3, a, z-.02, .1, .15, H*(.42 if l == 4 else .5), st, .025, .02)) for a in (0, 1.57, 3.14, 4.71)]
    # thunder hammer on top from level 3
    t = z+H
    if l >= 3:
        k = [0, 0, 0, .8, 1., 1.05, 1.25][l]; hc = {3: 'iron', 4: 'steel', 5: 'steel', 6: 'gold'}[l]
        with group() as g:
            rod((c, c, t-.05), (c, c, t+.2*k), .035*k, 'leather'); box(c-.22*k, c-.095*k, t+.12*k, .44*k, .19*k, .2*k, hc, .03)
            for s in (-1, 1): box(c+s*.17*k-.035*k, c-.11*k, t+.105*k, .07*k, .22*k, .23*k, 'dark' if l < 6 else 'marble', .015)
            ball(c, c+.1*k, t+.22*k, .05*k, glow)
        spin(g.objs, c, c, -45)
    else: ball(c, c, t+.02, .07, glow)
if __name__ == '__main__': main()
