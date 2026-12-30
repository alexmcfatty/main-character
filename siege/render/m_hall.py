"""The Hall (th) in ten ages, shipwreck camp to Valhalla, and its ten ruins. Extra parts for big buildings live here too (m_lodge.py borrows them)."""
from vk import *
import vk
V = Vector

# ---------- extra parts ----------
def loft(rings, c, bevel=0., smooth=True, closed=True):
    """Skin over a list of equal-length rings of points."""
    n = len(rings[0]); v = [p for r in rings for p in r]; f = []
    for i in range(len(rings)-1):
        for k in range(n if closed else n-1): f.append((i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k))
    if closed: f += [tuple(range(n)), tuple(range(len(v)-n, len(v)))]
    return mesh([tuple(p) for p in v], f, c, bevel, smooth)
def lay(pt, wide, col, rows, step, th=.05, alt=None):
    """Rows of overlapping shingles. pt(u,t,k): point u along, t up the slope, k off it; wide(t): how long the row is."""
    for j in range(rows):
        t0, t1 = j/rows, min(.985, (j+1.25)/rows); L = wide(t0); m = max(1, round(L/step)); o = (j % 2)*.5
        for i in range(-1, m):
            u0, u1 = max(0, (i+o)/m), min(1, (i+1+o)/m)
            if (u1-u0)*L < .025: continue
            g = min(.004/max(L, .1), (u1-u0)*.1); q = R.uniform(-.005, .008); cc = alt if alt and R.random() < .25 else col
            v = [pt(u0+g, t0, q), pt(u1-g, t0, q), pt(u1-g, t1, 0), pt(u0+g, t1, 0), pt(u0+g, t0, th+q), pt(u1-g, t0, th+q), pt(u1-g, t1, .02), pt(u0+g, t1, .02)]
            mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cc, .012)
def tiles(a, b, c, d, col, rows=5, step=.14, th=.05, alt=None):
    """Shingles over a flat four-cornered slope: a,b along the eave, d above a, c above b."""
    a, b, c, d = map(V, (a, b, c, d)); N = (b-a).cross((d+c)/2-a).normalized(); N = -N if N.z < 0 else N
    lay(lambda u, t, k: tuple(a.lerp(b, u).lerp(d.lerp(c, u), t)+N*k), lambda t: (b-a).length*(1-t)+(c-d).length*t, col, rows, step, th, alt)
def pyr(x, y, z, w, d, h, c, over=.12, top=0., td=None, rows=5, step=.14, curve=.0, ridge='dark', r=.035, alt=None):
    """Four-sided roof. top (and td) = size of the flat bit left at the top; 0 makes a point. curve sweeps it inwards."""
    td = top if td is None else td; mx, my = x+w/2, y+d/2; f = lambda t: t+curve*2.2*math.sin(math.pi*t)*(1-t*.3)
    HX = lambda t: (w/2+over)*(1-f(t))+(top/2+.012)*f(t); HY = lambda t: (d/2+over)*(1-f(t))+(td/2+.012)*f(t)
    K = 10; loft([[(mx+a*(HX(i/K)-.012), my+b*(HY(i/K)-.012), z+h*i/K) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for i in range(K+1)], 'deep', 0, False)
    n = math.hypot(h, w/2+over-top/2); cz, cr = (w/2+over-top/2)/n, h/n
    lay(lambda u, t, k: (mx-HX(t)+2*HX(t)*u, my+HY(t)+k*cr, z+h*t+k*cz), lambda t: 2*HX(t), c, rows, step, alt=alt); lay(lambda u, t, k: (mx+HX(t)+k*cr, my+HY(t)-2*HY(t)*u, z+h*t+k*cz), lambda t: 2*HY(t), c, rows, step, alt=alt)
    if ridge:
        for a, b in ((1, -1), (1, 1), (-1, 1)): tube([(mx+a*(HX(t)+.012), my+b*(HY(t)+.012), z+h*t+.03) for t in [i/8 for i in range(9)]], r, ridge, r*.8)
def cone(x, y, z, r, h, c, rows=6, curve=.0, n=18, alt=None):
    """Round shingled roof."""
    f = lambda t: r*((1-t)-curve*math.sin(math.pi*t))
    loft([[(x+max(.004, f(t)-.025)*math.cos(2*math.pi*i/n), y+max(.004, f(t)-.025)*math.sin(2*math.pi*i/n), z+h*t*.98) for i in range(n)] for t in [k/8 for k in range(9)]], 'deep', 0, False)
    for j in range(rows):
        t0, t1 = j/rows, min(.99, (j+1.25)/rows); m = max(6, round(n*(1-t0*.72))); o = (j % 2)*.5
        for i in range(m):
            a0, a1 = 2*math.pi*(i+o)/m+.012, 2*math.pi*(i+1+o)/m-.012; q = R.uniform(-.006, .008); cc = alt if alt and R.random() < .25 else c
            P = lambda a, t, k: (x+(f(t)+k)*math.cos(a), y+(f(t)+k)*math.sin(a), z+h*t)
            v = [P(a0, t0, -.01), P(a1, t0, -.01), P(a1, t1, -.01), P(a0, t1, -.01), P(a0, t0, .045+q), P(a1, t0, .045+q), P(a1, t1, .012), P(a0, t1, .012)]
            mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cc, .012)
def round_stone(x, y, z, r, h, c, row=.13, mortar='stone2', n=14, taper=0.):
    """Round stone tower; blocks all the way round so battlements read too."""
    cyl(x, y, z, r-.015, h, mortar, r-.015-taper, 28, 0); k = max(1, round(h/row)); rh = h/k
    for j in range(k):
        rr = r-taper*j/k
        for i in range(n):
            a0, a1 = 2*math.pi*(i+(j % 2)*.5)/n+.015, 2*math.pi*(i+1+(j % 2)*.5)/n-.015
            if math.cos((a0+a1)/2-math.pi/4) < -.35: continue
            p = R.uniform(.012, .035); A = [a0, (a0+a1)/2, a1]; v = [(x+(rr+q)*math.cos(a), y+(rr+q)*math.sin(a), z+j*rh+e) for q in (-.03, p) for e in (.005, rh-.005) for a in A]
            mesh(v, [(0, 1, 2, 5, 4, 3), (6, 7, 8, 11, 10, 9), (0, 1, 7, 6), (1, 2, 8, 7), (3, 4, 10, 9), (4, 5, 11, 10), (0, 3, 9, 6), (2, 5, 11, 8)], c, .018)
def crystal(x, y, z, r, h, c='ice', dx=0., dy=0.):
    """Chunky six-sided ice (or lava rock) spike leaning by dx,dy."""
    m = mat(c, .18, edge=.6) if isinstance(c, str) else c; k = .68; A = [math.pi*2*i/6+.3 for i in range(6)]
    loft([[(x+r*.85*math.cos(a), y+r*.85*math.sin(a), z) for a in A], [(x+dx*k+r*math.cos(a), y+dy*k+r*math.sin(a), z+h*k) for a in A], [(x+dx+r*.08*math.cos(a), y+dy+r*.08*math.sin(a), z+h) for a in A]], m, .01, False)
def frame_at(p, nrm):
    """Right and up vectors for a flat thing at p facing nrm."""
    n = V(nrm).normalized(); u = V((0, 0, 1)).cross(n).normalized(); u = -u if (u.x-u.y) < 0 else u; return V(p), u, n.cross(u) if n.cross(u).z > 0 else u.cross(n), n
def plate(p, nrm, pts, th, c, rot=0., bevel=.012):
    """Flat cut-out lying in the plane at p facing nrm; pts are (right, up)."""
    p, u, v, n = frame_at(p, nrm); a = math.radians(rot); u, v = u*math.cos(a)+v*math.sin(a), v*math.cos(a)-u*math.sin(a); q = [p+u*s+v*t for s, t in pts]; k = len(q)
    return mesh([tuple(e) for e in q]+[tuple(e+n*th) for e in q], [tuple(range(k)), tuple(range(k, 2*k))]+[(i, (i+1) % k, k+(i+1) % k, k+i) for i in range(k)], c, bevel)
def axe(p, nrm, s, blade='steel', haft='wood', rot=0., double=False, edge='cream', trim=None):
    """Giant battle axe, haft centre at p, s long, leaning rot degrees."""
    P, u, v, n = frame_at(p, nrm); a = math.radians(rot); u, v = u*math.cos(a)+v*math.sin(a), v*math.cos(a)-u*math.sin(a); L = lambda x, y, z=0: tuple(P+u*x*s+v*y*s+n*z)
    rod(L(0, -.5), L(0, .5), .042*s+.008, haft); rod(L(0, .5), L(0, .56), .055*s+.008, trim or blade); rod(L(0, -.54), L(0, -.46), .055*s+.008, trim or blade)
    for g in (1, -1) if double else (1,):
        b = [(0, .20), (.12, .19), (.24, .06), (.33, .0)]; t = [(.33, .60), (.24, .50), (.12, .42), (0, .42)]; arc = [(.33+.09*math.sin(math.pi*i/6), .6*i/6) for i in range(1, 6)]
        plate(L(0, 0, -.03*s-.005), nrm, [(g*x*s, y*s) for x, y in b+arc+t], .06*s+.01, blade, rot); ed = [(.33, .0)]+arc+[(.33, .6)]; inn = [(x-.055, .3+(y-.3)*.9) for x, y in ed]
        plate(L(0, 0, -.036*s-.008), nrm, [(g*x*s, y*s) for x, y in ed+inn[::-1]], .072*s+.016, edge, rot, .004)
    rod(L(0, .18), L(0, .44), .062*s+.01, trim or 'iron')
def helm(x, y, z, r, c='iron', band='bronze', horn='bone', eye=None, wings=False, sz=1.05, hs=1.):
    """Giant war helm looking at the viewer's corner."""
    k = 14; rings = []
    for j in range(7): a = math.pi/2*j/6.3; rings.append([(x+r*math.cos(a)*math.cos(2*math.pi*i/24), y+r*math.cos(a)*math.sin(2*math.pi*i/24), z+r*sz*math.sin(a)) for i in range(24)])
    loft(rings, c); cyl(x, y, z-.05*r, r*1.07, r*.26, band, r*1.05, 28, .02)
    q = .7071
    for dx, dy in ((q, q), (q, -q)):
        pts = [(x+dx*r*1.03*math.cos(a), y+dy*r*1.03*math.cos(a), z+r*sz*1.03*math.sin(a)) for a in [math.pi*i/10 for i in range(11)]]; tube(pts, r*.075, band)
    cyl(x, y, z+r*sz, r*.12, r*.12, band); rod((x, y, z+r*sz+.05*r), (x, y, z+r*sz+.42*r), r*.09, band, .01)
    f = V((q, q, 0)); sd = V((q, -q, 0)); P = lambda s, u, o=1.: tuple(V((x, y, z))+f*r*o+sd*s*r+V((0, 0, u*r)))
    # nose guard and brows
    plate(P(0, -.42, 1.0), (1, 1, 0), [(-.1*r, 0), (.1*r, 0), (.14*r, .62*r), (-.14*r, .62*r)], .13*r, band)
    for g in (1, -1):
        tube([P(g*.06, .13, 1.09), P(g*.3, .24, 1.05), P(g*.55, .16, .9)], r*.075, band)
        if eye: ball(*P(g*.3, .02, 1.0), r*.13, mat(eye, emit=2), 1, 1, .8)
        for i in range(3): a = .25+.33*i; ball(*(V((x, y, z+.08*r))+(f*math.cos(a)+sd*g*math.sin(a))*r*1.08), r*.055, 'gold')
        b = V((x, y, z+.28*r))+sd*g*r*.95
        if wings:
            for i in range(5): e = b+sd*g*r*(1.0-.17*i)*hs*.9+V((0, 0, r*(.35+.36*i)*hs)); s0 = b+V((0, 0, .07*r*i)); m = s0.lerp(e, .55)+sd*g*r*.16; loft([[tuple(c0+f*r*.05+V((0, 0, w0))), tuple(c0-f*r*.05+V((0, 0, w0))), tuple(c0-f*r*.05-V((0, 0, w0))), tuple(c0+f*r*.05-V((0, 0, w0)))] for c0, w0 in ((s0, .08*r), (m, .2*r), (e, .09*r))], horn, .012, False)
        else:
            rod(tuple(b-sd*g*r*.1), tuple(b+sd*g*r*.14), r*.24, band, r*.2)
            tube([tuple(b+sd*g*r*o+V((0, 0, u*r))) for o, u in ((.05, 0), (.38*hs, .02), (.66*hs, .28*hs), (.62*hs, .75*hs), (.5*hs, 1.0*hs))], r*.2, horn, r*.02)
def merlons(x, y, z, w, d, c, s=.13, gap=.1, h=.12):
    for u, k in _run_(x, x+w, s+gap): box(u+(k-s)/2, y+d-s, z, s, s, h, c, .025)
    for u, k in _run_(y, y+d, s+gap): box(x+w-s, u+(k-s)/2, z, s, s, h, c, .025)
    for u, k in _run_(x, x+w, s+gap): box(u+(k-s)/2, y, z, s, s, h, c, .025)
    for u, k in _run_(y, y+d, s+gap): box(x, u+(k-s)/2, z, s, s, h, c, .025)
_run_ = vk._run
def chain(p, q, n=8, sag=.08, c='#7f8896', r=.03):
    """Fat chain: links alternately side-on and edge-on."""
    p, q = V(p), V(q); f = lambda t: p.lerp(q, t)-V((0, 0, sag*4*t*(1-t)))
    for i in range(n): a, b = f((i-.12)/n), f((i+1.12)/n); rod(tuple(a), tuple(b), r*(1.0 if i % 2 else .55), mat(c, .35, .4), bevel=r*.4)
def goat(x, y, z, s=.3, dirn=(1, .6), c='snow'):
    """Small proud goat. The goat has seen worse."""
    d = V((*dirn, 0)).normalized(); q = V((-d.y, d.x, 0)); P = lambda f, u, o=0: tuple(V((x, y, z))+d*f*s+q*o*s+V((0, 0, u*s)))
    for f in (-.32, .3):
        for o in (-.14, .14): rod(P(f, 0, o), P(f, .45, o), .075*s, 'dark' if f < 0 else c)
    tube([P(-.42, .62), P(-.1, .66), P(.36, .64)], .27*s, c, .24*s); ball(*P(-.42, .62), .25*s, c); ball(*P(.36, .66), .25*s, c)
    tube([P(.4, .75), P(.55, 1.05)], .15*s, c); ball(*P(.62, 1.12), .17*s, c); rod(P(.62, 1.1), P(.88, 1.0), .11*s, c, .08*s); rod(P(.78, .97), P(.76, .7), .07*s, 'cream', .01*s)
    for o in (-.09, .09): tube([P(.58, 1.22, o), P(.5, 1.45, o*1.6), P(.3, 1.5, o*2.2)], .05*s, 'dark', .015*s); ball(*P(.7, 1.17, o*1.5), .035*s, 'black')
    rod(P(-.6, .72), P(-.75, .9), .07*s, c, .03*s)
def fish(x, y, z, L=.17, c='steel', ax=(0, 1)):
    ball(x, y, z-L*.45, L*.3, c, .75 if ax[0] == 0 else .75, .75, 1.5); rod((x, y, z-L*.85), (x+ax[0]*0, y, z-L*1.15), .012, c, L*.2)
def antlers(p, nrm, s, c='bone'):
    P, u, v, n = frame_at(p, nrm); L = lambda x, y, z=0: tuple(P+u*x*s+v*y*s+n*z*s)
    ball(*L(0, -.05, .06), .17*s, c, 1, 1, 1.25); rod(L(0, -.1, .1), L(0, -.4, .16), .12*s, c, .08*s)
    for g in (1, -1):
        ball(*L(g*.075, 0, .2), .035*s, 'black')
        tube([L(g*.08, .1), L(g*.35, .2, .05), L(g*.62, .5, .1), L(g*.55, .95, .1)], .062*s, c, .022*s)
        for a, b in (((.36, .22, .06), (.42, .62, .16)), ((.55, .42, .1), (.86, .62, .14)), ((.6, .65, .1), (.8, .98, .14))): rod(L(g*a[0], *a[1:]), L(g*b[0], *b[1:]), .048*s, c, .014*s)
def steps(x, y, z, w, n, rise, run, c, face='l', bevel=.02):
    """Flight of steps, w wide centred on x (or y), growing outwards from the wall line."""
    for i in range(n):
        h = rise*(n-i); o = run*(i+1)
        if face == 'l': box(x-w/2-.03*i, y, z, w+.06*i, o, h, c, bevel)
        else: box(x, y-w/2-.03*i, z, o, w+.06*i, h, c, bevel)
def pillar(x, y, z, h, r=.07, c='wood', cap='gold', rings=3):
    box(x-r*1.4, y-r*1.4, z, r*2.8, r*2.8, r*1.1, cap, .015); cyl(x, y, z, r, h, c, r*.9, 16)
    for i in range(rings): cyl(x, y, z+h*(.28+.44*i/max(1, rings-1)), r*1.18, .035, cap)
    box(x-r*1.45, y-r*1.45, z+h-r*.9, r*2.9, r*2.9, r*1.1, cap, .015)
def finial(x, y, z, s=.2, c='gold'): cyl(x, y, z-.02, s*.22, s*.3, c); ball(x, y, z+s*.42, s*.25, c); rod((x, y, z+s*.5), (x, y, z+s*1.35), s*.14, c, .004)
def hang(x, y, z, w, L, c, mark='gold', face='l', kind=0, sym='rune'):
    """Long pointed cloth hung on a wall."""
    p = (x, y+.01, z) if face == 'l' else (x+.01, y, z); n = (0, 1, 0) if face == 'l' else (1, 0, 0)
    plate(p, n, [(-w/2, 0), (w/2, 0), (w/2, -L*.78), (0, -L), (-w/2, -L*.78)], .025, c, 0, .008); plate(p, n, [(-w*.62, -.02), (w*.62, -.02), (w*.62, .03), (-w*.62, .03)], .045, mark, 0, .01)
    if sym == 'disc': disc((x, y+.045, z-L*.42) if face == 'l' else (x+.045, y, z-L*.42), n, w*.28, .02, mark)
    elif face == 'l': rune(x, y+.045, z-L*.62, L*.36, 'l', kind, mark)
    else: rune(x+.045, y, z-L*.62, L*.36, 'r', kind, mark)
def hull(x, y, z, L, W, H, c='wood', c2='drift', droop=.12, ns=16, ks=5, gapat=None):
    """Upturned clinker hull, keel along x, gunwale at height z."""
    def sec(t, a): hw = W/2*max(.02, 1-abs(t)**2.3); return (x+L/2*t, hw*math.cos(a)**.75 if a < 1.57 else 0, z-droop*abs(t)**2.5+H*(1-.42*abs(t)**3.2)*math.sin(a))
    for sd in (1, -1):
        for k in range(ks):
            a0, a1 = math.pi/2*k/ks, math.pi/2*min(1, (k+1.12)/ks); rg = []
            for i in range(ns+1):
                t = -1+2*i/ns; p, q = sec(t, a0), sec(t, a1); o = .035
                rg.append([(p[0], y+sd*(p[1]+o), p[2]+.0), (q[0], y+sd*(q[1]+.008), q[2]+.012), (q[0], y+sd*max(0, q[1]-.03), q[2]-.02), (p[0], y+sd*max(0, p[1]-.02), p[2])])
            if gapat and sd == 1 and k in gapat[0]: g0, g1 = gapat[1]; loft(rg[:g0], c if k % 2 else c2, .006, False); loft(rg[g1:], c if k % 2 else c2, .006, False)
            else: loft(rg, c if k % 2 else c2, .006, False)
    ke = [sec(-1+2*i/12, 1.5708) for i in range(13)]; tube([(p[0], y, p[2]+.03) for p in ke], .045, 'dark')
def turf_roof(x, y, z, w, d, h, over=.12, seed=0, flowers=26):
    """Thick grassy sod roof, ridge along x."""
    n, m = 14, 12; rg = []; edge = []
    for i in range(n+1):
        a = -over+(w+2*over)*i/n; r = []
        for j in range(m+1):
            u = -1+2*j/m; s = d/2+u*(d/2+over); zz = z+(h+.09)*(1-abs(u)**1.55)-.05; b = 0 if i in (0, n) else R.uniform(-.018, .022); r.append((x+a, y+s, zz+b+.07))
        rg.append(r)
    top = [[(p[0], p[1], p[2]) for p in r]+[(r[-1-k][0], r[-1-k][1], r[-1-k][2]-.16) for k in range(m+1)] for r in rg]
    loft(top, 'turf', .02, True); low = [[(p[0]+(.02 if i == n else -.02 if i == 0 else 0), y+d/2+(p[1]-y-d/2)*1.02, p[2]-.1) for p in r]+[(r[-1-k][0]+(.02 if i == n else 0), y+d/2+(r[-1-k][1]-y-d/2)*1.02, r[-1-k][2]-.2) for k in range(m+1)] for i, r in enumerate(rg)]
    loft(low, 'dirt', .01, True)
    def at(a, u): return x+a, y+d/2+u*(d/2+over), z+(h+.09)*(1-abs(u)**1.55)+.02
    for i in range(46): p = at(R.uniform(-over+.03, w+over-.03), R.uniform(-.1, .97)); tuft(*p, R.uniform(.07, .11), R.choice(['turf2', 'grass', '#8fd04a']))
    for i in range(flowers): p = at(R.uniform(0, w), R.uniform(-.05, .93)); ball(p[0], p[1], p[2]+.045, .028, R.choice(['snow', '#ffd23e', '#ff7fb0', 'snow']), n=2)
    return at
def thatch_bow(x, y, z, w, L, h, bow=.16, bulge=.12, over=.14, rows=5):
    """Boat-shaped thatch, ridge along y, higher and wider in the middle like the old longhouses."""
    def pt(a, t, sd, k): e = 1-(2*a/L-1)**2; hw = w/2+bulge*e+over; zz = z-.12+(h+.12+bow*e)*(t**.86); return (x+w/2+sd*(hw*(1-t)+k*.55), y+a, zz+k*.8)
    for sd in (1, -1):
        for j in range(rows):
            t0, t1 = j/rows, min(1, (j+1.3)/rows); m = round((L+2*over)/.1)
            for i in range(m):
                a0, a1 = -over+(L+2*over)*i/m, -over+(L+2*over)*(i+1)/m; q = R.uniform(-.015, .02); s0 = max(0, t0-R.uniform(0, .05)); lo = .1; cc = 'thatch2' if R.random() < .22 else 'thatch'
                v = [pt(a0, s0, sd, -.03), pt(a1, s0, sd, -.03), pt(a1, t1, sd, -.03), pt(a0, t1, sd, -.03), pt(a0, s0, sd, lo+q), pt(a1, s0, sd, lo+q), pt(a1, t1, sd, .02), pt(a0, t1, sd, .02)]
                mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cc, .025)
    rid = [pt(-over-.05+(L+2*over+.1)*i/8, 1, 0, 0) for i in range(9)]; tube([(p[0], p[1], p[2]+.04) for p in rid], .085, 'thatch2')
    for i in range(7): a = -over+.08+(L+2*over-.16)*i/6; p = pt(a, 1, 0, 0); q0, q1 = pt(a, .84, 1, .06), pt(a, .84, -1, .06); rod(q0, (p[0], p[1], p[2]+.13), .024, 'dark'); rod(q1, (p[0], p[1], p[2]+.13), .024, 'dark')
    return pt
def shield_roof(a, b, c, d, r=.13, cols=('gold', '#ffb91f', 'gold', '#ffd968')):
    """A slope covered in overlapping round golden shields."""
    a, b, c, d = map(V, (a, b, c, d)); N = (b-a).cross(d-a).normalized(); N = -N if N.z < 0 else N; H = (d-a).length; rows = max(2, round(H/(r*1.35)))
    for j in range(rows+1):
        t = j/rows; e0, e1 = a.lerp(d, t), b.lerp(c, t); L = (e1-e0).length; m = max(1, round(L/(r*1.72)))
        for i in range(m+(0 if j % 2 else 1)):
            u = (i+(.5 if j % 2 else 0))/m; p = e0.lerp(e1, u)+N*(.03+.0*j); n = (N+V((0, 0, -.28))).normalized(); k = cols[(i*2+j) % len(cols)]; disc(p, n, r, .05, 'gold2' if k != 'gold2' else 'bronze', 18, .012); disc(p+n*.02, n, r*.8, .035, k, 18, .012); ball(*(p+n*.045), r*.27, 'cream' if (i+j) % 2 else '#ff8f1f', n=2)
def lava(pts, r=.022, face=None):
    """Jagged glowing crack through the points, with side cracks; face 'l' / 'r' for walls, None on the ground."""
    P = [V(p) for p in pts]; Q = []
    for a, b in zip(P, P[1:]):
        d = b-a; s = V((-d.y, d.x, 0)) if face is None else V((-d.z, 0, d.x)) if face == 'l' else V((0, -d.z, d.y))
        for t, k in ((0, 0), (.35, .16), (.65, -.14)): Q.append(a+d*t+s*k)
        rod(tuple(a+d*.35+s*.16), tuple(a+d*.55+s*.62), r*.8, mat('ember', emit=1.6), .004)
    Q.append(P[-1])
    for i, (a, b) in enumerate(zip(Q, Q[1:])): w = r*(1.25-.7*i/len(Q)); rod(tuple(a), tuple(b), w*1.35, mat('ember', emit=1.5), bevel=0); u = V((.4, .4, .3)).normalized()*w*.7; rod(tuple(a+u), tuple(b+u), w*.8, mat('#ffc040', emit=2), bevel=0)
def spear(x, y, z, h, r=.06, c='marble', tip='gold', s=1.):
    """Giant spear standing as a pillar."""
    cyl(x, y, z, r*1.6, .1, tip); cyl(x, y, z+.1, r, h-.1, c, r*.9)
    for k in (.3, .62): cyl(x, y, z+h*k, r*1.25, .05, tip)
    cyl(x, y, z+h, r*1.5, .06, tip); q = .7071; w = .17*s; H = .5*s; pts = [(-w*.4, .04), (w*.4, .04), (w, .2*s), (0, H), (-w, .2*s)]
    plate((x-.03*q, y-.03*q, z+h), (1, 1, 0), pts, .06, tip); plate((x+.03*q, y+.03*q, z+h+.05*s), (1, 1, 0), [(a*.5, b*.8+.03) for a, b in pts], .012, 'cream', 0, .004)
def skull(x, y, z, s, dirn=(0, 1), c='bone', eye='rune', horn='ice', frost=True):
    """Huge dragon skull looking along dirn, jaw open over a gate. s about its width."""
    d = V((*dirn, 0)).normalized(); q = V((d.y, -d.x, 0)); P = lambda f, o, u: tuple(V((x, y, z))+d*f*s+q*o*s+V((0, 0, u*s)))
    def rg(f, w, u0, u1, k=.72): return [P(f, w*math.cos(a), (u0+u1)/2+(u1-u0)/2*math.sin(a)*(1 if math.sin(a) > 0 else k)) for a in [2*math.pi*i/14 for i in range(14)]]
    loft([rg(-.25, .36, .1, .62), rg(0, .48, .04, .72), rg(.2, .44, .06, .66), rg(.42, .3, .08, .44), rg(.72, .27, .08, .36), rg(.9, .2, .1, .3)], c, .01)
    for g in (1, -1):
        ball(*P(.2, g*.27, .47), .13*s, 'black', 1, 1, .95); ball(*P(.28, g*.3, .47), .07*s, mat(eye, emit=2.6)); tube([P(.0, g*.36, .62), P(.24, g*.36, .66), P(.42, g*.24, .5)], .065*s, c)
        ball(*P(.86, g*.1, .27), .045*s, 'black')
        tube([P(-.1, g*.34, .55), P(-.25, g*.62, .72), P(-.2, g*.86, 1.02), P(.02, g*.92, 1.3)], .12*s, horn, .015*s); tube([P(-.1, g*.42, .3), P(-.15, g*.7, .3), P(.05, g*.9, .42)], .075*s, horn, .01*s)
        for i in range(4): f = .34+.16*i; rod(P(f, g*(.27-.02*i), .14), P(f+.02, g*(.27-.02*i), -.14+.03*(i % 2)), .045*s, 'snow', .004)
    for i in range(3): rod(P(.02-.14*i, 0, .66), P(-.1-.14*i, 0, .92), .06*s, horn, .005)

def fire(x, y, z, s=.2, c='#ff7a1a', hot='#ffd84a'):
    """A proper bonfire: several licking tongues."""
    for a, q, h, l in ((0, 0, 1.5, .1), (.4, .3, 1.0, .2), (2.5, .3, 1.1, -.15), (4.4, .32, .9, .12)): px, py = x+math.cos(a)*q*s, y+math.sin(a)*q*s; tube([(px, py, z), (px+l*s*.3, py, z+h*s*.35), (px-l*s, py, z+h*s*.7), (px+l*s*.8, py, z+h*s)], s*.36, mat(c, emit=1.3), .004)
    for a, q, h in ((.8, .34, .75), (1.6, .3, .6), (0, .36, .5)): px, py = x+math.cos(a)*q*s, y+math.sin(a)*q*s; tube([(px, py, z), (px, py, z+h*s*.5), (px+.02*s, py, z+h*s)], s*.2, mat(hot, emit=1.9), .004)

# ---------- the ten halls ----------
def th1(l):
    pad(2, 'dirt', .025, .04)
    for x in (.42, 1.0, 1.55):
        for y in (.42, 1.22): rod((x, y, 0), (x+.02, y, .62), .05, 'drift')
    # hide walls under the hull, open doorway facing us
    for a, b, c in ((.36, .78, 'hide'), (1.2, 1.6, 'sail')):
        n = 6; loft([[(a+(b-a)*i/n, 1.2+.03*(i % 2), 0), (a+(b-a)*i/n, 1.23+.03*(i % 2), 0), (a+(b-a)*i/n, 1.2+.03*(i % 2), .62), (a+(b-a)*i/n, 1.17+.03*(i % 2), .62)] for i in range(n+1)], c, 0)
    loft([[(1.56+.03*(i % 2), .45+.75*i/8, 0), (1.59+.03*(i % 2), .45+.75*i/8, 0), (1.58+.03*(i % 2), .45+.75*i/8, .6), (1.55+.03*(i % 2), .45+.75*i/8, .6)] for i in range(9)], 'hide', 0)
    box(.4, .45, 0, 1.15, .7, .5, 'black', 0); plate((.62, 1.27, .3), (0, 1, 0), [(-.09, -.08), (.08, -.1), (.1, .09), (-.07, .08)], .015, 'leather')
    hull(1.0, .8, .56, 1.98, 1.02, .56, 'wood', 'plank', .16, gapat=((3,), (5, 7)))
    # patches over the hole, broken stem posts
    plate((.66, 1.16, .95), (0, .75, .7), [(-.17, -.1), (.13, -.13), (.17, .1), (-.12, .12)], .025, 'sail', 8)
    for u, v in ((-.13, -.07), (.1, -.09), (.13, .07), (-.09, .09)): ball(.66+u, 1.2-v*.5, .95+v*.75, .02, 'dark', n=2)
    tube([(1.92, .8, .66), (2.06, .8, .5), (2.08, .8, .28)], .06, 'dark', .045)
    # the ship's lost figurehead, planted out front
    dragon(1.72, 1.45, 0, .62, 'plank', (.3, 1), mane='red')
    # torn striped sail lean-to on the broken mast
    rod((.1, 1.42, 0), (.16, 1.36, 1.26), .05, 'wood'); rod((.13, .98, 1.12), (.19, 1.86, 1.0), .032, 'dark'); ball(.16, 1.36, 1.26, .06, 'end')
    for i in range(6):
        a, b = i/6, (i+1)/6; ya, yb = 1.02+.8*a, 1.02+.8*b; za, zb = 1.1-.11*a, 1.1-.11*b; ea, eb = [.42, .5, .38, .46, .6, .5, .66][i:i+2]
        loft([[(.19+o, ya, za-(za-ea)*t), (.19+o, yb, zb-(zb-eb)*t), (.21+o, yb, zb-(zb-eb)*t), (.21+o, ya, za-(za-ea)*t)] for t, o in ((0, 0), (.3, .07), (.65, .09), (1, .03))], 'red' if i % 2 == 0 else 'sail', .0, True)
    # oars and shield leaning on the hull, fire, salvage
    for x in (1.28, 1.42): rod((x, 1.62, .02), (x+.03, 1.26, .72), .022, 'end'); plate((x, 1.64, .02), (0, .9, .45), [(-.05, -.02), (.05, -.02), (.055, .2), (-.055, .2)], .025, 'plank')
    shield(1.14, 1.46, .16, .15, (0, .85, .5), 'red', 'cream', 'iron')
    for i in range(9): a = 2*math.pi*i/9; ball(.82+.17*math.cos(a), 1.7+.17*math.sin(a), .05, .052, 'rock', n=2)
    for a in (0, 1.05, 2.1): rod((.82-.13*math.cos(a), 1.7-.13*math.sin(a), .05), (.82+.13*math.cos(a), 1.7+.13*math.sin(a), .1), .032, 'dark')
    fire(.82, 1.7, .07, .24); crate(.42, 1.76, .02, .17, 'drift'); barrel(.3, 1.9, 0, .075, .17, 'wood'); rod((1.12, 1.88, .05), (1.46, 1.84, .05), .055, 'log'); tuft(1.9, 1.1, 0, .12); tuft(.08, .9, 0, .12)
def th2(l):
    pad(2, 'dirt', .03, .04); x, y, w, d = .16, .42, 1.62, 1.02
    rocks(.2, 1.5, 4, .1, .08); wall_logs(x, y, .02, w, d, .5, 'log', .07)
    # gable logs stepping up under the sod
    for i in range(5): z = .57+i*.115; k = (i+.4)/5.4; e = d/2*(k**1.35); rod((x+w, y+e, z), (x+w, y+d-e, z), .066, 'log'); disc((x+w, y+d-e+.0, z), (0, 1, 0), .056, .02, 'end')
    at = turf_roof(x, y, .5, w, d, .62, .15)
    door(x+w+.06, y+d/2, .02, .34, .5, 'r', 'plank', 'dark'); box(x+w+.04, y+d/2-.24, 0, .2, .48, .05, 'stone', .02)
    window(.48, y+d+.05, .2, .2, .17); window(1.18, y+d+.05, .2, .2, .17); 
    # smoke hole
    for a in (0, 1): box(.44, y+d/2-.13+a*.2, 1.16, .28, .06, .13, 'dark', .015); box(.44+a*.22, y+d/2-.13, 1.16, .06, .26, .13, 'dark', .015)
    box(.49, y+d/2-.08, 1.17, .18, .16, .07, 'black', 0)
    p = at(1.12, .12); goat(p[0], p[1], p[2]+.02, .34, (.8, 1))
    # woodpile, turf stack, fence, mushrooms
    for i, (a, b) in enumerate(((0, 0), (1, 0), (2, 0), (.5, 1), (1.5, 1), (1, 2))): rod((.62+a*.12, 1.58, .07+b*.1), (.62+a*.12, 1.86, .07+b*.1), .058, 'log'); disc((.62+a*.12, 1.865, .07+b*.1), (0, 1, 0), .048, .012, 'end')
    barrel(1.3, 1.72, 0, .1, .22); torch(1.94, 1.36, 0, .46); torch(1.94, .5, 0, .46)
    for i in range(4): rod((.1+.12*i, 1.92, 0), (.1+.12*i, 1.92, .22), .028, 'drift')
    rod((.06, 1.94, .15), (.52, 1.94, .15), .022, 'drift')
def th3(l):
    pad(2, 'dirt', .03, .03)
    for i in range(8): rod((.12+.25*i, 1.95, .03), (.12+.25*i+.2, 1.95, .03), .045, 'log')
    x, y, w, L = .42, .16, 1.0, 1.5; wall_planks(x, y, .03, w, L, .52, 'wood', trim='log')
    # bowed long wall with raking props
    for i in range(5): yy = y+.12+i*.31; rod((x+w+.32, yy, 0), (x+w+.06, yy, .5), .04, 'log')
    k = 7
    for i in range(k):
        a0, a1 = i/k, (i+1)/k; hw = lambda t: (w/2+.0)*(1-t); box(x+w/2-hw(a0**1.1)*.98, y+L-.05, .54+.8*a0, 2*hw(a0**1.1)*.98, .07, .8/k+.02, 'plank' if i % 2 else 'wood', .012)
    thatch_bow(x, y, .55, w, L, .88, .2, .06, .16)
    f = y+L
    door(x+w/2, f+.02, .03, .36, .56, 'l', 'dark', 'end'); antlers((x+w/2, f+.12, .92), (0, 1, 0), .5)
    for sx in (x+.12, x+w-.12): window(sx, f+.02, .28, .15, .16)
    # barge boards crossed at the peak
    for g in (1, -1): rod((x+w/2+g*(w/2+.24), f+.16, .4), (x+w/2-g*.16, f+.16, 1.72), .042, 'dark')
    # fish drying rack along the front right
    for yy in (.62, 1.5): rod((1.84, yy-.09, 0), (1.84, yy+.04, .68), .03, 'drift'); rod((1.84, yy+.09, 0), (1.84, yy-.04, .68), .03, 'drift')
    rod((1.84, .5, .62), (1.84, 1.62, .62), .026, 'dark')
    for i in range(6): fish(1.85, .7+i*.145, .6, .2, ['steel', '#e9a06a', 'steel', '#cfd8e2'][i % 4])
    for i in range(2): barrel(.2, 1.2+.22*i, 0, .1, .22+.04*i)
    crate(.16, 1.7, 0, .2); torch(.62, 1.86, 0, .46); torch(1.26, 1.86, 0, .46); shield(.42+.02, f+.1, .0+.18, .13, (0, 1, .35), 'red')
def th4(l):
    pad(2, 'dirt', .03, .02, 'stone'); x, y, w, d = .2, .34, 1.52, 1.12
    wall_stone(x-.06, y-.06, .03, w+.12, d+.12, .24, 'stone', .12, .22); wall_planks(x, y, .27, w, d, .48, 'plank', trim='dark')
    a, b = gable(x, y, .75, w, d, .98, 'red', .16, 'x', wallc='wood', curve=.1, ridge='dark'); barge(x, y, .75, w, d, .98, 'end', .16, 'x', .1, .045)
    dragon(b[0]-.1, b[1], b[2]-.03, .56, 'plank', (1, 0)); dragon(a[0]+.1, a[1], a[2]-.03, .56, 'plank', (-1, 0))
    # louvre riding the ridge
    cx = .92; box(cx-.2, y+d/2-.17, 1.55, .4, .34, .3, 'dark', .02); gable(cx-.2, y+d/2-.17, 1.82, .4, .34, .26, 'red', .09, 'x', wallc='wood', rows=3)
    # the wall of shields
    C = [('red', 'cream'), ('blue', 'gold'), ('gold', 'red'), ('green', 'cream'), ('red', 'gold'), ('blue', 'cream')]
    rod((.1, y+d+.2, .5), (1.82, y+d+.2, .5), .03, 'dark')
    for i in range(6): shield(.24+i*.285, y+d+.235, .53, .165, (0, 1, .12), *C[i], pat=4 if i % 2 else 6)
    for i in range(4): rod((.1+.57*i, y+d+.2, .03), (.1+.57*i, y+d+.2, .55), .035, 'dark')
    g = y+d/2; door(x+w+.05, g, .27, .36, .56, 'r', 'dark', 'end'); steps(x+w+.04, g, .03, .42, 2, .12, .1, 'stone', 'r')
    for yy in (g-.36, g+.36): torch(x+w+.17, yy, .03, .62); shield(x+w+.06, yy, .52, .11, (1, 0, 0), 'red', 'cream')
    window(x+w+.03, g, 1.05, .22, .2, 'r')
    barrel(.16, 1.86, 0, .09, .21); barrel(.36, 1.9, 0, .08, .17); crate(1.5, 1.78, 0, .17); banner(1.9, .2, .03, 1.5, .3, .55, 'red', 'gold', along=(0, 1))
def th5(l):
    pad(2, 'stone', .06, .02, 'stone'); wall_stone(.12, .12, .05, 1.66, 1.6, .26, 'stone', .13, .24); box(.1, .1, .3, 1.7, 1.64, .05, 'cream', .015)
    wall_planks(.2, .5, .35, 1.5, .84, .5, 'plank', trim='wood'); wall_planks(.52, .2, .35, .86, 1.36, .62, 'plank', trim='wood')
    a, b = gable(.2, .5, .9, 1.5, .84, .86, 'red', .13, 'x', wallc='wood', curve=.08, ridge='gold2'); barge(.2, .5, .9, 1.5, .84, .86, 'gold', .13, 'x', .0, .036)
    c, e = gable(.52, .2, .97, .86, 1.36, 1.0, 'red2', .13, 'y', wallc='wood', curve=.08, ridge='gold2'); barge(.52, .2, .97, .86, 1.36, 1.0, 'gold', .13, 'y', .0, .036)
    # crown lantern where the roofs cross
    box(.79, .76, 1.7, .32, .32, .32, 'plank', .02); pyr(.79, .76, 1.99, .32, .32, .34, 'red', .08, rows=3, step=.12, ridge='gold', r=.022); finial(.95, .92, 2.3, .2)
    for q in (.87, 1.03): box(q-.045, 1.07, 1.78, .09, .03, .16, mat('fire', emit=1.6), 0)
    for q in (.84, 1.0): box(1.1, q-.045, 1.78, .03, .09, .16, mat('fire', emit=1.6), 0)
    dragon(b[0]-.1, b[1], b[2]-.03, .46, 'gold', (1, 0), eye='red'); dragon(e[0], e[1]-.1, e[2]-.03, .46, 'gold', (0, 1), eye='red')
    # porch on carved pillars
    gx = .95
    for q in (gx-.36, gx+.36): pillar(q, 1.78, .06, .72, .068, 'red2', 'gold')
    gable(gx-.42, 1.5, .8, .84, .32, .42, 'red', .09, 'y', wallc='cream', ridge='gold2', rows=4); barge(gx-.42, 1.5, .8, .84, .32, .42, 'gold', .09, 'y', .0, .032); shield(gx, 1.86, .93, .12, (0, 1, 0), 'blue', 'gold')
    door(gx, 1.58, .35, .42, .56, 'l', 'dark', 'gold', 'gold'); steps(gx, 1.7, .03, .5, 3, .1, .085, 'cream')
    hang(1.72, .72, 1.0, .2, .5, 'blue', 'gold', 'r', sym='disc'); hang(1.72, 1.14, 1.0, .2, .5, 'blue', 'gold', 'r', sym='disc'); window(1.71, .93, 1.12, .2, .22, 'r', 'gold2'); window(gx, 1.57, 1.3, .22, .24, 'l', 'gold2')
    for q in (.27, 1.5): hang(q+.05, 1.37, .72, .2, .36, 'blue', 'gold', 'l', sym='disc')
    for q in (.2, 1.72): brazier(q, 1.84, .05, .13, 'bronze')
    banner(1.86, .2, .05, 1.5, .3, .6, 'blue', 'gold', along=(0, 1)); shield(1.72, .93, .62, .13, (1, 0, 0), 'red', 'gold')
def spiketop(x, y, z, w, c='iron'):
    """Overhanging fighting top with a crown of iron spikes."""
    box(x-.07, y-.07, z, w+.14, w+.14, .09, c, .02); wall_planks(x-.05, y-.05, z+.08, w+.1, w+.1, .16, 'dark', .12)
    box(x-.07, y-.07, z+.23, w+.14, w+.14, .05, c, .015)
    for i in range(4):
        t = -.03+(w+.06)*i/3
        for p, q in (((x+t, y+w+.03), (.0, .07)), ((x+w+.03, y+t), (.07, 0))): rod((*p, z+.26), (p[0]+q[0], p[1]+q[1], z+.48), .035, 'steel', .004)
def th6(l):
    pad(2, 'stone2', .06, .02, 'stone2'); wall_stone(.3, .14, .05, 1.4, 1.4, .3, 'stone2', .15, .26, 'iron'); wall_planks(.34, .18, .35, 1.32, 1.3, .72, 'dark', .15, trim='iron')
    for z in (.42, .92): box(.33, .2, z, 1.37, 1.33, .07, 'iron', .012)
    for z in (.455, .955):
        for i in range(6): ball(1.7, .32+i*.21, z, .028, 'steel', n=2)
    a, b = gable(.34, .18, 1.07, 1.32, 1.3, 1.12, 'slate', .14, 'y', wallc='dark', curve=.08, ridge='iron')
    for i in range(7): yy = .1+i*.23; rod((1.0, yy, 2.2), (1.0, yy, 2.42), .04, 'steel', .004)
    dragon(1.0, 1.6, 2.1, .5, 'iron', (0, 1), eye='ember', mane='steel')
    # corner towers
    for tx, ty in ((.1, 1.34), (1.38, 1.34)):
        wall_stone(tx, ty, .03, .52, .52, .42, 'stone2', .14, .22, 'iron'); wall_planks(tx+.02, ty+.02, .45, .48, .48, 1.2, 'dark', .16, trim='iron')
        for z in (.62, 1.14): box(tx, ty, z, .54, .54, .08, 'iron', .015); [ball(tx+.1+.17*i, ty+.545, z+.04, .026, 'steel', n=2) for i in range(3)]; [ball(tx+.545, ty+.1+.17*i, z+.04, .026, 'steel', n=2) for i in range(3)]
        spiketop(tx+.02, ty+.02, 1.62, .48); pyr(tx+.06, ty+.06, 1.9, .4, .4, .62, 'slate', .05, rows=4, step=.13, ridge='iron', r=.025); rod((tx+.26, ty+.26, 2.48), (tx+.26, ty+.26, 2.86), .04, 'steel', .004); ball(tx+.26, ty+.26, 2.54, .055, 'iron')
        hang(tx+.27, ty+.56, 1.6, .24, .62, 'blue', 'steel', 'l', sym='disc'); hang(tx+.56, ty+.27, 1.6, .24, .62, 'blue', 'steel', 'r', sym='disc') if tx > 1 else None
    # chained drawbridge gate
    box(.62, 1.52, .03, .76, .2, .95, 'stone2', .02); door(1.0, 1.74, .05, .5, .78, 'l', 'deep', 'iron', 'steel')
    for i in range(3): rod((.86+.14*i, 1.79, .06), (.86+.14*i, 1.79, .74), .02, 'iron')
    chain((.7, 1.75, 1.02), (.82, 1.96, .12), 8, .0); chain((1.3, 1.75, 1.02), (1.18, 1.96, .12), 8, .0); box(.74, 1.78, .04, .52, .2, .05, 'dark', .015); box(.72, 1.94, .04, .56, .04, .07, 'iron', .01)
    shield(1.0, 1.75, 1.12, .19, (0, 1, 0), 'blue', 'steel', 'gold', 6)
    window(1.0, 1.5, 1.42, .2, .26, 'l', 'iron'); window(1.7, .45, .6, .16, .24, 'r', 'iron'); window(1.7, 1.02, .6, .16, .24, 'r', 'iron')
TAR, TAR2, AMB = '#8a4526', '#a45a30', '#d98a3a'
def th7(l):
    pad(2, 'stone', .06, .02, 'stone'); wall_stone(.14, .14, .05, 1.64, 1.64, .22, 'stone', .11, .24); box(.12, .12, .26, 1.7, 1.7, .05, 'dark', .015); c = .97
    def skirt(z, half, wallh, rh, nxt, gs, ds, cols):
        """One stage: arcade of posts, steep skirt roof, a dragon gable on both faces."""
        w = 2*half; wall_planks(c-half, c-half, z, w, w, wallh, AMB, .15); zz = z+wallh
        for i in range(cols+1):
            t = c-half+w*i/cols
            for p in ((t, c+half+.03), (c+half+.03, t)): cyl(p[0], p[1], z, .045, wallh, 'red2', n=14); cyl(p[0], p[1], zz-.13, .062, .05, 'gold', n=14)
        for i in range(cols):
            t = c-half+w*(i+.5)/cols
            if not (cols == 5 and i == 2): window(t, c+half+.02, z+wallh*.25, w/cols*.36, wallh*.42, 'l', 'dark', 'gold2'); window(c+half+.02, t, z+wallh*.25, w/cols*.36, wallh*.42, 'r', 'dark', 'gold2')
        pyr(c-half, c-half, zz, w, w, rh, TAR, .13, nxt*2+.02, rows=4, step=.12, ridge='dark', r=.035, alt=TAR2); o = c+half-.24; h = gs*.95
        gable(c-gs/2, o, zz+.0, gs, .36, h, TAR2, .07, 'y', wallc=AMB, ridge='gold', rows=4); gable(o, c-gs/2, zz+.0, .36, gs, h, TAR2, .07, 'x', wallc=AMB, ridge='gold', rows=4)
        barge(c-gs/2, o, zz, gs, .36, h, 'gold', .07, 'y', 0, .028); barge(o, c-gs/2, zz, .36, gs, h, 'gold', .07, 'x', 0, .028)
        dragon(c, o+.38, zz+h, ds, 'gold', (0, 1), eye='red', mane='red'); dragon(o+.38, c, zz+h, ds, 'gold', (1, 0), eye='red', mane='red')
        shield(c, o+.38, zz+h*.38, gs*.17, (0, 1, 0), 'red', 'gold'); shield(o+.38, c, zz+h*.38, gs*.17, (1, 0, 0), 'red', 'gold'); return zz+rh
    z = skirt(.3, .72, .44, .42, .47, .56, .44, 5)
    z = skirt(z-.04, .47, .34, .36, .3, .4, .36, 3)
    # the nave: one tall steep roof with a dragon at each end
    wall_planks(c-.29, c-.34, z-.04, .58, .68, .24, AMB, .13); zz = z+.2
    gable(c-.29, c-.34, zz, .58, .68, .74, TAR, .13, 'y', wallc=AMB, ridge='gold', curve=.06); barge(c-.29, c-.34, zz, .58, .68, .74, 'gold', .13, 'y', .0, .034); window(c, c+.35, zz+.12, .13, .24, 'l', 'dark', 'gold2')
    dragon(c, c+.44, zz+.72, .46, 'gold', (0, 1), eye='red', mane='red'); dragon(c, c-.44, zz+.72, .42, 'gold', (0, -1), eye='red', mane='red')
    # bell turret and spire
    zt = zz+.5; wall_planks(c-.15, c-.15, zt, .3, .3, .42, AMB, .1, trim='red2')
    window(c, c+.16, zt+.24, .1, .13, 'l', 'dark', 'gold2'); window(c+.16, c, zt+.2, .1, .15, 'r', 'dark', 'gold2')
    pyr(c-.15, c-.15, zt+.42, .3, .3, .66, TAR2, .11, 0, rows=5, step=.12, curve=.04, ridge='gold', r=.024, alt=TAR); finial(c, c, zt+1.06, .24)
    door(c, 1.74, .3, .34, .44, 'l', 'red2', 'gold', 'gold'); steps(c, 1.76, .03, .46, 3, .09, .07, 'stone')
    for q in ((.14, 1.9), (1.88, 1.9), (1.9, .14)): torch(*q, .05, .5, 'dark')
ICEW = '#d6e4f0'
def th8(l):
    pad(2, 'snow', .07, .02, ICEW); c = .95
    wall_stone(.24, .24, .06, 1.42, 1.36, 1.0, ICEW, .17, .3, 'slate'); box(.2, .2, 1.05, 1.5, 1.44, .09, 'steel', .02); merlons(.2, .2, 1.13, 1.5, 1.44, ICEW, .15, .12, .15); snow(.24, .24, 1.12, 1.4, 1.34, .05)
    # great keep with its steep ice roof
    wall_stone(.52, .46, 1.1, .86, .84, .98, ICEW, .165, .28, 'slate'); box(.47, .41, 2.06, .96, .94, .08, 'steel', .02)
    pyr(.52, .46, 2.13, .86, .84, 1.36, 'ice2', .12, 0, rows=8, step=.16, curve=.08, ridge='snow', r=.045, alt='#8fd8ff'); crystal(.95, .88, 3.38, .1, .58, mat('rune', .15, emit=.25))
    icicles((.42, 1.42, 2.12), (1.5, 1.42, 2.12), 8, .2); icicles((1.5, 1.42, 2.12), (1.5, .36, 2.12), 8, .2)
    for q in (.78, 1.12): window(q, 1.32, 1.5, .15, .3, 'l', 'slate', 'rune')
    for q in (.7, 1.06): window(1.4, q, 1.5, .15, .3, 'r', 'slate', 'rune')
    # round corner towers
    for tx, ty, h in ((.28, 1.6, 1.36), (1.66, 1.6, 1.36), (1.66, .3, 1.62)):
        round_stone(tx, ty, .05, .27, h, ICEW, .16, 'slate', 10); cyl(tx, ty, h+.03, .34, .1, 'steel', .34, 24, .02); cone(tx, ty, h+.12, .37, .84, 'ice2', 5, .06, 14, '#8fd8ff'); ball(tx, ty, h+.95, .06, 'snow'); rod((tx, ty, h+.96), (tx, ty, h+1.24), .035, 'ice', .004)
        for i in range(9): a = -.5+i*.32; rod((tx+.36*math.cos(a), ty+.36*math.sin(a), h+.1), (tx+.36*math.cos(a), ty+.36*math.sin(a), h-.08-.08*(i % 2)), .026, 'ice', .003, 8, 0)
        for i in range(6): a = -.6+i*.58+R.uniform(-.1, .1); t = R.uniform(.0, .1); ball(tx+.36*(1-t)*math.cos(a), ty+.36*(1-t)*math.sin(a), h+.13+.84*t, R.uniform(.08, .12), 'snow', 1.15, 1.15, .5)
    # gate under the frozen skull
    box(.62, 1.5, .05, .68, .22, .78, 'slate', .03); door(.96, 1.72, .06, .42, .62, 'l', 'slate2', 'steel', 'steel'); skull(.9, 1.66, .8, .66, (.3, 1))
    for i in range(6): p = (R.uniform(.55, 1.3), 1.2+R.uniform(0, .2)); ball(p[0], 1.34-.02, 2.2+.02, .1, 'snow', 1.4, .8, .5)
    for q in (.62, 1.34): brazier(q, 1.93, .06, .1, 'steel', 'rune')
    hang(1.68, .95, .98, .3, .66, 'slate', 'rune', 'r', 1)
    crystal(1.9, .95, .04, .1, .5, 'ice', .06, 0); crystal(1.86, 1.12, .04, .07, .32, 'ice2', .05, .06); crystal(1.88, .78, .04, .07, .3, 'ice', .06, -.05); crystal(.06, 1.24, .04, .08, .42, 'ice', -.04, .05)
    for p in ((.1, 1.9), (1.9, 1.88), (1.9, .1)): ball(p[0], p[1], .06, .12, 'snow', 1.3, 1.2, .55)
OBS, OBS2, EMB, DRG, DRG2 = '#4a4450', '#332f3a', '#d2381c', '#e2472a', '#ffb43a'
def wing(root, tips, c, bone, th=.02):
    """Dragon wing: finger bones from a root, skin sagging between them."""
    root = V(root); T = [V(t) for t in tips]
    for a, b in zip(T, T[1:]):
        m = (a+b)/2; m = m.lerp(root, .2); v = [root, a, m, b]; n = (a-root).cross(b-root).normalized()*th; mesh([tuple(p) for p in v]+[tuple(p+n) for p in v], [(0, 1, 2), (0, 2, 3), (4, 5, 6), (4, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c, .004)
    for i, t in enumerate(T): rod(tuple(root), tuple(t), .05 if i == 0 else .032, bone, .012)
def th9(l):
    pad(2, OBS2, .07, .02, OBS); 
    for p in ([(.1, 1.86, .07), (.5, 1.92, .07), (.62, 1.82, .07)], [(1.3, 1.9, .07), (1.6, 1.86, .07), (1.94, 1.93, .07)], [(1.92, .2, .07), (1.86, .6, .07), (1.94, .9, .07), (1.88, 1.3, .07)]): lava(p, .02)
    wall_stone(.18, .22, .06, 1.56, 1.46, .86, OBS, .17, .3, 'ember'); box(.14, .18, .9, 1.64, 1.54, .1, OBS2, .02)
    # sweeping lower roof
    pyr(.18, .22, 1.0, 1.56, 1.46, .62, EMB, .14, .8, .8, rows=4, step=.17, curve=.06, ridge=OBS2, r=.05, alt='#a82816')
    for i, q in enumerate(((.05, 1.83), (1.88, 1.83), (1.88, .09))): tube([(q[0], q[1], 1.0), (q[0]+(.1 if i else -.1), q[1]+(.1 if i < 2 else -.1), 1.1), (q[0]+(.12 if i else -.12), q[1]+(.12 if i < 2 else -.12), 1.36)], .06, OBS2, .008)
    # the tower
    tx, ty = .95, .93; round_stone(tx, ty, 1.5, .42, 1.62, OBS, .18, OBS2, 11, .04); cyl(tx, ty, 3.08, .5, .13, OBS2, .54, 24, .02)
    for i in range(10): a = 2*math.pi*i/10; box(tx+.47*math.cos(a)-.06, ty+.47*math.sin(a)-.06, 3.2, .12, .12, .16, OBS, .02)
    cone(tx, ty, 3.22, .46, .98, EMB, 6, .07, 16, '#a82816'); rod((tx, ty, 4.1), (tx, ty, 4.46), .05, 'gold', .004); ball(tx, ty, 4.16, .07, 'gold')
    # the dragon: tail round the tower, wings out, head down over the door
    N = 40; pts = []
    for i in range(N+1): t = i/N; a = math.radians(-60+t*620); rr = .53+.02*math.sin(t*9); pts.append((tx+rr*math.cos(a), ty+rr*math.sin(a), 1.72+1.12*t))
    k = len(pts)
    end = pts[-1]
    tail = tube([(tx+.78, ty-.35, 1.32), (tx+.7, ty-.45, 1.5)]+pts[:22], .035, DRG, .13); body = tube(pts[20:]+[(tx+.2, ty+.62, 2.86), (tx+.12, ty+.88, 2.74), (tx+.05, ty+1.02, 2.4), (tx+.02, ty+1.02, 2.05), (tx, ty+1.05, 1.8)], .13, DRG, .15)
    for i in range(3, 40, 2): p = V(pts[i]); o = V((p.x-tx, p.y-ty, 0)).normalized(); q = .035+.09*min(1, i/20); rod(tuple(p+o*q*.6+V((0, 0, q*.6))), tuple(p+o*q*1.5+V((0, 0, q*1.5+.04))), .045, DRG2, .004)
    hx0, hy, hz = tx, ty+1.08, 1.74
    for i, (yy, zz) in enumerate(((ty+.86, 2.86), (ty+1.1, 2.62), (ty+1.17, 2.34), (ty+1.17, 2.08))): rod((tx+.08, yy-.03, zz), (tx+.08, yy+.12, zz+.12), .05, DRG2, .004)
    # head
    H = lambda f, o, u: (hx0+o, hy+f, hz+u)
    ball(*H(.02, 0, .06), .2, DRG, 1.05, 1.1, .85); loft([[H(f, w*math.cos(a), u+h*math.sin(a)) for a in [2*math.pi*i/12 for i in range(12)]] for f, w, h, u in ((.05, .17, .13, .02), (.22, .15, .1, -.06), (.38, .13, .08, -.12), (.46, .09, .05, -.14))], DRG, .01)
    loft([[H(f, w*math.cos(a), u+h*math.sin(a)) for a in [2*math.pi*i/12 for i in range(12)]] for f, w, h, u in ((.0, .13, .05, -.13), (.2, .11, .04, -.25), (.36, .08, .03, -.33))], '#a82816', .01); ball(*H(.16, 0, -.13), .09, mat('fire', emit=2.2), 1, 1.3, .6)
    for g in (1, -1):
        ball(*H(.16, g*.12, .13), .05, mat('#ffe45c', emit=1.6)); ball(*H(.2, g*.135, .13), .022, 'black'); tube([H(.05, g*.12, .17), H(.17, g*.13, .22), H(.27, g*.1, .13)], .032, DRG2); ball(*H(.43, g*.055, -.08), .02, 'black')
        tube([H(-.05, g*.12, .16), H(-.18, g*.24, .3), H(-.12, g*.34, .52)], .06, 'bone', .008); rod(H(0, g*.18, .02), H(-.1, g*.36, .06), .05, DRG2, .006)
        for i in range(3): rod(H(.22+.09*i, g*.11, -.14-.0*i), H(.23+.09*i, g*.11, -.24), .022, 'bone', .003)
    # wings
    wing((tx-.35, ty+.36, 2.5), [(tx-.95, ty+.95, 3.35), (tx-1.12, ty+1.1, 2.85), (tx-1.0, ty+1.05, 2.42), (tx-.72, ty+.8, 2.1)], '#ff8a3c', DRG); wing((tx+.36, ty-.35, 2.5), [(tx+.95, ty-.95, 3.35), (tx+1.1, ty-1.12, 2.85), (tx+1.05, ty-1.0, 2.42), (tx+.8, ty-.72, 2.1)], '#ff8a3c', DRG)
    # front claws gripping the eave
    for g in (1, -1):
        for i in range(3): tube([(tx+g*.3+(i-1)*.075, ty+.86, 1.24), (tx+g*.3+(i-1)*.08, ty+.99, 1.2), (tx+g*.3+(i-1)*.08, ty+1.0, 1.04)], .04, DRG, .02)
        tube([(tx+g*.12, ty+.96, 1.95), (tx+g*.34, ty+.9, 1.62), (tx+g*.3, ty+.85, 1.26)], .085, DRG, .06)
    door(tx, 1.72, .06, .5, .68, 'l', 'deep', OBS2, 'ember')
    for q in (.36, 1.54): brazier(q, 1.88, .06, .13, OBS2); 
    for q in (.62, 1.0, 1.36): window(1.77, q, .4, .14, .3, 'r', OBS2, 'ember')
    lava([(.3, 1.715, .84), (.4, 1.715, .5), (.34, 1.715, .12)], .022, 'l'); lava([(1.62, 1.715, .84), (1.5, 1.715, .5), (1.6, 1.715, .14)], .022, 'l'); lava([(1.775, 1.52, .84), (1.775, 1.6, .5), (1.775, 1.5, .12)], .022, 'r'); lava([(1.775, .42, .84), (1.775, .34, .45), (1.775, .44, .12)], .022, 'r')
    crystal(1.9, 1.05, .04, .09, .36, OBS2, .03, .02); crystal(.08, 1.3, .04, .09, .4, OBS2, -.02, .02)
RAIN = ['#ff5a4a', '#ff9a3a', '#ffd83a', '#5fd05a', '#46b4ff', '#8a6aff']
def worldtree(x, y, z0, top, r=.17):
    """The golden world tree."""
    B, B2 = '#c98a3a', '#e0a850'; tube([(x, y, z0-.3), (x+.05, y-.03, z0+.7), (x-.04, y+.03, z0+1.4), (x, y, z0+2.3)], r*1.25, B, r*.8)
    for a in range(5): q = a*1.25; tube([(x+.1*math.cos(q), y+.1*math.sin(q), z0+.35), (x+.3*math.cos(q), y+.3*math.sin(q), z0+.08), (x+.5*math.cos(q), y+.5*math.sin(q), z0-.02)], .09, B, .02)
    L = ['#ffd040', '#ffbe28', '#ffe27a', '#f5a81c']; zc = top-1.05; Q = [(0, 0, 0, .46), (.5, -.5, -.2, .42), (-.5, .5, -.2, .42), (.3, .3, -.42, .34), (.86, -.86, -.62, .33), (-.86, .86, -.62, .33), (.3, -.32, .36, .4), (-.32, .3, .36, .4), (0, 0, .7, .36), (.6, -.12, -.1, .36), (-.12, .6, -.1, .36), (.62, -.5, -.72, .28), (-.5, .62, -.72, .28)]
    for dx, dy, dz, s in Q:
        p = (x+dx, y+dy, zc+dz); tube([(x, y, z0+1.7), (x+dx*.45, y+dy*.45, zc+dz-.5), (x+dx*.9, y+dy*.9, zc+dz-.1)], .1, B, .04)
        ball(*p, s*.8, mat(L[1], .5, emit=0), 1, 1, .85)
        for i in range(17): u = R.uniform(-1, 1); a = R.uniform(0, 6.283); q = math.sqrt(1-u*u); o = (q*math.cos(a), q*math.sin(a), u); ball(p[0]+o[0]*s*.72, p[1]+o[1]*s*.72, p[2]+o[2]*s*.62, s*R.uniform(.3, .42), L[0] if u > .2 and i % 3 else R.choice(L) if u > -.2 else L[3], 1, 1, .8, 3)
def th10(l):
    M = 'marble'; pad(2, M, .08, .01, 'gold'); box(.14, .14, .08, 1.62, 1.54, .16, M, .03); box(.12, .12, .23, 1.66, 1.58, .05, 'gold', .015)
    worldtree(.4, .4, 1.3, 4.95); tube([(.4, .4, 0), (.4, .4, 1.6)], .24, '#c98a3a', .2)
    # white hall: long nave with a shield roof and a taller crossing hall in front
    x, y, w, d = .3, .34, 1.32, 1.14; box(x, y, .28, w, d, .96, M, .02)
    for i in range(5): q = x+.02+i*(w-.04)/4; cyl(q, y+d+.01, .28, .055, .94, '#fffaf0', n=16); cyl(q, y+d+.01, .28, .075, .07, 'gold'); cyl(q, y+d+.01, 1.14, .075, .08, 'gold')
    for i in range(4): q = y+.06+i*(d-.12)/3; cyl(x+w+.01, q, .28, .055, .94, '#fffaf0', n=16); cyl(x+w+.01, q, .28, .075, .07, 'gold'); cyl(x+w+.01, q, 1.14, .075, .08, 'gold')
    box(x-.07, y-.07, 1.22, w+.14, d+.14, .1, 'gold', .02)
    for i in range(3): rune(x+w+.03, y+.24+i*.34, .55, .4, 'r', i)
    # roof, ridge along y so the golden front gable faces the light
    e, zz, h = .15, 1.3, 1.05; cxm = x+w/2; y0, y1 = y-e, y+d+e
    mesh([(x-e+.03, y0+.06, zz), (x+w+e-.03, y0+.06, zz), (cxm, y0+.06, zz+h), (x-e+.03, y1-.12, zz), (x+w+e-.03, y1-.12, zz), (cxm, y1-.12, zz+h)], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], M, 0)
    shield_roof((x+w+e, y1, zz), (x+w+e, y0, zz), (cxm+.05, y0, zz+h), (cxm+.05, y1, zz+h), .135); shield_roof((x-e, y0, zz), (x-e, y1, zz), (cxm-.05, y1, zz+h), (cxm-.05, y0, zz+h), .135)
    tube([(cxm, y0-.05, zz+h+.07), (cxm, y1+.05, zz+h+.07)], .075, 'gold'); barge(x, y, zz, w, d, h, 'gold', e, 'y', .0, .055); dragon(cxm, y1-.02, zz+h, .58, 'gold', (0, 1), eye='rune', mane='cream')
    # sunburst and Odin's rune in the gable
    disc((cxm, y1-.1, zz+.4), (0, 1, 0), .27, .05, 'gold', 28); disc((cxm, y1-.07, zz+.4), (0, 1, 0), .2, .04, 'blue', 28); rune(cxm, y1-.04, zz+.27, .27, 'l', 1)
    for i in range(12): a = 2*math.pi*i/12; rod((cxm+.27*math.cos(a), y1-.1, zz+.4+.27*math.sin(a)), (cxm+.37*math.cos(a), y1-.1, zz+.4+.37*math.sin(a)), .03, 'gold', .004) if math.sin(a) > -.6 else None
    # doorway, rainbow stair, spear pillars, statues' fires
    door(cxm, y+d+.06, .28, .44, .8, 'l', 'gold2', 'gold', 'cream'); box(cxm-.012, y+d+.1, .3, .024, .02, .74, mat('rune', emit=2), 0)
    n = 6
    for i in range(n): box(cxm-.3, y+d+.1+i*.075, .07, .6, .08, .24-.036*i, mat(RAIN[i], .4, emit=.35), .014)
    for g in (1, -1): box(cxm+g*.34-.045, y+d+.1, .07, .09, .46, .28, M, .02); ball(cxm+g*.34, y+d+.5, .42, .08, 'gold')
    for px, py, hh in ((.13, 1.82, 1.75), (1.8, 1.82, 1.75), (1.84, .14, 1.75)): spear(px, py, .08, hh, .075, M, 'gold', 1.25)
    for q in (x+.17, x+w-.17): hang(q, y+d+.05, 1.12, .2, .62, 'purple', 'gold', 'l', 3)
    for px, py in ((.42, 1.86), (1.5, 1.86), (1.86, 1.0)): brazier(px, py, .08, .11, 'gold', 'rune')
UP = [0, 1.3, 1.8, 1.95, 2.45, 2.72, 2.95, 3.95, 4.05, 4.55, 5.25]
@sprite('th', s=2, up=5.25, levels=10)
def hall(l): SPRITES['th']['up'] = UP[l]; globals()[f'th{l}'](l)      # each age keeps its own picture height

# ---------- the ten ruins: low, in each hall's own materials, with the one thing you'd know it by ----------
def turned(fn, about, rot=0, tilt=0, ax='x', dz=0):
    """Build something, then knock it over."""
    with group() as g: fn()
    return xform(g.objs, 0, 0, dz, 1., rot, tilt, ax, about)
def chunks(cols, n, x=1., y=1., spread=.75, s=(.09, .19), z=.05):
    """Tumbled blocks, piled higher towards the middle."""
    for _ in range(n):
        a, q = R.uniform(0, 6.283), math.sqrt(R.random())*spread; px, py = x+q*math.cos(a), y+q*math.sin(a); k = R.uniform(*s); zz = z+max(0, .55-q)*R.uniform(.0, .5)
        turned(lambda: box(px-k/2, py-k/2, zz, k*R.uniform(.9, 1.4), k, k*.8, R.choice(cols), .02), (px, py, zz+k*.4), R.uniform(0, 90), R.uniform(-24, 24))
def beam(x, y, ang, L, r=.05, c='dark', z0=.08, z1=.4, split='end'):
    """Snapped timber sticking out of the heap, pale where it broke."""
    a = math.radians(ang); p = V((x, y, z0)); q = V((x+L*math.cos(a), y+L*math.sin(a), z1)); d = (q-p).normalized(); rod(tuple(p), tuple(q), r, c); rod(tuple(q-d*.005), tuple(q+d*r*1.6), r*.8, split, .006); rod(tuple(q-d*.01+V((r*.4, 0, 0))), tuple(q+d*r*.9+V((r*.6, 0, 0))), r*.45, split, .004)
def broken(x, y, L, axis, hs, c, kind='stone', w=.16, step=.19, cap=None):
    """What's left standing of a wall, ragged along the top. hs = heights at even spots along it."""
    m = max(1, round(L/step)); k = L/m
    for i in range(m):
        t = i/max(1, m-1)*(len(hs)-1); j = min(len(hs)-2, int(t)); h = (hs[j]+(hs[j+1]-hs[j])*(t-j))*R.uniform(.82, 1.1); u = i*k
        if kind == 'plank': X, Y, W, D = (x+u+.006, y, k-.012, .07) if axis == 'x' else (x, y+u+.006, .07, k-.012); box(X, Y, .03, W, D, h, c, .012); box(X+W*.15, Y+D*.15, .03+h-.01, W*.45, D*.7, .06, 'end', .01, .008); continue
        rows = max(1, round(h/.12))
        for r in range(rows): o = (r % 2)*.03; X, Y, W, D = (x+u+.005+o, y, k-.01, w) if axis == 'x' else (x, y+u+.005+o, w, k-.01); box(X, Y, .04+r*.12, W, D, .113, c, .022)
        if cap and rows > 1: ball(x+(u+k/2 if axis == 'x' else w/2), y+(w/2 if axis == 'x' else u+k/2), .05+rows*.12, .1, cap, 1.1, 1.1, .5)
def slab(x, y, rot, W, D, lift, c, alt=None, step=.14, th=.05, rows=4, z=.06, under='deep', edge=None):
    """Slope of fallen roof resting on the heap, high side lifted, one corner torn away."""
    def f():
        P = [(x-W/2, y+D/2, z), (x+W/2, y+D/2, z), (x+W/2*.86, y-D/2, z+lift), (x-W/2*.7, y-D/2*.8, z+lift*.85)]; loft([[(p[0], p[1], p[2]-.03) for p in P], P], under, 0, False); tiles(*P, c, rows, step, th, alt)
        for u in (-.32, .05, .36): rod((x+u*W, y-D*.3, z+lift*.75), (x+u*W, y-D/2-.1, z+lift+.03), .025, 'dark')
        if edge: rod(P[1], P[2], .035, edge)
    return turned(f, (x, y, z), rot)
def lying(x, y, r, normal, **k): shield(x, y, k.pop('z', .1), r, normal, **k)
def ru1():
    pad(2, 'dirt', .025, .06)
    turned(lambda: hull(.62, .8, .1, 1.1, .9, .42, 'wood', 'plank', .06, ns=12, gapat=((2, 3), (4, 7))), (.62, .8, .1), -24, 8); turned(lambda: hull(1.4, 1.15, .1, .8, .7, .3, 'plank', 'wood', .04, ns=10, gapat=((3,), (3, 6))), (1.4, 1.15, .1), 38, -10)
    for q in ((1.0, .7, -30, .5, .045, 'drift', .08, .6), (1.15, 1.0, 150, .5, .045, 'drift', .08, .5), (.3, 1.5, 10, .55, .04, 'end', .05, .1), (1.2, 1.7, -20, .5, .04, 'plank', .05, .09)): beam(*q)
    turned(lambda: dragon(.9, 1.55, .05, .6, 'plank', (1, .2)), (.9, 1.55, .08), 20, -62, 'y')
    for i in range(4): box(.3+.12*i, 1.1+.04*i, .12-.02*i, .12, .4, .025, 'red' if i % 2 == 0 else 'sail', .01)
    lying(1.65, 1.62, .14, (.1, .1, 1), z=.06); barrel(.3, 1.78, 0, .08, .17); chunks(['drift', 'wood'], 8, 1.1, 1.2, .8, (.05, .1), .03)
def ru2():
    pad(2, 'dirt', .03, .06); broken(.2, .3, 1.5, 'x', [.5, .3, .45, .2], 'log', 'plank'); broken(.2, .35, 1.0, 'y', [.5, .4, .2], 'log', 'plank')
    turned(lambda: turf_roof(.45, .5, .04, 1.05, .85, .3, .12, flowers=16), (1, 1, 0), 9, 4)
    for q in ((.3, 1.62, -4, 1.0, .065, 'log', .09, .11), (1.72, .7, 86, .8, .065, 'log', .09, .3), (.5, 1.78, 6, .7, .06, 'log', .07, .07), (1.4, 1.2, -50, .5, .06, 'log', .1, .45)): beam(*q)
    goat(.95, .98, .4, .28, (.8, 1)); chunks(['log', 'turf2', 'dirt'], 12, 1.1, 1.3, .75, (.06, .12)); box(1.5, 1.55, .04, .3, .22, .05, 'plank', .02)
def ru3():
    pad(2, 'dirt', .03, .05); broken(.3, .25, 1.3, 'x', [.65, .4, .5, .25], 'wood', 'plank'); broken(.3, .3, 1.2, 'y', [.6, .5, .3, .15], 'wood', 'plank')
    slab(.85, 1.05, 12, .95, .75, .34, 'thatch', 'thatch2', .1, .1, 4); slab(1.4, .85, -62, .85, .6, .3, 'thatch', 'thatch2', .1, .1, 3); ball(.95, .75, .2, .28, 'thatch2', 1.3, 1.1, .7)
    for q in ((.7, .7, -20, .6, .05, 'dark', .1, .68), (1.2, 1.0, 40, .7, .05, 'log', .3, .5), (.25, 1.7, -6, .9, .045, 'log', .07, .09), (1.1, .8, -100, .45, .05, 'dark', .1, .62)): beam(*q)
    antlers((1.0, 1.72, .2), (.25, 1, .9), .42); fish(1.6, 1.62, .2, .19); chunks(['thatch', 'wood', 'thatch2'], 12, 1.1, 1.2, .8, (.06, .12)); crate(.22, 1.5, .02, .18)
def ru4():
    pad(2, 'dirt', .03, .02, 'stone'); broken(.2, .25, 1.45, 'x', [.6, .5, .3, .4], 'stone'); broken(.2, .4, 1.15, 'y', [.6, .4, .3, .12], 'stone')
    slab(.85, 1.0, 8, .95, .75, .36, 'red'); slab(1.4, .95, -70, .8, .55, .3, 'red2', edge='end')
    for q in ((.6, .7, -15, .6, .05, 'dark', .1, .66), (1.0, .9, 60, .9, .05, 'plank', .3, .3), (1.2, .8, -100, .45, .05, 'dark', .2, .7)): beam(*q)
    for x, y, c, c2, n in ((.5, 1.65, 'red', 'cream', (.2, .3, 1)), (1.05, 1.62, 'blue', 'gold', (0, .7, 1)), (1.62, 1.3, 'gold', 'red', (.4, 0, 1)), (.32, 1.2, 'green', 'cream', (0, .6, 1))): lying(x, y, .15, n, c=c, c2=c2, z=.12)
    turned(lambda: dragon(1.45, 1.72, .06, .55, 'plank', (1, -.3)), (1.45, 1.72, .08), 0, -58, 'y'); chunks(['stone', 'red', 'stone', 'plank'], 16, 1.1, 1.1, .8, (.07, .14))
def ru5():
    pad(2, 'stone', .06, .02, 'stone'); broken(.15, .2, 1.55, 'x', [.66, .5, .3, .5], 'stone'); broken(.15, .35, 1.2, 'y', [.66, .5, .2, .3], 'stone')
    slab(.75, .95, 4, .85, .7, .36, 'red', edge='gold'); slab(1.35, .85, -60, .85, .6, .36, 'red2', edge='gold'); slab(1.35, 1.45, -20, .5, .4, .2, 'red', edge='gold', rows=3)
    for q in ((.6, .6, -10, .6, .05, 'plank', .1, .68), (1.1, .9, -80, .5, .05, 'plank', .2, .7), (.9, 1.0, 100, .7, .04, 'gold', .4, .12)): beam(*q)
    for x, y, a in ((.35, 1.72, -8), (1.1, 1.8, 6)): u = V((math.cos(math.radians(a)), math.sin(math.radians(a)), 0)); p = V((x, y, .14)); rod(tuple(p), tuple(p+u*.5), .07, 'red2'); [rod(tuple(p+u*t), tuple(p+u*(t+.045)), .083, 'gold') for t in (0, .2, .38)]
    pillar(1.78, 1.72, .05, .34, .068, 'red2', 'gold'); hang(.62, 1.47, .4, .24, .34, 'blue', 'gold', 'l', sym='disc'); turned(lambda: finial(1.55, 1.1, .15, .3), (1.55, 1.1, .15), 0, 60); turned(lambda: dragon(.35, 1.4, .06, .5, 'gold', (0, 1), eye='red'), (.35, 1.4, .08), 0, -50, 'x'); chunks(['stone', 'cream', 'red'], 16, 1.1, 1.1, .8, (.07, .14))
def ru6():
    pad(2, 'stone2', .06, .02, 'stone2'); broken(.3, .2, 1.4, 'x', [.6, .4, .5, .3], 'stone2'); broken(.2, .3, 1.0, 'y', [.6, .5, .25], 'stone2')
    for tx, h in ((.12, .42), (1.4, .3)): wall_stone(tx, 1.36, .03, .5, .5, h, 'stone2', .14, .22, 'iron'); [rod((tx+.08+.17*i, 1.8, h), (tx+.08+.17*i, 1.8, h+.12+.1*((i*2) % 3)), .05, 'dark') for i in range(3)]; [rod((tx+.44, 1.42+.15*i, h), (tx+.44, 1.42+.15*i, h+.22-.07*i), .05, 'dark') for i in range(2)]
    slab(.95, .9, 10, .95, .7, .4, 'slate'); slab(1.5, .85, -75, .75, .5, .32, 'slate2', edge='iron')
    for q in ((.6, .6, -12, .6, .06, 'dark', .1, .68), (1.2, .9, -95, .5, .06, 'dark', .3, .7), (.75, 1.3, 25, .5, .05, 'iron', .1, .35)): beam(*q)
    turned(lambda: door(1.0, 1.72, .1, .46, .6, 'l', 'deep', 'iron', 'steel'), (1.0, 1.72, .1), 0, -78); chain((.7, 1.85, .1), (1.35, 1.9, .1), 9, 0)
    turned(lambda: pyr(1.55, 1.0, .1, .32, .32, .42, 'slate', .05, rows=3, ridge='iron', r=.022), (1.7, 1.15, .1), 20, 50); chunks(['stone2', 'dark', 'iron'], 14, 1.0, 1.1, .75, (.07, .14))
def ru7():
    pad(2, 'stone', .06, .02, 'stone'); broken(.18, .2, 1.55, 'x', [.6, .4, .55, .3], AMB, 'plank'); broken(.18, .3, 1.25, 'y', [.6, .5, .3, .2], AMB, 'plank'); wall_stone(.2, 1.5, .05, .5, .3, .14, 'stone'); wall_stone(1.4, .3, .05, .4, .6, .14, 'stone')
    slab(.72, .95, 6, .8, .7, .38, TAR, TAR2, .12, edge='gold'); slab(1.3, .75, -65, .75, .55, .36, TAR2, TAR, .12, edge='gold')
    turned(lambda: (pyr(1.1, 1.2, .1, .32, .32, .6, TAR2, .08, rows=5, step=.12, ridge='gold', r=.024, alt=TAR), finial(1.26, 1.36, .7, .22)), (1.26, 1.36, .22), -45, 80, 'y')
    for q in ((.6, .6, -12, .55, .05, 'red2', .1, .7), (1.0, .7, -80, .4, .05, 'red2', .2, .72), (.5, 1.75, -4, .6, .045, 'red2', .1, .11)): beam(*q)
    for x, y, d, t in ((.45, 1.45, (0, 1), -45), (1.72, 1.1, (1, 0), 45)): turned(lambda: dragon(x, y, .06, .46, 'gold', d, eye='red'), (x, y, .08), 0, t, 'x' if d[1] else 'y')
    lying(1.7, 1.7, .13, (.2, .2, 1), c='red', c2='gold', z=.12); chunks([TAR2, AMB, 'stone'], 16, 1.1, 1.1, .8, (.07, .13))
def ru8():
    pad(2, 'snow', .07, .02, ICEW); broken(.2, .2, 1.5, 'x', [.7, .5, .3, .5], ICEW, cap='snow'); broken(.2, .35, 1.1, 'y', [.7, .5, .2, .3], ICEW, cap='snow'); round_stone(1.62, 1.58, .05, .27, .38, ICEW, .13, 'slate', 10); round_stone(.36, 1.58, .05, .27, .22, ICEW, .13, 'slate', 10); ball(1.62, 1.58, .42, .2, 'snow', 1.1, 1.1, .4); ball(.36, 1.58, .27, .2, 'snow', 1.1, 1.1, .4)
    slab(.75, .9, 6, .8, .65, .34, 'ice2', '#8fd8ff'); slab(1.4, .85, -65, .7, .5, .32, 'ice2', '#8fd8ff', edge='snow'); turned(lambda: skull(1.0, 1.4, .06, .5, (.35, 1)), (1.0, 1.4, .1), 8, 6, 'y')
    for x, y, h, dx in ((1.05, .7, .7, .06), (1.2, .62, .5, .14), (.9, .62, .5, -.1), (1.85, 1.1, .3, .05)): crystal(x, y, .05, .1, h, 'ice', dx, 0)
    chunks([ICEW, ICEW, 'ice2', 'snow'], 16, 1.1, 1.1, .8, (.08, .15))
def ru9():
    pad(2, OBS2, .07, .02, OBS); broken(.18, .22, 1.5, 'x', [.7, .5, .35, .5], OBS); broken(.18, .35, 1.2, 'y', [.7, .5, .3, .2], OBS); round_stone(1.05, .85, .05, .36, .42, OBS, .14, OBS2, 11); cyl(1.05, .85, .4, .3, .06, mat('ember', emit=1.5), .3, 20, 0)
    slab(.68, 1.2, 14, .7, .6, .3, EMB, '#a82816', edge=OBS2); slab(1.55, .95, -70, .7, .5, .32, EMB, '#a82816', edge=OBS2)
    for p in ([(.2, 1.85, .075), (.6, 1.7, .075), (1.0, 1.85, .075), (1.3, 1.62, .075)], [(1.88, .3, .075), (1.75, .7, .075), (1.9, 1.2, .075), (1.7, 1.5, .075)], [(1.3, 1.62, .075), (1.1, 1.4, .075)]): lava(p, .024)
    tube([(.42, 1.62, .06), (.3, 1.72, .3), (.42, 1.8, .55)], .075, OBS2, .008); tube([(1.8, .3, .06), (1.92, .28, .3), (1.86, .2, .56)], .07, OBS2, .008)
    # the dragon has left something behind
    ball(1.45, 1.55, .23, .17, EMB, 1, 1, 1.3)
    for i in range(9): a = i*2.4; u = -.5+i*.16; q = math.sqrt(max(0, 1-u*u)); ball(1.45+.165*q*math.cos(a), 1.55+.165*q*math.sin(a), .23+.215*u, .035, DRG2, n=2)
    for i in range(8): a = i*.785; rod((1.45+.2*math.cos(a), 1.55+.2*math.sin(a), .06), (1.45+.24*math.cos(a+.8), 1.55+.24*math.sin(a+.8), .16), .04, OBS, .02)
    chunks([OBS, OBS2, OBS, EMB], 16, 1.0, 1.1, .8, (.08, .15))
def ru10():
    pad(2, 'marble', .08, .01, 'gold'); broken(.2, .2, 1.5, 'x', [.6, .4, .3, .5], 'marble'); broken(.2, .35, 1.2, 'y', [.6, .5, .25, .35], 'marble')
    for px, py, h in ((.16, 1.8, .5), (1.8, 1.8, .28), (1.82, .2, .55)): cyl(px, py, .08, .12, .1, 'gold'); cyl(px, py, .15, .085, h-.15, 'marble'); cyl(px, py, .24, .1, .05, 'gold'); rod((px, py, h-.03), (px+.03, py, h+.08), .06, 'cream', .01)
    turned(lambda: spear(1.1, 1.62, .1, .6, .07, 'marble', 'gold', 1.0), (1.1, 1.62, .16), 0, 86, 'y')
    # stump of the world tree, with one new shoot
    x, y = .85, .75; cyl(x, y, .05, .3, .36, '#c98a3a', .24); cyl(x, y, .4, .215, .025, 'end'); cyl(x, y, .42, .12, .015, '#c98a3a'); [tube([(x+.2*math.cos(a), y+.2*math.sin(a), .22), (x+.42*math.cos(a), y+.42*math.sin(a), .1), (x+.6*math.cos(a), y+.6*math.sin(a), .06)], .08, '#c98a3a', .02) for a in (.2, 1.1, 2.0, 5.4)]
    tube([(x, y, .4), (x+.03, y, .55), (x, y, .66)], .03, '#c98a3a', .02); [ball(x+a, y+b, .68, .075, c, 1, 1, .7) for a, b, c in ((.06, -.06, '#ffd040'), (-.06, .06, '#ffbe28'), (.02, .02, '#ffe27a'))]
    for i in range(15): a = i*2.4; q = .35+.045*i; lying(1.12+q*math.cos(a)*.85, 1.1+q*math.sin(a)*.85, .13, (R.uniform(-.5, .6), R.uniform(-.3, .8), 1), z=.13+R.uniform(0, .08), c='gold', c2='#ffd968', boss='cream')
    for i in range(4): turned(lambda: box(.42+.13*i, 1.62+.03*i, .08, .12, .3, .07, mat(RAIN[i], .4, emit=.35), .014), (.5+.13*i, 1.7, .1), R.uniform(-25, 25), R.uniform(-8, 8))
    chunks(['marble', 'marble', 'gold'], 14, 1.2, 1.1, .75, (.08, .15))
@sprite('ruin.th', s=2, up=.85, levels=10)
def ruin(l): globals()[f'ru{l}']()

if __name__ == '__main__': main()
