"""War Camp (yard), Treasure Hoard (vault) and the Huts (flats). Six levels each."""
from vk import *
pi, cos, sin = math.pi, math.cos, math.sin
BOX = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]

# ---------- round things: rings of blocks, cone roofs ----------
def arc_block(cx, cy, r, t, a0, a1, z, h, c, bevel=.014, r1=None):
    """One block of a round wall: outer radius r, thickness t, between two angles (radians, 0 = +x, going towards +y)."""
    r1 = r if r1 is None else r1; P = lambda q, a, zz: (cx+q*cos(a), cy+q*sin(a), zz)
    return mesh([P(r-t, a0, z), P(r, a0, z), P(r, a1, z), P(r-t, a1, z), P(r1-t, a0, z+h), P(r1, a0, z+h), P(r1, a1, z+h), P(r1-t, a1, z+h)], BOX, c, bevel)
def round_wall(cx, cy, r, z, h, c, kind='plank', n=None):
    """Round hut wall: 'plank' uprights, 'stone' blocks, 'log' rings."""
    cyl(cx, cy, z, r-.03, h, 'deep' if kind != 'stone' else 'stone2', n=28)
    if kind == 'log':
        k = max(2, round(h/.1))
        for j in range(k):
            pts = [(cx+r*cos(a), cy+r*sin(a), z+(j+.5)*h/k) for a in [2*pi*i/20 for i in range(21)]]; tube(pts, h/k*.54, c)
        return
    if kind == 'plank':
        n = n or round(2*pi*r/.12)
        for i in range(n): a = 2*pi*i/n; g = .02; arc_block(cx, cy, r+.01, .05, a+g, a+2*pi/n-g, z, h*R.uniform(.97, 1), c)
        return
    k = max(1, round(h/.11)); n = n or round(2*pi*r/.19)
    for j in range(k):
        for i in range(n): a = 2*pi*(i+(j % 2)*.5)/n; arc_block(cx, cy, r+R.uniform(0, .018), .05, a+.018, a+2*pi/n-.018, z+j*h/k+.004, h/k-.008, c, .018)
def cone_roof(cx, cy, z, r, h, c, style='shingle', tip='dark', curve=.12, c2=None, rows=None, n=None, th=.05, r1=0.):
    """Cone roof of overlapping tiles, thatch or cloth stripes (c2). r1: leave the top open at this radius."""
    prof = lambda t: h*(t-curve*sin(pi*t)); rad = lambda t: r+(r1-r)*t
    rows = rows or (1 if style == 'cloth' else max(2, round(math.hypot(r, h)/(.13 if style == 'shingle' else .2)))); n = n or (12 if style == 'cloth' else max(8, round(2*pi*r/(.13 if style == 'shingle' else .09))))
    if style == 'cloth': rows = 5
    for i in range(6): t0, t1 = i/6, (i+1)/6; cyl(cx, cy, z+prof(t0), rad(t0)*.97, prof(t1)-prof(t0), 'deep' if style != 'cloth' else c, max(.008, rad(t1)*.97), n=24, bevel=0)
    for j in range(rows):
        t0, t1 = j/rows, min(1, (j+(1.25 if style != 'cloth' else 1.02))/rows); m = n if style == 'cloth' else max(6, round(n*(1-.62*t0)))
        for i in range(m):
            if style == 'cloth': off = 0; cc = c if i % 2 else (c2 or c)
            else: off = (j % 2)*.5; cc = c+'2' if style == 'thatch' and c+'2' in PAL and R.random() < .28 else c
            g = 0 if style == 'cloth' else .012; a0, a1 = 2*pi*(i+off)/m+g, 2*pi*(i+1+off)/m-g; ju = 0 if style == 'cloth' else R.uniform(-.008, .012); lo = {'cloth': .022, 'thatch': th*1.7}.get(style, th)
            tt = t0-(R.uniform(0, .04) if style == 'thatch' else 0); P = lambda t, a, l: (cx+max(.004, rad(t)+l*.35)*cos(a), cy+max(.004, rad(t)+l*.35)*sin(a), z+(prof(t) if t >= 0 else h*t)+l)
            b0 = lo+ju; b1 = .022; mesh([P(tt, a0, ju), P(tt, a1, ju), P(t1, a1, 0), P(t1, a0, 0), P(tt, a0, b0), P(tt, a1, b0), P(t1, a1, b1), P(t1, a0, b1)], BOX, cc, .014 if style != 'cloth' else .004)
    if tip and r1 < .05: cyl(cx, cy, z+h-.05, .05, .07, tip, .035); ball(cx, cy, z+h+.05, .045, tip)
def scallops(cx, cy, z, r, c, c2, n=20, h=.07):
    """Little hanging flaps round a pavilion's edge."""
    for i in range(n): a0, a1 = 2*pi*i/n, 2*pi*(i+1)/n; arc_block(cx, cy, r, .02, a0+.015, a1-.015, z-h, h, c if i % 2 else c2, .008)
def tent(x, y, w, d, h, c, c2, axis='x', pole='wood', z=.03, stripes=5, tilt=0., finial=None, cross=.12):
    """A-frame tent; ridge along axis, open flap at the visible end."""
    X = axis == 'x'; L, S = (w, d) if X else (d, w); P = lambda a, s, zz: (x+a, y+s, zz) if X else (x+s, y+a, zz); T = .026
    k = lambda t: h*(t-.07*sin(pi*t))
    for side in (0, 1):
        for i in range(stripes):
            a0, a1 = L*i/stripes, L*(i+1)/stripes; q = 4
            for j in range(q):
                t0, t1 = j/q, (j+1)/q; f = lambda t: S/2*t if side == 0 else S-S/2*t; o = -T if side == 0 else T; u = lambda a: tilt*(1-a/L)
                mesh([P(a0, f(t0), z+k(t0)*(1-u(a0))), P(a1, f(t0), z+k(t0)*(1-u(a1))), P(a1, f(t1), z+k(t1)*(1-u(a1))), P(a0, f(t1), z+k(t1)*(1-u(a0))),
                      P(a0, f(t0)+o, z+k(t0)*(1-u(a0))+T), P(a1, f(t0)+o, z+k(t0)*(1-u(a1))+T), P(a1, f(t1)+(o if j < q-1 else 0), z+k(t1)*(1-u(a1))+T), P(a0, f(t1)+(o if j < q-1 else 0), z+k(t1)*(1-u(a0))+T)], BOX, c if i % 2 == 0 else c2, .004)
    e = L-.05; mesh([P(e, .03, z), P(e, S-.03, z), P(e, S/2, z+h*.93), P(e-.02, .03, z), P(e-.02, S-.03, z), P(e-.02, S/2, z+h*.93)], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], mat('#3a211a', var=0), 0)
    for s0, s1 in ((.02, S*.3), (S-.02, S*.7)): mesh([P(e+.02, s0, z), P(e+.05, s1, z), P(e+.02, S/2, z+h*.95), P(e, s0, z), P(e+.02, s1, z), P(e, S/2, z+h*.95)], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], c, .004)
    if cross:
        m = cross
        for q in (0, 1): a = (0-.02, S/2+m) if q == 0 else (S+.02, S/2-m); rod(P(L+.01, a[0], z-.02), P(L+.01, a[1], z+h+m*h/(S/2)), .028, pole)
        rod(P(-.03, S/2, z+h+.01), P(L+.05, S/2, z+h+.01), .026, pole)
    if finial: ball(*P(L+.02, S/2, z+h+.05), .05, finial)
def fire_ring(x, y, r, c='rock', logs='log', fire='fire', s=.2, n=9):
    for i in range(n): a = 2*pi*i/n; ball(x+r*cos(a), y+r*sin(a), .05, r*.33, c, 1, 1, .8, 2)
    cyl(x, y, .02, r*.85, .03, 'black')
    for i in range(5): a = 2*pi*i/5+.3; rod((x+r*.62*cos(a), y+r*.62*sin(a), .06), (x-r*.1*cos(a), y-r*.1*sin(a), .06+r*.75), .028, logs)
    flame(x, y, .07, s, fire)
def log_seat(x, y, L, deg, c='log', r=.055, z=.03):
    a = math.radians(deg); dx, dy = cos(a)*L/2, sin(a)*L/2; p, q = (x-dx, y-dy, z+r), (x+dx, y+dy, z+r); rod(p, q, r, c)
    for s, e in ((-1, p), (1, q)): disc((e[0]+s*cos(a)*.004, e[1]+s*sin(a)*.004, e[2]), (s*cos(a), s*sin(a), 0), r*.8, .012, 'end')
def spear(x, y, z, h, c='wood', tip='steel', lean=(0, 0)):
    q = (x+lean[0], y+lean[1], z+h); rod((x, y, z), q, .02, c); d = Vector(q)-Vector((x, y, z)); d.normalize(); e = Vector(q); rod(tuple(e), tuple(e+d*.05), .025, tip, .05); rod(tuple(e+d*.05), tuple(e+d*.17), .05, tip, .004)
def rack(x, y, z=.03, w=.42, tips='steel', c='dark', along='x'):
    """Weapon rack: axes and swords standing in a rail."""
    P = (lambda a, b, zz: (x+a, y+b, zz)) if along == 'x' else (lambda a, b, zz: (x+b, y+a, zz))
    for a in (0, w): rod(P(a, 0, z), P(a, 0, z+.34), .028, c)
    for zz in (.12, .28): rod(P(-.03, 0, z+zz), P(w+.03, 0, z+zz), .022, c)
    for i in range(3):
        a = w*(.2+.3*i); rod(P(a, .05, z), P(a, .01, z+.44), .02, 'wood')
        if i != 1: ball(*P(a, .02, z+.42), .075, tips, *((1.1, .35, .8) if along == 'x' else (.35, 1.1, .8)))
        else: rod(P(a, .012, z+.42), P(a, 0, z+.62), .04, tips, .004)
def flagstones(x0, y0, x1, y1, c, z=.03, step=.26, gap=.012, th=.02, keep=None):
    for a, k in [(x0+(x1-x0)*i/round((x1-x0)/step), (x1-x0)/round((x1-x0)/step)) for i in range(round((x1-x0)/step))]:
        for b, m in [(y0+(y1-y0)*i/round((y1-y0)/step), (y1-y0)/round((y1-y0)/step)) for i in range(round((y1-y0)/step))]:
            if keep and not keep(a+k/2, b+m/2): continue
            box(a+gap, b+gap, z-.02, k-2*gap, m-2*gap, th+.02, c, .014)
def pavilion(cx, cy, r, wh, rh, c, c2, pole, z=.03, open_a=pi/4, top=None, flap='cream', ice=False):
    """Round pavilion tent: cloth wall, striped cone roof, dark doorway towards open_a."""
    n = 16; w = .42
    cyl(cx, cy, z, r-.06, wh, mat('#3a211a', var=0), n=24)
    for i in range(n):
        a0, a1 = 2*pi*i/n, 2*pi*(i+1)/n; am = (a0+a1)/2; d = (am-open_a+pi) % (2*pi)-pi
        if abs(d) < w: continue
        arc_block(cx, cy, r, .03, a0, a1, z, wh, flap if i % 2 else c2, .006)
    for s in (-1, 1): a = open_a+s*w; rod((cx+(r+.01)*cos(a), cy+(r+.01)*sin(a), z), (cx+(r+.01)*cos(a), cy+(r+.01)*sin(a), z+wh), .03, pole)
    cone_roof(cx, cy, z+wh, r+.09, rh, c, 'cloth', pole, .16, c2, n=16); scallops(cx, cy, z+wh+.015, r+.1, c, c2, 22)
    if top: rod((cx, cy, z+wh+rh), (cx, cy, z+wh+rh+.3), .02, pole); mesh([(cx, cy, z+wh+rh+.3), (cx+.24, cy-.02, z+wh+rh+.22), (cx, cy, z+wh+rh+.13), (cx, cy+.02, z+wh+rh+.3), (cx+.24, cy, z+wh+rh+.22), (cx, cy+.02, z+wh+rh+.13)], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], top, .004)
def stakes(p, q, n, h, c='wood', tip=None, r=.045):
    """Row of sharpened poles."""
    for i in range(n):
        t = i/(n-1); x, y = p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t; hh = h*R.uniform(.9, 1.08); rod((x, y, 0), (x, y, hh), r, c); rod((x, y, hh), (x, y, hh+r*2.4), r, tip or 'end', .004)

# ---------- War Camp ----------
@sprite('yard', s=2, up=2., levels=6)
def yard(l):
    if l == 1:
        for x, y, r in ((1, 1, .8), (.62, 1.25, .5), (1.4, .8, .5), (.7, .6, .5), (1.3, 1.35, .42)): cyl(x, y, 0, r, .024+R.uniform(0, .004), 'dirt', r-.03, n=26)
        fire_ring(1, 1, .17, s=.2); tent(.2, .62, .5, .62, .5, 'hide', '#b58a5c', 'x', 'drift', .02, 3, .35); box(.42, .97, .27, .13, .02, .13, 'leather', .004)
        for x, y in ((.85, .16), (1.4, .16)): rod((x, y, 0), (x+.03, y+.22, .56), .03, 'drift')
        rod((.78, .37, .53), (1.52, .37, .57), .028, 'drift'); mesh([(.82, .36, .55), (1.48, .36, .58), (1.5, .05, .04), (.8, .05, .04), (.82, .38, .58), (1.48, .38, .61), (1.5, .07, .07), (.8, .07, .07)], BOX, '#b58a5c', .008); ball(1.12, .3, .06, .16, 'hide', 1.6, .8, .4)
        log_seat(1.5, 1.12, .42, 80, 'drift'); log_seat(.88, 1.6, .4, 12, 'drift'); spear(1.72, .55, 0, .62, 'drift', 'stone2', (.06, -.03)); tuft(1.75, 1.5); tuft(.3, 1.6)
        return
    base = [0, 0, 'dirt', 'dirt', '#6d6258', 'snow', 'marble'][l]; box(.05, .05, 0, 1.9, 1.9, .03, base, .015)
    if l == 2: # logs round the edge
        for a in (.1, .74, 1.38): rod((a, 1.92, .04), (a+.52, 1.92, .04), .042, 'log'); disc((a+.525, 1.92, .04), (1, 0, 0), .034, .01, 'end')
        for a in (.1, .74, 1.38): rod((1.92, a, .04), (1.92, a+.52, .04), .042, 'log'); disc((1.92, a+.525, .04), (0, 1, 0), .034, .01, 'end')
        tent(.16, .72, .62, .66, .66, 'sail', 'red', 'x', 'wood', .03, 5, 0); tent(.74, .14, .66, .6, .62, 'sail', '#d9b87a', 'y', 'wood', .03, 5)
        fire_ring(1.02, 1.02, .19, s=.24); log_seat(1.52, 1.1, .46, 84); log_seat(1.0, 1.62, .46, 4)
        for i, (x, z) in enumerate(((1.56, .07), (1.68, .07), (1.8, .07), (1.62, .17), (1.74, .17), (1.68, .27))): rod((x, .12, z+.01), (x, .5, z+.01), .055, 'log'); disc((x, .505, z+.01), (0, 1, 0), .046, .01, 'end')
        banner(.3, .3, .03, 1.15, .26, .46, 'red', along=(1, 0)); barrel(.22, 1.62); spear(1.72, .72, .03, .6); return
    ring = {3: 'stone', 4: 'stone2', 5: 'stone', 6: 'marble'}[l]
    for a, k in [(.05+.19*i, .19) for i in range(10)]: # kerb, with the two front corners left open to walk in
        if .3 < abs(a+.095-1) or 1: box(a+.006, 1.88, 0, k-.012, .08, .075, ring, .018); box(1.88, a+.006, 0, .08, k-.012, .075, ring, .018)
    if l == 3:
        cyl(1, 1, .02, .56, .02, '#a87b4c', n=30)
        tent(.12, .84, .66, .68, .74, 'red', 'sail', 'x', 'end', .03, 5, finial='gold'); tent(.86, .12, .7, .66, .74, 'red', 'sail', 'y', 'end', .03, 5, finial='gold'); tent(.14, .2, .56, .56, .86, 'sail', 'red', 'x', 'end', .03, 5, finial='gold')
        fire_ring(1.05, 1.05, .21, 'stone', s=.27, n=8); log_seat(1.56, 1.16, .46, 84, 'wood', .06); log_seat(1.08, 1.62, .46, 4, 'wood', .06)
        rack(1.68, .24, .03, .4, along='y'); shield(1.72, .84, .17, .14, (1, .5, .3), 'blue', 'gold'); banner(.24, 1.66, .03, 1.2, .26, .46, 'red', along=(1, 0)); banner(1.76, .14, .03, 1.2, .26, .46, 'blue', along=(1, 0)); barrel(.44, 1.72, r=.08, h=.18); return
    if l == 4:
        flagstones(.4, .4, 1.86, 1.86, 'stone2', .035, .24, keep=lambda x, y: math.hypot(x-1.05, y-1.05) < .66)
        stakes((.1, .12), (1.86, .12), 17, .5, 'dark', 'iron', .05); stakes((.12, .22), (.12, 1.86), 16, .5, 'dark', 'iron', .05)
        for z in (.18, .38): box(.1, .165, z, 1.8, .03, .045, 'iron', .006); box(.165, .1, z, .03, 1.8, .045, 'iron', .006)
        pavilion(.62, .62, .36, .42, .72, 'blue', 'cream', 'iron', top='blue'); tent(.22, 1.12, .56, .62, .68, 'blue', 'cream', 'x', 'iron', .03, 5, finial='steel'); tent(1.12, .22, .62, .56, .68, 'blue', 'cream', 'y', 'iron', .03, 5, finial='steel')
        brazier(1.1, 1.1, .05, .2); log_seat(1.62, 1.2, .46, 84, 'dark', .065); log_seat(1.14, 1.66, .46, 4, 'dark', .065)
        for x, y in ((.3, 1.8), (1.8, .3)): banner(x, y, .03, 1.3, .28, .5, 'blue', 'steel', 'iron', along=(1, 0) if x < 1 else (0, 1))
        rack(1.76, .56, .03, .34, along='y'); return
    if l == 5:
        flagstones(.4, .4, 1.86, 1.86, 'stone', .04, .24, keep=lambda x, y: math.hypot(x-1.05, y-1.05) < .7)
        pavilion(.6, .6, .44, .5, .86, 'ice2', 'snow', 'steel', top='ice', flap='snow')
        for a, r, z in ((.2, .47, .56), (1.3, .47, .56), (.75, .3, .86), (2., .4, .68), (-.4, .4, .68), (.75, .5, .54)): ball(.6+r*cos(a), .6+r*sin(a), z, .1, 'snow', 1.3, 1.3, .55)
        tent(.12, 1.16, .62, .64, .76, 'ice2', 'snow', 'x', 'steel', .03, 5, finial='ice'); tent(1.16, .12, .64, .62, .76, 'ice2', 'snow', 'y', 'steel', .03, 5, finial='ice')
        brazier(1.12, 1.12, .05, .22, 'steel', 'rune')
        for x, y, g in ((1.62, 1.22, 84), (1.16, 1.68, 4)): log_seat(x, y, .46, g, 'stone', .065); a = math.radians(g); ball(x, y, .155, .07, 'snow', 1+2*abs(cos(a)), 1+2*abs(sin(a)), .4)
        for x, y in ((.28, 1.84), (1.84, .28)): # ice spikes and banners
            banner(x, y, .03, 1.35, .28, .5, 'ice2', 'snow', 'steel', along=(1, 0) if x < 1 else (0, 1)); 
            for dx, dy, h in ((-.12, -.06, .34), (.12, -.1, .26), (0, .06, .2)): rod((x+dx, y+dy, 0), (x+dx*1.4, y+dy*1.4, h), .055, 'ice', .006, 6)
        for p in ((.2, .1), (1.02, .1), (.08, 1.05)): ball(*p, .04, .14, 'snow', 1.4, 1.2, .6)
        return
    flagstones(.08, .08, 1.86, 1.86, 'marble', .045, .245)
    for i in range(48): a = 2*pi*i/48; arc_block(1.08, 1.08, .6, .045, a, a+2*pi/48+.002, .045, .025, 'gold', .004)
    for i in range(8): a = 2*pi*i/8+.2; ball(1.08+.47*cos(a), 1.08+.47*sin(a), .062, .045, 'rune', 1, 1, .3)
    pavilion(.62, .62, .5, .56, .62, 'purple', 'gold', 'gold', flap='marble'); cyl(.62, .62, .98, .22, .2, 'marble', n=20); cone_roof(.62, .62, 1.16, .31, .52, 'purple', 'cloth', 'gold', .16, 'gold', n=12); scallops(.62, .62, 1.18, .32, 'purple', 'gold', 16, .06)
    tent(.12, 1.22, .62, .62, .8, 'purple', 'gold', 'x', 'gold', .04, 5, finial='rune'); tent(1.22, .12, .62, .62, .8, 'purple', 'gold', 'y', 'gold', .04, 5, finial='rune')
    brazier(1.1, 1.1, .05, .24, 'gold', 'fire')
    for x, y, w, d in ((1.6, 1.0, .12, .46), (1.0, 1.62, .46, .12)): box(x, y, .05, w, d, .08, 'gold', .02); box(x-.01, y-.01, .12, w+.02, d+.02, .05, 'purple', .024)
    for x, y, d in ((.2, 1.86, (0, 1)), (1.86, .2, (1, 0))): box(x-.12, y-.12, .03, .24, .24, .16, 'marble', .02); box(x-.13, y-.13, .17, .26, .26, .04, 'gold', .01); dragon(x, y, .2, .62, 'gold', d, 'rune', 'purple')

# ---------- Treasure Hoard ----------
def coins(cx, cy, z, r, h, n, seed_c=('gold', 'gold', '#ffd75a', 'gold2')):
    """A heap of gold: lumpy cone with coins lying all over it."""
    prof = lambda q: h*(1-q**1.25)
    k = 26; rows = 7; v = []; f = []
    for j in range(rows+1):
        q = 1-j/rows
        for i in range(k): a = 2*pi*i/k; rr = r*q*(1+.05*sin(3*a+1)+.03*sin(7*a)); v.append((cx+rr*cos(a), cy+rr*sin(a), z+prof(q)+R.uniform(-.01, .01)))
    for j in range(rows):
        for i in range(k): f.append((j*k+i, j*k+(i+1) % k, (j+1)*k+(i+1) % k, (j+1)*k+i))
    f.append(tuple(range(k))); mesh(v, f, 'gold2', 0, True)
    for i in range(n):
        q = math.sqrt(R.random())*.98; a = R.uniform(0, 2*pi)
        if cos(a-pi/4) < -.35: a += pi
        x, y = cx+r*q*cos(a), cy+r*q*sin(a); s = h*1.25*q**.25/r; nn = Vector((cos(a)*s+R.uniform(-.35, .35), sin(a)*s+R.uniform(-.35, .35), 1.1)); disc((x, y, z+prof(q)+.012), nn, .052, .018, seed_c[i % len(seed_c)], 12, .005)
def gem(x, y, z, r, c): ball(x, y, z, r, mat(c, .15, emit=.35), 1, 1, 1.15, 1)
def chest(x, y, z, w, d, h, c='wood', metal='iron', face='l', deg=0, open_=True):
    """Open treasure chest, lid tipped back. The mouth faces +y (or turn it with deg)."""
    with group() as g:
        box(x-w/2, y-d/2, z, w, d, h, c, .015); box(x-w/2+.03, y-d/2+.03, z+h-.01, w-.06, d-.06, .02, 'gold2', .004)
        for a in (-w/2-.008, -.03, w/2-.052): box(x+a, y-d/2-.01, z, .06, d+.02, h+.008, metal, .008)
        for s in range(6): a0, a1 = pi*s/6, pi*(s+1)/6; ro = d*.5; T = lambda a, q: (y-d/2-.02-ro*.35*sin(a)*q-.02, z+h+ro*(1-cos(a))*q) ; p0, p1 = T(a0, 1), T(a1, 1); mesh([(x-w/2, p0[0], p0[1]), (x+w/2, p0[0], p0[1]), (x+w/2, p1[0], p1[1]), (x-w/2, p1[0], p1[1]), (x-w/2, p0[0]+.035, p0[1]), (x+w/2, p0[0]+.035, p0[1]), (x+w/2, p1[0]+.035, p1[1]), (x-w/2, p1[0]+.035, p1[1])], BOX, metal if s in (0, 5) else c, .006)
        box(x-.045, y+d/2, z+h*.5, .09, .025, .1, 'gold', .01)
        for i in range(int(w*60)): disc((x+R.uniform(-.42, .42)*w, y+R.uniform(-.4, .4)*d, z+h+.02+R.uniform(0, .045)), (R.uniform(-.5, .5), R.uniform(-.2, .7), 1), .05, .018, 'gold', 12, .005)
    if deg: spin(g.objs, x, y, deg)
    return g.objs
def goblet(x, y, z, s=.1, c='gold'): cyl(x, y, z, s*.45, s*.15, c); cyl(x, y, z+s*.1, s*.13, s*.6, c); cyl(x, y, z+s*.65, s*.25, s*.7, c, s*.55)
def crown(x, y, z, r=.1):
    cyl(x, y, z, r, r*.7, 'gold', r*1.08)
    for i in range(6): a = 2*pi*i/6+.3; rod((x+r*cos(a), y+r*sin(a), z+r*.6), (x+r*1.2*cos(a), y+r*1.2*sin(a), z+r*1.5), r*.28, 'gold', .006); gem(x+r*1.05*cos(a), y+r*1.05*sin(a), z+r*.35, r*.2, ['#ff3b3b', '#38b6ff'][i % 2])
def hoard_wall(cx, cy, r, c, hi, lo, step=22, cap=None, t=.12, mortar=None, kind='stone'):
    """Round strongroom wall: high at the back, low at the front so the gold shows."""
    H = lambda a: lo+(hi-lo)*max(0, min(1, (.35-cos(a-pi/4))/.75))
    for i in range(step):
        a0, a1 = 2*pi*i/step, 2*pi*(i+1)/step; h = H((a0+a1)/2)
        if kind == 'log': a = (a0+a1)/2; w = pi*r/step*1.02; hh = h*R.uniform(.95, 1.06); rod((cx+(r-w)*cos(a), cy+(r-w)*sin(a), 0), (cx+(r-w)*cos(a), cy+(r-w)*sin(a), hh), w, c); rod((cx+(r-w)*cos(a), cy+(r-w)*sin(a), hh), (cx+(r-w)*cos(a), cy+(r-w)*sin(a), hh+w*1.1), w, 'end', w*.25); continue
        k = max(1, round(h/.13))
        for j in range(k): o = (j % 2)*.5*(a1-a0); arc_block(cx, cy, r+R.uniform(-.008, .012), t, a0+o+.012, a1+o-.012, j*h/k+.003, h/k-.006, c, .02)
        if cap: arc_block(cx, cy, r+.025, t+.05, a0-.002, a1+.002, h, .055, cap, .014)
    return H
def turret(cx, cy, r, h, c, roof, rh, trim, tip, kind='stone', glow='fire'):
    round_wall(cx, cy, r, 0, h, c, kind); cyl(cx, cy, h-.03, r+.035, .06, trim, n=24); cone_roof(cx, cy, h+.03, r+.1, rh, roof, 'shingle', tip, .14)
def front_rune(x, y, r, z, s, kind):
    """One rune on a round tower, facing the viewer."""
    with group() as g: rune(x, y+r, z, s, 'l', kind)
    spin(g.objs, x, y, -45)
@sprite('vault', s=1.5, up=2.3, levels=6)
def vault(l):
    C = .75
    if l == 1:
        for x, y, r in ((.75, .78, .62), (.5, .95, .4), (1.05, .6, .42)): cyl(x, y, 0, r, .022+R.uniform(0, .004), 'dirt', r-.03, n=26)
        for x, y, h in ((.32, .3, .66), (1.12, .26, .7), (.28, .92, .5), (1.2, .92, .5)): rod((x, y, 0), (x+R.uniform(-.03, .03), y, h), .038, 'drift')
        mesh([(.2, .2, .66), (1.24, .18, .71), (1.3, .72, .62), (.22, .74, .56), (.2, .2, .69), (1.24, .18, .74), (1.3, .72, .65), (.22, .74, .59)], BOX, 'hide', .01)
        rod((.22, .22, .68), (.24, .98, .5), .028, 'drift'); rod((1.18, .2, .72), (1.24, 1., .5), .028, 'drift'); box(.6, .5, .675, .26, .16, .02, 'leather', .004); box(.98, .3, .705, .16, .16, .02, '#b58a5c', .004)
        chest(.74, .88, .02, .46, .3, .22, 'drift', 'dark', deg=-20)
        for i in range(12): disc((.8+R.uniform(-.3, .36), 1.16+R.uniform(-.09, .12), .035), (R.uniform(-.2, .2), R.uniform(-.2, .2), 1), .05, .018, 'gold', 12, .005)
        crate(.28, 1.02, .02, .17, 'drift'); tuft(1.32, .5); tuft(.2, 1.3); return
    box(.05, .05, 0, 1.4, 1.4, .03, [0, 0, 'dirt', 'dirt', '#6d6258', 'snow', 'marble'][l], .015)
    if l == 2:
        hoard_wall(C, C, .62, 'wood', .62, .15, 22, kind='log'); coins(C+.02, C+.02, .03, .44, .34, 110)
        for a in (pi*.75, -pi*.25, -pi*.75): x, y = C+.57*cos(a), C+.57*sin(a); rod((x, y, 0), (x, y, .92), .05, 'log')
        cone_roof(C-.24, C-.24, .88, .5, .46, 'thatch', 'thatch', 'dark', .06); chest(1.03, 1.06, .1, .36, .24, .18, 'wood', 'iron', deg=-45); goblet(.66, 1.06, .18, .12); gem(.92, .8, .32, .05, '#ff3b3b')
        barrel(.2, 1.3, r=.08, h=.17); return
    if l == 3:
        hoard_wall(C, C, .64, 'stone', .7, .16, 20, 'wood'); coins(C, C, .03, .5, .5, 150); turret(.32, .32, .24, .98, 'stone', 'red', .5, 'dark', 'gold')
        for i, a in enumerate((2.0, 2.5, -.44, -.95)): shield(C+.66*cos(a), C+.66*sin(a), .4, .12, (cos(a), sin(a), 0), ['red', 'blue', 'blue', 'red'][i])
        chest(1.06, 1.08, .12, .38, .26, .19, 'wood', 'iron', deg=-45); goblet(.62, 1.04, .22, .13); crown(.8, .8, .5, .1); gem(1.02, .72, .32, .055, '#ff3b3b'); gem(.55, .85, .4, .05, '#38b6ff')
        for x, y in ((.22, 1.3), (1.3, .22)): torch(x, y, .03, .46)
        return
    if l == 4:
        hoard_wall(C, C, .66, 'stone2', .78, .17, 20, 'iron'); coins(C, C, .03, .54, .68, 180)
        for x, y in ((.24, 1.02), (1.02, .24)): turret(x, y, .22, 1.02, 'stone2', 'slate', .52, 'iron', 'steel')
        for i in range(7): a = -pi*.75-.62+1.24*i/6; rod((C+.62*cos(a), C+.62*sin(a), .8), (C+.68*cos(a), C+.68*sin(a), 1.02), .045, 'steel', .005)
        for s in (0, 1): # chains over the front lip
            pts = [(C+.7*cos(a), C+.7*sin(a), .2+.07*abs(cos((a-pi/4)*3))) for a in [pi/4-.7+1.4*i/14 for i in range(15)]]
        for i, p in enumerate(pts): ball(*p, .034, 'iron', 1.1, 1.1, .8, 2)
        chest(1.06, 1.08, .14, .4, .27, .2, 'dark', 'steel', deg=-45); goblet(.6, 1.02, .3, .14); crown(.8, .8, .68, .12); gem(1.05, .68, .42, .06, '#ff3b3b'); gem(.55, .8, .52, .055, '#38b6ff'); spear(.5, .62, .3, .78, 'dark', 'gold', (-.1, -.03))
        for x, y in ((.2, 1.32), (1.32, .2)): brazier(x, y, .03, .11)
        return
    if l == 5:
        hoard_wall(C, C, .66, 'stone', .86, .18, 20, 'snow'); coins(C, C, .03, .55, .84, 200)
        for x, y in ((.24, 1.02), (1.02, .24)): turret(x, y, .23, 1.14, 'stone', 'ice2', .6, 'steel', 'ice'); front_rune(x, y, .25, .46, .3, 1); [ball(x+.3*cos(a), y+.3*sin(a), 1.21, .07, 'snow', 1.2, 1.2, .55) for a in (.1, .8, 1.5, 2.3, -.7)]
        for i in range(7): a = -pi*.75-.62+1.24*i/6; rod((C+.6*cos(a), C+.6*sin(a), .84), (C+.68*cos(a), C+.68*sin(a), 1.12+.3*(1-abs(i-3)/3)), .075, 'ice', .006, 6)
        for i in range(9): a = pi/4-1+2*i/8; rod((C+.67*cos(a), C+.67*sin(a), .2), (C+.68*cos(a), C+.68*sin(a), .06), .03, 'ice', .003, 8)
        chest(1.06, 1.08, .15, .42, .28, .2, '#5b8fb8', 'steel', deg=-45); goblet(.6, 1.04, .32, .15); crown(.78, .78, .84, .13); gem(1.05, .7, .5, .065, '#ff3b3b'); gem(.6, .92, .5, .06, '#35e08a'); gem(.88, .95, .5, .055, '#b05cff')
        for x, y in ((.2, 1.32), (1.32, .2)): brazier(x, y, .03, .12, 'steel', 'rune')
        return
    hoard_wall(C, C, .68, 'marble', .8, .2, 20, 'gold'); coins(C, C, .03, .6, 1.02, 230)
    for x, y in ((.22, 1.04), (1.04, .22)): turret(x, y, .2, 1.06, 'marble', 'purple', .5, 'gold', 'gold'); front_rune(x, y, .22, .46, .28, 3)
    # the dragon: body wrapped round the mountain, neck up over the top, looking at whoever is thinking about it
    D = '#2fae7a'; B = '#f3d27a'; path = lambda t: (C+(.62-.3*t)*cos(-.35+t*7.6), C+(.62-.3*t)*sin(-.35+t*7.6), .22+.95*t)
    pts = [path(i/22) for i in range(23)]; tube(pts[:9], .02, D, .1); tube(pts[8:], .1, D, .115); tube([path(1), (C-.1, C-.08, 1.36), (C-.1, C-.1, 1.6), (C+.02, C+.02, 1.78), (C+.16, C+.16, 1.76)], .115, D, .09)
    for i in range(3, 23): p = path(i/22); rod((p[0], p[1], p[2]+.07), (p[0]*1.0, p[1], p[2]+.19), .045, 'gold', .005, 6)
    hx_, hy_, hz = C+.2, C+.2, 1.76; q = .7071
    ball(hx_, hy_, hz, .13, D, 1.1, 1.1, .95); rod((hx_, hy_, hz-.01), (hx_+.17, hy_+.17, hz-.1), .1, D, .065); rod((hx_+.02, hy_+.02, hz-.08), (hx_+.14, hy_+.14, hz-.17), .06, B, .04)
    for s in (-1, 1):
        ox, oy = s*q*.075, -s*q*.075; ball(hx_+.06+ox, hy_+.06+oy, hz+.07, .036, '#ffe14a'); ball(hx_+.088+ox, hy_+.088+oy, hz+.075, .017, 'black'); tube([(hx_-.04+ox, hy_-.04+oy, hz+.08), (hx_-.14+ox*2, hy_-.14+oy*2, hz+.18), (hx_-.17+ox*2.6, hy_-.17+oy*2.6, hz+.32)], .035, 'bone', .006); ball(hx_+.16+ox*.5, hy_+.16+oy*.5, hz-.045, .02, 'black')
        # wings, half open either side
        b = (C-.12+ox*1.2, C-.12+oy*1.2, 1.42); W = [(b[0]+s*q*a-.04-u*.0, b[1]-s*q*a-.04, b[2]+v) for a, v, u in ((0, 0, 0), (.2, .42, 0), (.62, .5, 0), (.6, .16, 0), (.42, .16, 0), (.38, -.08, 0), (.2, -.02, 0), (.12, -.2, 0))]
        n = len(W); mesh(W+[(p[0]+.03, p[1]+.03, p[2]) for p in W], [tuple(range(n)), tuple(range(n, 2*n))]+[(i, (i+1) % n, n+(i+1) % n, n+i) for i in range(n)], '#f08a3c', .006)
        for k in (2, 3, 5): rod(tuple(Vector(W[1])+Vector((.03, .03, 0))), tuple(Vector(W[k])+Vector((.03, .03, 0))), .022, D, .012)
        rod(b, tuple(Vector(W[1])+Vector((.03, .03, 0))), .035, D, .025)
    chest(1.08, 1.1, .16, .42, .28, .2, 'purple', 'gold', deg=-45); goblet(.62, 1.1, .3, .15); gem(1.1, .74, .48, .07, '#ff3b3b'); gem(.74, 1.02, .6, .06, '#38b6ff')
    for x, y in ((.18, 1.34), (1.34, .18)): brazier(x, y, .03, .13, 'gold', 'fire')

# ---------- Huts ----------
def chimney(x, y, z, h, c='stone', w=.13): box(x-w/2, y-w/2, z, w, w, h, c, .018); box(x-w/2-.02, y-w/2-.02, z+h-.05, w+.04, w+.04, .05, 'stone2' if c != 'marble' else 'gold', .012); cyl(x, y, z+h-.005, w*.28, .012, 'black')
def flowers(x, y, w, z, face='l', n=4, cs=('#ff5d6c', '#ffd23e', '#ffffff')):
    """Window box or a little patch."""
    if face == 'l': box(x-w/2, y, z-.06, w, .07, .06, 'wood', .01)
    else: box(x, y-w/2, z-.06, .07, w, .06, 'wood', .01)
    for i in range(n): u = (i+.5)/n*w-w/2; p = (x+u, y+.04, z+.015) if face == 'l' else (x+.04, y+u, z+.015); ball(*p, .034, 'leaf'); ball(p[0]+.012, p[1]+.012, p[2]+.028, .024, cs[i % len(cs)])
def snowline(pts, r=.07):
    for p in pts: ball(p[0]+R.uniform(-.01, .01), p[1]+R.uniform(-.01, .01), p[2], r*R.uniform(.85, 1.15), 'snow', 1.35, 1.35, .6)
def path_stones(l, pts):
    c = [0, 'drift', 'end', 'stone', 'stone2', 'stone', 'gold'][l]
    for x, y in pts: cyl(x, y, .015, .06, .028, c, .05, n=9)
def hut_walls(l, x, y, w, d, h):
    """Walls in the level's language on their footing; returns the height the roof sits at."""
    L = LV[l]
    if l == 1:
        box(x+.03, y+.03, .02, w-.06, d-.06, h, 'leather', .02)
        for u, k in [(x+w*i/7, w/7) for i in range(8)]: rod((u, y+d, .0), (u+R.uniform(-.02, .02), y+d, h+R.uniform(-.02, .05)), .034, 'drift')
        for u in [y+d*i/7 for i in range(8)]: rod((x+w, u, .0), (x+w, u+R.uniform(-.02, .02), h+R.uniform(-.02, .05)), .034, 'drift')
        for z in (.12, h-.08): rod((x-.03, y+d+.035, z), (x+w+.03, y+d+.035, z+.02), .018, 'rope'); rod((x+w+.035, y-.03, z), (x+w+.035, y+d+.03, z+.02), .018, 'rope')
        return h
    if l == 2: wall_logs(x, y, .03, w, d, h, 'log', .05); return h+.03
    f = .12; base = {3: 'stone', 4: 'stone2', 5: 'stone', 6: 'marble'}[l]; wall_stone(x-.03, y-.03, .02, w+.06, d+.06, f, base, .12, .17, 'stone2' if l != 6 else 'gold2')
    if l == 5: wall_stone(x, y, f, w, d, h-f+.02, 'stone', .11, .18, 'slate')
    elif l == 6: box(x+.01, y+.01, f, w-.02, d-.02, h-f+.02, 'marble', .012); [box(px-.035, py-.035, f, .07, .07, h-f+.02, 'gold', .012) for px, py in ((x+w-.02, y+d-.02), (x+.02, y+d-.02), (x+w-.02, y+.02))]
    else: wall_planks(x, y, f, w, d, h-f+.02, L['wall'], .1, trim='wood' if l == 3 else 'iron')
    if l == 4: box(x-.02, y+d+.005, h-.07, w+.05, .03, .045, 'iron', .006); box(x+w+.005, y-.02, h-.07, .03, d+.05, .045, 'iron', .006)
    if l == 6: box(x-.03, y-.03, h-.03, w+.06, d+.06, .05, 'gold', .012)
    return h+.02
ROOF = [None, ('hide', 'plain', 'drift'), ('thatch', 'thatch', 'dark'), ('red', 'shingle', 'wood'), ('slate', 'shingle', 'iron'), ('ice2', 'shingle', 'steel'), ('purple', 'shingle', 'gold')]
GW = [0, 'leather', 'wood', 'plank', 'dark', 'stone', 'marble']; BC = [0, 'drift', 'end', 'end', 'iron', 'steel', 'gold']
def hut_roof(l, x, y, w, d, z, h, axis, over=.09, cross=.1):
    c, st, rd = ROOF[l]; r = gable(x, y, z, w, d, h, c, over, axis, .05, st, rd, GW[l], .06 if l > 2 else 0); barge(x, y, z, w, d, h, BC[l], over, axis, cross, .028)
    if l == 5: # snow lies on the ridge and the eaves
        X = axis == 'x'; L, S = (w, d) if X else (d, w); P = lambda a, s, zz: (x+a, y+s, zz) if X else (x+s, y+a, zz)
        snowline([P(-.06+(L+.12)*i/6, S/2, z+h+.06) for i in range(7)], .07); snowline([P(-.04+(L+.08)*i/5, S+over*.55, z-over*.45*h/(S/2)+.06) for i in range(6)], .06); icicles(P(-.05, S+over, z-over*h/(S/2)*.9), P(L+.05, S+over, z-over*h/(S/2)*.9), 7, .11)
    return r
FR = [0, 'drift', 'end', 'end', 'iron', 'steel', 'gold']; DC = [0, 'leather', 'plank', 'blue', 'red2', 'slate', 'purple']; GL = [0, '#ffb84a', '#ffc45a', '#ffc45a', '#ffc45a', 'rune', '#ffd76a']
def hut_pad(l):
    if l == 1: cyl(.5, .52, 0, .46, .022, 'dirt', .43, n=24); cyl(.68, .72, 0, .3, .026, 'dirt', .27, n=20); return
    box(.05, .05, 0, .9, .9, .03, [0, 0, 'dirt', 'dirt', '#6d6258', 'snow', 'marble'][l], .02)
@sprite('flats', s=1, up=1.95, levels=6, variants=3)
def flats(l, v):
    hut_pad(l); rf = ROOF[l]
    if v == 0:   # the longhouse cottage: ridge along x, wide and friendly, chimney
        x, y, w, d = .12, .16, .72, .56; h = [0, .26, .32, .36, .4, .42, .44][l]; z = hut_walls(l, x, y, w, d, h); rh = [0, .32, .4, .46, .52, .56, .6][l]
        hut_roof(l, x, y, w, d, z, rh, 'x'); fy = y+d+(.03 if l > 1 else .03)
        door(x+w*.3, fy+.01, .03, .19, min(.3, h-.02), 'l', DC[l], FR[l], 'dark' if l < 3 else ['iron', 'steel', 'steel', 'gold'][l-3])
        if l > 1: window(x+w*.74, fy, .19, .15, .12, 'l', FR[l], GL[l]); window(x+w+.02, y+d/2, z+rh*.22, .13, .14, 'r', FR[l], GL[l])
        if l > 1: chimney(x+w*.24, y+d*.24, z+.1, rh+.1, ['', '', 'rock', 'stone', 'stone2', 'stone', 'marble'][l])
        else: rod((.2, .2, .4), (.2, .2, .78), .03, 'drift')
        if l == 2: flowers(x+w*.74, fy+.045, .2, .17)
        if l >= 3: flowers(x+w*.74, fy+.045, .2, .17, cs=('#ff5d6c', '#ffd23e', '#ffffff') if l < 5 else ('ice', 'snow', 'ice') if l == 5 else ('#ff7ad0', '#ffd23e', '#ffffff'))
        if l >= 4: # a dormer looks out over the front slope
            dx = x+w*.62; dz = z+rh*.28; box(dx-.1, y+d-.2, dz, .2, .18, .15, GW[l], .012); window(dx, y+d-.015, dz+.03, .1, .09, 'l', FR[l], GL[l]); gable(dx-.1, y+d-.24, dz+.15, .2, .22, .15, rf[0], .04, 'y', .035, 'shingle', rf[2], GW[l])
        if l >= 6: dragon(x+w+.06, y+d/2, z+rh-.02, .3, 'gold', (1, 0), 'rune', 'purple'); rune(x+w+.0, y+d*.2, .2, .15, 'r', 1); rune(x+w+.0, y+d*.86, .2, .15, 'r', 2)
        if l == 3: shield(x+w+.03, y+d/2+.18, .3, .09, (1, 0, 0)); shield(x+w+.03, y+d/2-.16, .3, .09, (1, 0, 0), 'blue')
        if l == 4: shield(x+w+.04, y+d/2+.0, .24, .12, (1, 0, 0), 'blue', 'steel')
        if l == 5: rune(x+w+.03, y+d/2, .16, .2, 'r', 1)
        barrel(.93, .84, .02, .065, .15, ['', 'drift', 'wood', 'wood', 'dark', 'steel', 'purple'][l], 'iron' if l < 6 else 'gold'); path_stones(l, ((.33, .84), (.36, .94)))
    elif v == 1: # the tall narrow house: ridge along y, door in the gable end; gains an upper floor at 3
        x, y, w, d = .2, .14, .56, .62; h = [0, .3, .42, .4, .44, .48, .5][l]; z = hut_walls(l, x, y, w, d, h); rh = [0, .5, .56, .54, .6, .62, .66][l]
        if l >= 3: # jettied upper floor
            o = .05; uh = [0, 0, 0, .26, .3, .32, .34][l]; box(x-o-.02, y-.02, z-.02, w+2*o+.04, d+o+.04, .05, FR[l], .012); u0 = z+.03
            if l == 5: wall_stone(x-o, y, u0, w+2*o, d+o, uh, 'stone', .11, .18, 'slate')
            elif l == 6: box(x-o, y, u0, w+2*o, d+o, uh, 'marble', .012)
            else: wall_planks(x-o, y, u0, w+2*o, d+o, uh, 'cream' if l == 3 else 'plank', .11, trim='dark' if l == 3 else 'iron')
            zz = u0+uh; hut_roof(l, x-o, y, w+2*o, d+o, zz, rh, 'y'); fy = y+d+o+.02
            for k in (.27, .73): window(x-o+(w+2*o)*k, fy, u0+.07, .14, .14, 'l', FR[l], GL[l])
            window(x+w+o+.02, y+d*.52, u0+.07, .16, .14, 'r', FR[l], GL[l]); flowers(x+w+o+.06, y+d*.52, .2, u0+.05, 'r', cs=('#ffd23e', '#ff5d6c') if l < 5 else ('snow', 'ice') if l == 5 else ('#ffd23e', '#ff7ad0'))
            if l != 3: disc((x+w/2, fy+.02, zz+rh*.34), (0, 1, 0), .085, .04, FR[l]); disc((x+w/2, fy+.035, zz+rh*.34), (0, 1, 0), .06, .04, mat(GL[l], emit=1.6))
            else: shield(x+w/2, fy+.02, zz+rh*.34, .1, (0, 1, 0), 'red')
            if l >= 5: dragon(x+w/2, fy+.03, zz+rh-.02, .3, 'steel' if l == 5 else 'gold', (0, 1), 'rune', 'ice2' if l == 5 else 'purple')
            chimney(x+w-.02, y+.16, zz+.05, rh*.85, ['', '', '', 'stone', 'stone2', 'stone', 'marble'][l], .12)
        else:
            hut_roof(l, x, y, w, d, z, rh, 'y')
            if l == 2: window(x+w+.05, y+d*.52, .2, .15, .13, 'r', FR[l], GL[l]); disc((x+w/2, y+d+.03, z+.2), (0, 1, 0), .07, .03, 'end'); disc((x+w/2, y+d+.04, z+.2), (0, 1, 0), .048, .035, mat(GL[l], emit=1.6))
        door(x+w/2, y+d+.045, .03, .2, .3 if l > 1 else .27, 'l', DC[l] if l != 3 else 'green', FR[l], 'dark' if l < 3 else 'gold' if l == 6 else 'steel')
        if l == 1: ball(.85, .74, .08, .09, 'leather', 1, 1, 1.2)
        for i in range(2 if l < 3 else 3): rod((.86, .2+.0*i, .07+.09*i), (.86, .5, .07+.09*i), .045, 'log' if l < 5 else 'end'); disc((.86, .505, .07+.09*i), (0, 1, 0), .038, .01, 'end')
        if l >= 4: torch(.17, .9, .03, .34, FR[l], 'fire' if l != 5 else 'rune')
        path_stones(l, ((.48, .88), (.5, .96)))
    else:        # the round hut under a big hat of a roof
        cx, cy = .46, .46; r = [0, .33, .33, .33, .34, .34, .34][l]; h = [0, .26, .32, .38, .46, .52, .56][l]
        if l == 1:
            # a hide tepee with poles poking out of the top
            cone_roof(cx, cy, .0, .4, .74, 'hide', 'cloth', None, .03, '#b58a5c', n=9)
            for i in range(6): a = 2*pi*i/6+.3; rod((cx+.08*cos(a), cy+.08*sin(a), .62), (cx-.12*cos(a), cy-.12*sin(a), .95), .022, 'drift')
            mesh([(cx+.36*cos(a), cy+.36*sin(a), .02) for a in (.45, 1.12)]+[(cx+.14, cy+.14, .5)]+[(cx+.4*cos(a), cy+.4*sin(a), .02) for a in (.45, 1.12)]+[(cx+.17, cy+.17, .52)], [(0, 1, 2), (3, 4, 5), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)], mat('#3a211a', var=0), 0)
            for a in (.4, 1.17): rod((cx+.42*cos(a), cy+.42*sin(a), .02), (cx+.17, cy+.17, .54), .024, 'drift')
            for a, z in ((2., .28), (-.35, .3)): rr = .4*(1-z/.74)+.02; disc((cx+rr*cos(a), cy+rr*sin(a), z), (cos(a), sin(a), .5), .075, .02, 'leather', 8)
            fire_ring(.82, .82, .075, s=.12, n=6); return
        k = {2: 'log', 3: 'plank', 4: 'plank', 5: 'stone', 6: 'stone'}[l]; f = .1 if l > 2 else 0
        if f: round_wall(cx, cy, r+.03, .02, f, {3: 'stone', 4: 'stone2', 5: 'stone', 6: 'gold'}[l], 'stone')
        round_wall(cx, cy, r, .02+f, h-f, LV[l]['wall'] if l > 2 else 'log', k)
        if l == 4: [arc_block(cx, cy, r+.03, .04, 2*pi*i/24, 2*pi*(i+1)/24+.002, h-.08, .045, 'iron', .004) for i in range(24)]
        # door and windows sit on a little porch block facing left, window facing right
        door(cx, cy+r+.02, .03, .19, .28, 'l', DC[l] if l != 3 else 'red', FR[l], 'steel' if l != 6 else 'gold'); 
        window(cx+r+.005, cy, .17+f*.3, .14, .13, 'r', FR[l], GL[l]); rh = [0, 0, .6, .58, .5, .54, .56][l]; cone_roof(cx, cy, h, r+.15, rh, rf[0], rf[1], rf[2] if l < 4 else None, .1, r1=0 if l < 4 else .17)
        if l < 4: chimney(cx-.05, cy-.24, h+.15, .42, 'rock' if l == 2 else 'stone', .11)
        else: # a lantern storey pokes through, with its own little hat
            z1 = h+rh-.08; round_wall(cx, cy, .2, z1, .24, {4: 'plank', 5: 'stone', 6: 'marble'}[l], 'plank' if l == 4 else 'stone'); window(cx, cy+.2, z1+.08, .11, .11, 'l', FR[l], GL[l]); window(cx+.2, cy, z1+.08, .11, .11, 'r', FR[l], GL[l]); cone_roof(cx, cy, z1+.24, .3, [0, 0, 0, 0, .34, .4, .48][l], rf[0], 'shingle', rf[2], .12)
            if l == 5: snowline([(cx+.49*cos(a), cy+.49*sin(a), h+.05) for a in (-.6, .0, .5, 1.05, 1.6, 2.2)], .07); snowline([(cx+.29*cos(a), cy+.29*sin(a), z1+.29) for a in (0, .8, 1.6)], .05); [rod((cx+.49*cos(a), cy+.49*sin(a), h+.02), (cx+.49*cos(a), cy+.49*sin(a), h-.09), .02, 'ice', .002, 8) for a in (-.3, .2, .75, 1.3, 1.9)]
            if l == 6: [ball(cx+.49*cos(a), cy+.49*sin(a), h+.02, .035, 'gold') for a in [2*pi*i/14 for i in range(14)]]; rune(cx-.2, cy+r-.03, .2, .15, 'l', 2)
        crate(.78, .76, .03, .13, 'plank' if l < 5 else 'ice2' if l == 5 else 'gold'); path_stones(l, ((.46, .9), (.44, .97)))
        if l == 2: ball(.16, .84, .06, .08, 'leaf'); ball(.2, .82, .13, .03, '#ffd23e'); ball(.13, .87, .13, .03, '#ff5d6c')
if __name__ == '__main__': main()
