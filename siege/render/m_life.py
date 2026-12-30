"""The five life landmarks: Forge (gym), Feast Hall (diner), Shield Ring (dojo), Trading Post (office), Seer's Hut (study).
Outlines on purpose: bottle chimney / long swaying ridge / flat round ring / ship with a sail / tall bent witch hat."""
from vk import *
S = 1.5
HOT = [0, 'fire', 'fire', 'fire', 'fire', 'rune', 'fire']                # fire colour by level
VIO = '#b45cff'                                                           # the seer's own glow
ROOF = [0, 'hide', 'thatch', 'red', 'slate', 'ice2', 'purple']; ROOF2 = [0, 'leather', 'thatch2', 'red2', 'slate2', 'ice', '#6a3db4']
WALL = [0, 'drift', 'wood', 'plank', 'dark', 'stone', 'marble']; POST = [0, 'drift', 'log', 'dark', 'deep', 'steel', 'gold']; RIDGE = [0, 'drift', 'log', 'dark', 'iron', 'steel', 'gold']
BASE = [0, 'dirt', 'dirt', 'stone', 'stone2', 'snow', 'marble']; MET = [0, 'iron', 'iron', 'iron', 'iron', 'steel', 'gold']

# ---------- shapes the kit doesn't have ----------
def tiles(fn, nu, nt, c, th=.05, stag=.5, c2=None, wrap=False, jit=.006, ov=.3):
    """Overlapping tiles over any surface fn(u 0..1, t 0 bottom .. 1 top) -> (x,y,z)."""
    for j in range(nt):
        t0, t1 = j/nt, min(1, (j+1+ov)/nt); off = (j % 2)*stag
        for i in range(-1 if stag and not wrap else 0, nu):
            a0, a1 = (i+off)/nu, (i+1+off)/nu
            if not wrap: a0, a1 = max(0, a0), min(1, a1)
            if a1-a0 < .2/nu: continue
            g = .03/nu; q = [Vector(fn(a, t)) for a, t in ((a0+g, max(0, t0-R.uniform(0, .02))), (a1-g, t0), (a1-g, t1), (a0+g, t1))]
            n = (q[1]-q[0]).cross(q[3]-q[0])
            if n.length < 1e-7: n = Vector((0, 0, 1))
            n.normalize(); n = -n if n.z < 0 else n; k = th+R.uniform(-jit, jit)
            v = [tuple(p) for p in q]+[tuple(q[0]+n*k), tuple(q[1]+n*k), tuple(q[2]+n*.02), tuple(q[3]+n*.02)]
            mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c2 if c2 and R.random() < .28 else c, .012)
def lathe(cx, cy, prof, c, n=28, bend=None):
    """Turned solid from [(r,z)...]; bend(z) -> (dx,dy) makes it lean."""
    b = bend or (lambda z: (0, 0)); v = []; f = []
    for r, z in prof:
        dx, dy = b(z)
        for i in range(n): a = 2*math.pi*i/n; v.append((cx+dx+r*math.cos(a), cy+dy+r*math.sin(a), z))
    for j in range(len(prof)-1): f += [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for i in range(n)]
    f += [tuple(range(n)), tuple(range((len(prof)-1)*n, len(prof)*n))]; return mesh(v, f, c, 0, True)
def ringwall(cx, cy, z0, z1, rf, rows, n, c, mortar='stone2', bend=None, out=.03, c2=None):
    """Round wall of chunky blocks (or upright planks with rows=1); rf(z) = radius."""
    b = bend or (lambda z: (0, 0)); m = 10; lathe(cx, cy, [(rf(z0+(z1-z0)*i/m)-.012, z0+(z1-z0)*i/m) for i in range(m+1)], mortar, bend=b)
    for j in range(rows):
        a0z, a1z = z0+(z1-z0)*j/rows+.005, z0+(z1-z0)*(j+1)/rows-.005; sub = 1 if rows > 1 else 6
        for i in range(n):
            a0, a1 = 2*math.pi*(i+(j % 2)*.5)/n, 2*math.pi*(i+1+(j % 2)*.5)/n; am = (a0+a1)/2
            if math.cos(am)+math.sin(am) < -.75: continue
            g = .012/max(.1, rf(a0z)); o = out+R.uniform(-.01, .012); cc = c2 if c2 and R.random() < .3 else c
            for s in range(sub):
                za, zb = a0z+(a1z-a0z)*s/sub, a0z+(a1z-a0z)*(s+1)/sub; v = []
                for z in (za, zb):
                    dx, dy = b(z)
                    for r, a in ((rf(z)-.03, a0+g), (rf(z)-.03, a1-g), (rf(z)+o, a1-g), (rf(z)+o, a0+g)): v.append((cx+dx+r*math.cos(a), cy+dy+r*math.sin(a), z))
                mesh(v, [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], cc, .014 if sub == 1 else .004)
def band(cx, cy, z, r, h, c, n=28): return cyl(cx, cy, z, r, h, c, n=n, bevel=.01)
def hat(cx, cy, z, r, h, c, bend=None, rows=7, n=13, th=.05, c2=None, flare=.35):
    """Pointed round roof with a flared brim, optionally bent at the tip like a witch's hat."""
    b = bend or (lambda t: (0, 0))
    def rr(t): return r*((1-t)*(1-flare)+flare*(1-t)**2.6)+.012
    def fn(u, t): a = 2*math.pi*u; dx, dy = b(t); return (cx+dx+rr(t)*math.cos(a), cy+dy+rr(t)*math.sin(a), z+h*t)
    k = 14; lathe(cx, cy, [(max(.004, rr(i/k)-.02), z+h*i/k) for i in range(k+1)], 'deep', bend=lambda q: b(max(0, min(1, (q-z)/h)))); tiles(fn, n, rows, c, th, c2=c2, wrap=True); return fn(0, 1)
def sway(x, y, z, w, d, h, l, over=.12, up=.18, th=.055, belly=.0):
    """Long roof, ridge along x, whose ridge and eaves sweep up at the ends like an upturned ship."""
    n = {1: 5, 2: 14}.get(l, 11); rows = {1: 2, 2: 3}.get(l, 5); W = w+2*over; D = d/2+over
    def zz(u): return up*abs(2*u-1)**2.4
    for sd in (1, -1):
        def fn(u, t): s = 1-t; bow = belly*math.sin(math.pi*u); return (x-over+W*u, y+d/2+sd*(D+bow)*s, z-over*.5+(h+over*.5)*(t-.13*math.sin(math.pi*t))+zz(u)*(.45+.55*t))
        tiles(fn, n, rows, ROOF[l], .085 if l == 2 else th, 0 if l < 3 else .5, ROOF2[l] if l in (1, 2) else None)
    pts = [(x-over-.03+(W+.06)*i/8, y+d/2, z+h+.035+zz(i/8)) for i in range(9)]; tube(pts, .05, RIDGE[l]); return pts
def gablefill(x, y, z, d, h, c, k=.93):
    """Triangle closing the right-hand end of a sway() roof."""
    n = 7; g = lambda t: h*(t-.13*math.sin(math.pi*t))*k; pts = [(x, y+.02+(d/2-.02)*i/n, z+g(i/n)) for i in range(n+1)]+[(x, y+d-.02-(d/2-.02)*i/n, z+g(i/n)) for i in range(n-1, -1, -1)]; poly(pts, .05, c, .008, 'x')
def arch(x, y, z, w, h, c, glow, fc=None):
    """Fire mouth on a left face (plane y)."""
    def pl(k, y0, th, cc): poly([(x+u*k, y0, z+v*(k if v > 0 else 1)) for u, v in [(-w/2, 0), (w/2, 0), (w/2, h*.55)]+[(w/2*math.cos(a), h*.55+h*.45*math.sin(a)) for a in [math.pi*i/9 for i in range(1, 9)]]+[(-w/2, h*.55)]], th, cc, .008, 'y')
    pl(1.34, y-.03, .07, c); pl(1., y-.01, .06, mat(glow, emit=1.5)); pl(.62, y+.02, .035, mat('#fff0a0' if glow != 'rune' else '#e6fbff', emit=1.8))
def base(l, r=None):
    """Square yard by level."""
    if l == 1: cyl(.75, .75, 0, .76, .03, 'dirt', .72, n=18)
    elif l == 2:
        pad(S, 'dirt', .035, .04)
        for a in (0, 1): (rod((.02, 1.46, .035), (1.5, 1.46, .035), .045, 'log') if a else rod((1.46, .02, .035), (1.46, 1.5, .035), .045, 'log'))
        disc((1.5, 1.46, .035), (1, 0, 0), .04, .012, 'end'); disc((1.46, 1.5, .035), (0, 1, 0), .04, .012, 'end')
    else: pad(S, {3: '#b99a6c', 4: '#7c7f8a', 5: 'snow', 6: '#e6dcc4'}[l], .05, .03, {3: 'stone', 4: 'stone2', 5: 'stone', 6: 'gold'}[l])
def flakes(pts, r=.08):
    for x, y, z in pts: ball(x, y, z, r*R.uniform(.8, 1.2), 'snow', 1.35, 1.2, .55, 2)
def post(x, y, z0, z1, l, r=.045):
    rod((x, y, z0), (x+(R.uniform(-.03, .03) if l == 1 else 0), y, z1), r, POST[l] if l < 6 else 'marble')
    if l >= 4: band(x, y, z0+(z1-z0)*.72, r+.014, .05, MET[l], 14); band(x, y, z0, r+.02, .05, MET[l], 14)
    if l in (1, 2): band(x, y, z1-.09, r+.012, .05, 'rope', 12)
def raven(x, y, z, k=.2, dirn=1):
    """Black bird looking left-down (dirn 1) or right-down (-1)."""
    fx, fy = (0, 1) if dirn > 0 else (1, 0); F = lambda f, u: (x+fx*f*k, y+fy*f*k, z+u*k)
    ball(*F(0, .45), k*.4, 'black', 1+fx*.35, 1+fy*.35, .9, 2); ball(*F(.38, .88), k*.27, 'black', n=2); rod(F(.55, .86), F(1.0, .76), k*.12, 'gold2', .004); rod(F(-.2, .4), F(-.95, .2), k*.22, 'black', k*.12)
    for q in (-.17, .17): ball(x+fx*.52*k+fy*q*k, y+fy*.52*k+fx*q*k, z+.96*k, k*.075, 'gold', n=2)
    rod(F(.05, .2), F(.05, -.05), k*.08, 'gold2')

# ---------- The Forge ----------
def anvil(x, y, z, k, c='iron', st='log'):
    """Big anvil, horn to the left-front, on a stump."""
    cyl(x, y, z, .17*k, .17*k, st, .155*k, 16); cyl(x, y, z+.17*k, .13*k, .008, 'end', n=16) if st == 'log' else None; z += .17*k
    box(x-.11*k, y-.12*k, z, .22*k, .24*k, .06*k, c, .012, .02*k); box(x-.06*k, y-.07*k, z+.05*k, .12*k, .14*k, .09*k, c, .01); box(x-.1*k, y-.2*k, z+.13*k, .2*k, .34*k, .11*k, c, .018); rod((x, y+.13*k, z+.19*k), (x, y+.36*k, z+.205*k), .068*k, c, .014)
def hammer(x, y, z, L, k, head='iron', haft='wood', face='l'):
    """Giant hammer standing head up."""
    rod((x, y, z), (x, y, z+L), .034*k, haft); a, b = (.26*k, .15*k) if face == 'l' else (.15*k, .26*k); box(x-a, y-b, z+L-.05, 2*a, 2*b, .27*k, head, .035)
    for q in (-1, 1): (box(x+q*a*.72-.025*k, y-b-.012, z+L-.062, .05*k, 2*b+.024, .27*k+.024, 'gold' if head != 'gold' else 'marble', .01) if face == 'l' else box(x-a-.012, y+q*b*.72-.025*k, z+L-.062, 2*a+.024, .05*k, .27*k+.024, 'gold', .01))
KILN = [0, .82, 1.2, 1.55, 1.85, 2.1, 2.35]
@sprite('gym', s=S, up=2.9, levels=6)
def gym(l):
    base(l); H = KILN[l]; g = .04; cx, cy = .5, .52; R0 = [0, .36, .37, .39, .41, .42, .43][l]; stone = [0, '#b5764c', 'rock', 'stone', '#5d6270', 'stone', 'marble'][l]
    def rf(z): t = max(0, min(1, (z-g)/H)); return R0*(1-.12*t) if t < .26 else R0*(.47+.4988/(1+math.exp((t-.44)*13)))
    if l == 1:
        lathe(cx, cy, [(rf(g+H*i/16), g+H*i/16) for i in range(17)], 'rock' if 0 else '#b0714a'); R1 = [(.25, .3, .1), (-.1, .36, .16), (.33, .08, .3), (.2, .28, .42)]
        for dx, dy, z in R1: ball(cx+dx, cy+dy, z, .08, 'rock', 1, 1, .8, 2)
        band(cx, cy, g+H*.93, rf(g+H)+.035, .07, 'rock')
    else:
        ringwall(cx, cy, g, g+H, rf, [0, 0, 8, 11, 13, 14, 15][l], 13, stone, 'stone2' if l != 6 else '#cfc3a4', out=.028, c2=[0, 0, 'stone', 'rock', '#6c7282', '#c3cad3', None][l])
        band(cx, cy, g+H-.03, rf(g+H)+.055, .1, [0, 0, 'rock', 'stone2', 'iron', 'steel', 'gold'][l])
    lathe(cx, cy, [(rf(g+H)*.72, g+H-.03), (rf(g+H)*.72, g+H+(.075 if l > 1 else .015))], mat(HOT[l], emit=1.1))
    if l >= 4:
        for t in (.25, .62): band(cx, cy, g+H*t, rf(g+H*t)+.045, .065, MET[l])
        for i in range(6):
            a = i*math.pi/3+.2; r = rf(g+H)+.045; rod((cx+r*math.cos(a), cy+r*math.sin(a), g+H+.03), (cx+(r+.05)*math.cos(a), cy+(r+.05)*math.sin(a), g+H+.24), .032, MET[l], .004)
    if l >= 4:                                                                    # more chimneys as the forge grows
        for i in range(1 if l < 6 else 2):
            px, py, pr, ph = ((.15, .82, .12, [.95, 1.1, 1.25][l-4]), (.86, .13, .13, 1.75))[i]; ringwall(px, py, g, g+ph, lambda z: pr*(1.12-.25*(z-g)/ph), 7 if i == 0 else 10, 7, stone, 'stone2' if l != 6 else '#cfc3a4', out=.022); band(px, py, g+ph-.02, pr+.03, .08, MET[l], 18); cyl(px, py, g+ph+.055, pr*.72, .012, mat(HOT[l], emit=1.1), n=16)
    # hearth block with the glowing mouth
    hc = stone if l > 1 else 'rock'; hw = [0, .44, .5, .54, .56, .58, .6][l]; hh = [0, .36, .42, .48, .52, .54, .58][l]; hy = cy+R0+.1; hx0 = cx-hw/2-.05
    if l == 1: arch(cx-.05, hy-.09, g, .24, .28, 'rock', 'fire')
    else:
        wall_stone(hx0, cy, g, hw, hy-cy, hh, hc, .13, .17, 'stone2' if l != 6 else '#cfc3a4'); box(hx0-.035, cy, g+hh, hw+.07, hy-cy+.05, .06, [0, 0, 'log', 'dark', 'iron', 'steel', 'gold'][l], .015)
        arch(cx-.05, hy+.01, g+.03, hw*.52, hh*.76, [0, 0, 'stone2', 'stone2', 'iron', 'steel', 'gold'][l], HOT[l])
    for i in range(5): ball(cx-.17+i*.06, hy+.07+R.uniform(-.02, .02), g+.02, .035, mat(HOT[l], emit=1.2) if i % 2 else 'black', n=2)
    # open workshop to the right
    x0, x1, y0, y1 = .84, 1.44, .12, .92; z1 = [0, .5, .58, .62, .68, .72, .76][l]; rh = [0, .16, .36, .4, .46, .5, .54][l]
    if l == 1:
        for x, y, z in ((x1-.05, y0+.1, .62), (x1-.06, y1, .48), (x0, y1, .5)): rod((x, y, 0), (x+R.uniform(-.04, .04), y, z), .035, 'drift'); band(x, y, z-.08, .045, .05, 'rope', 12)
        tiles(lambda u, t: (x0-.1+(x1-x0+.18)*u, y1+.1-(y1-y0+.1)*t, .47+.17*t-.05*math.sin(math.pi*u)+.02*math.sin(9*t)), 3, 3, 'hide', .035, .5, 'leather'); box(x0+.3, y1-.12, .56, .14, .12, .02, 'red2', .005)
    else:
        (wall_logs if l == 2 else wall_stone if l >= 5 else wall_planks)(x0+.06, y0, g, x1-x0-.12, .16, z1-.05, WALL[l])
        if l >= 5: pass
        for y in (y0+.12, y1-.02): post(x1-.05, y, g, z1, l, .045)
        post(x0+.03, y1-.02, g, z1, l, .045); box(x0-.02, y1-.07, z1-.05, x1-x0+.04, .09, .07, POST[l], .012); box(x1-.09, y0, z1-.05, .09, y1-y0, .07, POST[l], .012)
        a, b = gable(x0, y0, z1, x1-x0, y1-y0, rh, ROOF[l], .09, 'x' if 0 else 'y', style='thatch' if l == 2 else 'shingle', ridge=RIDGE[l], wallc=WALL[l], curve=.0 if l < 4 else .08); barge(x0, y0, z1, x1-x0, y1-y0, rh, POST[l] if l != 5 else 'steel', .09, 'y', .09, .03)
        if l < 3: disc(((x0+x1)/2, y1+.02, z1+rh*.4), (0, 1, 0), .1, .04, 'end')
        else: shield((x0+x1)/2, y1+.03, z1+rh*.42, .14, (0, 1, 0), LV[l]['accent'] if l < 5 else ('ice2' if l == 5 else 'purple'), 'cream' if l < 6 else 'gold', MET[l])
        # tools and blades on the open right side
        for i, y in enumerate((.42, .58, .74)): rod((x1-.02, y, .12), (x1-.02, y, .36), .03, 'steel' if l != 6 else 'gold'); rod((x1-.02, y-.05, .36), (x1-.02, y+.05, .36), .02, 'gold2'); rod((x1-.02, y, .36), (x1-.02, y, .46), .018, 'dark')
        box(x1-.07, .34, .1, .05, .5, .05, 'dark', .01)
    if l >= 3: hammer((x0+x1)/2, (y0+y1)/2, z1+rh-.02, [0, 0, 0, .36, .44, .5, .56][l], [0, 0, 0, .85, 1.0, 1.1, 1.25][l], MET[l], 'wood' if l < 5 else 'dark')
    elif l == 2: hammer(1.4, 1.04, .03, .5, .62, 'iron')
    anvil(1.06, 1.24, g, [0, .85, .95, 1.05, 1.12, 1.18, 1.3][l], 'iron' if l < 5 else ('steel' if l == 5 else 'gold'), 'log' if l < 4 else ('dark' if l == 4 else ('stone' if l == 5 else 'marble')))
    k = [0, .85, .95, 1.05, 1.12, 1.18, 1.3][l]; box(1.06-.03, 1.24-.17*k, g+.41*k, .055, .3*k, .035, mat(HOT[l], emit=1.5), .006)      # hot blade on the anvil
    barrel(.17, 1.3, g, .1, .2, WALL[l] if l < 4 else 'dark', MET[l]); cyl(.17, 1.3, g+.195, .078, .015, 'water', n=16)
    if l == 1: rod((1.25, 1.2, .03), (1.42, 1.0, .06), .04, 'drift'); rod((1.2, 1.12, .04), (1.38, .98, .1), .035, 'log')
    if l == 5:
        flakes([(cx+(rf(z)+.03)*math.cos(a), cy+(rf(z)+.03)*math.sin(a), z) for a, z in ((.7, .98), (1.5, 1.02), (.1, .96), (.4, 2.12), (1.3, 2.13), (2.2, 2.12))], .085); flakes([(x0+.02+i*.03, y0+.1+i*.13, z1+rh-.1-(i % 2)*.12) for i in range(6)], .075); flakes([(hx0+.1+i*.17, hy-.03, g+hh+.07) for i in range(4)], .07); icicles((x0-.1, y1+.1, z1-.08), (x0-.1, y0, z1-.08), 3); icicles((hx0, hy+.06, g+hh+.01), (hx0+hw, hy+.06, g+hh+.01), 6, .1); icicles((x1+.1, y1+.08, z1-.06), (x1+.1, y0, z1-.06), 8, .14)
    if l == 6:
        for i, a in enumerate((.35, 1.0, 1.65)): z = 1.05; r = rf(z)+.05; rune(cx+r*math.cos(a), cy+r*math.sin(a), z, .2, 'l' if a > .8 else 'r', i)
        for x in (hx0+.02, hx0+hw-.02): dragon(x, hy-.02, g+hh+.06, .3, 'gold', (0, 1), 'rune', 'red')

# ---------- The Feast Hall ----------
def roast(x, y, z, k=1., c='dark', fire='fire'):
    """A whole boar turning over a fire, spit along x."""
    for q in (-.27, .27): rod((x+q*k-.04, y+.03, z), (x+q*k+.03, y-.02, z+.33*k), .022*k, c); rod((x+q*k+.04, y-.03, z), (x+q*k-.03, y+.02, z+.33*k), .022*k, c)
    rod((x-.36*k, y, z+.27*k), (x+.36*k, y, z+.27*k), .018, 'iron'); ball(x, y, z+.27*k, .13*k, '#a8481c', 1.45, .95, .95); ball(x+.19*k, y, z+.28*k, .075*k, '#a8481c', 1.1, 1, 1, 2); rod((x+.24*k, y, z+.27*k), (x+.3*k, y, z+.26*k), .035*k, '#c9683a')
    for q in (-.1, .1): rod((x+q*k, y+.06*k, z+.2*k), (x+q*1.2*k, y+.1*k, z+.12*k), .028*k, '#8e3a16')
    for a in (-.1, .02, .12): rod((x+a*k-.06, y-.06, z+.02), (x+a*k+.05, y+.07, z+.03), .028, 'dark')
    for q in (-.1, 0, .1): flame(x+q*k, y+.02, z+.02, .1*k, fire)
def table(x, y, z, w, l, d=.2, h=.17):
    c = ['', 'drift', 'plank', 'plank', 'wood', 'plank', 'marble'][l]; lc = POST[l] if l != 5 else 'dark'
    for i in range(3): box(x, y+i*d/3, z+h+R.uniform(0, .006), w, d/3-.006, .045, c, .012)
    for q in (.1, w-.16): box(x+q, y+.03, z, .06, d-.06, h, lc, .01)
    box(x+.04, y+d+.075, z+.07, w-.08, .085, .035, c, .01)
    for q in (.14, w-.2): box(x+q, y+d+.09, z, .05, .05, .075, lc, .006)
    t = z+h+.05
    for i in range(max(2, int(w/.24))):
        u = x+.09+i*(w-.18)/max(1, int(w/.24)-1)
        if i % 3 == 0: cyl(u, y+d*.62, t, .034, .075, 'end' if l < 6 else 'gold', n=12); ball(u, y+d*.62, t+.08, .034, 'snow', 1, 1, .6, 2)
        elif i % 3 == 1: cyl(u, y+d*.5, t, .07, .015, 'steel' if l < 6 else 'gold', n=16); ball(u, y+d*.5, t+.045, .052, '#b5521f', 1.2, .9, .85, 2); rod((u+.05, y+d*.5, t+.05), (u+.095, y+d*.5, t+.075), .013, 'bone')
        else: ball(u, y+d*.5, t+.03, .045, ['', 'thatch', 'thatch', '#e2b04a', '#d8442e', '#e2b04a', 'gold'][l], 1.3, 1, .75, 2)
def tankard(x, y, z, k, c='wood', hoop='iron'):
    """Giant foaming mug, the inn sign."""
    cyl(x, y, z, .15*k, .32*k, c, .135*k, 18); band(x, y, z+.03*k, .158*k, .05*k, hoop, 20); band(x, y, z+.22*k, .15*k, .045*k, hoop, 20)
    for i in range(7): a = i*.9; ball(x+.085*k*math.cos(a), y+.085*k*math.sin(a), z+.34*k, .075*k, 'snow', n=2)
    ball(x, y, z+.38*k, .085*k, 'snow', n=2); ball(x+.02*k, y+.145*k, z+.26*k, .04*k, 'snow', 1, 1, 1.7, 2); tube([(x+.11*k, y-.06*k, z+.26*k), (x+.27*k, y-.1*k, z+.28*k), (x+.27*k, y-.1*k, z+.07*k), (x+.12*k, y-.06*k, z+.07*k)], .03*k, hoop if hoop != 'iron' else 'dark')
FEAST = [0, (.5, .3), (.56, .46), (.6, .54), (.66, .62), (.68, .52), (.74, .54)]                       # eave height, roof rise
@sprite('diner', s=S, up=2.8, levels=6)
def diner(l):
    base(l); g = .045; z1, rh = FEAST[l]; x0, x1, y0, y1 = .1, 1.38, .08, .82; w = x1-x0; d = y1-y0; up = [0, .04, .1, .16, .2, .22, .26][l]
    # back wall, warm inside, posts along the open front
    box(x0+.05, y0+.04, g, w-.1, .06, z1, {1: 'leather'}.get(l, 'deep'), .01); box(x0+.03, y0+.05, g, w-.06, d-.1, .02, 'dark', 0)
    if l > 1:
        box(x0+.2, y0+.105, g+.14, w-.4, .02, z1*.5, mat('#ff9a3a', emit=.55), 0)
        for i in range(5): box(x0+.2+i*(w-.44)/4, y0+.11, g+.1, .045, .03, z1*.62, 'deep', .005)
    n = [0, 3, 4, 4, 5, 5, 5][l]
    for i in range(n): post(x0+.05+(w-.1)*i/(n-1), y1-.03, g, z1+.02, l, [0, .035, .05, .05, .052, .055, .058][l])
    if l > 1: box(x0-.02, y1-.08, z1-.03, w+.06, .09, .07, POST[l], .012)
    if l == 1:
        for y in (y0+.1, y1-.03): post(x1-.02, y, g, z1, 1, .035)
    else:
        c = WALL[l]; (wall_logs if l == 2 else wall_planks if l < 5 else wall_stone)(x1-.3, y0+.04, g, .26, d-.12, z1-.04, c)
        window(x1-.02, (y0+y1)/2, g+.22, .2, .2, 'r', 'dark' if l < 5 else MET[l], HOT[l] if l != 6 else 'fire')
        if l >= 3: wall_stone(x1-.31, y0+.02, g, .3, d-.09, .14, BASE[l] if l != 5 else 'stone', .12, .18)
    pts = sway(x0, y0, z1, w, d, rh, l, .12, up, belly=.05)
    if l > 1: gablefill(x1-.03, y0, z1+up*.5, d, rh, WALL[l] if l < 6 else 'marble')
    if l >= 5:                                                                    # a second, higher roof
        X0, X1, Y0, Y1, Z = x0+.26, x1-.26, y0+.17, y1-.17, z1+rh*.72; zt = Z+.24; box(X0+.03, Y0+.03, Z-.1, X1-X0-.06, Y1-Y0-.06, .4, 'deep', 0); (wall_stone)(X0, Y0, Z-.1, X1-X0, Y1-Y0, .32, WALL[l], .11, .16, 'stone2' if l == 5 else 'gold2')
        for i in range(3): window(X0+.14+i*.245, Y1+.015, Z+.02, .1, .14, 'l', MET[l], HOT[l])
        pts = sway(X0, Y0, zt, X1-X0, Y1-Y0, [.4, .46][l-5], l, .1, up*.8, belly=.03); gablefill(X1-.03, Y0, zt+up*.4, Y1-Y0, [.4, .46][l-5], WALL[l])
    e = pts[-1]; b = pts[0]
    if l == 2:
        for p, q in ((e, 1), (b, -1)): tube([p, (p[0]+q*.08, p[1], p[2]+.05), (p[0]+q*.1, p[1], p[2]+.17)], .045, 'log', .02)
    if l >= 3:
        dc = {3: 'plank', 4: 'iron', 5: 'steel', 6: 'gold'}[l]; k = [0, 0, 0, .4, .46, .44, .5][l]; dragon(e[0]-.02, e[1], e[2]-.06, k, dc, (1, 0), 'gold' if l < 5 else 'rune', 'red' if l < 5 else ('ice2' if l == 5 else 'red')); dragon(b[0]+.02, b[1], b[2]-.06, k, dc, (-1, 0), 'gold', 'red' if l < 5 else ('ice2' if l == 5 else 'red'))
    # smoke louvre in the middle of the ridge, its own little roof from level 4
    m = pts[4]
    if 2 <= l < 5:
        k = [0, 0, .13, .15, .17, .18, .2][l]; box(m[0]-k-.12, m[1]-k*.8, m[2]-.12, 2*k, 1.6*k, .2, 'deep', .01); gable(m[0]-k-.12, m[1]-k*.8, m[2]+.08, 2*k, 1.6*k, k*.9, ROOF[l], .06, 'x', style='thatch' if l == 2 else 'shingle', ridge=RIDGE[l], rows=2, wallc=WALL[l])
    if l >= 3:
        for i in range(4): shield(x0+.12+i*.345, y1+.235, z1-.05+up*.45*abs(2*i/3-1)**2.4, .1 if l < 5 else .11, (0, 1, .1), [['red', 'gold', 'blue', 'green'], ['blue', 'steel', 'blue', 'steel'], ['ice2', 'blue', 'ice2', 'blue'], ['purple', 'red', 'purple', 'red']][l-3][i], 'cream', MET[l]) 
    # the long table in the open front, the roast, the barrels
    table(.33 if l > 1 else .3, 1.0, g, [0, .62, .72, .74, .76, .76, .76][l], l, [0, .17, .2, .21, .22, .22, .23][l])
    with group() as gr: roast(1.27, 1.2, g, [0, .72, .74, .78, .8, .8, .82][l], 'drift' if l == 1 else ('dark' if l < 4 else MET[l]), HOT[l])
    spin(gr.objs, 1.27, 1.2, 90)
    if l == 1: barrel(.2, .98, g, .085, .18, 'drift', 'rope')
    else:
        bc = 'wood' if l < 4 else ('dark' if l < 6 else 'red2'); r = [0, 0, .095, .1, .105, .11, .115][l]
        for q in (0, 1): c0 = (.14, 1.05+q*.24, g+r); rod((.03, c0[1], c0[2]), (.27, c0[1], c0[2]), r, bc); [disc((x, c0[1], c0[2]), (1, 0, 0), r+.01, .03, MET[l]) for x in (.07, .23)]; disc((.275, c0[1], c0[2]), (1, 0, 0), r*.8, .015, 'end')
        if l >= 3: c0 = (.14, 1.17, g+r*2.75); rod((.03, c0[1], c0[2]), (.27, c0[1], c0[2]), r, bc); [disc((x, c0[1], c0[2]), (1, 0, 0), r+.01, .03, MET[l]) for x in (.07, .23)]; disc((.275, c0[1], c0[2]), (1, 0, 0), r*.8, .015, 'end')
    if l >= 2: k = [0, 0, .62, .8, .95, 1.05, 1.2][l]; tankard(x1-.24, (y0+y1)/2+.24, z1+rh*.34+.03, k, 'wood' if l < 6 else 'gold', 'iron' if l < 5 else ('steel' if l == 5 else 'red')) if l > 2 else tankard(.17, 1.42, 0, .62)
    if l == 5:
        flakes([(p[0], p[1]+.03, p[2]+.03) for p in pts[1:-1]], .08); flakes([(x0+.1+i*.2, y1-.02+R.uniform(-.1, .06), z1+.1+R.uniform(0, .06)) for i in range(6)], .06); icicles((x0-.1, y1+.17, z1-.03), (x1+.1, y1+.17, z1-.03), 13, .15)
    if l == 6:
        for i in range(3): rune(x1+.045, .3+i*.16, z1+.12+(.08 if i == 1 else 0), .14, 'r', i)

# ---------- The Shield Ring ----------
def dummy(x, y, z, k, l, turn=0):
    """Straw fighter on a post, arms out, helmet on."""
    with group() as gr:
        rod((x, y, z), (x, y, z+.4*k), .035*k, 'dark'); cyl(x, y, z+.13*k, .1*k, .2*k, 'thatch', .115*k, 14); band(x, y, z+.2*k, .118*k, .035*k, 'red2' if l < 4 else MET[l], 16); rod((x-.23*k, y, z+.29*k), (x+.23*k, y, z+.29*k), .04*k, 'thatch2')
        for q in (-.23, .23): ball(x+q*k, y, z+.29*k, .05*k, 'thatch', n=2)
        ball(x, y, z+.42*k, .085*k, '#e8c987', n=2)
        if l > 1:
            lathe(x, y, [(.1*k, z+.44*k), (.095*k, z+.49*k), (.05*k, z+.55*k), (.005, z+.58*k)], MET[l] if l != 4 else 'iron')
            for q in (-1, 1): tube([(x+q*.08*k, y, z+.48*k), (x+q*.17*k, y, z+.5*k), (x+q*.19*k, y, z+.6*k)], .03*k, 'bone', .006)
        shield(x+.15*k, y+.08*k, z+.25*k, .11*k, (0, 1, 0), LV[l]['accent'] if l < 5 else ['blue', 'purple'][l-5], 'cream', MET[l])
    spin(gr.objs, x, y, turn)
@sprite('dojo', s=S, up=2.3, levels=6)
def dojo(l):
    cx = cy = .75; H = [0, .03, .08, .13, .17, .2, .24][l]; r = .7
    if l == 1: cyl(cx, cy, 0, .75, .03, 'dirt', .71, n=22); cyl(cx, cy, .025, .52, .012, '#d9b77c', n=26)
    else:
        if l == 2:
            cyl(cx, cy, 0, r-.02, H, 'dark', n=32)
            for i in range(22): a = 2*math.pi*i/22; cyl(cx+r*math.cos(a), cy+r*math.sin(a), 0, .085, H+.05, 'log', n=12); cyl(cx+r*math.cos(a), cy+r*math.sin(a), H+.05, .065, .008, 'end', n=12)
        else: ringwall(cx, cy, 0, H+.02, lambda z: r-.02, 1 if l == 3 else 2, 18, BASE[l] if l != 5 else 'stone', 'stone2' if l != 6 else 'gold2', out=.04); band(cx, cy, H, r, .035, [0, 0, 0, 'dark', 'iron', 'steel', 'gold'][l], 40)
        fl = .6; z = H+.03; cyl(cx, cy, z-.02, fl, .02, 'dark', n=40)
        c1, c2 = [0, 0, ('plank', 'wood'), ('red', 'cream'), ('blue', '#d9dfe8'), ('ice2', 'snow'), ('purple', 'cream')][l]; N = [0, 0, 12, 8, 8, 8, 8][l]
        for i in range(N):                                                        # the floor is one giant painted shield
            a0, a1 = 2*math.pi*i/N+.01, 2*math.pi*(i+1)/N-.01; pts = [(cx+.13*math.cos(a), cy+.13*math.sin(a), z) for a in (a1, a0)]+[(cx+fl*.965*math.cos(a0+(a1-a0)*k/6), cy+fl*.965*math.sin(a0+(a1-a0)*k/6), z) for k in range(7)]; poly(pts, .016, c1 if i % 2 else c2, .004, 'z')
        lathe(cx, cy, [(.15, z), (.145, z+.03), (.09, z+.055), (.01, z+.065)], [0, 0, 'end', 'iron', 'iron', 'steel', 'gold'][l])
    z = H+(.03 if l > 1 else 0)
    # fence of posts and round shields round the back, open towards the viewer
    P = lambda a, q=.66: (cx+q*math.cos(math.radians(a)), cy+q*math.sin(math.radians(a))); A = [112, 136, 160, 290, 314, 338]; fh = [0, .22, .27, .3, .33, .35, .37][l]
    SC = [0, ('hide', 'leather'), ('red', 'green'), ('red', 'gold'), ('blue', 'red2'), ('ice2', 'blue'), ('purple', 'red')][l]
    for i, a in enumerate(A):
        x, y = P(a)
        if l == 1:
            if i in (1, 4, 5, 2): rod((x, y, 0), (x+R.uniform(-.05, .05), y, fh+R.uniform(-.02, .08)), .035, 'drift', .02)
            if i in (1, 4): shield(x*.94+.045, y*.94+.045, .16, .12, (cx-x, cy-y, .3) if 0 else (.7, .7, .2), 'hide', 'leather', 'drift')
            continue
        rod((x, y, z-.05), (x, y, z+fh), .042, POST[l] if l < 6 else 'marble'); (ball(x, y, z+fh+.01, .05, 'end' if l < 3 else MET[l], n=2) if l < 4 else rod((x, y, z+fh), (x, y, z+fh+.13), .042, MET[l], .004))
        shield(x+.045, y+.045, z+fh*.52, [0, 0, .12, .13, .14, .145, .15][l], (.7, .7, .15), SC[i % 2], 'cream', MET[l])
    for i in range(2):                                                            # rails
        s = A[:3] if i == 0 else A[3:]
        for q in range(2): a, b = P(s[q]), P(s[q+1]); rod((*a, z+fh*.85), (*b, z+fh*.85), .024 if l > 1 else .018, 'rope' if l == 1 else POST[l])
    if l == 5:                                                                    # great ice shards behind the ring
        for a, h, t in ((150, .8, .12), (166, 1.2, .1), (300, .8, .12), (284, 1.2, .1), (190, 1.5, .0), (260, 1.5, .0)): x, y = P(a, .68); rod((x, y, 0), (x+(x-.75)*t*3, y+(y-.75)*t*3, h), .12, 'ice', .012, 6, .012)
    # small shrine-like hall at the back, facing the viewer
    if l > 1:
        with group() as gr:
            hw = [0, 0, .5, .58, .64, .68, .74][l]; hz = [0, 0, .5, .54, .56, .6, .62][l]; hx, hy = .06, .75-hw/2; dd = .3; c = WALL[l]
            box(hx-.02, hy-.05, z-.05, dd+.1, hw+.1, .09, BASE[l] if l != 2 else 'log', .015); zz = z+.04
            box(hx, hy+.03, zz, .08, hw-.06, hz, 'deep', 0)
            for y in (hy+.05, hy+hw-.05): cyl(hx+dd-.02, y, zz, .055, hz, POST[l] if l != 6 else 'marble', n=16); cyl(hx+.05, y, zz, .055, hz, POST[l] if l != 6 else 'marble', n=16); band(hx+dd-.02, y, zz+hz*.75, .07, .05, MET[l] if l > 2 else 'rope', 16)
            box(hx+dd-.05, hy-.04, zz+hz-.09, .08, hw+.08, .08, POST[l], .012)
            # the great bronze gong
            disc((hx+dd-.06, .75, zz+hz*.46), (1, 0, 0), hz*.33, .04, 'bronze' if l < 6 else 'gold', 28); disc((hx+dd-.035, .75, zz+hz*.46), (1, 0, 0), hz*.23, .03, 'gold2' if l < 6 else 'red', 24); ball(hx+dd-.02, .75, zz+hz*.46, .045, 'gold', .6, 1, 1, 2)
            tiers = [0, 0, 1, 1, 2, 2, 3][l]; rz = zz+hz; tw_ = hw; td = dd
            for t in range(tiers):
                rh = [.24, .22, .22][t] if tiers > 1 and t < tiers-1 else [0, 0, .3, .36, .34, .36, .38][l]; full = t == tiers-1; ox_ = hx+(dd-td)/2; oy = .75-tw_/2; ov = .13-.02*t
                gable(ox_, oy, rz, td, tw_, rh if full else rh+.1, ROOF[l], ov, 'x', style='thatch' if l == 2 else 'shingle', ridge=RIDGE[l], wallc=WALL[l] if l != 6 else 'marble', curve=.1, th=.055)
                if l >= 3: barge(ox_, oy, rz, td, tw_, rh if full else rh+.1, 'end' if l == 3 else MET[l], ov, 'x', .1 if full else .02, .028)
                if full: top = (ox_+td/2, .75, rz+rh)
                else: tw_ *= .66; td *= .8; rz += rh+.02; box(hx+(dd-td)/2+.03, .75-tw_/2+.03, rz-.12, td-.06, tw_-.06, .16, c, .01)
            if l >= 3: dragon(top[0]+.14, .75, top[2]-.0, [0, 0, 0, .26, .3, .34, .4][l], {3: 'plank', 4: 'iron', 5: 'steel', 6: 'gold'}[l], (1, 0), 'gold' if l < 5 else 'rune', 'red' if l != 5 else 'ice2')
            if l == 5:
                flakes([(top[0]-.18+i*.09, .75, top[2]+.05) for i in range(3)], .07); flakes([(hx+.1+i*.12, .75+s*hw*.42, zz+hz+.13) for i in range(3) for s in (-1, 1)], .06)
        spin(gr.objs, .75, .75, 45); xform(gr.objs, [0, 0, .0, .0, 0, 0, 0][l], 0, 0)
    # dummies and weapons
    if l == 1: dummy(.62, .66, .035, .95, 1, -45); rod((.98, 1.22, .05), (1.24, .98, .05), .025, 'drift'); rocks(.3, 1.2, 3, .06, .08)
    else:
        k = [0, 0, .82, .9, .95, 1, 1.05][l]; dummy(.34, 1.0, z, k, l, -40); (dummy(1.03, .33, z, k, l, -50) if l > 2 else None)
        if l == 2: box(.98, .24, z, .06, .4, .04, 'dark', .008); [(rod((1.0, .28+i*.12, z), (.98, .28+i*.12, z+.42), .02, 'end'), rod((.98, .28+i*.12, z+.42), (.98, .28+i*.12, z+.55), .04, 'steel', .004)) for i in range(3)]
        # steps at the front
        for i in range(1 if l < 4 else 2): xform([box(.75-.16-.02*i, 1.43+.07*i, 0, .32+.04*i, .1, max(.05, H-.05-.07*i), 'log' if l == 2 else (BASE[l] if l != 5 else 'stone'), .015)], rot=-45, about=(.75, .75, 0))
    if l >= 4:
        for a in (72, 18): x, y = P(a, .69); brazier(x, y, z, [0, 0, 0, 0, .1, .11, .12][l], MET[l], HOT[l])
    if l == 3:
        for a in (72, 18): x, y = P(a, .66); torch(x, y, z, .28)
    if l >= 4:
        for a, al in ((172, (1, 0)), (278, (0, 1))): x, y = P(a, .69); banner(x, y, z, [0, 0, 0, 0, .95, 1.05, 1.2][l], .24, .5, ['blue', 'ice2', 'purple'][l-4], ['cream', 'snow', 'gold'][l-4], POST[l] if l < 6 else 'gold', al)
    if l == 5: flakes([(*P(a, .7), z+.02) for a in (90, 100, 130, 150, 0, 350, 320, 60, 30)], .07); icicles((*P(80, .73), .2), (*P(50, .73), .2), 5, .1)
    if l == 6:
        for i, a in enumerate((60, 78, 96)): x, y = P(a, .75); rune(x, y, .07, .13, 'l', i)
        for i, a in enumerate((30, 12, -6)): x, y = P(a, .75); rune(x, y, .07, .13, 'r', i+1)

# ---------- The Trading Post ----------
def cloth(fn, n, c, c2, m=8, th=.022):
    """Striped cloth from fn(u,v): n stripes across, soft folds."""
    for i in range(n):
        A = [[Vector(fn((i+q)/n, j/m)) for q in (0, .5, 1)] for j in range(m+1)]; v = []; N = (A[0][2]-A[0][0]).cross(A[1][0]-A[0][0]).normalized()*th
        for s in (0, 1): v += [tuple(p+N*s) for r in A for p in r]
        k = 3*(m+1); f = []
        for j in range(m):
            for q in (0, 1): a = j*3+q; f += [(a, a+1, a+4, a+3), (k+a, k+a+1, k+a+4, k+a+3)]
            f += [(j*3, j*3+3, k+j*3+3, k+j*3), (j*3+2, j*3+5, k+j*3+5, k+j*3+2)]
        f += [(0, 1, k+1, k), (1, 2, k+2, k+1), (m*3, m*3+1, k+m*3+1, k+m*3), (m*3+1, m*3+2, k+m*3+2, k+m*3+1)]; mesh(v, f, mat(c if i % 2 == 0 else c2, edge=.1), 0, False)
def ship(cx, y0, y1, w, h, l, z=.02):
    """Small trader pulled up on shore, bow towards +y."""
    c = [0, 'drift', 'wood', 'plank', 'dark', 'plank', 'marble'][l]; c2 = [0, 'leather', 'log', 'red2', 'iron', 'ice2', 'gold'][l]; L = y1-y0
    hw = lambda t: w/2*max(.03, math.sin(math.pi*min(1, max(0, .06+.88*t)))**.6); gun = lambda t: z+h+h*.85*abs(2*t-1)**3; keel = lambda t: z+h*.55*abs(2*t-1)**4
    for sd in (1, -1):
        def fn(u, v): t = u if sd > 0 else u; return (cx+sd*hw(t)*math.sin((.12+.88*v)*math.pi/2), y0+L*t, keel(t)+(gun(t)-keel(t))*v)
        for j in range(4):
            v = []; f = []; n = 14
            for i in range(n+1):
                t = i/n; a, b = Vector(fn(t, j/4)), Vector(fn(t, (j+1.12)/4)); o = Vector((sd*.03, 0, 0)); v += [tuple(a), tuple(b), tuple(b+o*.6), tuple(a+o)]
            for i in range(n): f += [(4*i+q, 4*i+(q+1) % 4, 4*i+4+(q+1) % 4, 4*i+4+q) for q in range(4)]
            f += [(0, 1, 2, 3), (4*n, 4*n+1, 4*n+2, 4*n+3)]; mesh(v, f, c2 if j == 3 and l > 1 else c, .008)
    n = 12; dk = [(cx-hw(i/n)*.92, y0+L*i/n, z+h*.62) for i in range(1, n)]+[(cx+hw(i/n)*.92, y0+L*i/n, z+h*.62) for i in range(n-1, 0, -1)]; poly(dk, .02, 'log', 0, 'z')
    tube([(cx, y1-.12, keel(.9)+.02), (cx, y1-.01, z+h*.7), (cx, y1+.04, gun(1)+.05)], .045, c if l < 6 else 'gold'); tube([(cx, y0+.12, z), (cx, y0+.01, z+h*.7), (cx, y0-.04, gun(1)+.12)], .045, c if l < 6 else 'gold', .025)
    return (cx, y1+.03, gun(1))
def scales(x, y, z, k, c='bronze'):
    """Merchant's balance, arm across the picture."""
    cyl(x, y, z, .1*k, .03*k, c, .06*k); rod((x, y, z), (x, y, z+.42*k), .022*k, c); ball(x, y, z+.44*k, .04*k, c, n=2); a, b = (x-.18*k, y+.18*k, z+.33*k), (x+.18*k, y-.18*k, z+.41*k); rod(a, b, .02*k, c)
    for p, q in ((a, 'gold'), (b, 'rune')):
        for d in (-.06, .06): rod(p, (p[0]+d*k, p[1]-d*k, p[2]-.17*k), .01*k, c)
        cyl(p[0], p[1], p[2]-.2*k, .06*k, .035*k, c, .095*k, 18); [ball(p[0]+dx*k, p[1]+dy*k, p[2]-.155*k, .036*k, q if q == 'gold' else 'leather', n=2) for dx, dy in ((.03, 0), (-.03, .02), (0, -.03))]
MAST = [0, 1.12, 1.45, 1.7, 2.0, 2.4, 2.75]
@sprite('office', s=S, up=2.95, levels=6)
def office(l):
    base(l); g = .045; C1 = [0, 'hide', 'sail', 'sail', '#dfe6ee', 'snow', '#fff3d6'][l]; C2 = [0, 'leather', 'thatch', 'red', 'blue', 'ice2', 'purple'][l]; pc = POST[l] if l != 6 else 'marble'
    mx = .4; bw = [0, .36, .46, .5, .54, .56, .6][l]; bh = [0, .17, .22, .25, .28, .3, .32][l]; bow = ship(mx, .1 if l > 1 else .3, 1.36, bw, bh, l, g)
    if l == 5: flakes([(mx, .3+i*.2, g+bh*.75) for i in range(4)], .08)
    if l == 2: tube([bow, (mx, bow[1]+.06, bow[2]+.14), (mx, bow[1]-.02, bow[2]+.26), (mx, bow[1]-.1, bow[2]+.17)], .045, 'log', .02)
    if l >= 3: dragon(mx, bow[1]-.03, bow[2]-.03, [0, 0, 0, .42, .5, .54, .62][l], {3: 'plank', 4: 'iron', 5: 'steel', 6: 'gold'}[l], (0, 1), 'gold' if l < 5 else 'rune', 'red' if l != 5 else 'ice2')
    # mast and the big sail, facing the light
    M = MAST[l]; my = .52; rod((mx, my, g), (mx+(.05 if l == 1 else 0), my, M), [0, .032, .04, .045, .048, .05, .055][l], pc, .028); sw = [0, .62, .82, .94, 1.02, 1.08, 1.16][l]; zt = M-[0, .12, .12, .12, .12, .5, .62][l]; zb = [0, .56, .62, .68, .72, .78, .82][l]
    rod((mx-sw/2-.05, my+.05, zt+(.05 if l == 1 else 0)), (mx+sw/2+.05, my+.05, zt-(.05 if l == 1 else 0)), .032, pc if l < 6 else 'gold')
    ti = .05 if l == 1 else 0
    cloth(lambda u, v: (mx+(u-.5)*sw*(1-.08*math.sin(math.pi*v)), my+.05+(.2+.03*l)*math.sin(math.pi*min(1, v*.92+.03))*(1-.5*(2*u-1)**2), zb+(zt-zb)*v+.045*(2*u-1)**2*(1-v)*2+ti*(1-2*u)), {1: 3, 2: 5}.get(l, 5), C1, C2)
    if l >= 5:                                                                    # a topsail above the big one
        w2 = sw*.62; z3 = M-.12; rod((mx-w2/2-.04, my+.05, z3), (mx+w2/2+.04, my+.05, z3), .028, pc if l < 6 else 'gold'); cloth(lambda u, v: (mx+(u-.5)*w2*(1.25-.25*v), my+.06+.14*math.sin(math.pi*min(1, v*.92+.03))*(1-.5*(2*u-1)**2), zt+.05+(z3-zt-.05)*v), 3, C2, C1)
    if l == 1: box(mx-.1, my+.3, .78, .15, .02, .13, 'red2', .004)
    if l >= 4: yb = my+.05+.2+.03*l; zc = (zt+zb)/2+.0; disc((mx, yb+.012, zc), (0, 1, .05), .19, .02, ['iron', 'blue', 'gold'][l-4], 26); disc((mx, yb+.025, zc), (0, 1, .05), .14, .02, ['cream', 'snow', 'purple'][l-4], 24); rune(mx, yb+.045, zc-.09, .18, 'l', l-3, 'rune' if l > 4 else 'red')
    ball(mx, my, M+.03, .05, 'gold' if l > 1 else 'drift', n=2)
    if l >= 2: fz = M-.02; poly([(mx, my, fz-.06), (mx, my, fz+.08), (mx+.3, my, fz+.01)], .02, C2 if l > 2 else 'red', .004, 'y')
    # the stall: counter under a striped awning, open to the front
    x0, x1, y0, y1 = [0, .86, .8, .8, .8, .8, .8][l], 1.42, .28, .98; z1 = [0, .5, .54, .58, .62, .66, .7][l]; ab = z1+[0, .1, .16, .2, .22, .24, .26][l]
    for x in (x0, x1): post(x, y1, g, z1-.05, l, .04); post(x, y0, g, ab-.06, l, .04)
    if l > 1: box(x0+.02, y0, g, x1-x0-.04, .05, z1*.75, WALL[l] if l != 6 else 'marble', .01); [box(x0+.04, y0+.05, g+q, x1-x0-.08, .12, .03, 'end', .006) for q in (.2, .36)]
    cloth(lambda u, v: (x0-.09+(x1-x0+.18)*u, y1+.16-(y1-y0+.24)*v, z1-.07+(ab-z1+.1)*v-.04*math.sin(math.pi*v)), {1: 3}.get(l, 5), C2 if l > 1 else 'hide', C1 if l > 1 else 'leather', 5, .03)
    n = 5 if l > 1 else 3; q = (x1-x0+.18)/n
    if l > 1:
        for i in range(n): X = x0-.09+q*i; poly([(X+.006, y1+.155, z1-.045), (X+q-.006, y1+.155, z1-.045), (X+q-.012, y1+.155, z1-.12), (X+q/2, y1+.155, z1-.17), (X+.012, y1+.155, z1-.12)], .02, C2 if i % 2 == 0 else C1, .004, 'y')
    ch = .22; cc = WALL[l] if l not in (5,) else 'stone'; cy0 = 1.02
    if l == 1: box(x0+.02, cy0, g+.14, x1-x0, .2, .04, 'drift', .01); crate(x0+.04, cy0+.02, g, .15, 'drift'); crate(x1-.16, cy0+.02, g, .15, 'drift')
    else:
        (wall_planks if l < 5 else wall_stone)(x0, cy0, g, x1-x0+.02, .22, ch-.04, cc); box(x0-.03, cy0-.02, g+ch-.04, x1-x0+.09, .3, .05, ['', '', 'end', 'end', 'iron', 'steel', 'gold'][l], .012)
    t = g+ch+(.01 if l > 1 else -.035)
    scales(1.2, 1.17, t, [0, .55, .7, .85, .95, 1.0, 1.12][l], 'bronze' if l < 5 else ('steel' if l == 5 else 'gold')); 
    for i in range(3): rod((.86+i*.075, 1.05, t+.035), (.86+i*.075, 1.24, t+.035), .035, [['hide', 'leather', 'hide'], ['red', 'thatch', 'green'], ['red', 'blue', 'gold'], ['blue', 'cream', 'red'], ['ice2', 'cream', 'blue'], ['purple', 'red', 'gold']][l-1][i])
    # goods out the front
    crate(.62, 1.24, g, .16, 'plank' if l > 1 else 'drift'); (crate(.64, 1.25, g+.165, .12, 'wood') if l > 2 else None)
    if l > 1: ball(.68 if l < 3 else .97, 1.36, g+.07, .08, 'sail', 1, 1, 1.05); ball(.68 if l < 3 else .97, 1.36, g+.165, .035, 'rope', n=2)
    if l >= 3: barrel(1.38, 1.38, g, .075, .17, 'wood' if l < 6 else 'red2', MET[l])
    if l >= 4:                                                                  # open chest of coins
        bx = 1.1; box(bx, 1.32, g, .19, .13, .09, 'dark' if l < 6 else 'red2', .01); [ball(bx+.03+i*.045, 1.385+R.uniform(-.025, .025), g+.1, .035, 'gold', 1, 1, .7, 2) for i in range(4)]; box(bx, 1.315, g+.09, .19, .03, .1, 'dark' if l < 6 else 'red2', .01)
    for i in range({1: 0, 2: 1, 3: 3, 4: 3, 5: 3, 6: 3}[l]): shield(mx+bw/2+.045, .72+i*.21, g+bh*.98, .1, (1, 0, .1), ['red', 'gold', 'green'][i] if l < 4 else C2, 'cream', MET[l])
    if l == 5: flakes([(x0+.02+i*.13, y0+.12+(i % 2)*.1, ab+.0) for i in range(5)], .07); icicles((x0-.06, y1+.17, z1-.12), (x1+.08, y1+.17, z1-.12), 8, .1); icicles((mx-sw/2, my+.05, zt), (mx+sw/2, my+.05, zt), 7, .13)
    if l == 6: torch(1.45, .2, g, .5, 'gold')

# ---------- The Seer's Hut ----------
HUT = [0, (0, .95), (.12, .58, .78), (.18, .7, .92), (.24, .82, 1.02), (.3, .92, 1.1), (.34, 1.0, 1.2)]          # rock height, wall height, hat height
def lean(k): return lambda z: (-.06*k*z, .10*k*z)
def stone_rune(x, y, z, h, k, c='rock', turn=0, w=.15):
    """Standing stone with a glowing rune on both seen faces."""
    with group() as gr: box(x-w/2, y-w/2, z, w, w, h, c, .03, w*.16); [rune(x, y+w*.44, z+h*(.52-.3*q), h*.3, 'l', k+q) for q in (0, 1)]; rune(x+w*.44, y, z+h*.36, h*.34, 'r', k+1)
    xform(gr.objs, tilt=turn, about=(x, y, z))
def branch(p, d, L, r, n, c):
    """Bare twisted tree limb that forks."""
    q = Vector(p)+Vector(d)*L; m = (Vector(p)+q)/2+Vector((R.uniform(-.05, .05), R.uniform(-.05, .05), .03)); tube([tuple(p), tuple(m), tuple(q)], r, c, r*.6)
    if n:
        for s in (-1, 1): e = Vector(d); e = Vector((e.x+s*.3, e.y-s*.3, e.z*.8+R.uniform(-.1, .35))).normalized(); branch(tuple(q), e, L*.5, r*.62, n-1, c)
    else: ENDS.append(tuple(q))
    return tuple(q)
ENDS = []
@sprite('study', s=S, side=.5, up=3.3, levels=6)
def study(l):
    cx, cy = .72, .7; rc = [0, 'dirt', 'rock', 'rock', '#5f6472', '#b9c6d6', '#d9d2c0'][l]
    if l == 1:                                                                    # tall crooked tent of hides and driftwood
        cyl(.75, .75, 0, .74, .03, 'dirt', .7, n=20); b = lambda t: (-.10*t*t, .16*t*t); hat(cx, cy, .03, .46, .98, 'hide', b, 4, 9, .035, 'leather', .12)
        tip = Vector((cx-.1, cy+.16, .98))
        for a in range(5): d = Vector((math.cos(a*1.26+.4), math.sin(a*1.26+.4), 0)); rod(tuple(tip-d*.05-Vector((0, 0, .12))), tuple(tip+d*.14+Vector((0, 0, .24+.04*(a % 2)))), .024, 'drift', .016)
        poly([(cx-.12, cy+.445, .03), (cx+.13, cy+.445, .03), (cx+.03, cy+.36, .46)], .05, mat(VIO, emit=1.0), .005, 'y'); band(tip.x, tip.y, .86, .1, .06, 'rope', 14)
        stone_rune(1.18, 1.12, .02, .3, 0, 'rock', 4, .16); raven(1.18, 1.12, .33, .2); cyl(.36, 1.27, .03, .035, .1, 'cream', n=12); flame(.36, 1.27, .13, .07, VIO); cyl(.27, 1.2, .03, .03, .06, 'cream', n=12); flame(.27, 1.2, .09, .06, VIO); rocks(.95, 1.32, 3, .05, .08)
        ball(1.3, .6, .1, .085, 'bone', n=2); rod((1.3, .6, .1), (1.38, .66, .07), .05, 'bone', .035); return
    rh, wh, hh = HUT[l]; L = {2: 1.0, 3: 1.05, 4: 1.1, 5: 1.0, 6: .95}[l]; bz = lean(L); r0 = [0, 0, .31, .31, .32, .33, .34][l]
    # craggy rock it stands on
    cyl(.75, .75, 0, .74, .035, {2: 'dirt', 3: '#a89878', 4: '#6f7480', 5: 'snow', 6: '#e6dcc4'}[l], .71, n=20)
    for i in range(13): a = i*2*math.pi/13; q = .4+R.uniform(-.02, .03); h = rh*R.uniform(.75, 1.0); o = ball(cx+q*math.cos(a), cy+q*math.sin(a), h*.45, .17, rc, R.uniform(.85, 1.1), R.uniform(.85, 1.1), max(.35, h/.3), 1)
    cyl(cx, cy, 0, .47, rh, rc, .42, 11, .03, False); z0 = rh; zt = rh+wh
    B = lambda z: bz(z-z0) if z > z0 else (0, 0); rf = lambda z: r0*(1.0+.16*(z-z0)/wh)                     # wider at the top, like a mushroom stalk
    # twisted tree behind
    tc = {2: 'dark', 3: 'dark', 4: 'deep', 5: '#8fa0b5', 6: 'gold2'}[l]; tr = [0, 0, .75, .95, 1.1, 1.25, 1.4][l]
    ENDS.clear(); e = branch((.86, .12, 0), Vector((.0, -.1, 1)).normalized(), tr, [0, 0, .06, .068, .075, .08, .085][l], 2, tc); 
    lf = {2: 'turf', 3: 'leaf', 4: None, 5: 'snow', 6: '#ffc62e'}[l]
    if lf:
        k = [.2, .23, 0, .23, .24][l-2]                                           # one soft crown, small balls over big ones
        for p in ENDS: ball(p[0], p[1], p[2], k, lf, 1.15, 1.15, .85, 3)
        m = [sum(p[q] for p in ENDS)/len(ENDS) for q in range(3)]; ball(m[0], m[1], m[2]+k*.25, k*1.5, lf, 1.1, 1.1, .85, 3)
        for i in range(9): a = i*2.4; ball(m[0]+k*1.25*math.cos(a), m[1]+k*1.25*math.sin(a), m[2]+k*(.35+.09*i), k*.62, {2: 'turf2', 3: '#4fa24e', 5: 'snow', 6: '#ffd95e'}[l], n=2)
    if l == 2: ringwall(cx, cy, z0, zt, rf, 1, 15, 'wood', 'deep', B, .035, 'log')
    elif l == 3: ringwall(cx, cy, z0, z0+.15, rf, 1, 11, 'stone', 'stone2', B, .06); ringwall(cx, cy, z0+.15, zt, rf, 1, 15, 'plank', 'deep', B, .03, 'wood')
    elif l == 4: ringwall(cx, cy, z0, zt, rf, 1, 15, 'dark', 'deep', B, .03)
    else: ringwall(cx, cy, z0, zt, rf, 5, 11, WALL[l], 'stone2' if l == 5 else 'gold2', B, .03, '#c3cad3' if l == 5 else None)
    if l != 3:
        for q in ((.12, .8) if l != 2 else (.45,)): z = z0+wh*q; dx, dy = B(z); band(cx+dx, cy+dy, z, rf(z)+.05, .05, 'rope' if l == 2 else MET[l], 30)
    # glowing door and round window
    dx, dy = B(z0+.1); X = cx+dx-.02; Y = cy+dy+rf(z0+.1)+.04; door(X, Y, z0+.01, .2, .34, 'l', 'leather' if l < 5 else 'blue' if l == 5 else 'purple', POST[l] if l != 5 else 'steel', MET[l]); box(X-.045, Y+.045, z0+.2, .09, .02, .08, mat(VIO, emit=1.5), .004)
    for i in range(max(1, round(rh/.09))): box(X-.13-.01*i, Y+.02+.075*i, 0, .26+.02*i, .1, max(.04, rh-.03-.09*i), rc if l != 5 else 'stone', .015)
    zw = z0+wh*.5; dx, dy = B(zw); q = (rf(zw)+.035)*.707; wx = cx+dx+q; wy = cy+dy+q; wr = [0, 0, .09, .1, .11, .12, .13][l]; fc = 'dark' if l < 5 else MET[l]; disc((wx, wy, zw), (1, 1, .05), wr+.035, .07, fc); disc((wx+.025, wy+.025, zw), (1, 1, .05), wr, .02, mat(VIO, emit=1.5)); rod((wx+.035, wy+.035, zw-wr), (wx+.035, wy+.035, zw+wr), .014, fc); rod((wx+.035-wr*.7, wy+.035+wr*.7, zw), (wx+.035+wr*.7, wy+.035-wr*.7, zw), .014, fc)
    # the witch hat
    dx, dy = B(zt); hx, hy = cx+dx, cy+dy; w = [0, 0, .18, .24, .27, .3, .32][l]
    def bend(t): return (-w*.45*t**2.2-.25*w*max(0, t-.72), w*1.2*t**2.0+.9*w*max(0, t-.7))
    R1 = [0, 0, .5, .51, .52, .53, .55][l]; tip = hat(hx, hy, zt-.05, R1, hh, ROOF[l], bend, {2: 5}.get(l, 8), {2: 13}.get(l, 14), .075 if l == 2 else .05, ROOF2[l]); zc = zt-.05+hh
    if l == 2: tube([tip, (tip[0], tip[1]+.05, tip[2]+.06), (tip[0], tip[1]+.13, tip[2]+.04)], .035, 'thatch2', .015)
    elif l == 3: ball(*tip, .045, 'gold', n=2)
    if l >= 4:                                                                    # crescent moon on the tip
        K = [0, 0, 0, 0, .11, .12, .15][l]; O = [(K*1.25*math.cos(a), K*1.25*math.sin(a)) for a in [math.radians(q) for q in range(-230, 51, 20)]]; I = [(K*.92*math.cos(a), K*.42+K*.92*math.sin(a)) for a in [math.radians(q) for q in range(-210, 31, 17)]][:15]
        for q in range(14): poly([(tip[0]+u*.8, tip[1], tip[2]+K*1.2+v) for u, v in (O[q], O[q+1], I[q+1], I[q])], .055, 'steel' if l < 6 else 'gold', 0, 'y')
        for q in (.2, .5): z = zt-.05+hh*q; b = bend(q); band(hx+b[0], hy+b[1], z-.02, R1*((1-q)*.65+.35*(1-q)**2.6)+.05, .045, MET[l], 26) if l != 5 else 0
    # raven: on the brim, bigger with the years
    b = bend(.32); rv = [0, 0, .27, .29, .31, .33, .35][l]; ra = R1*.52; raven(hx+b[0]+ra*.75, hy+b[1]+ra*.75, zt-.05+hh*.32+.03, rv, 1)
    if l >= 4:                                                                    # little side turret on a bracket
        tx, ty, tz = cx+.5, cy-.04, z0+.1; th_ = .26; q = .13; rod((cx+.16, cy-.06, z0+.04), (tx, ty, tz), .07, 'dark' if l == 4 else MET[l], .1); ringwall(tx, ty, tz, tz+th_, lambda z: q, 1 if l == 4 else 3, 8, WALL[l], 'deep' if l < 5 else 'stone2', None, .025); hat(tx, ty, tz+th_-.03, .22, [.4, .44, .48][l-4], ROOF[l], lambda t: (.05*t*t, -.04*t*t), 5, 9, .04); ball(tx+.05, ty-.04, tz+th_-.03+[.4, .44, .48][l-4], .035, MET[l], n=2); disc((tx+q+.03, ty+.03, tz+.15), (1, .1, 0), .055, .02, mat(VIO, emit=1.5))
    # rune stones and candles at the foot
    sc = {2: 'rock', 3: 'stone', 4: 'stone2', 5: 'stone', 6: 'marble'}[l]; sh = [0, 0, .32, .38, .44, .48, .52][l]
    stone_rune(1.2, 1.14, .03, sh, 0, sc, 4, .17); (stone_rune(.22, 1.2, .03, sh*.82, 2, sc, -4, .15) if l > 2 else None); (stone_rune(1.36, .72, .03, sh*.8, 3, sc, 3, .14) if l > 3 else None)
    if l == 6: [band(x, y, .03, .12, .05, 'gold', 16) for x, y in ((1.2, 1.14), (.22, 1.2), (1.36, .72))]
    for x, y, h in ((.98, 1.32, .09), (.9, 1.38, .055), (.42, 1.36, .07))[:1+min(2, l//2)]: cyl(x, y, .03, .034, h, 'cream', n=12); flame(x, y, .03+h, .07, VIO)
    if l == 2: ball(.3, 1.2, .09, .09, 'iron', 1, 1, .8); cyl(.3, 1.2, .12, .085, .03, 'iron'); cyl(.3, 1.2, .145, .07, .012, mat('#8dff6a', emit=1.1))
    if l == 3 or l == 4: cyl(.52, 1.33, .03, .1, .12, 'iron', .12); cyl(.52, 1.33, .15, .1, .012, mat('#8dff6a', emit=1.1))
    if l == 5: flakes([(hx+bend(q)[0]+rr*math.cos(a), hy+bend(q)[1]+rr*math.sin(a), zt-.05+hh*q+.05) for q, a, rr in ((.05, .3, .5), (.05, 1.0, .5), (.05, 1.7, .5), (.05, 2.4, .48), (.42, 1.5, .2), (.45, .5, .2))], .085); icicles((hx+.55, hy+.12, zt-.06), (hx+.12, hy+.56, zt-.06), 7, .15)
    if l == 6: flakes([], 0); [rune(cx+B(z0+.3)[0]+(rf(z0+.3)+.045)*math.cos(a), cy+B(z0+.3)[1]+(rf(z0+.3)+.045)*math.sin(a), z0+.3, .17, 'l', i) for i, a in enumerate((.95, 2.0))]
if __name__ == '__main__': main()
