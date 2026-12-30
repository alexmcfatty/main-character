"""Village animals: sheep, goat, chicken, cat, raven and the Wolf Den's three guard wolves. Group 'beast', names beast.<animal>.<move>_<coat>_<frame>.
Modelled BIG times life size (so they stay crisp when zoomed in) and drawn smaller by 28-life.js. Every animal stands on (.6,.6) looking along +x;
moves ending in f face the viewer to the right, moves ending in b face away to the right."""
from vk import *
BIG = 1.7; C = .6
def blob(parts, c, vox=.016, rough=.7, soft=3):
    """One seamless rounded shape out of balls and limbs. part: (f,q,u, r) ball, (f,q,u, (rx,ry,rz), pitch) egg, or ((f,q,u),(f,q,u), r1, r2) limb. f forward, q sideways, u up."""
    bm = bmesh.new()
    def add(p, rs, pitch=0):
        M = Matrix.Translation(G(C+p[0], C+p[1], p[2])) @ Matrix.Rotation(-math.radians(pitch), 4, 'Y') @ Matrix.Diagonal((*rs, 1)); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=M)
    for a in parts:
        if isinstance(a[0], tuple):
            p, q, r1, r2 = Vector(a[0]), Vector(a[1]), a[2], a[3]; n = max(2, int((q-p).length/(min(r1, r2)*.45))+1)
            for i in range(n+1): t = i/n; add(p.lerp(q, t), (r1+(r2-r1)*t,)*3)
        elif isinstance(a[3], tuple): add(a[:3], a[3], a[4] if len(a) > 4 else 0)
        else: add(a[:3], (a[3],)*3)
    me = bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free(); o = _add_(me, mat(c, rough=rough, var=.03, edge=.12)); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vox; m.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = soft; return o
def _add_(me, m):
    o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); me.materials.append(m); return o
def cone(p, q, r, c, r2=.004): return rod((C+p[0], C+p[1], p[2]), (C+q[0], C+q[1], q[2]), r, c, r2, 10, .004)
def dot(f, q, u, r, c, sx=1, sy=1, sz=1): return ball(C+f, C+q, u, r, c, sx, sy, sz)
def eyes(f, q, u, r, c='#17131a', shine=True):
    for s in (-1, 1):
        dot(f, s*q, u, r, mat(c, rough=.25, edge=0, var=0))
        if shine: dot(f+r*.55, s*(q+r*.35), u+r*.5, r*.36, mat('#ffffff', emit=.8))
def ear(f, q, u, h, w, c, inner=None, lean=0, out=.3):
    """Pointed ear, a flattened cone."""
    o = cyl(0, 0, 0, w, h, c, .006, 12, .004); o.scale = (.55, 1, 1); o.rotation_euler = (out*(1 if q < 0 else -1)*-1, lean, 0); o.location = G(C+f, C+q, u)
    if inner: i = cyl(0, 0, 0, w*.62, h*.75, inner, .004, 12, 0); i.scale = (.55, 1, 1); i.rotation_euler = o.rotation_euler; i.location = G(C+f+.022, C+q, u+.005)
def turn(back):
    if back: spin([o for o in bpy.data.objects if o.type in ('MESH', 'CURVE')], C, C, -90)
def gait(i, n=4, A=.11, up=.05):
    """Walk: where each foot is (front near, front far, back near, back far) as (forward, lift)."""
    out = []
    for k in (0, .5, .5, 0): t = 2*math.pi*(i/n+k); out.append((A*math.sin(t), max(0, math.cos(t))*up))
    return out
def beast(name, moves, coats=1, up=1.0):
    """Registers <move>f and <move>b (or only f) for every move: {move: (frames, 'fb')}."""
    def w(fn):
        for mv, (n, faces) in moves.items():
            for fc in faces:
                def f(l, v, mv=mv, fc=fc): fn(l, mv, v); turn(fc == 'b')
                sprite(f'beast.{name}.{mv}{fc}', s=2*C, up=up, levels=list(range(1, coats+1)), variants=n, side=.2, down=.15, shadow=False)(f)
        return fn
    return w

# ---------- wolves: 1 grey, 2 white, 3 black ----------
WOLF = [None, ('#7f8590', '#e8eaec', '#474c58'), ('#e2e4e6', '#ffffff', '#a9b2c0'), ('#3f4150', '#8d8a96', '#23232e')]
@beast('wolf', dict(run=(4, 'fb'), bite=(3, 'fb'), idle=(2, 'fb'), sit=(2, 'f'), lie=(2, 'f')), coats=3, up=1.15)
def wolf(l, mv, i):
    c, b, d = WOLF[l]; H = .36; pit = 0; bz = 0; hx, hz, hp = .40, .66, 0; jaw = 0; tail = [(-.33, 0, .42), (-.5, 0, .40), (-.62, 0, .30)]
    F = [(.22, 0), (.22, 0), (-.24, 0), (-.24, 0)]
    if mv == 'run':
        F = [[(.02, .10), (.10, .13), (-.02, .13), (.06, .16)], [(.34, .16), (.42, .20), (-.36, .02), (-.28, .0)], [(.46, .08), (.52, .12), (-.52, .10), (-.46, .14)], [(.24, .0), (.30, .02), (-.20, .16), (-.12, .19)]][i]
        bz = [.05, .06, .09, .01][i]; pit = [0, 9, 0, -9][i]; hx = .45; hz = .62+bz+[0, .04, 0, -.03][i]; tail = [(-.33, 0, .42+bz), (-.52, 0, .46+bz+[.0, -.04, 0, .05][i]), (-.72, 0, .46+bz+[.04, -.08, .02, .1][i])]; jaw = .5
    elif mv == 'bite':
        F = [[(.16, 0), (.20, 0), (-.28, 0), (-.24, 0)], [(.34, .16), (.40, .2), (-.30, 0), (-.24, 0)], [(.34, 0), (.38, 0), (-.30, 0), (-.24, 0)]][i]; pit = [-7, 13, -4][i]; hx = [.34, .52, .48][i]; hz = [.54, .74, .55][i]; hp = [0, 8, -10][i]; jaw = [.35, 1.5, .1][i]; bz = [-.05, .03, -.02][i]
        tail = [(-.33, 0, .42), (-.5, 0, .5), (-.62, 0, .56)]
    elif mv == 'idle': hz += [0, .012][i]; tail = [(-.33, 0, .40), (-.46, [0, .05][i], .34), (-.54, [-.03, .1][i], .20)]
    if mv == 'sit':
        blob([((-.18, 0, .16), (.10, 0, .44), .175, .165), (-.16, 0, .16, (.2, .2, .16)), ((-.05, .15, .10), (.06, .17, .05), .085, .06), ((-.05, -.15, .10), (.06, -.17, .05), .085, .06), ((.12, .085, .40), (.17, .09, .05), .07, .05), ((.12, -.085, .40), (.17, -.09, .05), .07, .05)], c)
        blob([(.17, 0, .42, (.10, .125, .17), 20)], b); hx, hz = .19, .76+[0, .012][i]; tail = [(-.28, 0, .08), (-.42, .06, .07), (-.46, [.18, .22][i], [.07, .12][i])]
        neck = ((.08, 0, .46), (hx-.04, 0, hz-.05))
    elif mv == 'lie':
        up = [0, .012][i]; blob([((-.24, 0, .15), (.14, 0, .16), .155+up, .15), (-.24, .12, .11, (.13, .09, .11)), (-.24, -.12, .11, (.13, .09, .11)), ((.12, .11, .07), (.40, .12, .045), .06, .05), ((.12, -.11, .07), (.40, -.12, .045), .06, .05), ((-.2, .2, .05), (-.03, .22, .045), .055, .05)], c)
        hx, hz = .36, .185; tail = [(-.36, 0, .1), (-.46, .12, .07), (-.40, .27, .06)]; neck = ((.12, 0, .2), (.28, 0, .2))
    else:
        s, k = math.sin(math.radians(pit)), math.cos(math.radians(pit)); J = lambda f, u: (f*k, u+f*s+bz)
        sh, rp, mid = J(.2, .44), J(-.24, .43), J(0, .42)
        blob([(sh[0], 0, sh[1], (.20, .165, .19)), ((sh[0], 0, sh[1]), (rp[0], 0, rp[1]), .155, .135), (rp[0], 0, rp[1], (.17, .145, .155))]+
             [((J(x, .38)[0], q, J(x, .38)[1]), (F[n][0], q*1.05, F[n][1]+.05), .085 if n < 2 else .095, .05) for n, (x, q) in enumerate(((.2, .09), (.2, -.09), (-.24, .085), (-.24, -.085)))]+[(F[n][0]+.03, q, F[n][1]+.035, (.065, .052, .036)) for n, q in enumerate((.095, -.095, .09, -.09))], c)
        blob([(J(.24, .36)[0], 0, J(.24, .36)[1], (.17, .13, .15))], b); neck = ((sh[0], 0, sh[1]+.05), (hx-.05, 0, hz-.05))
        blob([(J(-.02, .55)[0], 0, J(-.02, .535)[1], (.27, .11, .065), pit), (J(-.24, .55)[0], 0, J(-.24, .515)[1], (.12, .095, .075), pit)], d)
    blob([(*neck, .16, .135)], c)
    blob([((tail[0]), (tail[1]), .055, .085), ((tail[1]), (tail[2]), .085, .035)], c); dot(*tail[2], .045, d if l != 1 else b)
    # head
    with group() as g:
        blob([(hx, 0, hz, (.145, .145, .13)), ((hx+.06, 0, hz-.03), (hx+.2, 0, hz-.045), .085, .06)], c)
        blob([((hx+.09, 0, hz-.062), (hx+.205, 0, hz-.072), .072, .052), (hx+.02, .105, hz-.045, (.075, .055, .07)), (hx+.02, -.105, hz-.045, (.075, .055, .07))], b)
        dot(hx+.262, 0, hz-.03, .036, '#1c1a22', .9, 1.15, .85); eyes(hx+.115, .072, hz+.032, .025, '#ffb21e', False); eyes(hx+.133, .078, hz+.032, .0135)
        for q in (-1, 1): ear(hx-.03, q*.085, hz+.085, .16, .06, c, d if l != 3 else b, -.1, .22); cone((hx+.105, q*.04, hz+.068), (hx+.1, q*.1, hz+.088), .018, d, .01)
        if jaw:
            a = jaw*.075; blob([((hx+.07, 0, hz-.105), (hx+.18, 0, hz-.105-a), .045, .034)], b); blob([((hx+.09, 0, hz-.09), (hx+.19, 0, hz-.085-a*.7), .026, .022)], '#d95763')
            if jaw > 1:
                for q in (-.035, .035): cone((hx+.2, q, hz-.10), (hx+.205, q, hz-.155), .013, 'snow')
    xform(g.objs, scale=1.17, tilt=hp, tiltaxis='y', about=(C+hx, C, hz))
    p, q = Vector(neck[0]), Vector(neck[1]); dr = (q-p).normalized(); m = p.lerp(q, .5); disc((C+m.x, C, m.z), tuple(dr), .163, .05, 'red2'); m2 = m+Vector((dr.z, 0, -dr.x))*.165
    dot(m2.x, 0, m2.z, .035, 'gold')

# ---------- sheep: 1 cream, 2 brown ----------
@beast('sheep', dict(walk=(4, 'fb'), idle=(2, 'fb'), graze=(2, 'f')), coats=2)
def sheep(l, mv, i):
    w, face, leg = [None, ('#f6ecd6', '#4a3b3a', '#3d3130'), ('#8b6246', '#f0dfc4', '#4b352a')][l]; g = gait(i) if mv == 'walk' else [(0, 0)]*4; bz = .015*(i % 2) if mv == 'walk' else 0
    for (x, q), (f, u) in zip(((.15, .1), (.15, -.1), (-.17, .1), (-.17, -.1)), g): blob([((x, q, .26), (x+f, q, .045+u), .05, .042), (x+f+.012, q, .035+u, (.055, .046, .035))], leg)
    pts = [(0, 0, .39+bz, (.27, .19, .18))]
    for k in range(46):
        z = 1-2*(k+.5)/46; a = k*2.39996; r = math.sqrt(1-z*z); pts.append((.27*r*math.cos(a), .195*r*math.sin(a), .40+bz+.165*z, .075))
    blob(pts, w, .014, .9, 1)
    hx, hz = (.33, .47+bz) if mv != 'graze' else (.36, .20+.02*i)
    if mv == 'idle' and i == 1: hz += .015
    if mv == 'graze': blob([((.22, 0, .36), (hx-.02, 0, hz+.06), .1, .085)], w)
    with group() as h:
        blob([(hx, 0, hz, (.09, .085, .1)), ((hx+.02, 0, hz-.01), (hx+.12, 0, hz-.05), .078, .06)], face); blob([(hx-.03, .02, hz+.095, .055), (hx-.03, -.03, hz+.1, .055), (hx+.01, 0, hz+.1, .05), (hx-.05, 0, hz+.11, .055)], w, .014, .9, 1)
        eyes(hx+.065, .058, hz+.022, .023, '#fffaf0', False); eyes(hx+.081, .063, hz+.02, .0125)
        for q in (-1, 1): blob([((hx-.02, q*.08, hz+.035), (hx-.035, q*.165, hz+.0), .034, .026)], face)
        for q in (-1, 1): dot(hx+.172, q*.022, hz-.045, .009, '#17131a')
    if mv == 'graze': xform(h.objs, tilt=-50, tiltaxis='y', about=(C+hx, C, hz))
    blob([((-.27, 0, .42+bz), (-.33, 0, .36+bz), .055, .045)], w, .014, .9, 1)

# ---------- goat: 1 white with tan, 2 brown and cream ----------
@beast('goat', dict(walk=(4, 'fb'), idle=(2, 'fb'), graze=(2, 'f')), coats=2)
def goat(l, mv, i):
    c, b, d = [None, ('#f3efe6', '#c98d55', '#7a5a44'), ('#9a5f36', '#f0dcb8', '#4a2f22')][l]; g = gait(i, A=.12) if mv == 'walk' else [(0, 0)]*4; bz = .015*(i % 2) if mv == 'walk' else 0
    for (x, q), (f, u) in zip(((.17, .085), (.17, -.085), (-.19, .085), (-.19, -.085)), g): blob([((x, q, .33), (x+f*.5, q, .18+u*.6), .06, .042), ((x+f*.5, q, .18+u*.6), (x+f, q, .05+u), .04, .036)], c); dot(x+f+.008, q, .034+u, .045, d, 1.1, .95, .75)
    blob([(.13, 0, .41+bz, (.16, .14, .155)), (-.13, 0, .41+bz, (.18, .15, .16)), (0, 0, .39+bz, (.2, .145, .15))], c); blob([(-.12, 0, .455+bz, (.19, .148, .125))], b)
    hx, hz = (.33, .66+bz) if mv != 'graze' else (.40, .20+.02*i)
    if mv == 'idle' and i: hz += .015
    blob([((.2, 0, .45+bz), (hx-.03, 0, hz-.03), .105, .078)], c)
    with group() as h:
        blob([(hx, 0, hz, (.088, .08, .085)), ((hx+.03, 0, hz-.015), (hx+.14, 0, hz-.06), .07, .053)], c); blob([(hx+.055, 0, hz+.03, (.08, .034, .045), -20)], b); dot(hx+.187, 0, hz-.05, .022, d, .8, 1.3, .8)
        eyes(hx+.055, .066, hz+.02, .022, '#ffd257', False); eyes(hx+.066, .075, hz+.02, .012); cone((hx+.10, 0, hz-.09), (hx+.075, 0, hz-.22), .034, d if l == 2 else b)
        for q in (-1, 1):
            tube([(C+hx-.01, C+q*.035, hz+.06), (C+hx-.03, C+q*.05, hz+.17), (C+hx-.11, C+q*.075, hz+.23), (C+hx-.19, C+q*.09, hz+.19)], .031, 'bone', .012); blob([((hx-.02, q*.07, hz+.02), (hx-.03, q*.165, hz-.02), .03, .02)], c)
    if mv == 'graze': xform(h.objs, tilt=-50, tiltaxis='y', about=(C+hx, C, hz))
    blob([((-.29, 0, .48+bz), (-.36, 0, .58+bz), .04, .024)], c)

# ---------- chicken: 1 russet, 2 white ----------
@beast('hen', dict(walk=(4, 'fb'), peck=(2, 'f')), coats=2, up=.7)
def hen(l, mv, i):
    c, b, t = [None, ('#c4602b', '#e89a4a', '#5b2f22'), ('#fbf6ea', '#f1e2c2', '#d9c49a')][l]; w = mv == 'walk'; sw = [0, 1, 0, -1][i] if w else 0
    for q, s in ((.05, 1), (-.05, -1)): f = .07*sw*s; u = .035 if w and (i % 2 == 0) and (i == 0) == (s > 0) else 0; rod((C, C+q, .17), (C+f, C+q, .02+u), .017, 'gold2'); [rod((C+f, C+q, .018+u), (C+f+.065*math.cos(a), C+q+.065*math.sin(a), .013+u), .013, 'gold2') for a in (-.6, 0, .6)]
    dn = mv == 'peck' and i == 1; bz = .25
    with group() as g:
        blob([(0, 0, bz, (.165, .13, .125), 8), ((.06, 0, bz+.03), (.135, 0, bz+.15), .1, .062), (.145, 0, bz+.175, .068)], c); blob([(.09, 0, bz-.0, (.09, .1, .1))], b)
        for k, (q, a) in enumerate(((0, 0), (.04, -.05), (-.04, -.05), (.07, -.1), (-.07, -.1))): blob([((-.11, q*.6, bz+.04), (-.215+a*.1, q*1.2, bz+.155+a), .05, .036)], t)
        for q in (-1, 1): blob([(-.02, q*.115, bz+.015, (.105, .035, .07), -10)], t if l == 2 else b)
        for x, r in ((.185, .024), (.15, .031), (.112, .026)): dot(x, 0, bz+.245+(r-.02), r, 'red', 1, .6, 1.2)
        cone((.2, 0, bz+.17), (.275, 0, bz+.15), .03, 'gold'); dot(.205, 0, bz+.115, .024, 'red', .8, .7, 1.3); eyes(.187, .048, bz+.19, .0155)
    if dn: xform(g.objs, tilt=-48, tiltaxis='y', about=(C, C, bz-.03))

# ---------- cat: ginger ----------
@beast('cat', dict(walk=(4, 'fb'), sit=(2, 'f'), lie=(2, 'f')), coats=1, up=.9)
def cat(l, mv, i):
    c, b, d = '#e88a35', '#fdeed4', '#b7591c'; hx, hz = .25, .44
    if mv == 'walk':
        g = gait(i, A=.1, up=.045)
        for (x, q), (f, u) in zip(((.14, .06), (.14, -.06), (-.16, .06), (-.16, -.06)), g): blob([((x, q, .25), (x+f, q, .05+u), .052, .036)], c); dot(x+f+.012, q, .032+u, .043, b, 1.15, 1, .75)
        blob([(.12, 0, .29, (.12, .1, .105)), (-.13, 0, .29, (.13, .105, .11)), (0, 0, .295, (.17, .095, .095))], c); s = [.0, .03, 0, -.03][i]; blob([((-.24, 0, .33), (-.33, s, .43), .04, .037), ((-.33, s, .43), (-.33, s*2, .57), .037, .033)], c); dot(-.33, s*2, .59, .036, b)
        stripes = [(.02, .39), (-.08, .39), (-.17, .385)]
    elif mv == 'sit':
        blob([((-.1, 0, .12), (.06, 0, .32), .125, .095), (-.08, 0, .1, (.14, .135, .1)), ((.1, .05, .28), (.13, .05, .05), .045, .036), ((.1, -.05, .28), (.13, -.05, .05), .045, .036)], c); blob([(.115, 0, .27, (.05, .062, .1))], b); hx, hz = .13, .485
        for q in (-.05, .05): dot(.15, q, .032, .04, b, 1.2, 1, .75)
        blob([((-.18, 0, .05), (-.2, .13, .045), .04, .036), ((-.2, .13, .045), (-.05, .2, [.045, .1][i]), .036, .032)], c); dot(-.04, .2, [.045, .105][i], .034, b); stripes = [(-.09, .245), (-.15, .185)]
    else:
        blob([(-.06, 0, .1+[0, .006][i], (.2, .15, .105)), ((.02, .1, .05), (.2, .09, .04), .045, .038)], c); hx, hz = .16, .125; blob([((-.22, 0, .05), (-.18, .17, .045), .042, .038), ((-.18, .17, .045), (.02, .2, .04), .038, .034)], c); dot(.03, .2, .04, .035, b); stripes = [(-.0, .195), (-.09, .205), (-.17, .185)]
    for x, z in stripes: blob([((x, -.06, z-.018), (x, .06, z-.018), .024, .024), ((x, .06, z-.018), (x, .088, z-.07), .024, .016), ((x, -.06, z-.018), (x, -.088, z-.07), .024, .016)], d)
    blob([(hx, 0, hz, (.112, .125, .1))], c); blob([(hx+.085, .028, hz-.032, .04), (hx+.085, -.028, hz-.032, .04), (hx+.06, 0, hz-.06, .04)], b); dot(hx+.128, 0, hz-.012, .014, '#d9606a')
    if mv == 'lie': [rod((C+hx+.103, C+q-.022, hz+.022), (C+hx+.103, C+q+.022, hz+.022), .008, '#3a2115') for q in (-.056, .056)]
    else: eyes(hx+.085, .054, hz+.022, .023, '#9ade4a', False); eyes(hx+.1, .057, hz+.022, .0125)
    for q in (-1, 1): ear(hx-.01, q*.075, hz+.065, .095, .05, c, '#f3b7a0', 0, .2)
    blob([((hx+.05, 0, hz+.09), (hx-.03, 0, hz+.1), .02, .02)], d)

# ---------- raven ----------
@beast('raven', dict(idle=(3, 'f'), fly=(4, 'fb')), coats=1, up=1.0)
def raven(l, mv, i):
    c, d, s = '#2f3040', '#1f1f2a', '#465078'
    if mv == 'idle':
        pit = [0, 0, -40][i]
        for q in (.045, -.045): rod((C-.01, C+q, .13), (C, C+q, .015), .015, '#4a4650'); [rod((C, C+q, .014), (C+.055*math.cos(a), C+q+.055*math.sin(a), .012), .012, '#4a4650') for a in (-.6, 0, .6)]
        with group() as g:
            blob([(0, 0, .22, (.16, .105, .105), 28), ((.06, 0, .27), (.115, 0, .37), .085, .07), (.125, 0, .385, .078)], c); blob([((-.1, 0, .17), (-.26, 0, .08), .055, .045)], d)
            for q in (-1, 1): blob([(-.03, q*.088, .22, (.165, .032, .075), 26)], s)
            o = [0, .035, 0][i]; cone((.17, 0, .39), (.31, 0, .365), .042, '#3d3a44', .012); cone((.17, 0, .375), (.285, 0, .345-o), .028, '#3d3a44', .01); eyes(.177, .052, .41, .017, '#ffcf4a', False); eyes(.189, .055, .41, .009)
        if pit: xform(g.objs, tilt=pit, tiltaxis='y', about=(C, C, .15))
        return
    z = .42; a = [38, 6, -28, 6][i]; z += [-.03, 0, .04, .02][i]
    blob([(0, 0, z, (.19, .085, .08)), ((.1, 0, z+.01), (.2, 0, z+.045), .07, .065)], c); blob([((-.14, 0, z), (-.33, .05, z-.01), .05, .035), ((-.14, 0, z), (-.33, -.05, z-.01), .05, .035), ((-.14, 0, z), (-.35, 0, z), .05, .035)], d)
    cone((.24, 0, z+.045), (.37, 0, z+.02), .04, '#3d3a44', .012); eyes(.235, .05, z+.07, .016, '#ffcf4a', False); eyes(.247, .053, z+.07, .009)
    for q in (-1, 1):
        t, t2 = math.radians(a), math.radians(a*(.3 if i != 3 else 2.5)); e = (0, q*(.06+.2*math.cos(t)), z+.03+.2*math.sin(t)); L = lambda k, f: (f, e[1]+q*k*math.cos(t2), e[2]+k*math.sin(t2))
        blob([((.06, q*.05, z+.03), (.05, e[1], e[2]), .042, .036), ((-.06, q*.05, z+.025), (-.05, e[1], e[2]), .045, .036), ((0, q*.05, z+.03), (0, e[1], e[2]), .042, .036)], s)
        blob([((.05, e[1], e[2]), L(.2, -.02), .036, .022), ((0, e[1], e[2]), L(.17, -.09), .036, .022), ((-.05, e[1], e[2]), L(.1, -.15), .036, .022)], d)
if __name__ == '__main__': main()
