"""A chunky cartoon person for the Viking village (warriors in m_crew.py, villagers anywhere else). Built with vk.py's parts.

    from vk import *
    from rig import *
    @sprite('smith', s=1, up=1.0, levels=[1], side=-.1, down=-.1, shadow=False)
    def smith(l):
        person(dict(skin='#eeb489', hair='short', hairc='#8a3d1c', beard='full', top='#b5713a', apron='leather', trousers='dark', boots='deep',
                    hand_r=lambda: hammer(.24)), work(.3), turn=20, at=(.5, .5, 0))

person(look, pose, turn=0, at=(0,0,0), scale=1) -> the Person. Feet at `at`, about .8 tall, FACING +x. The viewer stands at (+x,+y), so
turn=20 is three-quarter towards the viewer, facing right; turn=-70..-90 is three-quarter away, facing right; turn=70 faces left. The person's
RIGHT hand is on the +y side (nearest the viewer).

LOOK (all optional; colours are PAL names or '#hex')
  build   dict(w=1 chest width, belly=0..1, arm=1, leg=1 thickness, legh=1 leg length, head=1, hand=1, boot=1, tall=1 torso length)
  skin, female=True (slimmer face, lashes, lips), eye (iris colour), browc, brow = tilt in degrees (+ angry, - worried), lid 0..1, mouth 'smile' 'grin' 'open' 'flat' 'grit'
  hair    None 'short' 'long' 'wild' 'braid' 'twin' 'bun' 'mohawk' 'topknot'      hairc
  beard   None 'stubble' 'short' 'full' 'long' 'braid' 'fork' 'tash'              beardc
  helmet  None or a function called in the head frame: cap() horned() crown() hood() winged() are here
  top (shirt colour), sleeve (None = bare arms), chest (function in the chest frame: vest(), plate(), straps(), mail() ...)
  shoulder (function called once per shoulder at the shoulder joint: pauldron(), furpad())
  skirt (tunic colour below the belt), skirtl length, belt, buckle, apron
  trousers, boots, bootfur, bracer
  cloak (colour), cloakl length, cloakw width (1), fur (collar colour)
  hand_r, hand_l  functions that model the thing held: shaft along +z through (0,0,0) = the fist, striking edge towards +x
  back    function in the chest frame: things worn on the back (back is at x = -.12)
POSE (all optional, degrees and units)
  bob (up), lean (torso forward), side (torso to its right), twist (chest turned to the right), shift (body forward), head=(nod down, turn right), hiproll
  hr, hl  hand targets (x forward, y to the RIGHT of the person, z up) measured from the hips at rest height, before lean. Reach is about .27 from the shoulder,
          which sits at (0, +-.17, .22).      gr, gl  direction the held thing points (same axes)      fr, fl  way its edge faces (default: away from the body)
  er, el = elbow direction (default out, back and down)
  footr, footl  (x forward, z height, toe pitch: + toe down, y sideways)      sway 0..1 cloak and hair blown back
  pitch (whole body tipped forward about the feet, -85 = flat on the back), lift (raised off the ground), back (slid forward)
Ready poses: stand(t) walk(t) run(t) work(t) sit(t) cheer(t) carry(t): t 0..1 goes once round the loop. Change one: {**run(.2), 'hr': (.2, .1, .1)}.
FRAMES: with frame(M): ... puts everything modelled inside at Blender matrix M. A Person has .M (dict: root hips chest head hand_r hand_l foot_r foot_l) for adding things later.
Shapes: sweep(points, radii, colour, flat) one smooth tapered limb or lock; loft(rings, colour) rings are (z, cx, rx, ry); skin-smooth colour: flat(c).
Interface is stable: keys may be added, never changed.
"""
import vk, math
from vk import *
from mathutils import Vector, Matrix
_F = {}
def flat(c, rough=.55, edge=.0):
    """Plain smooth colour (no worn edges, no variation), quick to render."""
    if not isinstance(c, str): return c
    if c in ('gold', 'gold2', 'steel', 'bronze', 'rune', 'fire', 'ember'): return mat(c)
    k = (c, rough); m = _F.get(k)
    try:
        if m and m.name: return m
    except ReferenceError: pass
    m = _F[k] = bpy.data.materials.new('f'+str(k)); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*hx(c), 1); b.inputs['Roughness'].default_value = rough; return m
def glow(c, e=1.2):
    """Shines in its own colour (stronger than about 1.25 only bleaches to white)."""
    return mat(c, emit=min(e, 1.25))
class frame:
    def __init__(s, M): s.M = M
    def __enter__(s): s.b = set(o.name for o in bpy.data.objects); return s
    def __exit__(s, *a):
        for o in bpy.data.objects:
            if o.name not in s.b: o.matrix_basis = s.M @ o.matrix_basis
def Tr(x=0, y=0, z=0): return Matrix.Translation(G(x, y, z))
def fwd(a): return Matrix.Rotation(math.radians(a), 4, 'Y')          # tips +z towards +x
def yaw(a): return Matrix.Rotation(-math.radians(a), 4, 'Z')         # turns +x towards +y
def tip(a): return Matrix.Rotation(math.radians(a), 4, 'X')          # tips +z towards +y
def aim(p, up, face):
    """Matrix at game point p with local z along `up` and local x as near as possible to `face`."""
    z = G(*up).normalized(); x = G(*face); x = x-z*x.dot(z); x = x.normalized() if x.length > 1e-4 else z.orthogonal().normalized(); y = z.cross(x)
    M = Matrix((x, y, z)).transposed().to_4x4(); M.translation = G(*p); return M
def gp(M, x=0, y=0, z=0): v = M @ G(x, y, z); return (v.x, -v.y, v.z)
def _soft(o, n=1):
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; return o
def loft(rings, c, n=16, sub=1, pw=2.):
    """Smooth solid from stacked rings (z, cx, rx, ry[, cy]). pw>2 = squarer."""
    v, f = [], []; k = len(rings); e = 2/pw
    for q in rings:
        z, cx, rx, ry = q[:4]; cy = q[4] if len(q) > 4 else 0
        for i in range(n): a = 2*math.pi*i/n; ca, sa = math.cos(a), math.sin(a); v.append((cx+rx*math.copysign(abs(ca)**e, ca), cy+ry*math.copysign(abs(sa)**e, sa), z))
    for j in range(k-1):
        for i in range(n): f.append((j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i))
    f += [tuple(range(n)), tuple(range((k-1)*n, k*n))]; return _soft(mesh(v, f, flat(c), 0, True), sub)
def sweep(pts, rs, c, flat_=1., n=10, m=4, up=(0, 0, 1)):
    """Smooth tapered solid along a curve through pts, radius rs[i] at each. flat_<1 squashes it across `up`."""
    P0 = [Vector(p) for p in pts]; K = len(P0); C = []; r = []
    for i in range(K-1):
        a, b, d, e = P0[max(0, i-1)], P0[i], P0[i+1], P0[min(K-1, i+2)]
        for j in range(m): t = j/m; C.append(.5*(2*b+(d-a)*t+(2*a-5*b+4*d-e)*t*t+(3*b-a-3*d+e)*t*t*t)); s = t*t*(3-2*t); r.append(rs[i]+(rs[i+1]-rs[i])*s)
    C.append(P0[-1]); r.append(rs[-1]); d0, d1 = (C[1]-C[0]).normalized(), (C[-1]-C[-2]).normalized()
    C = [C[0]-d0*r[0]*.85, C[0]-d0*r[0]*.5]+C+[C[-1]+d1*r[-1]*.5, C[-1]+d1*r[-1]*.85]; r = [r[0]*.35, r[0]*.8]+r+[r[-1]*.8, r[-1]*.35]
    v, f = [], []; N = len(C); U = Vector(up)
    for i, p in enumerate(C):
        d = (C[min(N-1, i+1)]-C[max(0, i-1)]).normalized(); s = d.cross(U); s = s.normalized() if s.length > .05 else d.orthogonal().normalized(); w = s.cross(d); U = w
        for j in range(n): a = 2*math.pi*j/n; v.append(tuple(p+s*r[i]*math.cos(a)+w*r[i]*flat_*math.sin(a)))
    for i in range(N-1):
        for j in range(n): f.append((i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j))
    f += [tuple(range(n)), tuple(range((N-1)*n, N*n))]; return _soft(mesh(v, f, flat(c), 0, True))
def _ik(a, b, l1, l2, pole):
    a, b, pole = Vector(a), Vector(b), Vector(pole); d = b-a; L = max(.02, d.length); u = d/L; L2 = min(L, (l1+l2)*.985); b = a+u*L2
    x = (l1*l1-l2*l2+L2*L2)/(2*L2); h = math.sqrt(max(0, l1*l1-x*x)); q = pole-u*pole.dot(u); q = q.normalized() if q.length > 1e-4 else Vector((0, 0, -1)); return a+u*x+q*h, b

# ---------- ready poses ----------
S_, C_ = lambda t: math.sin(2*math.pi*t), lambda t: math.cos(2*math.pi*t)
def stand(t=0, **k): s = S_(t); return {**dict(bob=-.004+.004*s, lean=2+s, hr=(.07, .23, .02+.005*s), hl=(.07, -.23, .02+.005*s), gr=(.3, .1, 1), gl=(.3, -.1, 1), footr=(-.02, 0, 0, .085), footl=(.03, 0, 0, -.085), head=(2*s, 0), sway=.1+.04*s), **k}
def _step(t, st, lift):
    t %= 1
    if t < .5: q = t/.5; return (st*(1-2*q), max(0, q-.65)*.12, max(0, (q-.6))*70-(max(0, .2-q))*90)
    q = (t-.5)/.5; e = q*q*(3-2*q); return (-st+2*st*e, .04*(1-q)+math.sin(q*math.pi)*lift, 60*(1-q)-24*q)
def run(t=0, st=.15, lift=.09, lean=16, arm=.13, bob=.035, **k):
    a, b = _step(t, st, lift), _step(t+.5, st, lift); c = C_(t); up = abs(S_(t+.07))
    return {**dict(bob=-.02+bob*up, lean=lean, twist=-14*c, hr=(-.0-arm*c+.05, .21, .06+.05*abs(c)), hl=(.05+arm*c, -.21, .06+.05*abs(c)), gr=(.4, .15, 1), gl=(.4, -.15, 1), footr=(*a, .06), footl=(*b, -.06), head=(-lean*.7+3*up, 0), sway=.75+.15*S_(2*t)), **k}
def walk(t=0, **k): return run(t, **{**dict(st=.085, lift=.045, lean=5, arm=.07, bob=.014, sway=.25), **k})
def work(t=0, **k):
    """Hammering or chopping with the right hand."""
    u = max(0, S_(t)); return stand(0, **{**dict(lean=12-10*u, hr=(.2-.12*u, .15, .06+.3*u), gr=(1-1.3*u, 0, .35+u), hl=(.2, -.1, .04), footr=(-.06, 0, 0, .09), footl=(.07, 0, 0, -.08), head=(8-6*u, 0)), **k})
def sit(t=0, **k): s = S_(t); return {**dict(bob=-.10, lean=4+s, hr=(.14, .13, .03), hl=(.14, -.13, .03), footr=(.17, 0, -8, .08), footl=(.17, 0, -8, -.08), head=(2*s, 0)), **k}
def cheer(t=0, **k): u = abs(S_(t)); return stand(0, **{**dict(bob=.02*u, lean=-6, hr=(.05, .27, .40+.06*u), hl=(.05, -.27, .40+.06*u), gr=(.1, .2, 1), gl=(.1, -.2, 1), head=(-10, 0)), **k})
def carry(t=0, **k): return walk(t, **{**dict(hr=(.18, .1, .10), hl=(.18, -.1, .10), gr=(0, 0, 1), gl=(0, 0, 1)), **k})

# ---------- hats, in the head frame (origin at the neck; the head is about .14 in radius with its centre at z .14) ----------
def cap(c='iron', band='bronze', nose=True, spike=None, rivets=True, k=1.):
    """Round Viking helmet."""
    loft([(.158, -.006, .150*k, .154*k), (.21, -.008, .143*k, .146*k), (.255, -.01, .112*k, .114*k), (.288, -.012, .06*k, .06*k), (.297, -.012, .02, .02)], c)
    _ring(.166, .158*k, .02, band); sweep([(.146*k, 0, .175), (.115*k, 0, .25), (0, 0, .302*k), (-.12*k, 0, .25)], [.017]*4, band)
    if nose: sweep([(.158*k, 0, .18), (.172*k, 0, .125)], [.017, .02], band)
    if spike: rod((-.01, 0, .28), (-.01, 0, .37), .028, spike, .004)
    if rivets:
        for a in (-1.1, -.55, .55, 1.1, 1.7): ball((.158*k)*math.cos(a), (.160*k)*math.sin(a), .168, .012, 'gold' if band != 'gold' else 'steel')
def _ring(z, r, th, c, ry=None, cx=-.005, h=1.2):
    ry = ry or r*1.02; n = 20; v = []; f = []
    for i in range(n):
        a = 2*math.pi*i/n
        for d, e in ((0, -h), (1, -h*.6), (1, h*.6), (0, h), (-1, 0)): v.append((cx+(r+d*th*.6)*math.cos(a), (ry+d*th*.6)*math.sin(a), z+e*th))
    for i in range(n):
        for j in range(5): f.append((i*5+j, i*5+(j+1) % 5, ((i+1) % n)*5+(j+1) % 5, ((i+1) % n)*5+j))
    return mesh(v, f, flat(c), 0, True)
def horns(c='bone', s=1., tipc=None, z=.22):
    for q in (1, -1):
        sweep([(-.01, q*.125, z), (0, q*(.125+.075*s), z+.012*s), (.012, q*(.125+.115*s), z+.075*s), (.02, q*(.125+.098*s), z+.15*s)], [.034*(.6+.4*s), .031*s, .021*s, .006], c); ball(-.01, q*.137, z, .036, 'bronze' if not tipc else tipc, 1, .7, 1)
def horned(c='iron', band='bronze', s=1., horn='bone'): cap(c, band); horns(horn, s, band)
def winged(c='gold', wing='snow', s=1.):
    cap(c, 'gold2' if c == 'gold' else 'gold', nose=False)
    for q in (1, -1):
        for i in range(3): sweep([(-.0-.01*i, q*.15, .19+.02*i), (-.05-.02*i, q*(.175+.01*i), .24+.035*i), (-.12*s-.01*i, q*(.185+.015*i), .25+.075*i*s)], [.02, .03, .008], wing, .5)
def crown(c='gold', gem='red', n=7, h=.07, z=.19, r=.15):
    _ring(z, r, .022, c)
    for i in range(n): a = 2*math.pi*i/n+.0; x, y = r*math.cos(a), r*1.02*math.sin(a); rod((x, y, z), (x*1.08, y*1.08, z+h), .026, c, .008); ball(x*1.09, y*1.09, z+h, .015, c)
    ball(r*1.03, 0, z, .022, gem)
def hood(c='green', trim=None, peak=.05):
    """Cloth hood round the face, open at the front."""
    n, m = 14, 9; v, f = [], []
    for j in range(m+1):                                   # j: from the face opening back to the nape
        b = j/m
        for i in range(n+1):
            a = math.pi*(-.12+1.24*i/n); rr = .165*(math.cos(b*math.pi*.5)**.55 if b < 1 else 0)+.004; x = .085-.27*b; lift = peak*max(0, math.sin(a))*(1-abs(b-.35))
            v.append((x+.05*max(0, math.sin(a)), rr*math.cos(a), .135+rr*1.08*math.sin(a)+lift))
    for j in range(m):
        for i in range(n): f.append((j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i))
    o = mesh(v, f, flat(c), 0, True); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .024; q.offset = 1; _soft(o)
    sweep([(.09+.05*max(0, math.sin(a)), .168*math.cos(a), .135+.181*math.sin(a)+peak*max(0, math.sin(a))*.65) for a in [math.pi*(-.14+1.28*i/8) for i in range(9)]], [.018]*9, trim or c)
    loft([(-.05, -.01, .135, .185), (-.01, -.01, .125, .16), (.035, -.02, .09, .12)], c)

# ---------- clothes and armour, in the chest frame (origin at the hips; chest centre z .17, front x about .12, half width .165) ----------
class _B: w = 1.; belly = 0.; tall = 1.
def _body(g=0., z0=-.04, z1=.285):
    b = _B; R0 = [(-.05, 0, .085, .108), (.0, .0, .092, .112), (.04, .004+.03*b.belly, .092+.05*b.belly, .112+.03*b.belly), (.10, .006+.026*b.belly, .106+.045*b.belly, .137+.02*b.belly), (.17, .008, .120, .168), (.225, .002, .108, .165), (.262, -.004, .078, .118), (.285, -.004, .05, .062)]
    return [(z*b.tall, cx, rx*(.6+.4*b.w)+g, ry*b.w+g) for z, cx, rx, ry in R0 if z0-1e-6 <= z <= z1+1e-6]
def vest(c='leather', trim=None, z0=0., z1=.262):
    """Close-fitting jerkin over the shirt."""
    loft(_body(.012, z0, z1), c, sub=2)
    if trim: r = _body(.016, z0, z1)[0]; _ring(r[0]+.008, r[2], .013, trim, r[3], r[1])
def plate(c='steel', trim='gold', gem=None, neck=True):
    """Breastplate."""
    loft(_body(.020, .04, .262), c, sub=2); b = _B; z = .17*b.tall; k = .6+.4*b.w
    r = _body(.022, .04, .262)[0]; _ring(r[0]+.008, r[2], .014, trim, r[3], r[1])
    if neck: sweep([(.03*k, .12*b.w, .262*b.tall), (.118*k, .062*b.w, .225*b.tall), (.146*k, 0, .19*b.tall), (.118*k, -.062*b.w, .225*b.tall), (.03*k, -.12*b.w, .262*b.tall)], [.014]*5, trim)
    if gem: ball(.143*k, 0, z-.0, .026, gem)
def straps(c='leather', stud='steel'):
    b = _B; k = .6+.4*b.w
    for q in ((1, -1)): sweep([(-.02, q*.10*b.w, .275*b.tall), (.112*k+.012, q*.055*b.w, .2*b.tall), (.112*k+.02, -q*.02*b.w, .12*b.tall), (.075*k+.03, -q*.095*b.w, .03)], [.018]*4, c, .6, up=(1, 0, 0))
    disc((.140*k+.004, 0, .15*b.tall), (1, 0, .1), .03, .02, stud, 14)
def mail(c='#8e98a8'):
    """Scale shirt: rows of rounded plates."""
    loft(_body(.012, 0, .262), c, sub=2); b = _B
    for j, (z, off) in enumerate(((.04, 0), (.085, .5), (.13, 0), (.175, .5), (.215, 0))):
        rr = [q for q in _body(.018)]; a0 = max(r for r in range(len(rr)) if rr[r][0] <= z*b.tall+1e-6); r0, r1 = rr[a0], rr[min(a0+1, len(rr)-1)]; t = (z*b.tall-r0[0])/max(1e-6, r1[0]-r0[0]); rx, ry, cx = [r0[i]+(r1[i]-r0[i])*t for i in (2, 3, 1)]
        for i in range(12): a = 2*math.pi*(i+off)/12; ball(cx+rx*math.cos(a), ry*math.sin(a), z*b.tall, .034, flat(c, .4, .2), .5+.5*abs(math.sin(a)), .5+.5*abs(math.cos(a)), .85, 2)
def pauldron(c='steel', trim='gold', r=.078, spike=None):
    loft([(-.03, 0, r*1.0, r*1.05), (.0, 0, r*.98, r*1.02), (.035, 0, r*.72, r*.75), (.055, 0, r*.3, r*.3)], c); _ring(-.024, r*1.0, .013, trim)
    if spike: rod((0, 0, .04), (0, 0, .115), .022, spike, .003)
def furpad(c='#8a6a4a', r=.05, n=7):
    for i in range(n): a = 2*math.pi*i/n; sweep([(r*.4*math.cos(a), r*.4*math.sin(a), .035), (r*1.15*math.cos(a), r*1.15*math.sin(a), .005), (r*1.55*math.cos(a), r*1.55*math.sin(a), -.045)], [.03, .034, .006], c, .8)
    ball(0, 0, .02, r*1.0, flat(c), 1, 1, .7)

# ---------- things to hold (shaft along +z, fist at 0, edge towards +x) ----------
def axe(L=.3, c='steel', shaft='wood', r=.018, s=1., double=False, trim=None, glowc=None):
    rod((0, 0, -L*.3), (0, 0, L*.78), r, shaft); z = L*.62
    for q in ((1, -1) if double else (1,)):
        P = [(.0, -.028), (.05, -.04), (.095, -.095), (.135, -.045), (.145, .0), (.135, .045), (.095, .095), (.05, .04), (0, .028)]
        poly([(q*x*s, -.016*s, z+y*s) for x, y in P], .032*s, c, .010, 'y')
        if trim: sweep([(q*.112*s, 0, z-.075*s), (q*.142*s, 0, z), (q*.112*s, 0, z+.075*s)], [.012*s, .015*s, .012*s], glowc and glow(glowc) or trim)
    if not double: rod((0, 0, z), (-.055*s, 0, z), .024*s, c, .016*s)
    rod((0, 0, z-.03*s), (0, 0, z+.035*s), r*1.7, trim or 'iron'); ball(0, 0, -L*.3, r*1.35, trim or 'iron')
def sword(L=.42, c='steel', hilt='gold', grip='leather', w=.034, glowc=None):
    rod((0, 0, -.055), (0, 0, .05), .017, grip); ball(0, 0, -.068, .025, hilt); rod((-.075, 0, .055), (.075, 0, .055), .018, hilt); z0 = .06
    mesh([(-w, 0, z0), (0, -.014, z0), (w, 0, z0), (0, .014, z0), (-w*1.05, 0, L*.82), (0, -.014, L*.82), (w*1.05, 0, L*.82), (0, .014, L*.82), (0, 0, L)], [(0, 1, 2, 3), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)], c, .004)
    if glowc:
        for i in range(3):
            for q in (1, -1): ball(0, q*.012, z0+(L-z0)*(.2+.22*i), .015, glow(glowc), .7, .5, 1.6)
def hammer(L=.3, c='iron', shaft='wood', s=1., trim=None, r=.02):
    rod((0, 0, -L*.3), (0, 0, L*.8), r, shaft); z = L*.8; box(-.085*s, -.05*s, z-.05*s, .17*s, .1*s, .1*s, c, .016*s)
    if trim:
        for x in (-.090, .067): box(x*s, -.055*s, z-.055*s, .023*s, .11*s, .11*s, trim, .006)
def spear(L=.75, c='steel', shaft='wood', s=1., trim=None, back=.4, r=.016):
    rod((0, 0, -L*back), (0, 0, L*(1-back)-.1*s), r, shaft); z = L*(1-back)-.12*s
    mesh([(-.045*s, 0, z+.045*s), (0, -.015*s, z+.03*s), (.045*s, 0, z+.045*s), (0, .015*s, z+.03*s), (0, 0, z+.17*s), (0, 0, z-.01)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (0, 1, 5), (1, 2, 5), (2, 3, 5), (3, 0, 5)], c, .004); rod((0, 0, z-.03), (0, 0, z+.02), r*1.7, trim or 'iron')
def staff(L=.8, c='wood', orb='rune', s=1., r=.018, back=.42):
    rod((0, 0, -L*back), (0, 0, L*(1-back)-.05), r, c); z = L*(1-back)
    for a in (0, 2.1, 4.2): sweep([(0, 0, z-.08), (.05*s*math.cos(a), .05*s*math.sin(a), z-.03), (.045*s*math.cos(a), .045*s*math.sin(a), z+.04*s)], [r, r*.9, r*.4], c)
    ball(0, 0, z, .04*s, glow(orb) if isinstance(orb, str) else orb)
def dagger(L=.2, c='steel', hilt='gold', grip='black', w=.026, glowc=None):
    rod((0, 0, -.04), (0, 0, .035), .015, grip); rod((-.035, 0, .038), (.035, 0, .038), .013, hilt); mesh([(-w, 0, .045), (0, -.01, .045), (w, 0, .045), (0, .01, .045), (w*.4, 0, L)], [(0, 1, 2, 3), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], glow(glowc, 1.) if glowc else c, .003)
def bow(H=.5, c='wood', trim='leather', pull=0., arrow=True, s=1., string='cream', r=.017):
    """Bow held at 0 with the arrow pointing along +x. pull = how far the string is drawn back."""
    h = H/2; sweep([(-.10*s, 0, h), (-.02*s, 0, h*.86), (.05*s, 0, h*.45), (.015, 0, 0), (.05*s, 0, -h*.45), (-.02*s, 0, -h*.86), (-.10*s, 0, -h)], [.008, r*.85, r*1.25, r*1.1, r*1.25, r*.85, .008], c); rod((.015, 0, -.045), (.015, 0, .045), r*1.5, trim)
    for q in (1, -1): rod((-.095*s, 0, q*h*.97), (-.10*s-pull, 0, 0), .0055, string, n=6)
    if arrow: rod((-.10*s-pull, 0, 0), (.16*s-pull*.35, 0, 0), .009, 'end', n=8); rod((.15*s-pull*.35, 0, 0), (.215*s-pull*.35, 0, 0), .024, 'steel', .002, n=8); poly([(-.10*s-pull, -.004, -.026), (-.04*s-pull, -.004, -.026), (-.02*s-pull, -.004, 0), (-.04*s-pull, -.004, .026), (-.10*s-pull, -.004, .026)], .01, 'red', 0, 'y')

# ---------- hair and beards, in the head frame ----------
def _hair(k, c, sway, female):
    if not k: return
    f = flat(c, .6, .1); cx = -.012
    def scalp(back=.02, g=.012): loft([(back, -.055, .085, .11), (.06, -.05, .108, .137), (.12, -.045, .118, .147+g*.4), (.175, -.022, .131, .147+g*.4), (.215, -.01, .14, .138+g*.3), (.255, -.012, .108, .108), (.287, -.014, .05, .05)], f, sub=2)
    b = -.10*sway
    if k == 'mohawk':
        for i in range(6): a = -.45+i*.44; x, z = .125*math.cos(a+.75)-.01, .15+.135*math.sin(a+.75); sweep([(x*.8, 0, z-.02), (x*1.25, 0, z+(.045 if i < 5 else .01)), (x*1.25-.045+b*.3, 0, z+.085-.012*abs(i-2))], [.042, .036, .006], f, .8)
        return
    if k == 'topknot': scalp(.05, .004); sweep([(-.03, 0, .27), (-.05, 0, .33), (-.11+b, 0, .33), (-.15+b, 0, .25)], [.03, .042, .036, .01], f); _ring(.29, .035, .012, 'gold', cx=-.035); return
    scalp(.06 if k in ('short', 'bun') else .02)
    fr = [(.13, .055, .20), (.135, -.01, .215), (.12, -.07, .205)]                      # fringe
    for i, (x, y, z) in enumerate(fr): sweep([(.03, y*.6, .275), (x*.86, y*.95, z+.035), (x+.005, y*1.25+.016, z-.012)], [.03, .034, .010], f, .7)
    for q in (1, -1): sweep([(.04, q*.10, .235), (.065, q*.14, .18), (.05, q*.155, .115)], [.03, .031, .012], f, .7)
    if k == 'short':
        for q in (1, -1): sweep([(-.05, q*.13, .16), (-.07, q*.14, .09), (-.06, q*.12, .045)], [.034, .034, .01], f)
    if k == 'wild':
        for i in range(9): a = math.pi*(.42+1.16*i/8); x, y = math.cos(a), math.sin(a); sweep([(x*.10, y*.11, .2), (x*.17+b*.3, y*.17, .17), (x*.215+b, y*.20, .10+.03*(i % 2))], [.045, .04, .006], f)
        for i in range(6): a = -.9+i*1.05; x, y = math.cos(a), math.sin(a); sweep([(x*.05-.01, y*.06, .26), (x*.10-.02+b*.3, y*.11, .305), (x*.15-.05+b*.5, y*.15, .335)], [.04, .032, .005], f)
    if k in ('long', 'braid', 'twin'):
        for i in range(5): a = math.pi*(.62+.76*i/4); x, y = math.cos(a), math.sin(a); L = -.10 if k == 'long' else .0; sweep([(x*.11, y*.12, .16), (x*.15+b*.25, y*.15, .07), (x*.155+b*.8, y*(.15 if k == 'long' else .09), L)], [.045, .045, .014], f)
    if k == 'long':
        for q in (1, -1): sweep([(.02, q*.145, .17), (.03+b*.2, q*.165, .06), (.05+b*.6, q*.15, -.05)], [.034, .038, .01], f)
    def plait(P, r):
        n = len(P)
        for i in range(n): x, y, z = P[i]; ball(x, y, z, r*(1-.09*i), f, 1.05, 1.1, .92)
        x, y, z = P[-1]; ball(x, y, z-r*.6, r*.62, 'gold'); sweep([(x, y, z-r*.7), (x-.01, y, z-r*2.4)], [r*.6, r*.2], f)
    if k == 'braid': plait([(-.12+b*.2, .02, .06), (-.13+b*.5, .075, .005), (-.10+b*.8, .13, -.045), (-.05+b, .165, -.095), (-.02+b*1.2, .175, -.145)] if sway < .5 else [(-.13-.05*i, .03+.02*i, .07-.028*i+.012*math.sin(i*2)) for i in range(5)], .042)
    if k == 'twin':
        for q in (1, -1): plait([(-.02+b*(.2+.2*i), q*(.155+.008*i), .07-.045*i*(1-.45*sway)) for i in range(5)], .036)
    if k == 'bun': ball(-.10, 0, .235, .062, f)
def _beard(k, c, sway):
    if not k: return
    f = flat(c, .6, .1); b = -.05*sway
    def tash(r=.026, d=.0):
        for q in (1, -1): sweep([(.158, q*.012, .082), (.15, q*.058, .070), (.118, q*.10, .052-d)], [r, r*1.08, .008], f)
    if k == 'tash': tash(.028, .02); return
    if k == 'stubble': loft([(-.002, .024, .076, .08), (.04, .022, .119, .125), (.066, .015, .130, .137), (.075, .012, .10, .12)], c); return
    L = dict(short=.035, full=.085, long=.17, braid=.15, fork=.14)[k]
    loft([(-L*.55, .065, .05, .055), (-L*.2, .055, .085, .09), (.025, .035, .114, .127), (.06, .022, .127, .142), (.085, .0, .118, .144), (.115, -.02, .08, .142)], f, sub=2)
    for q in (1, -1): sweep([(.02, q*.142, .135), (.045, q*.142, .08), (.075, q*.105, .02)], [.022, .032, .02], f)
    if k in ('full', 'long', 'short'):
        n = 5
        for i in range(n): u = (i-(n-1)/2)/((n-1)/2); sweep([(.115-.03*abs(u), u*.08, .035), (.13-.03*abs(u)+b*.3, u*.075, -L*.45), (.12-.03*abs(u)+b, u*.05, -L*(1.05-.35*abs(u)))], [.04, .036, .008], f)
    if k == 'braid':
        for i in range(4): ball(.105+b*i*.3, 0, -L*.4-.042*i, .040-.005*i, f, 1, 1.1, .95)
        ball(.105+b, 0, -L*.4-.155, .026, 'gold')
    if k == 'fork':
        for q in (1, -1): sweep([(.105, q*.035, .01), (.115+b*.4, q*.05, -.06), (.12+b, q*.055, -.125)], [.045, .034, .012], f); _r = ball(.117+b*.6, q*.053, -.078, .034, 'gold', 1, 1, .5)
    tash(.03 if k != 'short' else .025, .012)
def _face(L):
    sk, fe = flat(L.get('skin', '#f0b98d')), L.get('female'); lid, br, mo = L.get('lid', .18), L.get('brow', 12), L.get('mouth', 'flat')
    if fe: loft([(.002, .035, .05, .05), (.03, .03, .088, .088), (.075, .018, .120, .126), (.125, .004, .135, .142), (.18, -.004, .138, .142), (.23, -.01, .11, .112), (.262, -.012, .06, .06), (.272, -.012, .02, .02)], sk, sub=2)
    else: loft([(-.012, .03, .065, .07), (.02, .028, .102, .112), (.06, .02, .124, .136), (.11, .006, .134, .142), (.17, -.004, .138, .141), (.225, -.01, .112, .113), (.26, -.012, .062, .062), (.271, -.012, .02, .02)], sk, sub=2)
    for q in (1, -1):
        ball(-.012, q*.143, .108, .034, sk, .75, .55, 1.1)
        ey, ex = .054, .118; ball(ex, q*ey, .134, .037, flat('#ffffff', .25), .72, .92, 1.08); ball(ex+.020, q*(ey-.006), .132, .0225, flat(L.get('eye', '#3b6ea5'), .2), .5, .95, 1.05); ball(ex+.0275, q*(ey-.007), .132, .0135, flat('#15101c', .15), .45, .95, 1.05)
        ball(ex+.033, q*(ey-.007)+.007, .141, .0052, glow('#ffffff', 1.5))
        if lid: sweep([(ex+.016, q*(ey-.036), .160-lid*.045), (ex+.030, q*ey, .170-lid*.06), (ex+.004, q*(ey+.036), .160-lid*.045)], [.010, .014, .009], sk, .9)
        if fe: sweep([(ex+.024, q*(ey-.03), .160-lid*.04), (ex+.036, q*ey, .173-lid*.05), (ex+.008, q*(ey+.044), .163-lid*.02)], [.005, .0085, .005], '#2a1a1e')
        t = math.radians(br); bz = .190 if fe else .186; w = .012 if fe else .021
        bc = flat(L.get('browc') or L.get('hairc') or L.get('beardc') or '#6e4023'); sweep([(.148, q*.016, bz-.035*math.sin(t)), (.142, q*.056, bz+.006), (.112, q*.098, bz-.004+.02*math.sin(t))], [w*.95, w, w*.45], bc, .85)
        ball(.117, q*.083, .088, .022, flat(L.get('cheek', '#ee9474' if not L.get('pale') else L.get('skin')), .7), .35, .95, .7)
    nc = flat(L.get('nose', L.get('skin', '#f0b98d'))); ns = L.get('noses', .6 if fe else 1.); ball(.150+.012*ns, 0, .098, .031*ns, nc, 1, .95, .9); sweep([(.142, 0, .145), (.150+.01*ns, 0, .105)], [.014*ns, .02*ns], nc)
    if mo and not (L.get('beard') and L['beard'] not in ('stubble', 'tash') and mo == 'flat'):
        z = .052 if L.get('beard') not in ('full', 'long', 'braid', 'fork', 'short') else .046; X = .146 if not fe else .134
        if fe and mo in ('smile', 'flat'): e = .012 if mo == 'smile' else .002; sweep([(X-.012, .034, z+e), (X+.002, 0, z-.003), (X-.012, -.034, z+e)], [.004, .009, .004], '#c4473f')
        elif mo in ('smile', 'flat'): e = .014 if mo == 'smile' else 0; sweep([(X-.016, .044, z+e), (X, 0, z-.004), (X-.016, -.044, z+e)], [.005, .008, .005], '#7a2f28')
        elif mo == 'grit': sweep([(X-.016, .04, z), (X, 0, z), (X-.016, -.04, z)], [.013, .016, .013], '#fff6e6')
        else: loft([(z-.03, X-.022, .012, .018), (z-.015, X-.012, .02, .036), (z+.012, X-.010, .018, .044), (z+.02, X-.014, .01, .036)], '#5a1a1c'); sweep([(X-.006, .032, z+.013), (X+.008, 0, z+.013), (X-.006, -.032, z+.013)], [.008]*3, '#fff6e6')
def cloak(c, L=.36, sway=.1, w=1., fur=None, lining=None, z=.27, split=0, x=0.):
    """In the chest frame. Falls from the shoulders down the back."""
    n, m = 18, 8; v, f = [], []; sp = 1.92
    for j in range(m+1):
        t = j/m
        for i in range(n+1):
            u = -1+2*i/n; a = u*sp*(1-.12*t); r = (.10+.07*min(1, t*3))*(1+.32*t); fold = .014*t*math.cos(u*13); W = (.19*min(1, .62+t*2.2)*w)*(1+.26*t)
            v.append((x-(r+fold)*math.cos(a)-sway*.30*t**1.5*(1-.25*abs(u))+.0, (W+fold)*math.sin(a), z+.012-L*t*(1-.36*sway*t)-(.05*(1-t)*abs(u)) - .02*split*t*(i % 3 == 0)))
    for j in range(m):
        for i in range(n): f.append((j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i))
    o = mesh(v, f, flat(c, .7), 0, True); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .02; q.offset = 0; _soft(o)
    if lining:
        e = [v[m*(n+1)+i] for i in range(0, n+1, 2)]; sweep(e, [.016]*len(e), lining, m=2)
    if fur:
        for i in range(13):
            a = -2.5+5.0*i/12; r = (.105, .155*w); x0, y0 = -math.cos(a)*r[0]-.0, math.sin(a)*r[1]; zz = z-.004-.02*(1-math.cos(a))*.5
            sweep([(x0*.72, y0*.72, zz+.025), (x0*1.12, y0*1.08, zz+.012), (x0*1.38, y0*1.26, zz-.045)], [.034, .043, .008], fur, .9)

# ---------- the person ----------
class Person: pass
def person(look, pose=None, turn=0, at=(0, 0, 0), scale=1.):
    L, p = look, pose or stand(0); b = {**dict(w=1., belly=0., arm=1., leg=1., legh=1., head=1., hand=1., boot=1., tall=1.), **L.get('build', {})}
    _B.w, _B.belly, _B.tall = b['w'], b['belly'], b['tall']; me = Person(); me.M = M = {}; sk = flat(L.get('skin', '#f0b98d')); sway = p.get('sway', .1)
    hz = .195*b['legh']; root = Tr(*at) @ yaw(turn) @ Matrix.Scale(scale, 4) @ Tr(p.get('back', 0), 0, p.get('lift', 0)) @ fwd(p.get('pitch', 0)); M['root'] = root; hips = Tr(p.get('shift', 0), 0, hz+p.get('bob', 0)) @ tip(p.get('hiproll', 0)); lean, tw = p.get('lean', 0), p.get('twist', 0)
    chest = hips @ yaw(tw) @ tip(p.get('side', 0)) @ fwd(lean); nod, ht = p.get('head', (0, 0)); hs = b['head']*1.06; head = chest @ Tr(.012, 0, .262*b['tall']) @ yaw(ht-tw*.8) @ fwd(nod-9) @ Matrix.Scale(hs, 4)
    with frame(root):
        # legs
        for q, k in ((1, 'footr'), (-1, 'footl')):
            fx, fz, fp, fy = (tuple(p.get(k, (0, 0, 0, q*.085)))+(q*.085,))[:4]; a = gp(hips, 0, q*.058*(.5+.5*b['w']), .0); bt = b['boot']*1.16; F = Tr(fx, fy*(.6+.4*b['w']), fz) @ yaw(q*8) @ Tr(.05, 0, 0) @ fwd(fp) @ Tr(-.05, 0, 0); M['foot_r' if q > 0 else 'foot_l'] = F
            an = Vector(gp(F, -.005, 0, .075*bt)); ln = max(.060*b['legh'], (an-Vector(a)).length*.515); kn, an = _ik(a, an, ln, ln, (1, q*.35, .1)); g = b['leg']; sweep([a, tuple(kn), tuple(an)], [.058*g, .054*g, .048*g], L.get('trousers', 'dark'))
            with frame(F):
                bc = L.get('boots', 'deep'); s = bt; sweep([(-.028*s, 0, .042*s), (.02*s, 0, .042*s), (.075*s, 0, .037*s)], [.044*s, .046*s, .043*s], bc, .86); loft([(.05*s, -.006, .042*s, .043*s), (.085*s, -.008, .045*s, .047*s), (.115*s, -.01, .050*s, .052*s)], bc)
                box(-.064*s, -.041*s, 0, .172*s, .082*s, .02*s, L.get('sole', 'black'), .012)
                if L.get('bootfur'):
                    for i in range(7): t = i*.9; ball(-.01+.047*s*math.cos(t), .049*s*math.sin(t), .115*s, .024*s, flat(L['bootfur']))
                if L.get('bootcap'): ball(.085*s, 0, .042*s, .041*s, L['bootcap'], 1, 1.05, .85)
        # hips and skirt
        with frame(hips):
            sway2 = sway
            if L.get('skirt'):
                sl = L.get('skirtl', .12); w = b['w']; by = b['belly']; loft([(-sl, .0-.02*sway2, .142+.02*by, .158*w+.012*by), (-sl+.004, .0-.02*sway2, .143+.02*by, .159*w+.012*by), (-sl+.02, .0-.018*sway2, .141+.02*by, .157*w+.012*by), (-sl*.55, -.01*sway2, .126+.03*by, .147*w+.02*by), (.0, 0, .098+.03*by, .118*w+.02*by), (.035, 0, .09, .11*w)], L['skirt'], sub=2)
                if L.get('hem'): _ring(-sl+.012, .134+.02*by, .018, L['hem'], .150*w+.012*by, -.02*sway2)
        with frame(chest):
            loft(_body(), L.get('top') or sk, sub=2)
            if L.get('belt', 'leather'):
                r = [q for q in _body(.02)][1]; k = 1-.09*max(0, b['w']-1.1); _ring(.012, r[2]*k+b['belly']*.01, .024, L.get('belt', 'leather'), r[3]*k, r[1]+b['belly']*.008)
                X = r[1]+r[2]*k+b['belly']*.018+.014; box(X-.012, -.03, -.014, .02, .06, .052, L.get('buckle', 'bronze'), .01)
            if L.get('apron'): poly([(.125+.05*b['belly'], y, z) for y, z in ((-.07, .19), (.07, .19), (.10, .02), (.10, -.12), (-.10, -.12), (-.10, .02))], .02, L['apron'], .008, 'x')
            if L.get('chest'): L['chest']()
            if L.get('back'): L['back']()
            if L.get('cloak'): cloak(L['cloak'], L.get('cloakl', .36), sway, (.55+.45*b['w'])*L.get('cloakw', 1.), L.get('fur'), L.get('lining'), z=.27*b['tall'])
            elif L.get('fur'): cloak(L.get('fur'), .06, 0, .55+.45*b['w'], L['fur'], z=.27*b['tall'])
        # arms: targets are in the un-leaned hip frame, turned with the chest
        for q, h, gk, fk, ek, sl in ((1, 'hr', 'gr', 'fr', 'er', 'hand_r'), (-1, 'hl', 'gl', 'fl', 'el', 'hand_l')):
            g = b['arm']; sh = Vector(gp(chest, 0, q*.158*b['w'], .222*b['tall'])); tg = Vector(gp(hips, *p.get(h, (.07, q*.23, .02)))); al = .118*(.5+.5*max(1, b['tall'])*(.7+.3*b['w'])); el, wr = _ik(sh, tg, al, al, p.get(ek, (-.7, q*.9, -.6)))
            sweep([tuple(sh), tuple(el), tuple(wr)], [.058*g, .046*g, .040*g], sk); d = (wr-el).normalized()
            if L.get('sleeve'):
                mid = el+(wr-el)*(L.get('sleevel', .55)); sweep([tuple(sh), tuple(el), tuple(mid)], [.066*g, .055*g, .052*g], L['sleeve'])
            if L.get('bracer'): a = el+(wr-el)*.42; sweep([tuple(a), tuple(wr-d*.012)], [.050*g, .047*g], L['bracer']); 
            if L.get('bracert'): a = wr-d*.012; rod(tuple(a), tuple(a+d*.02), .052*g, L['bracert'])
            if L.get('shoulder'):
                with frame(aim(tuple(sh+Vector((0, q*.012, .012))), tuple(Vector((0, q*.55, 1))), (1, 0, 0)) @ Matrix.Scale(.6+.4*max(g, b['w']), 4)): L['shoulder']()
            hr = .050*b['hand']; up = p.get(gk, (.3, 0, 1)); fc = p.get(fk) or tuple(d); H = aim(tuple(wr+d*hr*.55), up, fc); M[sl] = H
            with frame(H):
                hc = flat(L['glove']) if L.get('glove') else sk; ball(0, 0, 0, hr, hc, 1.0, .95, 1.02)
                for i in range(3): ball(hr*.62, -q*hr*.25, hr*(.58-.58*i), hr*.42, hc)
                ball(-hr*.1, -q*hr*.85, hr*.35, hr*.42, hc)
                if L.get(sl): L[sl]()
        with frame(chest): sweep([(.0, 0, .235*b['tall']), (.012, 0, .285*b['tall'])], [.058, .056], sk)
        with frame(head):
            _face(L)
            hat = L.get('helmet')
            _hair(L.get('hair'), L.get('hairc', '#8a3d1c'), sway, L.get('female')); _beard(L.get('beard'), L.get('beardc') or L.get('hairc', '#8a3d1c'), sway)
            if hat: hat()
    for k in list(M):
        if k != 'root': M[k] = root @ (chest if k == 'chest' else M[k])
    M['chest'], M['hips'], M['head'] = root @ chest, root @ hips, root @ head; return me
