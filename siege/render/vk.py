"""Viking village art kit (Blender as a Python module: pip install bpy, Python 3.13).
Everything in Siege is modelled in code with these parts and rendered to transparent sprites, so every building matches.

COORDINATES. You model in GAME units: x runs right-and-down on screen, y runs left-and-down, z is up. A building of size s stands
on x 0..s, y 0..s. The corner nearest the viewer is (s,s). You see the TOP, the LEFT face (y=s side, lit) and the RIGHT face (x=s side,
shaded). Doors and detail belong on those two faces. The back faces are never seen.  1 unit = one map tile. A person is about .42 tall.

STYLE: chunky, rounded, oversized parts; few, big, readable shapes; saturated warm colour; strong light from the left; bright worn edges.
Nothing thin (< .03) and nothing tiny: it has to read at 90 px wide on a phone.
"""
import bpy, bmesh, math, random, os, json
from mathutils import Vector, Matrix
R = random.Random(1)
TW = int(os.environ.get('VK_TW', 150))                      # sprite pixels for one tile's width at full size
OUT = os.environ.get('VK_OUT', '/tmp/vk')
SAMPLES = int(os.environ.get('VK_SAMPLES', '48'))

# ---------- palette: use these names, so levels and buildings share one language ----------
PAL = dict(
 drift='#a98f6d', wood='#b5713a', plank='#c98545', dark='#6e4023', deep='#4a2b1c', log='#9c5f31', end='#e0b06c',
 thatch='#e0b04a', thatch2='#c4892f', turf='#6fae3a', turf2='#4f8a2d', hide='#c79b6b', sail='#efe2c4', rope='#d9b87a',
 stone='#a3a7ad', stone2='#7d838d', rock='#8b8f97', slate='#4e6d94', slate2='#3b557a', iron='#565d6b', steel='#b9c4d2',
 red='#c42a24', red2='#a32626', blue='#2f79c9', green='#3f9a4d', cream='#f3e6c8', gold='#ffc22e', gold2='#e08f12', bronze='#c27a35',
 ice='#9fe4ff', ice2='#5fbdf0', snow='#f4faff', marble='#f1ede2', rune='#4fe3ff', fire='#ff8a1f', ember='#ff4a12', skin='#f0b98d',
 dirt='#8a6238', grass='#7cbf3f', bone='#efe3c6', leather='#8a4f2a', black='#2b2730', purple='#7a4bc0', water='#3fa9d8', leaf='#3d8c40', pine='#2f7a4a')
# ---------- level language for ordinary buildings (levels 1..6). Read these, don't invent your own ----------
LV = [None,
 dict(name='driftwood', wall='drift', trim='rope',   roof='hide',   base='dirt',   metal='drift', accent='hide'),   # lashed driftwood, hides, rope
 dict(name='timber',    wall='wood',  trim='end',    roof='thatch', base='log',    metal='dark',  accent='red'),    # sound timber, golden thatch
 dict(name='stone',     wall='plank', trim='dark',   roof='red',    base='stone',  metal='iron',  accent='red'),    # stone footing, red shingles, shields
 dict(name='iron',      wall='dark',  trim='iron',   roof='slate',  base='stone2', metal='iron',  accent='blue'),   # dark timber, iron bands, blue slate
 dict(name='frost',     wall='stone', trim='steel',  roof='ice2',   base='snow',   metal='steel', accent='ice'),    # pale stone, ice roof, snow and icicles
 dict(name='gold',      wall='marble',trim='gold',   roof='purple', base='marble', metal='gold',  accent='rune')]   # white stone, gold trim, glowing runes

# Every kind of building has its own roof tint, blended into the roof of its age (straw, shingle, slate, frost, gold), so you can tell buildings apart
# and a village still matches its hall. The hall wears its age's plain colours; the war camp keeps its age's stripes.
BRAND = dict(gym='#e8731a', flats='#edb93c', diner='#cf2f27', dojo='#17a398', office='#2f7de0', study='#7d46c4', vault='#1f9450', barracks='#434c66')
SWAP = {}
def _mix(a, b, t):
    A, B = ([int(q.lstrip('#')[i:i+2], 16) for i in (0, 2, 4)] for q in (a, b)); return '#%02x%02x%02x' % tuple(round(u+(v-u)*t) for u, v in zip(A, B))
def brand(name, l):
    """Swap the age's roof colours for the building's own."""
    SWAP.clear(); c = BRAND.get(name.split('.')[-1])
    if not c: return
    dk = _mix(c, '#1a1020', .25)
    if name.endswith('barracks'):
        if l in (3, 4, 5): c = _mix(c, PAL['thatch' if l == 3 else 'red'], .34); dk = _mix(c, '#1a1020', .25); SWAP.update(thatch=c, thatch2=dk, red=c, red2=dk)
        return
    l = min(l, 6); age = [0, 'hide', 'thatch', 'red', 'slate', 'ice2', 'purple'][l]; c = _mix(c, PAL[age] if l != 5 else '#cfeeff', [0, .42, .34, .16, .36, .42, .10][l]); dk = _mix(c, '#1a1020', .22)
    SWAP.update({1: dict(hide=c), 2: dict(thatch=c, thatch2=dk), 3: dict(red=c, red2=dk), 4: dict(slate=c, slate2=dk), 5: dict(ice2=c, ice=_mix(c, '#ffffff', .5)), 6: dict(purple=c)}[l])
def hx(c):
    c = SWAP.get(c) or PAL.get(c, c); c = c.lstrip('#'); v = [int(c[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [(x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4) for x in v]
_M = {}
def mat(c, rough=.6, metal=0., emit=0., edge=.35, var=.10):
    """Painted material: colour with soft dirt low down, slight per-object variation and light worn edges. emit>0 glows."""
    if c in ('gold', 'gold2', 'steel', 'bronze') and not metal and not emit: metal, rough = .55, .32
    if c in ('rune', 'fire', 'ember') and not emit: emit = 1.3
    k = (c, rough, metal, emit, edge, var)
    if k in _M: return _M[k]
    m = bpy.data.materials.new(str(k)); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']; col = hx(c)
    b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    else:
        oi = n.new('ShaderNodeObjectInfo'); mr = n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = 1-var; mr.inputs['To Max'].default_value = 1+var
        l.new(oi.outputs['Random'], mr.inputs['Value'])
        hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Color'].default_value = (*col, 1); l.new(mr.outputs['Result'], hs.inputs['Value'])
        # worn bright edges: where a rounded normal differs from the true one
        bv = n.new('ShaderNodeBevel'); bv.samples = 4; bv.inputs['Radius'].default_value = .022
        ge = n.new('ShaderNodeNewGeometry'); dt = n.new('ShaderNodeVectorMath'); dt.operation = 'DOT_PRODUCT'
        l.new(bv.outputs['Normal'], dt.inputs[0]); l.new(ge.outputs['Normal'], dt.inputs[1])
        em = n.new('ShaderNodeMapRange'); em.inputs['From Min'].default_value = 1.; em.inputs['From Max'].default_value = .86; em.inputs['To Max'].default_value = edge
        l.new(dt.outputs['Value'], em.inputs['Value'])
        mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; l.new(em.outputs['Result'], mx.inputs[0]); l.new(hs.outputs['Color'], mx.inputs[6])
        hi = [min(1, x*1.5+.12) for x in col]; mx.inputs[7].default_value = (*hi, 1); l.new(mx.outputs[2], b.inputs['Base Color'])
    _M[k] = m; return m

# ---------- plumbing ----------
def G(x, y, z=0): return Vector((x, -y, z))         # game -> Blender
def _add(me, m, name='o', bevel=0., smooth=False, seg=2):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m is not None: me.materials.append(m if not isinstance(m, str) else mat(m))
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = seg; b.limit_method = 'ANGLE'; b.angle_limit = .6; b.use_clamp_overlap = True
    if smooth:
        for p in me.polygons: p.use_smooth = True
    return o
def mesh(verts, faces, c, bevel=.012, smooth=False):
    """Any solid from game-space points. Normals are fixed for you."""
    me = bpy.data.meshes.new('m'); me.from_pydata([G(*v) for v in verts], [], faces); bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); return _add(me, c, bevel=bevel, smooth=smooth)
def move(o, dx=0, dy=0, dz=0): o.location += G(dx, dy, dz); return o
def spin(objs, cx, cy, deg):
    """Turn objects round a vertical line at (cx,cy). Positive = clockwise seen from above on screen."""
    bpy.context.view_layer.update(); c = G(cx, cy); M = Matrix.Translation(c) @ Matrix.Rotation(-math.radians(deg), 4, 'Z') @ Matrix.Translation(-c)
    for o in objs: o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); return objs
class group:
    """with group() as g: ...build... ; then g.objs holds everything made inside (for spin / transform)."""
    def __enter__(s): s.b = set(bpy.data.objects); s.objs = []; return s
    def __exit__(s, *a): s.objs = [o for o in bpy.data.objects if o not in s.b and not o.get('src')]
def xform(objs, x=0, y=0, z=0, scale=1., rot=0, tilt=0, tiltaxis='x', about=(0, 0, 0)):
    """Scale and tilt/turn about a point, then shift by x,y,z."""
    bpy.context.view_layer.update(); c = G(*about); ax = Vector((1, 0, 0)) if tiltaxis == 'x' else Vector((0, -1, 0))
    M = Matrix.Translation(c + G(x, y, z)) @ Matrix.Rotation(-math.radians(rot), 4, 'Z') @ Matrix.Rotation(math.radians(tilt), 4, ax) @ Matrix.Scale(scale, 4) @ Matrix.Translation(-c)
    for o in objs: o.matrix_world = M @ o.matrix_world
    bpy.context.view_layer.update(); return objs

# ---------- solids ----------
def box(x, y, z, w, d, h, c, bevel=.02, taper=0.):
    """Corner (x,y,z), size w (x) by d (y) by h. taper: top shrinks by this on every side."""
    t = taper; v = [(x, y, z), (x+w, y, z), (x+w, y+d, z), (x, y+d, z), (x+t, y+t, z+h), (x+w-t, y+t, z+h), (x+w-t, y+d-t, z+h), (x+t, y+d-t, z+h)]
    return mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, bevel)
def cyl(x, y, z, r, h, c, r2=None, n=20, bevel=.012, smooth=True):
    """Upright cylinder or cone (r2 = top radius)."""
    r2 = r if r2 is None else r2; v = []; f = []
    for i in range(n): a = 2*math.pi*i/n; v.append((x+r*math.cos(a), y+r*math.sin(a), z))
    if r2 > .001:
        for i in range(n): a = 2*math.pi*i/n; v.append((x+r2*math.cos(a), y+r2*math.sin(a), z+h))
        f = [(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)]+[tuple(range(n)), tuple(range(n, 2*n))]
    else: v.append((x, y, z+h)); f = [(i, (i+1) % n, n) for i in range(n)]+[tuple(range(n))]
    o = mesh(v, f, c, bevel)
    if smooth and n > 10:
        for p in o.data.polygons: p.use_smooth = len(p.vertices) <= 4
    return o
def rod(p, q, r, c, r2=None, n=12, bevel=.008):
    """Cylinder between two points: poles, logs, limbs, spears."""
    p, q = G(*p), G(*q); d = q-p; o = cyl(0, 0, 0, r, d.length, c, r2, n, bevel); o.matrix_world = Matrix.Translation(p) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(); return o
def ball(x, y, z, r, c, sx=1, sy=1, sz=1, n=3):
    me = bpy.data.meshes.new('s'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=n, radius=r); bm.to_mesh(me); bm.free()
    o = _add(me, c, smooth=True); o.location = G(x, y, z); o.scale = (sx, sy, sz); return o
def tube(pts, r, c, r2=None, n=10):
    """Smooth pipe through points, radius r -> r2: horns, tails, dragon necks, ropes, roots."""
    cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 3; cu.use_fill_caps = True; s = cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u = True; s.order_u = min(4, len(pts)); s.resolution_u = 6
    r2 = r if r2 is None else r2
    for i, p in enumerate(pts): s.points[i].co = (*G(*p), 1); s.points[i].radius = r+(r2-r)*i/(len(pts)-1)
    o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c) if isinstance(c, str) else c); return o
def disc(p, normal, r, th, c, n=24, bevel=.012):
    """Thick disc facing `normal` (game vector): shields, wheels, log ends."""
    p = Vector(p); nn = Vector(normal).normalized(); return rod(tuple(p-nn*th/2), tuple(p+nn*th/2), r, c, n=n, bevel=bevel)
def torus(p, normal, r, th, c, n=22):
    """Ring round p, facing along normal."""
    z = Vector(normal).normalized(); u = z.orthogonal().normalized(); w = z.cross(u); P = [Vector(p)+(u*math.cos(2*math.pi*i/n)+w*math.sin(2*math.pi*i/n))*r for i in range(n)]; v, f = [], []; m = 8
    for i, q in enumerate(P):
        o = (q-Vector(p)).normalized()
        for j in range(m): a = 2*math.pi*j/m; v.append(tuple(q+o*th*math.cos(a)+z*th*math.sin(a)))
    for i in range(n):
        for j in range(m): f.append((i*m+j, i*m+(j+1) % m, ((i+1) % n)*m+(j+1) % m, ((i+1) % n)*m+j))
    return mesh(v, f, c, 0, True)
def poly(pts, th, c, bevel=.012, axis='x'):
    """Flat cut-out of thickness th. axis 'x': pts are (y,z) at x; pass as [(x,y,z)...] all on one plane; extruded along axis."""
    d = dict(x=(th, 0, 0), y=(0, th, 0), z=(0, 0, th))[axis]; n = len(pts); v = list(pts)+[(p[0]+d[0], p[1]+d[1], p[2]+d[2]) for p in pts]
    return mesh(v, [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], c, bevel)

# ---------- building parts ----------
def _run(a, b, step): n = max(1, round((b-a)/step)); return [(a+(b-a)*i/n, (b-a)/n) for i in range(n)]
def wall_planks(x, y, z, w, d, h, c, step=.13, gap=.006, trim=None):
    """A solid block clad with upright planks on the two visible faces; corner posts in trim."""
    box(x+.02, y+.02, z, w-.04, d-.04, h, 'deep', 0)
    for u, k in _run(x, x+w, step): hh = h*R.uniform(.985, 1.); box(u+gap, y+d-.035, z, k-2*gap, .05, hh, c, .014)
    for u, k in _run(y, y+d, step): hh = h*R.uniform(.985, 1.); box(x+w-.035, u+gap, z, .05, k-2*gap, hh, c, .014)
    if trim:
        for (px, py) in ((x+w, y+d), (x, y+d), (x+w, y)): cyl(px, py, z, .055, h-.02, trim, n=14)
def wall_logs(x, y, z, w, d, h, c, r=.06, end='end'):
    """Stacked round logs with crossed ends (log cabin)."""
    box(x+.03, y+.03, z, w-.06, d-.06, h, 'deep', 0); n = max(1, round(h/(r*1.75)))
    for i in range(n):
        zz = z+r+i*h/n*.98; e = .07
        rod((x-e, y+d, zz), (x+w+e, y+d, zz), r, c); disc((x+w+e, y+d, zz), (1, 0, 0), r*.86, .012, end)
        rod((x+w, y-e, zz+r*.5), (x+w, y+d+e, zz+r*.5), r, c); disc((x+w, y+d+e, zz+r*.5), (0, 1, 0), r*.86, .012, end)
def wall_stone(x, y, z, w, d, h, c, row=.11, col=.2, mortar='stone2'):
    """Rough stone blocks on the two visible faces."""
    box(x+.015, y+.015, z, w-.03, d-.03, h, mortar, .01); n = max(1, round(h/row)); rh = h/n
    for j in range(n):
        o = (j % 2)*.5
        for face in 'lr':
            L = w if face == 'l' else d; m = max(1, round(L/col)); cw = L/m
            for i in range(-1, m):
                a, b = max(0, (i+o)*cw), min(L, (i+1+o)*cw)
                if b-a < .03: continue
                p = R.uniform(.012, .035)
                if face == 'l': box(x+a+.006, y+d-.05, z+j*rh+.005, b-a-.012, .05+p, rh-.01, c, .02)
                else: box(x+w-.05, y+a+.006, z+j*rh+.005, .05+p, b-a-.012, rh-.01, c, .02)
def gable(x, y, z, w, d, h, c, over=.1, axis='x', th=.06, style='shingle', ridge=None, wallc=None, curve=.0, rows=None):
    """Pitched roof over the rectangle, ridge along `axis`. style: 'shingle' (overlapping tiles), 'thatch' (thick bundles), 'plank', 'plain'.
    curve>0 bends the slope inwards like a stave church. wallc fills the visible gable end. Returns the ridge ends."""
    X = axis == 'x'; L, S = (w, d) if X else (d, w)
    def P(a, s, zz): return (x+a, y+s, zz) if X else (x+s, y+a, zz)       # a along ridge, s across
    def prof(t): return h*(t-curve*math.sin(math.pi*t))                    # t 0 eave .. 1 ridge -> height
    drop = over*h/(S/2)*(1-curve)
    if wallc:
        k = 8
        for i in range(k):                                                   # one slab per height step, so it follows a curved roof exactly
            a0, a1, b0, b1 = S/2*i/k, S/2*(i+1)/k, prof(i/k)*.97, prof((i+1)/k)*.97; v = [P(e, s, z+b) for e in (.03, L-.03) for s, b in ((a0+.01, b0), (S-a0-.01, b0), (S-a1, b1), (a1, b1))]
            mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], wallc, 0)
    slope = math.hypot(S/2+over, h+drop); rows = rows or max(3, round(slope/{'shingle': .13, 'thatch': .24}.get(style, .19)))
    for side in (1, -1):
        def Q(a, t, lift): s = S/2+side*(S/2+over)*(1-t); zz = z-drop*(1-min(1, t*(S/2+over)/over)) if t*(S/2+over) < over else z+prof((t*(S/2+over)-over)/(S/2)); return P(a, s, zz+lift)
        for j in range(rows):
            t0, t1 = j/rows, min(1, (j+1.25)/rows)
            step = {'shingle': .13, 'thatch': .085, 'plank': .16}.get(style, 99)
            off = (j % 2)*.5*step if style == 'shingle' else 0
            for a, k in _run(-over-off, L+over, step):
                a0, a1 = max(-over, a), a+k
                if a1-a0 < .02: continue
                g = .004 if style != 'thatch' else 0; ju = R.uniform(-.006, .008); lo = th*(.75 if style == 'shingle' else 1.)
                cc = c if style != 'thatch' or R.random() < .72 or c+'2' not in PAL else c+'2'
                if style == 'thatch': ju = R.uniform(-.02, .02)
                t0_ = t0; t0 = max(0, t0-R.uniform(0, .05)) if style == 'thatch' else t0
                v = [Q(a0+g, t0, ju), Q(a1-g, t0, ju), Q(a1-g, t1, 0), Q(a0+g, t1, 0), Q(a0+g, t0, lo+ju), Q(a1-g, t0, lo+ju), Q(a1-g, t1, .025), Q(a0+g, t1, .025)]
                mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cc, .016 if style != 'thatch' else .025)
                t0 = t0_
    r0, r1 = P(-over-.02, S/2, z+h+.03), P(L+over+.02, S/2, z+h+.03); rod(r0, r1, .05, ridge or 'dark'); return r0, r1
def barge(x, y, z, w, d, h, c, over=.1, axis='x', cross=.16, r=.035):
    """Crossed gable boards with carved tips at the visible end of a gable()."""
    X = axis == 'x'; L, S = (w, d) if X else (d, w); a = L+over+.02; k = h/(S/2)
    P = (lambda s, zz: (x+a, y+s, zz)) if X else (lambda s, zz: (x+s, y+a, zz))
    rod(P(-over, z-over*k+.05), P(S/2+cross, z+h+cross*k+.05), r, c); rod(P(S+over, z-over*k+.05), P(S/2-cross, z+h+cross*k+.05), r, c)
def dragon(x, y, z, size, c='wood', dirn=(1, 0), eye='gold', mane='red'):
    """Carved dragon-head prow rising from (x,y,z), looking along dirn (game x,y). size about .3 to .8 = height."""
    s = size; dx, dy = dirn; n = math.hypot(dx, dy); dx /= n; dy /= n; F = lambda f, u, q=0: (x+f*s*dx-q*s*dy, y+f*s*dy+q*s*dx, z+u*s)
    tube([F(-.1, -.05), F(.12, .25), F(.02, .55), F(.05, .8), F(.22, .92)], .13*s, c, .1*s)
    ball(*F(.24, .9), .14*s, c, 1.05, 1.05, .9); rod(F(.24, .9), F(.62, .8), .1*s, c, .07*s); rod(F(.24, .8), F(.55, .64), .055*s, c, .035*s)
    for q in (-.075, .075): ball(*F(.33, .97, q), .038*s, eye); rod(F(.2, .98, q), F(-.08, 1.2, q*2), .035*s, 'bone', .008*s)
    for i in range(4): u = .3+.17*i; f = [.0, -.09, -.1, -.03][i]; rod(F(f+.02, u), F(f-.16, u+.12), .05*s, mane, .008*s)
    for i in range(3): rod(F(.38+.09*i, .79), F(.38+.09*i, .72), .018*s, 'bone', .003*s, n=6)
def shield(x, y, z, r, normal, c='red', c2='cream', boss='steel', pat=4):
    """Round shield on a wall: painted wedges, rim and boss."""
    nn = Vector(normal).normalized(); p = Vector((x, y, z)); disc(p, nn, r, .035, 'dark'); u = nn.cross(Vector((0, 0, 1))).normalized(); v = Vector((0, 0, 1)) if abs(nn.z) < .1 else nn.cross(u)
    for k in range(pat):
        a0, a1 = 2*math.pi*k/pat, 2*math.pi*(k+1)/pat; q = p+nn*.02; pts = [tuple(q)]+[tuple(q+u*math.cos(a0+(a1-a0)*i/6)*r*.88+v*math.sin(a0+(a1-a0)*i/6)*r*.88) for i in range(7)]
        n = len(pts); vs = pts+[tuple(Vector(t)+nn*.012) for t in pts]; mesh(vs, [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], c if k % 2 else c2, 0)
    ball(*(p+nn*.035), r*.3, boss)
def door(x, y, z, w, h, face='l', c='dark', frame='wood', metal='iron'):
    """Arched door centred at x (left face, plane y) or y (right face, plane x)."""
    n = 8; pts = [(-w/2, 0), (w/2, 0), (w/2, h*.6)]+[(w/2*math.cos(a), h*.6+h*.4*math.sin(a)) for a in [math.pi*i/n for i in range(1, n)]]+[(-w/2, h*.6)]
    def pl(k, th, cc, out): poly([(x+u*k, y+out-.03, z+v*k) if face == 'l' else (x+out-.03, y-u*k, z+v*k) for u, v in pts], th, cc, .01, 'y' if face == 'l' else 'x')
    pl(1.28, .06, frame, 0); pl(1., .075, c, 0)
    for v in (.22, .6): (box(x-w*.45, y+.035, z+h*v, w*.9, .02, .04, metal, .006) if face == 'l' else box(x+.035, y-w*.45, z+h*v, .02, w*.9, .04, metal, .006))
def window(x, y, z, w, h, face='l', frame='dark', glow='fire'):
    if face == 'l': box(x-w/2-.025, y-.01, z-.025, w+.05, .045, h+.05, frame, .01); box(x-w/2, y+.01, z, w, .035, h, mat(glow, emit=1.6), 0); box(x-.012, y+.02, z, .024, .035, h, frame, 0)
    else: box(x-.01, y-w/2-.025, z-.025, .045, w+.05, h+.05, frame, .01); box(x+.01, y-w/2, z, .035, w, h, mat(glow, emit=1.6), 0); box(x+.02, y-.012, z, .035, .024, h, frame, 0)
def flame(x, y, z, s=.12, c='fire'):
    """Stylised flame blob."""
    ball(x, y, z+s*.55, s*.5, mat(c, emit=1.5), 1, 1, 1.15); rod((x, y, z+s*.6), (x+.01, y, z+s*1.7), s*.4, mat(c, emit=1.5), .004); ball(x, y, z+s*.42, s*.3, mat('#ffe07a', emit=2), 1, 1, 1.2)
def torch(x, y, z, h=.4, c='dark', fire='fire'): rod((x, y, z), (x, y, z+h), .025, c); cyl(x, y, z+h-.03, .04, .07, 'iron', .06); flame(x, y, z+h+.02, .1, fire)
def brazier(x, y, z=0, s=.14, c='iron', fire='fire'):
    for a in (0.5, 2.6, 4.7): rod((x+s*.9*math.cos(a), y+s*.9*math.sin(a), z), (x, y, z+s*1.3), s*.14, c)
    cyl(x, y, z+s*.95, s*.5, s*.6, c, s*.95); flame(x, y, z+s*1.4, s*1.15, fire)
def barrel(x, y, z=0, r=.09, h=.2, c='wood', hoop='iron'):
    cyl(x, y, z, r*.86, h/2, c, r); cyl(x, y, z+h/2, r, h/2, c, r*.86)
    for k in (.18, .74): cyl(x, y, z+h*k, r*1.0, h*.1, hoop, r*1.0)
    cyl(x, y, z+h-.005, r*.74, .012, 'end')
def crate(x, y, z=0, s=.18, c='plank'):
    box(x, y, z, s, s, s, c, .012); e = .03
    for a in (0, s-e): box(x+a, y+s-.01, z, e, .025, s, 'dark', .005); box(x+s-.01, y+a, z, .025, e, s, 'dark', .005)
    for a in (0, s-e): box(x, y+s-.01, z+a, s, .028, e, 'dark', .005); box(x+s-.01, y, z+a, .028, s, e, 'dark', .005)
def banner(x, y, z, h=.9, w=.24, L=.42, c='red', mark='cream', pole='dark', along=(1, 0)):
    """Pole with a hanging pointed banner; along = direction the cloth spreads (game x,y)."""
    ax, ay = along; rod((x, y, z), (x, y, z+h), .025, pole); ball(x, y, z+h+.02, .04, 'gold'); rod((x-ax*w*.62, y-ay*w*.62, z+h*.93), (x+ax*w*.62, y+ay*w*.62, z+h*.93), .018, pole)
    ox, oy = -ay*.03+ .0, ax*.03; top = z+h*.92; pts = [(-w/2, top), (w/2, top), (w/2, top-L*.75), (0, top-L), (-w/2, top-L*.75)]
    if ax and not ay: poly([(x+u, y+.03, v) for u, v in pts], .02, c, .006, 'y'); disc((x, y+.055, top-L*.4), (0, 1, 0), w*.26, .012, mark)
    else: poly([(x+.03, y+u, v) for u, v in pts], .02, c, .006, 'x'); disc((x+.055, y, top-L*.4), (1, 0, 0), w*.26, .012, mark)
def rocks(x, y, n=5, r=.09, spread=.15, c='rock', z=0):
    for _ in range(n): q = r*R.uniform(.5, 1.1); ball(x+R.uniform(-1, 1)*spread, y+R.uniform(-1, 1)*spread, z+q*.35, q, c, R.uniform(.8, 1.2), R.uniform(.8, 1.2), .75, 1)
def tuft(x, y, z=0, s=.09, c='grass'):
    for i in range(5): a = R.uniform(0, 6.3); rod((x, y, z), (x+math.cos(a)*s*.5, y+math.sin(a)*s*.5, z+s*R.uniform(.7, 1.2)), s*.16, c, .003, 6, 0)
def snow(x, y, z, w, d, th=.05):
    """Rounded snow cap on a flat top; for roofs, scatter ball(..., 'snow', sz=.4)."""
    box(x, y, z, w, d, th, 'snow', min(th*.48, .04))
def icicles(p, q, n=6, L=.12):
    for i in range(n): t = (i+.5)/n; a = [p[k]+(q[k]-p[k])*t for k in range(3)]; rod(tuple(a), (a[0], a[1], a[2]-L*R.uniform(.5, 1.1)), .022, 'ice', .002, 8, 0)
def rune(x, y, z, s=.1, face='l', kind=0, c='rune'):
    """Glowing carved rune on a visible face."""
    K = [[(0, 0, 0, 1), (0, .95, .45, .62), (0, .6, .45, .28)], [(0, 0, 0, 1), (0, 1, .45, .7), (.45, .7, 0, .45), (0, .45, .45, 0)], [(.22, 0, .22, 1), (.22, .55, 0, .9), (.22, .55, .45, .9)], [(0, 0, 0, 1), (.45, 0, .45, 1), (0, .75, .45, .35)], [(0, 1, .45, .5), (.45, .5, 0, 0)]][kind % 5]
    for u0, v0, u1, v1 in K:
        a, b = ((x+(u0-.22)*s, y+.01, z+v0*s), (x+(u1-.22)*s, y+.01, z+v1*s)) if face == 'l' else ((x+.01, y-(u0-.22)*s, z+v0*s), (x+.01, y-(u1-.22)*s, z+v1*s)); rod(a, b, s*.085, mat(c, emit=1.25), n=8, bevel=0)
def pad(s, c='dirt', z=.03, ins=.03, edge=None):
    """Trodden ground or paving under a building (rounded square)."""
    box(ins, ins, 0, s-2*ins, s-2*ins, z, c, .012)
    if edge:
        for a, k in _run(ins, s-ins, .16): box(a+.005, s-ins-.05, 0, k-.01, .07, z+.03, edge, .015); box(s-ins-.05, a+.005, 0, .07, k-.01, z+.03, edge, .015)

# ---------- scene, light, camera, render ----------
def reset(seed=1):
    """Start a new sprite. Call before modelling."""
    bpy.ops.wm.read_factory_settings(use_empty=True); _M.clear(); R.seed(seed); sc = bpy.context.scene
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.60, .74, 1, 1); bg.inputs[1].default_value = .62
    def sun(az, el, e, col, ang):
        L = bpy.data.lights.new('l', 'SUN'); L.energy = e; L.color = col; L.angle = ang; o = bpy.data.objects.new('l', L); sc.collection.objects.link(o)
        d = Vector((math.cos(az)*math.cos(el), math.sin(az)*math.cos(el), math.sin(el))); o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    # camera looks from game (+x,+y) = Blender (+1,-1): azimuth -45 deg. Key from the viewer's left and above.
    sun(math.radians(-112), math.radians(56), 3.0, (1, .92, .78), .16); sun(math.radians(20), math.radians(25), .55, (.6, .75, 1), .5)
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.device = 'CPU'; c.samples = SAMPLES; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.use_adaptive_sampling = True
    sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'; sc.render.film_transparent = True; sc.render.threads_mode = 'FIXED'; sc.render.threads = int(os.environ.get('VK_THREADS', '2'))
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
def shoot(name, s, up=2., side=.35, down=.18, shadow=True, tw=TW):
    """Render to OUT/name.png + a line of placing data. s = footprint, up = tallest thing in units (z), side = spare room left/right in tiles.
    Pixel (ax,ay) in the picture is the footprint's back corner, game point (0,0,0)."""
    sc = bpy.context.scene; W = (s+2*side); H = s/2+up*.6124+down+.1      # in tile widths
    px, py = math.ceil(W*tw), math.ceil(H*tw); sc.render.resolution_x = px; sc.render.resolution_y = py; sc.render.resolution_percentage = 100
    cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); sc.collection.objects.link(o); sc.camera = o
    cam.sensor_fit = 'HORIZONTAL'; cam.ortho_scale = px/tw*math.sqrt(2); el = math.radians(30); d = Vector((math.cos(el)/math.sqrt(2), -math.cos(el)/math.sqrt(2), math.sin(el)))
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); bpy.context.view_layer.update(); upv = o.matrix_world.to_quaternion() @ Vector((0, 1, 0))
    ay = (up*.6124+.1)*tw; ax = px/2; o.location = d*30+upv*((ay-py/2)/tw*math.sqrt(2)); cam.clip_end = 100
    if shadow:
        q = 12; me = bpy.data.meshes.new('g'); me.from_pydata([(-q, -q, 0), (q, -q, 0), (q, q, 0), (-q, q, 0)], [], [(0, 1, 2, 3)]); g = _add(me, None); g.is_shadow_catcher = True
    os.makedirs(OUT, exist_ok=True); sc.render.filepath = f'{OUT}/{name}.png'; bpy.ops.render.render(write_still=True)
    json.dump(dict(ax=ax, ay=ay, w=px, h=py, tw=tw, s=s), open(f'{OUT}/{name}.json', 'w')); return f'{OUT}/{name}.png'

# ---------- running a file of models ----------
SPRITES = {}
def sprite(name, s=1.5, up=1.6, levels=6, variants=1, dirs=0, side=.35, down=.18, shadow=True, tw=TW):
    """Decorator. The function gets (level) or, with variants>1, (level, variant 0..n-1). Pictures are called name_<level>[_<variant or direction>].
    dirs=16: a turning part. Model it pointing along +x, centred on (s/2,s/2); it is turned for you in 16 steps, step i pointing at angle i*22.5 degrees
    measured from +x towards +y (game axes)."""
    def w(fn): SPRITES[name] = dict(fn=fn, s=s, up=up, levels=levels if isinstance(levels, (list, tuple)) else range(1, levels+1), variants=variants, dirs=dirs, side=side, down=down, shadow=shadow, tw=tw); return fn
    return w
def _top():
    bpy.context.view_layer.update(); return max([(o.matrix_world @ Vector(c)).z for o in bpy.data.objects if o.type in ('MESH', 'CURVE') for c in o.bound_box] or [0])
class _slot:
    """At most 4 renders at a time on this machine, whoever starts them."""
    def __enter__(s):
        import fcntl, time
        while True:
            for i in range(4):
                f = open(f'/tmp/vk_slot{i}', 'w')
                try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); s.f = f; return
                except OSError: f.close()
            time.sleep(.15)
    def __exit__(s, *a): s.f.close()
def main():
    """python m_x.py [--final] [--sheet out.png] [name | name_level | name_level_variant ...]   Without --final: small quick previews in OUT/preview."""
    import sys, zlib, time; global OUT, SAMPLES
    a = sys.argv[1:]; final = '--final' in a; sheet = a[a.index('--sheet')+1] if '--sheet' in a else None; want = [q for i, q in enumerate(a) if not q.startswith('--') and not (i and a[i-1] == '--sheet')]
    OUT = OUT if final else OUT+'/preview'; SAMPLES = int(os.environ.get('VK_SPP', 28)) if final else 10; os.environ['VK_THREADS'] = '1'; made = []
    for n, q in SPRITES.items():
        for l in q['levels']:
            for v in range(q['dirs'] or q['variants']):
                name = f'{n}_{l}'+(f'_{v}' if q['dirs'] or q['variants'] > 1 else '')
                if want and not (n in want or f'{n}_{l}' in want or name in want): continue
                if q['dirs'] and not final and name not in want and v not in (1, 4): continue
                reset(zlib.crc32(name.encode()) if not q['dirs'] else zlib.crc32(f'{n}{l}'.encode()))
                brand(n, l)
                try:
                    q['fn'](*((l, v) if q['variants'] > 1 else (l,)))
                    if q['dirs']: spin([o for o in bpy.data.objects if o.type in ('MESH', 'CURVE')], q['s']/2, q['s']/2, v*360/q['dirs'])
                    z = _top(); bpy.context.scene.render.threads = 1
                    if z > q['up']+.02: print(f'! {name}: {z:.2f} tall but up={q["up"]}: it will be cut off')
                    with _slot(): p = shoot(name, q['s'], max(q['up'], .1), q['side'], q['down'], q['shadow'], (int(os.environ.get('VK_ALLTW', 0)) or q['tw']) if final else q['tw']//2)
                    d = json.load(open(p[:-3]+'json')); d['z'] = round(z, 3); json.dump(d, open(p[:-3]+'json', 'w')); made.append(p)
                except Exception: import traceback; print('FAILED', name); traceback.print_exc()
    if sheet and made: contact(made, sheet)
    print(len(made), 'pictures')
def grade(im):
    """The finishing pass every sprite gets: faint shadow haze removed, a bit more colour and punch."""
    import numpy as np; from PIL import Image
    a = np.asarray(im.convert('RGBA')).astype('f4')/255; rgb, al = a[..., :3], a[..., 3:]; al = np.clip((al-.10)/.90, 0, 1); g = (rgb*[.3, .59, .11]).sum(-1, keepdims=True)
    rgb = g+(rgb-g)*1.14; rgb = np.clip(rgb, 0, 1); rgb = rgb+(rgb*rgb*(3-2*rgb)-rgb)*.28; h, w = al.shape[:2]; e = 14; fx = np.clip(np.minimum(np.arange(w), w-1-np.arange(w))/e, 0, 1)[None, :, None]
    return Image.fromarray((np.concatenate([np.clip(rgb, 0, 1), al*fx], -1)*255+.5).astype('u1'))
def contact(files, out, bg=(122, 188, 70), width=1500):
    """Graded pictures side by side on village grass, feet lined up, with names."""
    from PIL import Image, ImageDraw
    ims = [(os.path.basename(f)[:-4], grade(Image.open(f))) for f in files]; rows = [[]]; x = 0
    for n, i in ims:
        if x+i.width > width and rows[-1]: rows.append([]); x = 0
        rows[-1].append((n, i)); x += i.width
    H = sum(max(i.height for _, i in r)+16 for r in rows); c = Image.new('RGB', (max(sum(i.width for _, i in r) for r in rows), H), bg); d = ImageDraw.Draw(c); y = 0
    for r in rows:
        h = max(i.height for _, i in r); x = 0
        for n, i in r: c.paste(i, (x, y+h-i.height), i); d.text((x+4, y+h+2), n, fill=(20, 40, 10)); x += i.width
        y += h+16
    c.save(out); print('sheet', out)
