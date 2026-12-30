"""The land round the village: trees, rocks, cliffs, mountains, falls, ships, jetty and small things. Drawn by src/22-land.js.
Level = look: 1 green, 2 deep forest, 3 autumn, 4 snow, 5 golden highland. Ships and jetties: level = how grand."""
from vk import *
SQ = math.sqrt
PINE = {1: ('#237a45', '#349648', '#58b552'), 2: ('#1d6a45', '#2a7f4c', '#3f9a55'), 3: ('#b8621f', '#d98427', '#f0ab35'), 4: ('#2c7a66', '#3a8f76', '#4aa287'), 5: ('#c98f1c', '#e6b32e', '#ffd65a')}
LEAF = {1: ('#3f9a3a', '#5cb845', '#86d052'), 3: ('#c4411f', '#e36b22', '#f79a33'), 5: ('#dd9d1d', '#f3bf33', '#ffe071')}
ROCK = {1: ('#8d95a0', '#6fae3a'), 2: ('#7a8a8c', '#4f8a2d'), 3: ('#a08272', '#e6a92f'), 4: ('#8fa3b8', 'snow'), 5: ('#d9cfb8', '#f0c043')}
TRUNK = {1: '#7a4a2a', 2: '#5e3a26', 3: '#6e4430', 4: '#6a4a38', 5: '#f0e6d2'}

# ---------- helpers ----------
def tier(x, y, z, r, h, c, n=9, wob=.12, ph=None):
    """One skirt of a pine: a cone with a chunky scalloped hem."""
    ph = R.uniform(0, 6.3) if ph is None else ph; m = n*2; v = [(x, y, z+.03)]; f = []
    ring = lambda rr, zz, w: [(x+rr*(1-w*(i % 2))*math.cos(ph+2*math.pi*i/m), y+rr*(1-w*(i % 2))*math.sin(ph+2*math.pi*i/m), z+zz+(.10*r*(i % 2) if w else 0)) for i in range(m)]
    v += ring(r*.9, -.0, wob)+ring(r, .07*h, wob)+ring(r*.60, .42*h, wob*.55)+ring(r*.26, .76*h, wob*.3)+[(x, y, z+h)]
    f += [(0, 1+(i+1) % m, 1+i) for i in range(m)]
    for k in range(3): a, b = 1+k*m, 1+(k+1)*m; f += [(a+i, a+(i+1) % m, b+(i+1) % m, b+i) for i in range(m)]
    a = 1+3*m; f += [(a+i, a+(i+1) % m, a+m) for i in range(m)]
    return mesh(v, f, c, .012)
def pine(x, y, H=1.6, r=.42, look=1, n=4, z=0):
    c = PINE[look]; rod((x, y, z), (x, y, z+H*.34), r*.24, TRUNK[look], r*.18)
    for i in range(n):
        t = i/(n-1); zz = z+H*(.14+.60*t); rr = r*(1-.66*t); hh = H*(.36-.09*t); ph = R.uniform(0, 6); tier(x, y, zz, rr, hh, mat(c[0] if t < .3 else c[1] if t < .75 else c[2], .7, var=.06), ph=ph)
        if look == 4: tier(x, y, zz+hh*.26, rr*.80, hh*.80, mat('snow', .7, var=.02), ph=ph+.3, wob=.24)
def grey(c, k): return '#%02x%02x%02x' % tuple(int(max(0, min(255, int(c[i:i+2], 16)*k))) for i in (1, 3, 5))
def boulder(x, y, z, r, c, top=None, sx=1, sy=1, sz=.8, n=2, jit=.16, lim=.72):
    """A faceted rock. Faces that look up take the `top` material (moss, snow, gold leaves)."""
    me = bpy.data.meshes.new('r'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r)
    for v in bm.verts: k = 1+R.uniform(-jit, jit); v.co = Vector((v.co.x*sx*k, v.co.y*sy*k, max(-.25*r, v.co.z*sz*k)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.normal_update(); bm.to_mesh(me); bm.free(); o = _addr(me, c, top)
    if top:
        for p in me.polygons: p.material_index = 1 if p.normal.z > lim else 0
    o.location = G(x, y, z); return o
def _addr(me, c, top):
    from vk import _add
    o = _add(me, mat(c, .85), bevel=.03 if len(me.polygons) < 200 else .0)
    if top: me.materials.append(mat(top, .75))
    return o
def crag(x, y, w, d, h, look, top=True, z=0):
    """A block of cliff: a tapered faceted column with a thick turf (or snow) lid."""
    c, t = ROCK[look]; n = 7; ph = R.uniform(0, 1); pts = []
    for i in range(n): a = 2*math.pi*(i+ph)/n; pts.append((x+w/2+w/2*1.12*math.cos(a), y+d/2+d/2*1.12*math.sin(a)))
    lv = [0, .34, .68, 1]; v = []; f = []; cx_, cy_ = x+w/2, y+d/2
    for j, q in enumerate(lv):
        k = 1.12-.2*q+R.uniform(-.02, .02)
        for (a, b) in pts: e = R.uniform(-.045, .045); v.append((cx_+(a-cx_)*(k+e), cy_+(b-cy_)*(k+e), z+h*q))
    for j in range(3): f += [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for i in range(n)]
    f += [tuple(range(n)), tuple(range(3*n, 4*n))]; mesh(v, f, mat(c, .85, var=.12), .035)
    if top:
        q = [(cx_+(a-cx_)*1.0, cy_+(b-cy_)*1.0) for a, b in pts]; m = len(q); th = .1
        vv = [(a, b, z+h-.03) for a, b in q]+[(cx_+(a-cx_)*.9, cy_+(b-cy_)*.9, z+h+th) for a, b in q]; mesh(vv, [tuple(range(m)), tuple(range(m, 2*m))]+[(i, (i+1) % m, m+(i+1) % m, m+i) for i in range(m)], mat(t, .8), .04)

# ---------- trees ----------
@sprite('land.pine', s=1, up=2.2, levels=5, variants=4, side=.3, down=.1)
def f_pine(l, v):
    if v == 0: pine(.5, .5, 1.95, .47, l, 4)
    if v == 1: pine(.5, .5, 1.5, .55, l, 3)
    if v == 2: pine(.5, .5, 1.05, .40, l, 3)
    if v == 3: pine(.28, .34, 1.75, .40, l, 4); pine(.72, .68, 1.2, .38, l, 3)
    if l == 4: ball(.5, .5, 0, .34, 'snow', 1.2, 1.2, .22)
@sprite('land.grove', s=3, up=2.5, levels=5, variants=2, side=.25, down=.1)
def f_grove(l, v):
    P0 = [(.55, .6), (1.5, .45), (2.45, .6), (.5, 1.55), (1.45, 1.4), (2.4, 1.5), (.65, 2.45), (1.55, 2.4), (2.5, 2.45)]
    for i, (x, y) in enumerate(P0):
        x += R.uniform(-.16, .16); y += R.uniform(-.16, .16); big = (i*5+v*3) % 4
        if l in (1, 3, 5) and (i+v*4) % 5 == 2: tree(x, y, 1.25, l); continue
        pine(x, y, [1.9, 1.55, 2.1, 1.35][big], [.52, .56, .54, .5][big], l, 3 if big % 2 else 4)
def tree(x, y, H, l, r=None):
    c = LEAF[l]; r = r or H*.33; birch = l == 5; rod((x, y, 0), (x+.02, y, H*.55), r*.24, TRUNK[l], r*.17)
    rod((x, y, H*.35), (x-r*.5, y+r*.4, H*.6), r*.12, TRUNK[l])
    for dx, dy, dz, q, k in [(0, 0, .62, 1., 0), (-.55, .5, .56, .62, 0), (.6, -.35, .56, .62, 0), (.45, .55, .52, .6, 0), (-.5, -.3, .66, .62, 1), (-.2, .35, .80, .62, 1), (.3, .0, .82, .58, 1), (-.12, .05, .96, .5, 2)]:
        boulder(x+dx*r, y+dy*r, H*dz, r*q, c[k], n=3, sz=.88, jit=.05)
@sprite('land.tree', s=1, up=2., levels=[1, 3, 5], variants=2, side=.35, down=.1)
def f_tree(l, v): tree(.5, .5, [1.7, 1.3][v], l, [.52, .46][v])
@sprite('land.stump', s=1, up=1., levels=[1, 4], variants=2, side=.25, down=.1)
def f_stump(l, v):
    if v == 0:
        cyl(.5, .5, 0, .27, .26, '#7a4a2a', .22); cyl(.5, .5, .255, .20, .02, 'end'); cyl(.5, .5, .27, .10, .012, '#c98f50')
        for a in (.4, 1.9, 3.1, 4.6, 5.6): rod((.5+.18*math.cos(a), .5+.18*math.sin(a), .1), (.5+.42*math.cos(a), .5+.42*math.sin(a), .02), .07, '#7a4a2a', .03)
        if l == 1: rod((.5, .52, .3), (.78, .36, .66), .028, 'plank'); poly([(.44, .60, .24), (.44, .60, .42), (.56, .42, .46), (.62, .40, .34)], .05, 'steel', .01, 'x')
    else:
        for i, (y, z) in enumerate([(.28, .11), (.5, .11), (.72, .11), (.39, .29), (.61, .29), (.5, .47)]): rod((.14, y, z), (.88, y, z), .108, 'log'); disc((.885, y, z), (1, 0, 0), .09, .02, 'end'); disc((.9, y, z), (1, 0, 0), .045, .015, '#c98f50')
    if l == 4: ball(.5, .5, .28 if not v else .54, .22, 'snow', 1, 1.1, .35)
@sprite('land.bush', s=.6, up=.7, levels=[1, 3, 4, 5], variants=2, side=.25, down=.1)
def f_bush(l, v):
    c = LEAF.get(l) or PINE[l]
    for dx, dy, dz, q, k in [(0, 0, .14, .21, 0), (-.16, .1, .12, .16, 0), (.17, -.08, .12, .16, 1), (.1, .14, .1, .15, 1), (-.03, -.02, .27, .15, 2)]: boulder(.3+dx, .3+dy, dz, q, 'snow' if l == 4 and k == 2 else c[k], n=3, jit=.06, sz=.95)
    if l != 4:
        for i in range(9): a = R.uniform(-.6, 2.4); q = R.uniform(.12, .25); ball(.3+q*math.cos(a), .3+q*math.sin(a), .14+R.uniform(0, .2), .034, ['#e23b3b', '#fff3f7'][v], n=2)
@sprite('land.flower', s=.7, up=.4, levels=1, variants=4, side=.15, down=.08)
def f_flower(l, v):
    c = ['#ff5f7a', '#ffd43a', '#8f7bff', '#ffffff'][v]
    for i in range(9): a = i*2.4; q = .27*SQ((i+.5)/9); x, y = .35+q*math.cos(a), .35+q*math.sin(a); h = R.uniform(.12, .2); rod((x, y, 0), (x, y, h), .012, '#4c9a35', n=6); ball(x, y, h, .062, c, 1, 1, .55, 2); ball(x, y, h+.028, .026, '#ffb21e' if v != 1 else '#c96a12', 1, 1, .7, 2)
    for i in range(5): tuft(.35+R.uniform(-.22, .22), .35+R.uniform(-.22, .22), 0, .1, '#5fae38')
@sprite('land.shroom', s=.7, up=.5, levels=1, variants=2, side=.15, down=.08)
def f_shroom(l, v):
    c = ['#dc3327', '#c98545'][v]
    for x, y, q in [(.3, .32, 1.), (.52, .46, .66), (.24, .56, .5)]:
        cyl(x, y, 0, .05*q, .2*q, '#fff1d6', .04*q); ball(x, y, .2*q, .15*q, c, 1, 1, .72)
        if v == 0:
            for a in (.3, 1.4, 2.5, 5.6): ball(x+.10*q*math.cos(a), y+.10*q*math.sin(a), .27*q, .026*q+.006, 'snow', n=2)
@sprite('land.tuft', s=.6, up=.45, levels=[1, 3, 4, 5], variants=1, side=.15, down=.08)
def f_tuft(l):
    c = {1: ('#58a832', '#7cc843'), 3: ('#c08a2c', '#e0ae3e'), 4: ('#9fc7c4', '#e9f7ff'), 5: ('#d8a92c', '#ffe07a')}[l]
    for i in range(16): a = i*2.4; q = .16*SQ(i/16); x, y = .3+q*math.cos(a), .3+q*math.sin(a); L = R.uniform(.18, .34); rod((x, y, 0), (x+math.cos(a)*L*.45, y+math.sin(a)*L*.45, L), .026, c[i % 2], .004, 6, 0)

# ---------- rock ----------
@sprite('land.rock', s=1, up=1.2, levels=[1, 2, 3, 4, 5], variants=3, side=.2, down=.1)
def f_rock(l, v):
    c, t = ROCK[l]
    if v == 0: boulder(.46, .46, .16, .36, c, t, 1, .9, .85); boulder(.80, .66, .08, .17, c, t); boulder(.30, .84, .06, .13, c)
    if v == 1: boulder(.42, .5, .34, .38, c, t, .9, .9, 1.15); boulder(.78, .56, .16, .25, c, t); boulder(.5, .86, .08, .16, grey(c, .9), t)
    if v == 2:
        for x, y, q in [(.3, .4, .18), (.58, .34, .13), (.62, .66, .2), (.34, .74, .11), (.85, .52, .1)]: boulder(x, y, q*.35, q, c, t if q > .15 else None, n=1 if q < .12 else 2)
@sprite('land.cliff', s=3, up=2.2, levels=[1, 3, 4, 5], variants=2, side=.25, down=.12)
def f_cliff(l, v):
    q = [[(.1, .1, 1.1, 1., 1.75), (1.05, .05, 1., 1., 1.35), (1.95, .2, .95, .9, .95), (.2, .95, 1., .85, 1.1), (1.1, .95, .95, .8, .7), (1.95, 1.05, .7, .6, .4)],
         [(.9, .1, 1.2, 1.1, 1.95), (.05, .5, 1., 1., 1.2), (1.95, .35, .95, .95, 1.4), (.85, 1.1, 1.1, .8, .95), (1.85, 1.2, .8, .7, .6), (.2, 1.4, .7, .6, .5)]][v]
    for a in q: crag(*a, l)
    c, t = ROCK[l]
    for x, y, r in [(.5, 2.1, .16), (1.6, 2.05, .2), (2.6, 1.9, .15), (1.1, 2.2, .1)]: boulder(x, y, r*.3, r, c, t)
@sprite('land.mountain', s=4, up=4.2, levels=[1, 3, 4, 5], variants=3, side=.2, down=.1)
def f_mountain(l, v):
    rock, snowc = {1: ('#8c9bb4', '#ffffff'), 3: ('#b0785c', '#fff3e4'), 4: ('#a5c1dc', '#ffffff'), 5: ('#c9a876', '#fff6d8')}[l]; line = {1: .50, 3: .72, 4: .22, 5: .60}[l]
    pk = [[(1.9, 1.8, 3.9, 1.9), (3.0, 1.5, 2.3, 1.25), (1.0, 2.8, 2.1, 1.2)], [(1.4, 1.5, 3.1, 1.6), (2.6, 2.0, 3.6, 1.7), (3.3, 3.0, 1.5, .9)], [(2.0, 2.0, 2.9, 2.0), (3.1, 1.2, 2.5, 1.2), (.9, 3.0, 1.7, 1.1)]][v]
    n = 46; ph = [[R.uniform(0, 6.3) for _ in range(4)] for _ in pk]; Z = {}; jit = [[(R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(-1, 1)) for _ in range(n+1)] for _ in range(n+1)]; v_ = []; hmax = max(p[2] for p in pk)
    for j in range(n+1):
        for i in range(n+1):
            a, b, e = jit[j][i]; x, y = (i+a)/n*4, (j+b)/n*4; h = -.1
            for (px, py, H, r), f in zip(pk, ph):
                an = math.atan2(y-py, x-px); d = math.hypot(x-px, y-py)/r; d *= 1+.13*math.sin(5*an+f[0])+.09*math.sin(9*an+f[1])+.05*math.sin(17*an+f[2]); h = max(h, H*max(0, 1-d)**1.12)
            h += e*.035*(h > .15); edge = min(x, y, 4-x, 4-y); h *= min(1, max(0, edge/.35)); v_.append((x, y, max(-.1, h) if h > .05 else -.1)); Z[i, j] = h
    fs = []
    for j in range(n):
        for i in range(n):
            if max(Z[i, j], Z[i+1, j], Z[i, j+1], Z[i+1, j+1]) > .05: k = j*(n+1)+i; fs += [(k, k+1, k+n+2), (k, k+n+2, k+n+1)] if (i+j) % 2 else [(k, k+1, k+n+1), (k+1, k+n+2, k+n+1)]
    o = mesh(v_, fs, mat(rock, .9, var=.02, edge=.12), 0); me = o.data; me.materials.append(mat(snowc, .8, var=.0, edge=0)); me.materials.append(mat(grey(rock, .86), .9, var=.02, edge=.1)); 
    for p in me.polygons:
        c = p.center; an = math.atan2(c.y+pk[0][1], c.x-pk[0][0]); ln = line*hmax*(1+.16*math.sin(an*7+ph[0][0])+.10*math.sin(an*13+ph[0][1]))
        p.material_index = 1 if c.z > ln or (c.z > ln*.72 and p.normal.z > .66) else 2 if R.random() < .3 else 0
    for i in range(46):                                                                # tiny forest at its feet
        a = R.uniform(-.7, 2.3); q = R.uniform(1.35, 1.9); x, y = 2+q*math.cos(a), 2+q*math.sin(a)
        if not (.2 < x < 3.8 and .2 < y < 3.8): continue
        z = max(0, Z[min(n, round(x/4*n)), min(n, round(y/4*n))]); 
        if z < 1.1: s = R.uniform(.34, .5); cyl(x, y, z-.04, s*.36, s, PINE[l][i % 3], 0, 7, 0); (cyl(x, y, z+s*.45, s*.2, s*.54, 'snow', 0, 7, 0) if l == 4 else None)
@sprite('land.falls', s=3, up=3.4, levels=[1, 3, 4, 5], variants=1, side=.25, down=.15)
def f_falls(l):
    for a in [(.0, .1, 1.05, 1.15, 2.0), (1.95, .1, 1.05, 1.15, 2.3), (.75, -.2, 1.5, .9, 1.72), (.05, .95, .85, .9, 1.15), (2.2, .95, .8, .9, 1.3), (.1, 1.75, .6, .6, .5), (2.4, 1.75, .6, .6, .55)]: crag(*a, l)
    cs = ['#7fd6f7', '#c9f2ff', '#ffffff', '#a5e5fb'] if l != 4 else ['#bfeaff', '#e8f9ff', '#ffffff', '#9bd8f5']
    for i in range(11):
        x = .98+i*.104; q = R.uniform(-.03, .03); tube([(x, .2, 1.86), (x, .75, 1.88+q), (x, 1.12+q, 1.75), (x, 1.26+q, 1.2), (x, 1.32+q, .6), (x, 1.36+q, .02)], .075, mat(cs[(i*3) % 4], .25, var=.03, emit=0), .085)
    for i in range(20): a = R.uniform(0, 3.14); q = R.uniform(.1, .62); ball(1.5+q*1.15*math.cos(a), 1.36+q*.55*math.sin(a), .04, R.uniform(.08, .17), mat('#ffffff', .6, var=.02), 1, 1, .7, 2)
    c, t = ROCK[l]
    for x, y, r in [(.72, 2.0, .2), (2.3, 2.1, .22), (.9, 1.55, .14), (2.12, 1.6, .15)]: boulder(x, y, r*.3, r, c, t)
    pine(.4, .45, .95, .3, l, 3, 2.05); pine(2.55, .5, .95, .3, l, 3, 2.35)

# ---------- shore ----------
def hull(cx_, cy_, L, W_, H, c, c2, rise, keel=None, rail='dark'):
    """Clinker hull along x: strakes in two tones, ends sweeping up. Returns (x at u, half width at u, rail height at u)."""
    n = 22; X = lambda u: cx_+(u-.5)*L; hw = lambda u: W_/2*max(.02, math.sin(math.pi*min(1, max(0, .04+.92*u))))**.62; top = lambda u: H+rise*abs(2*u-1)**3.2; low = lambda u: max(0, rise*1.0*(abs(2*u-1)-.62)*1.35) if abs(2*u-1) > .62 else 0
    k = 4; prof = lambda t: (.50+.50*t**.55)
    for s in (1, -1):
        for j in range(k):
            t0, t1 = j/k, (j+1)/k+.06; v = []; f = []
            for i in range(n+1):
                u = i/n; a, b = low(u), top(u); w = hw(u); o = .012*(k-j)*0+.0
                for t, ex in ((t0, .022), (min(1.02, t1), .0)): v.append((X(u), cy_+s*(w*prof(t)+ex), a+(b-a)*t)); v.append((X(u), cy_+s*(w*prof(t)+ex-.05), a+(b-a)*t))
            for i in range(n): a = i*4; b = a+4; f += [(a, b, b+2, a+2), (a+1, b+1, b+3, a+3), (a, b, b+1, a+1), (a+2, b+2, b+3, a+3)]
            mesh(v, f, c if j % 2 else c2, 0)
        tube([(X(i/n), cy_+s*hw(i/n), top(i/n)+.01) for i in range(n+1)], .035, rail)
    v = []; f = []                                                                     # deck
    for i in range(n+1): u = i/n; w = hw(u)*.9; z = low(u)+(top(u)-low(u))*.45; v += [(X(u), cy_-w, z), (X(u), cy_+w, z)]
    for i in range(n): a = i*2; f.append((a, a+1, a+3, a+2))
    mesh(v, f, 'plank', 0)
    for u in (.0, 1.): s = 1 if u else -1; tube([(X(u)-s*.16*L*.3, cy_, 0.02+low(u)*.5), (X(u), cy_, low(u)+.02), (X(u)+s*.03, cy_, top(u)+.06)], .05, rail)
    return X, hw, top
def sail(x, y, z0, z1, w, belly, cols, trim=None):
    """Square sail across the ship, belly forward (+x), in stripes."""
    m = len(cols); n = 8
    for j in range(m):
        v = []; f = []
        for t in range(n+1):
            zz = z0+(z1-z0)*t/n; b = belly*math.sin(math.pi*(.12+.80*t/n)); q = 1-.10*math.sin(math.pi*t/n)
            for e in (0, 1): yy = (-w/2+w*(j+e)/m)*q; bb = b*(1-(2*(j+e)/m-1)**2*.45); v += [(x+bb, y+yy, zz), (x+bb+.03, y+yy, zz)]
        for t in range(n): a = t*4; b = a+4; f += [(a, a+2, b+2, b), (a+1, a+3, b+3, b+1), (a, a+1, b+1, b), (a+2, a+3, b+3, b+2)]
        mesh(v, f, mat(cols[j], .8, var=.03), 0, True)
    rod((x, y-w*.56, z1+.02), (x, y+w*.56, z1+.02), .04, 'dark')
    if trim:
        for yy in (-w*.56, w*.56): ball(x, y+yy, z1+.02, .06, trim)
def tail(x, y, z, s, c): tube([(x+.1*s, y, z-.1*s), (x-.12*s, y, z+.25*s), (x-.12*s, y, z+.6*s), (x+.1*s, y, z+.78*s), (x+.24*s, y, z+.62*s), (x+.14*s, y, z+.5*s)], .075*s, c, .04*s)
@sprite('land.ship', s=5, up=4.6, levels=5, side=.2, down=.1)
def f_ship(l):
    y = 2.5
    if l == 1:                                                                         # a patched rowing boat
        X, w, t = hull(2.5, y, 1.7, .62, .24, 'drift', '#8d7455', .14, rail='#7d6343')
        for u in (.32, .6): box(X(u)-.06, y-w(u)*.9, .2, .13, w(u)*1.8, .04, 'plank')
        rod((2.2, y+.05, .3), (2.9, y+.62, .12), .025, 'end'); disc((2.93, y+.64, .11), (.3, .3, 1), .07, .03, 'end'); box(2.2, y+.24, .16, .2, .05, .12, 'hide'); crate(1.95, y-.12, .16, .16)
    elif l == 2:                                                                       # a little trader with a patched sail
        X, w, t = hull(2.5, y, 2.5, .85, .34, 'wood', '#96592c', .34); rod((2.45, y, .1), (2.45, y, 2.0), .05, 'dark'); sail(2.5, y, .85, 1.85, 1.15, .28, ['sail', '#e3cfa4', 'sail', '#dcc79a'])
        barrel(1.85, y, .2, .11, .22); crate(2.85, y-.1, .2, .2)
    else:
        L, W_, H, r = {3: (3.2, 1., .42, .5), 4: (3.8, 1.1, .5, .62), 5: (4.3, 1.25, .56, .72)}[l]; c, c2 = {3: ('plank', 'wood'), 4: ('#7a4526', '#5f3420'), 5: ('#f3e9d2', '#d9b45a')}[l]; rl = {3: 'dark', 4: 'iron', 5: 'gold'}[l]
        X, w, t = hull(2.5, y, L, W_, H, c, c2, r, rail=rl); mh = {3: 2.5, 4: 3.0, 5: 3.5}[l]; rod((2.45, y, .1), (2.45, y, mh+.2), .06, 'dark' if l < 5 else 'gold2')
        cols = {3: ['#c42a24', 'sail']*3+['#c42a24'], 4: ['#2f79c9', '#f3e6c8']*3+['#2f79c9'], 5: ['#7a4bc0', '#ffcf45']*3+['#7a4bc0']}[l]; sail(2.5, y, 1.05 if l < 5 else 1.2, mh, {3: 1.5, 4: 1.8, 5: 2.1}[l], .42, cols, 'gold' if l > 3 else None)
        n = {3: 5, 4: 7, 5: 8}[l]; sc = {3: ['red', 'cream'], 4: ['blue', 'gold', 'red'], 5: ['purple', 'gold']}[l]
        for i in range(n): u = .24+.52*i/(n-1); shield(X(u), y+w(u)+.05, t(u)-.06, .15 if l < 5 else .16, (0, 1, .1), sc[i % len(sc)], 'cream' if l < 5 else 'white' if 0 else 'cream', 'steel' if l < 5 else 'gold')
        dragon(X(1)+.02, y, t(1)-.08, {3: .6, 4: .75, 5: .95}[l], {3: 'plank', 4: '#7a4526', 5: 'gold'}[l], (1, 0), eye='gold' if l < 5 else 'rune', mane='red' if l < 5 else 'purple'); tail(X(0)-.02, y, t(0)-.05, {3: .6, 4: .75, 5: .9}[l], {3: 'plank', 4: '#7a4526', 5: 'gold'}[l])
        for i in range(5 if l < 5 else 6): u = .3+.09*i; rod((X(u), y+w(u)*.8, H+.02), (X(u)-.1, y+w(u)+.52, .03), .024, 'end')
        if l > 3: ball(2.45, y, mh+.24, .08, 'gold')
        if l == 5: poly([(2.45, y, mh+.28), (2.0, y, mh+.4), (2.12, y, mh+.5), (2.0, y, mh+.62), (2.45, y, mh+.6)], .03, 'purple', .005, 'y'); rod((2.45, y, mh), (2.45, y, mh+.66), .03, 'gold')
@sprite('land.jetty', s=4, up=1.1, levels=3, side=.15, down=.12)
def f_jetty(l):
    pc, post = [('drift', '#7d6343'), ('plank', 'dark'), ('marble', 'gold')][l-1]; y0, y1 = 1.55, 2.4; z = .22
    for i in range(24):
        x = .06+i*.162
        if l == 1 and i in (6, 15): continue
        o = R.uniform(-.06, .06) if l == 1 else 0; box(x, y0+o, z+R.uniform(-.008, .008), .145, y1-y0, .06, pc, .014)
    for yy in (y0+.1, y1-.1): rod((0, yy, z-.04), (3.95, yy, z-.04), .05, post if l < 3 else 'stone')
    for i, x in enumerate((.35, 1.5, 2.65, 3.8)):
        for yy in (y0-.03, y1+.03): cyl(x, yy, 0, .085, .5 if l > 1 else .4+R.uniform(0, .12), post if l < 3 else 'stone', .075); (cyl(x, yy, .5, .1, .05, 'gold' if l == 3 else 'end') if l > 1 else None)
        if i < 3 and l > 1: tube([(x, y0-.03, .44), (x+.57, y0-.03, .3), (x+1.15, y0-.03, .44)], .02, 'rope')
    barrel(3.45, 1.78, z+.06, .12, .26); crate(2.95, 1.62, z+.06, .24)
    if l > 1: crate(3.0, 2.02, z+.06, .2); barrel(.75, 1.75, z+.06, .11, .24)
    if l > 1: torch(3.85, 2.45, .5, .32, 'dark', 'fire' if l < 3 else 'rune')
@sprite('land.rack', s=1.4, up=1.2, levels=1, variants=2, side=.2, down=.1)
def f_rack(l, v):
    if v == 0:                                                                         # fish drying in the wind
        for y in (.2, 1.2): rod((.45, y, 0), (.75, y, .95), .035, 'dark'); rod((.95, y, 0), (.65, y, .95), .035, 'dark')
        rod((.7, .08, .84), (.7, 1.32, .84), .035, 'plank')
        for i in range(6): y = .27+i*.17; ball(.73, y, .60, .075, ['#8fb7cc', '#e9a27c'][i % 2], .5, .8, 1.9); poly([(.72, y-.07, .36), (.72, y+.07, .36), (.72, y, .48)], .025, '#6f97ac', .004, 'x')
    else:                                                                              # upturned boat with a net over it
        for i in range(9): x = .16+i*.13; w = .36*math.sin(math.pi*(i+.8)/9.6)**.6; tube([(x, .7-w, .02), (x, .7-w*.8, .24), (x, .7, .38), (x, .7+w*.8, .24), (x, .7+w, .02)], .075, ['wood', '#96592c'][i % 2])
        rod((.08, .7, .40), (1.32, .7, .40), .04, 'dark'); barrel(1.18, 1.18, 0, .11, .22)
@sprite('land.stone', s=1, up=1.7, levels=[1, 5], variants=1, side=.25, down=.1)
def f_stone(l):
    c = '#9aa2ab' if l == 1 else '#eee4cc'; poly([(.26, .62, 0), (.76, .62, 0), (.78, .62, .8), (.66, .62, 1.22), (.46, .62, 1.3), (.28, .62, .95)], -.24, c, .05, 'y')
    for i, (a, b, d, e) in enumerate([(.52, .28, .52, 1.06), (.52, 1.04, .66, .9), (.52, .8, .66, .68), (.52, .62, .38, .5)]): rod((a, .635, b), (d, .635, e), .028, mat('rune' if l == 1 else 'gold', emit=.9), n=8)
    for x, y, r in [(.2, .72, .13), (.84, .72, .12), (.5, .86, .09)]: boulder(x, y, r*.3, r, ROCK[l][0], ROCK[l][1])
@sprite('land.floe', s=2, up=.7, levels=1, variants=2, side=.1, down=.1, shadow=False)
def f_floe(l, v):
    n = 7+v
    def slab(x, y, r, h):
        ph = R.uniform(0, 1); p = [(x+r*R.uniform(.82, 1.1)*math.cos(2*math.pi*(i+ph)/n), y+r*R.uniform(.82, 1.1)*math.sin(2*math.pi*(i+ph)/n)) for i in range(n)]
        for k, z0, z1, c in ((1.03, 0, h*.55, '#8fd8f5'), (1., h*.5, h, 'snow')): mesh([(x+(a-x)*k, y+(b-y)*k, z0) for a, b in p]+[(x+(a-x)*k*.95, y+(b-y)*k*.95, z1) for a, b in p], [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], mat(c, .5), .03)
    slab(.9, .9, .66, .16)
    if v: slab(1.55, 1.5, .3, .12); boulder(.8, .75, .22, .26, '#bfeaff', 'snow', sz=1.3)
    else: slab(1.6, .8, .24, .1); slab(.7, 1.68, .2, .1)
if __name__ == '__main__': main()
