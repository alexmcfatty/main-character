"""Decor: trees, torches, statues and the big show pieces. One level each."""
from vk import *
from m_town import *
from m_town import arc_block, round_wall, cone_roof, fire_ring, log_seat, spear, gem, pi, cos, sin, BOX
SPRITES.clear()                       # only the pictures below belong to this file

def leaves(cx, cy, cz, blobs, cols, clump=16, k=.36):
    """Chunky leafy crown: big balls with smaller, lighter tufts on the sunny side."""
    for x, y, z, r in blobs:
        ball(cx+x, cy+y, cz+z, r, cols[0], 1, 1, .9)
        for _ in range(clump):
            a = R.uniform(-pi*.4, pi*.95); e = R.uniform(-.25, 1.35); q = r*.9; p = (cx+x+q*cos(a)*cos(e), cy+y+q*sin(a)*cos(e), cz+z+q*sin(e)*.92); ball(*p, r*k*R.uniform(.75, 1.1), cols[min(len(cols)-1, 1+int((sin(e)+.3)*1.1*(len(cols)-1)*R.uniform(.5, 1)))], 1, 1, .8, 2)
@sprite('tree', s=.5, up=1.55, levels=1, variants=3, side=.45)
def tree(l, v):
    c = .25
    if v == 0:
        cyl(c, c, 0, .07, .3, 'dark', .055); G1 = ['#26683f', '#2f7a4a', '#3a8d53', '#47a060']
        for j in range(4):
            z = .2+.26*j; r = .36-.075*j; h = .42-.03*j; n = 11-j; cyl(c, c, z, r*.86, h, G1[0], .03)
            for i in range(n):
                a = 2*pi*(i+.5*(j % 2))/n; p = lambda q, zz: (c+q*cos(a), c+q*sin(a), z+zz); rod(p(r*.12, h*.9), p(r*1.02, -.02), .02, G1[1+(i+j) % 3], r*.3); ball(*p(r*1.0, .015), r*.29, G1[1+(i+j) % 3], 1, 1, .7, 2)
                if (i*3+j) % 4 != 1: ball(*p(r*.96, .055), r*.25, 'snow', 1, 1, .55, 2)
        rod((c, c, 1.24), (c, c, 1.46), .085, 'snow', .008); ball(c, c, 1.26, .085, 'snow')
    elif v == 1:
        tube([(c, c, 0), (c+.02, c-.01, .35), (c-.02, c+.01, .7), (c, c, 1.0)], .055, '#f4f1ea', .035)
        rod((c+.01, c, .5), (c+.16, c-.1, .78), .028, '#f4f1ea'); rod((c, c, .58), (c-.13, c+.13, .84), .028, '#f4f1ea')
        for z, d in ((.12, 1), (.24, -1), (.36, 1), (.5, -1), (.6, 1)): a = pi/4+d*.5; ball(c+.045*cos(a), c+.045*sin(a), z, .032, 'black', 1, 1, .4)
        leaves(c, c, .92, ((0, 0, .16, .2), (.17, -.12, -.04, .16), (-.13, .16, -.02, .17), (.05, .08, -.02, .17), (0, 0, .34, .13)), ['#7fae2e', '#96c23a', '#b2d648', '#cfe765'], 13)
    else:
        tube([(c, c, 0), (c+.01, c, .22), (c-.01, c, .5)], .105, '#7a4a2a', .075); [rod((c, c, .1), (c+.17*cos(a), c+.17*sin(a), .0), .05, '#7a4a2a', .03) for a in (.1, 1.4, 2.7, -1.2)]
        rod((c, c, .36), (c+.2, c-.16, .62), .045, '#7a4a2a'); rod((c, c, .36), (c-.17, c+.2, .62), .045, '#7a4a2a')
        leaves(c, c, .72, ((0, 0, .18, .28), (.24, -.2, .0, .2), (-.2, .24, .0, .2), (.12, .12, -.02, .21), (-.12, -.12, .2, .2)), ['#c4551c', '#dc6f22', '#f08c2a', '#ffb03c'], 17)
        for x, y in ((.45, .4), (.12, .5), (.5, .18), (.36, .52)): ball(x, y, .012, .03, '#f08c2a', 1.2, 1, .35, 2)
@sprite('lamp', s=.5, up=1.2, levels=1)
def lamp(l):
    c = .25
    for i in range(6): a = 2*pi*i/6; ball(c+.1*cos(a), c+.1*sin(a), .03, .06, 'rock', 1, 1, .8, 2)
    rod((c, c, 0), (c, c, .78), .05, 'wood', .042); [cyl(c, c, z, .06, .045, 'iron') for z in (.2, .5)]
    for i in range(4): a = pi/2*i+pi/4; rod((c+.045*cos(a), c+.045*sin(a), .7), (c+.125*cos(a), c+.125*sin(a), .9), .024, 'iron')
    cyl(c, c, .76, .06, .12, 'iron', .12); cyl(c, c, .87, .135, .035, 'gold'); flame(c, c, .88, .17)
    shield(c+.05, c+.05, .4, .1, (1, 1, 0))
@sprite('bench', s=.5, up=.5, levels=1)
def bench(l):
    for x in (.1, .4): cyl(x, .27, 0, .06, .13, 'dark')
    rod((-.0, .27, .17), (.5, .27, .17), .075, 'log'); box(.02, .2, .19, .46, .16, .045, 'end', .016); [disc((x, .27, .17), (d, 0, 0), .062, .012, 'end') for x, d in ((.503, 1), (-.003, -1))]
    for x in (.08, .42): rod((x, .2, .15), (x, .13, .44), .032, 'dark')
    rod((.0, .14, .42), (.5, .14, .42), .055, 'log'); disc((.503, .14, .42), (1, 0, 0), .045, .012, 'end'); box(.27, .185, .225, .16, .19, .035, 'red', .014); box(.27, .365, .15, .16, .02, .1, 'red', .008)
    pass
def raven(x, y, z, s, c='black', face=(1, 1), up=False):
    """Little raven, s = body length."""
    n = math.hypot(*face); dx, dy = face[0]/n, face[1]/n; F = lambda f, q, u: (x+s*(f*dx-q*dy), y+s*(f*dy+q*dx), z+s*u)
    rod(F(-.35, 0, .25), F(.2, 0, .5), .24*s, c, .22*s); ball(*F(-.32, 0, .27), .22*s, c); ball(*F(.28, 0, .72), .21*s, c); rod(F(.4, 0, .73), F(.72, 0, .64), .09*s, 'gold2', .01*s); rod(F(-.4, 0, .27), F(-.95, 0, .12), .15*s, c, .1*s)
    for q in (-.1, .1): ball(*F(.42, q*1.1, .8), .05*s, '#ffffff'); rod(F(-.02, q, .3), F(.02, q, 0), .035*s, 'gold2')
    for q in (-1, 1): rod(F(.12, q*.2, .52), F(-.6, q*.24, .22), .13*s, '#3c4260', .05*s) if not up else mesh([F(.2, q*.12, .5), F(-.3, q*.12, .45), F(-.55, q*1.1, 1.15), F(.0, q*1.0, 1.25), F(.2, q*.12, .56), F(-.3, q*.12, .51), F(-.55, q*1.1, 1.2), F(.0, q*1.0, 1.3)], BOX, '#3c4260', .01)
@sprite('flag', s=.5, up=1.7, levels=1)
def flag(l):
    c = .25; [ball(c+.1*cos(a), c+.1*sin(a), .035, .07, 'rock', 1, 1, .8, 2) for a in (0, 1.2, 2.5, 3.8, 5)]
    rod((c, c, 0), (c, c, 1.36), .036, 'wood'); rod((c-.28, c+.0, 1.24), (c+.28, c+.0, 1.24), .028, 'wood'); [ball(c+q, c, 1.24, .042, 'gold') for q in (-.29, .29)]
    y = c+.035; top = 1.22; w = .25; n = 9; P = lambda u, v: (c+u, y+.03*sin(u*9+v*6)*v, top-v)
    def cloth(a0, a1, b, col, o): # strips, with a ragged pointed bottom
        for i in range(n): u0, u1 = a0+(a1-a0)*i/n, a0+(a1-a0)*(i+1)/n; L = lambda u: b+.12*(1-abs(u)/w); p = [P(u0, 0), P(u1, 0), P(u1, L(u1)), P(u0, L(u0))]; mesh([(q[0], q[1]+o, q[2]) for q in p]+[(q[0], q[1]+o+.02, q[2]) for q in p], BOX, col, 0)
    cloth(-w, w, .62, 'gold', 0); cloth(-w+.03, w-.03, .58, 'red', .008)
    # the raven, wings up, cut from black cloth
    Q = lambda u, v, o=.045: (c+u, y+o, top-v)
    ball(*Q(0, .33), .085, 'black', .85, .4, 1.25); ball(*Q(.005, .2, .05), .058, 'black', 1, .6, 1); rod(Q(.04, .2, .06), Q(.125, .225, .06), .026, 'gold', .004); ball(*Q(.02, .19, .085), .014, '#ffffff')
    for s in (-1, 1):
        for k, (u, v, b) in enumerate(((.205, .13, .034), (.215, .23, .032), (.19, .325, .028), (.14, .39, .024))): rod(Q(s*.05, .27+.03*k), Q(s*u, v), .038, 'black', b*.55)
        rod(Q(s*.03, .42), Q(s*.035, .5), .016, 'gold', .01)
    for u in (-.05, 0, .05): rod(Q(u*.4, .4, .04), Q(u, .54, .04), .035, 'black', .02)
    raven(c, c, 1.38, .2)
@sprite('gargoyle', s=.5, up=1.35, levels=1)
def gargoyle(l):
    c = .25; box(.06, .06, 0, .38, .38, .1, 'stone', .025); box(.1, .1, .1, .3, .3, .1, 'stone2', .02); box(.15, .15, .2, .2, .2, .36, 'wood', .02); [box(.135, .135, z, .23, .23, .045, 'gold', .012) for z in (.21, .5)]
    rune(.25, .355, .28, .2, 'l', 1); rune(.355, .25, .28, .2, 'r', 0); dragon(c-.05, c-.02, .52, .72, '#c8763a', (1, -.12), 'rune', 'red')
@sprite('statue', s=1, up=2., levels=1)
def statue(l):
    c = .5; S = '#b9bec7'; S2 = '#979da9'; q = .7071
    box(.1, .1, 0, .8, .8, .1, 'stone2', .03); box(.17, .17, .1, .66, .66, .1, 'stone', .025); box(.24, .24, .2, .52, .52, .2, '#5d6675', .025); box(.21, .21, .38, .58, .58, .05, 'gold', .015); [rune(x, .755, .235, .12, 'l', k) for x, k in ((.36, 1), (.5, 3), (.64, 0))]; [rune(.755, x, .235, .12, 'r', k) for x, k in ((.64, 2), (.5, 1), (.36, 4))]
    z = .43; F = lambda f, s, u: (c+q*f-q*s, c+q*f+q*s, z+u)   # f towards the viewer, s to the viewer's left
    cyl(c, c, z, .24, .62, S2, .17); cyl(c-.02, c-.02, z, .27, .74, '#7f8aa6', .16)                      # robe, cloak
    for s in (-.09, .09): rod(F(.17, s, .02), F(.12, s*.8, .55), .075, S, .06); ball(*F(.22, s, .035), .07, S2, 1.2, 1.2, .7)
    ball(*F(0, 0, .72), .2, S, 1, 1, .75); [ball(*F(-.01, s*.2, .76), .1, 'hide', 1, 1, .8) for s in (-1, 1)]; ball(*F(-.09, 0, .8), .17, 'hide', 1.1, 1.1, .6)
    cyl(c+.06, c+.06, z+.44, .185, .06, 'gold', .18); ball(*F(.25, 0, .47), .05, 'gold2')
    ball(*F(.03, 0, .95), .125, S); [rod(F(.1, s, .92), F(.2, s*.35, .6), .055, '#eef1f5', .015) for s in (-.07, -.025, .025, .07)]; rod(F(.13, 0, .97), F(.175, 0, .93), .025, S)   # head, beard, nose
    ball(*F(.135, -.052, .985), .026, mat('rune', emit=2.5)); ball(*F(.12, .055, .985), .038, 'black', 1, 1, .8); rod(F(.1, .12, 1.03), F(.13, -.05, 1.06), .014, 'black')   # one bright eye, one patch
    cyl(*F(.03, 0, 1.03), .15, .05, 'gold', .145); ball(*F(.03, 0, 1.07), .13, S2, 1, 1, .95); rod(F(.15, 0, 1.03), F(.05, 0, 1.24), .03, 'gold')
    for s in (-1, 1): # wings on the helmet
        for i in range(3): rod(F(0, s*.13, 1.07), F(-.07-.02*i, s*(.21+.035*i), 1.32-.075*i), .036, 'gold', .012)
    rod(F(.02, .2, .74), F(.2, .32, .56), .06, S); ball(*F(.21, .33, .57), .06, S); rod(F(.21, .33, -.0), F(.21, .33, 1.28), .026, 'wood'); rod(F(.21, .33, 1.26), F(.21, .33, 1.33), .035, 'gold', .075); rod(F(.21, .33, 1.33), F(.21, .33, 1.54), .075, 'gold', .005)
    rod(F(.02, -.2, .74), F(.14, -.28, .52), .06, S); rod(F(.14, -.28, .52), F(.24, -.16, .5), .05, S)
    raven(*F(.0, -.23, .83), .24, face=(1.4, .8)); raven(*F(.0, .22, .83), .24, face=(.8, 1.4))
@sprite('fountain', s=1, up=1.2, levels=1)
def fountain(l):
    c = .5; 
    for x, y, r in ((.5, .5, .47),): cyl(x, y, 0, r, .03, '#5fa03a', r-.03, n=30)
    for i in range(15): a = 2*pi*i/15; arc_block(c, c, .43+R.uniform(-.01, .015), .1, a+.02, a+2*pi/15-.02, 0, .15+R.uniform(-.015, .02), ['stone', 'rock', '#b7bbc2'][i % 3], .03)
    cyl(c, c, .02, .35, .085, mat('#3fc4ee', .12, emit=.25), n=30)
    # a mossy boulder at the back that the spring comes out of
    ball(.33, .33, .22, .2, 'rock', 1.1, 1.1, 1.3, 2); ball(.2, .42, .15, .15, 'stone', 1, 1, 1.1, 2); ball(.43, .19, .15, .15, 'stone', 1, 1, 1.1, 2); ball(.3, .3, .46, .17, 'turf', 1.15, 1.15, .5); ball(.2, .4, .28, .1, 'turf2', 1.2, 1.2, .5); ball(.44, .18, .28, .1, 'turf2', 1.2, 1.2, .5)
    tube([(.4, .4, .43), (.5, .5, .4), (.54, .54, .25), (.55, .55, .1)], .07, mat('#8fe6ff', .1, emit=.55), .1); ball(.56, .56, .105, .12, mat('#e6fbff', .2, emit=.4), 1, 1, .25)
    # little world-tree sapling with golden leaves
    tube([(.3, .3, .45), (.27, .3, .65), (.3, .28, .85)], .035, 'wood', .022); [ball(.3+x, .28+y, .9+z, r, ['#ffcf3a', '#ffe27a', '#f0b020'][i % 3], 1, 1, .85, 2) for i, (x, y, z, r) in enumerate(((0, 0, .06, .13), (.1, -.08, -.02, .1), (-.08, .1, -.02, .1), (.05, .05, -.03, .09), (.02, 0, .15, .08), (.12, .0, .06, .07), (0, .12, .06, .07)))]
    for x, y, k, f in ((.2, .83, 1, 'l'), (.83, .2, 0, 'r')): box(x-.1, y-.1, 0, .2, .2, .42, '#6b7382', .04, .02); rune(x-.01, y+.085, .17, .17, f, k) if f == 'l' else rune(x+.085, y-.01, .17, .17, f, k)
    for x, y, col in ((.88, .62, '#ff6f91'), (.7, .9, '#ffd23e'), (.92, .74, '#ffffff'), (.56, .95, '#ff6f91')): ball(x, y, .04, .045, 'leaf', 1, 1, .8, 2); ball(x+.01, y+.01, .085, .028, col, 1, 1, .8, 2)
@sprite('truck', s=1, up=1.2, levels=1)
def truck(l):
    c = .5; cyl(c, c, 0, .46, .026, 'dirt', .43, n=28)
    for i in range(12): a = 2*pi*i/12; ball(c+.27*cos(a), c+.27*sin(a), .05, .06, ['rock', 'stone'][i % 2], 1, 1, .85, 2)
    cyl(c, c, .02, .23, .03, 'black'); [rod((c+.18*cos(a), c+.18*sin(a), .06), (c-.12*cos(a), c-.12*sin(a), .09), .032, 'log') for a in (.2, 1.2, 2.3, 3.6, 4.9)]
    for x, y in ((.42, .56), (.56, .44), (.52, .54)): flame(x, y, .05, .14)
    # forked posts, spit along the screen's width, a whole golden-brown boar on it
    A, Bb = (.12, .88), (.88, .12); d = Vector((.7071, -.7071, 0)); e = Vector((.7071, .7071, 0)); M = Vector((c, c, .56))
    for p in (A, Bb): rod((p[0], p[1], 0), (p[0], p[1], .54), .04, 'wood'); [rod((p[0], p[1], .5), tuple(Vector((p[0], p[1], .68))+e*s*.09), .03, 'wood') for s in (-1, 1)]
    rod(tuple(M-d*.68), tuple(M+d*.64), .026, 'iron'); tube([tuple(M-d*.64), tuple(M-d*.7+Vector((0, 0, -.12))), tuple(M-d*.8+Vector((0, 0, -.13)))], .026, 'iron')
    m = mat('#b4571f', .28, edge=.6); o = tube([tuple(M-d*.3), tuple(M-d*.2), tuple(M+d*.02), tuple(M+d*.2), tuple(M+d*.28)], .13, m, .16); ball(*(M-d*.27), .135, m); ball(*(M+d*.25), .165, m)
    rod(tuple(M+d*.28), tuple(M+d*.46+Vector((0, 0, -.01))), .115, m, .075); disc(tuple(M+d*.47+Vector((0, 0, -.01))), tuple(d), .07, .03, '#d9824a')
    for s in (-1, 1):
        ball(*(M+d*.33+e*s*.08+Vector((0, 0, .12))), .05, m, 1, 1, 1.2); rod(tuple(M+d*.42+e*s*.06+Vector((0, 0, -.04))), tuple(M+d*.46+e*s*.1+Vector((0, 0, .06))), .022, 'bone', .005)
        for a in (-.2, .16): rod(tuple(M+d*a+e*s*.08+Vector((0, 0, -.08))), tuple(M+d*(a+.07)+e*s*.1+Vector((0, 0, -.21))), .05, m, .03); ball(*(M+d*(a+.075)+e*s*.1+Vector((0, 0, -.22))), .032, 'bone')
    ball(*(M+d*.48+e*.05+Vector((0, 0, -.02))), .055, '#e23a2e'); 
    for a in (-.16, -.02, .12): tube([tuple(M+d*a+e*.17*cos(t)+Vector((0, 0, .165*sin(t)))) for t in (-.3, .3, .9, 1.5, 2.1)], .013, '#ffb04a')
    barrel(.86, .52, .02, .075, .17); [disc((.5+.1*i, .92, .05), (.1, .1, 1), .055, .015, 'plank') for i in range(2)]; ball(.5, .92, .075, .03, '#b4571f')
@sprite('board', s=1, up=1.6, levels=1)
def board(l):
    cyl(.5, .5, 0, .46, .03, '#5fa03a', .42, n=26); q = .7071
    # the stone leans a touch and faces straight at you
    with group() as g:
        O = [(-.3, 0), (.3, 0), (.33, .45), (.29, .9), (.14, 1.2), (-.05, 1.27), (-.24, 1.08), (-.32, .6)]; poly([(.5+u, .42, v) for u, v in O], .2, '#8f97a5', .05, 'y')
        # a carved serpent band all the way round with runes inside it
        band = [(-.2, .14), (-.235, .4), (-.235, .7), (-.17, .98), (-.03, 1.13), (.11, 1.06), (.21, .85), (.235, .55), (.21, .25), (.08, .16)]; tube([(.5+u, .63, v) for u, v in band], .036, '#d8402c', .03); ball(.5+.06, .64, .155, .06, '#d8402c', 1.4, .7, .9); ball(.5+.045, .675, .175, .016, 'gold'); rod((.5-.2, .63, .14), (.5-.1, .63, .06), .03, '#d8402c', .006)
        for i, (u, v, k, s) in enumerate(((-.1, .78, 1, .22), (.08, .78, 3, .22), (-.11, .5, 2, .22), (.07, .5, 0, .22), (-.02, .3, 4, .15))): rune(.5+u, .625, v, s, 'l', k)
        ball(.5-.12, .54, 1.2, .1, 'turf', 1.5, 1, .4); ball(.5+.2, .54, 1.1, .08, 'turf2', 1.3, 1, .4)
    spin(g.objs, .5, .5, -45)
    rocks(.24, .78, 4, .1, .08); rocks(.8, .28, 3, .1, .07); ball(.72, .72, .06, .09, 'turf2', 1.2, 1.2, .6); tuft(.5, .86, .02, .12, '#58a02f'); tuft(.88, .5, .02, .12, '#58a02f')
    for x, y, c in ((.6, .84, '#ffd23e'), (.82, .6, '#ffffff'), (.4, .9, '#ff6f91')): ball(x, y, .07, .03, c, 1, 1, .7, 2)
def axe(p, q, s=.12, c='wood', m='steel', flip=1):
    """Big axe from butt p to head q."""
    p, q = Vector(p), Vector(q); d = (q-p).normalized(); n = Vector((-.7071, .7071, 0))*flip; n = (n-d*n.dot(d)).normalized(); rod(tuple(p), tuple(q+d*s*.7), .03, c); t = Vector((.7071, .7071, 0))
    def blade(k, th, col, o): # curved edge, waisted at the handle
        F = [d*-.32, d*.32, n*.55+d*.42, n*1.05+d*.95]+[n*(1.05+.3*cos(a))+d*(.95*sin(a)) for a in (.9, .45, 0, -.45, -.9)]+[n*1.05-d*.95, n*.55-d*.42]; F = [q+v*s*k+n*s*o for v in F]; m_ = len(F)
        mesh([tuple(v-t*th) for v in F]+[tuple(v+t*th) for v in F], [tuple(range(m_)), tuple(range(m_, 2*m_))]+[(i, (i+1) % m_, m_+(i+1) % m_, m_+i) for i in range(m_)], col, .006)
    blade(1., .02, m, 0); blade(.72, .03, 'iron', 0); rod(tuple(q-d*s*.35), tuple(q+d*s*.35), .045, 'iron'); rod(tuple(q), tuple(q-n*s*.7), .045, 'iron', .006)
@sprite('court', s=2, up=1.6, levels=1)
def court(l):
    c = 1.; cyl(c, c, 0, .97, .03, '#5fa03a', .94, n=40)
    for i in range(26): a = 2*pi*i/26; arc_block(c, c, .92+R.uniform(-.01, .012), .15, a+.012, a+2*pi/26-.012, 0, .11+R.uniform(-.01, .015), ['stone', '#b7bbc2', 'rock'][i % 3], .028)
    cyl(c, c, .01, .78, .055, '#e6c07c', n=40)
    for i in range(36): a = 2*pi*i/36; arc_block(c, c, .6, .045, a, a+2*pi/36+.002, .055, .016, '#c42a24', 0)
    ring = [(c+.2*cos(a), c+.2*sin(a)) for a in [2*pi*i/20 for i in range(20)]]; [arc_block(c, c, .24, .04, 2*pi*i/20, 2*pi*(i+1)/20+.002, .055, .016, '#c42a24', 0) for i in range(20)]
    for x, y in ((.7, 1.2), (1.4, .85), (1.2, 1.4), (.75, .75)): ball(x, y, .062, .06, '#d3a962', 1.4, 1, .2)
    # rope fence round the back, open at the front
    P = [(c+.85*cos(a), c+.85*sin(a)) for a in [pi/4+.72+(2*pi-1.44)*i/9 for i in range(10)]]
    for i, (x, y) in enumerate(P): rod((x, y, 0), (x, y, .42), .042, 'wood'); ball(x, y, .43, .052, 'gold' if i in (0, 9) else 'end')
    for i in range(9): (x0, y0), (x1, y1) = P[i], P[i+1]; tube([(x0, y0, .34), ((x0+x1)/2, (y0+y1)/2, .25), (x1, y1, .34)], .022, 'rope')
    for i in range(1, 8): (x0, y0), (x1, y1) = P[i], P[i+1]; mx, my = (x0+x1)/2, (y0+y1)/2; shield(mx-.05*(mx-c), my-.05*(my-c), .19, .115, (c-mx, c-my, 0), ['red', 'blue', 'gold', 'green', 'red', 'blue', 'gold'][i-1], 'cream')
    # crossed axes on a stand at the back, a banner for each side
    axe((.36, .2, .1), (.12, .44, 1.0), .2, flip=1); axe((.2, .36, .1), (.44, .12, 1.0), .2, flip=-1); shield(.32, .32, .55, .17, (1, 1, 0), 'red', 'gold')
    banner(.2, 1.42, 0, 1.25, .28, .5, 'red', along=(1, 0)); banner(1.42, .2, 0, 1.25, .28, .5, 'blue', along=(0, 1))
def ship(x, y, z, L, W, H, c='wood', c2='plank', head='#c8763a', strakes=5, shields=True, mast=True):
    """Longship pointing along +x, keel at z, centred on y."""
    n = 14; w = lambda t: W/2*max(.03, (1-abs(2*t-1)**2.6)); lift = lambda t: .75*H*abs(2*t-1)**3.2
    Pt = lambda t, k, s: (x+L*t, y+s*w(t)*(.32+.68*sin(k*pi/2)), z+lift(t)+H*(1-cos(k*pi/2))*(1))
    for s in (1, -1):
        for j in range(strakes):
            k0, k1 = j/strakes, min(1, (j+1.12)/strakes)
            for i in range(n):
                t0, t1 = i/n, (i+1)/n; A = [Pt(t0, k0, s), Pt(t1, k0, s), Pt(t1, k1, s), Pt(t0, k1, s)]; o = .03; mesh([(a[0], a[1]+s*(.0 if q < 2 else -.0), a[2]) for q, a in enumerate(A)]+[(a[0], a[1]-s*o, a[2]+.004) for a in A], BOX, [c, c2][j % 2], .003)
        tube([Pt(i/n, 1, s) for i in range(n+1)], .028, 'end')
        if shields and s == 1:
            for i in range(6): t = .2+.6*i/5; p = Pt(t, .93, s); shield(p[0], p[1]+.035, p[2]-.02, .095, (0, 1, .12), ['red', 'gold', 'blue', 'red', 'gold', 'blue'][i], 'cream')
    mesh([Pt(t, .55, s) for t, s in ((.12, 1), (.5, 1), (.88, 1), (.88, -1), (.5, -1), (.12, -1))]+[(p[0], p[1], p[2]+.02) for p in [Pt(t, .55, s) for t, s in ((.12, 1), (.5, 1), (.88, 1), (.88, -1), (.5, -1), (.12, -1))]], [(0, 1, 2, 3, 4, 5), (6, 7, 8, 9, 10, 11)]+[(i, (i+1) % 6, 6+(i+1) % 6, 6+i) for i in range(6)], 'dark', 0)
    tube([(x+.05, y, z+.02), (x+L*.3, y, z-.01), (x+L*.7, y, z-.01), (x+L-.05, y, z+.02)], .035, 'dark'); [box(x+L*t-.03, y-w(t)*.95, z+lift(t)+H*.72, .07, w(t)*1.9, .03, 'end', .008) for t in (.3, .45, .6, .75)]
    dragon(x+L-.03, y, z+H*1.3, .55, head, (1, 0), 'gold', 'red'); tube([(x+.04, y, z+H*1.4), (x-.06, y, z+H*2), (x-.02, y, z+H*2.6), (x+.08, y, z+H*2.65)], .05, head, .03)
@sprite('garage', s=2, up=1.7, levels=1)
def garage(l):
    pad(2, 'dirt', .025, .03); box(.06, .5, .02, 1.88, 1.2, .02, '#a5793f', .01)
    for i in range(8): rod((.26+.225*i, .62, .075), (.26+.225*i, 1.6, .075), .042, 'log'); disc((.26+.225*i, 1.605, .075), (0, 1, 0), .034, .012, 'end')
    # shed over the back half: posts, back wall, red roof
    x, y, w, d, h = .14, .34, 1.06, 1.42, .82; wall_planks(x, y-.02, .02, w, .08, h, 'wood', .12)
    for px in (x+.04, x+w-.04): 
        for py in (y+.04, y+d-.04): cyl(px, py, 0, .085, .1, 'stone', .075); rod((px, py, 0), (px, py, h), .055, 'dark')
    for py in (y+.04, y+d-.04): rod((x-.1, py, h-.03), (x+w+.1, py, h-.03), .045, 'wood')
    rod((x+w-.02, y, h-.02), (x+w-.02, y+d, h-.02), .045, 'wood')
    for s in (.17, .83): rod((x+w-.04, y+d*(0 if s < .5 else 1), h-.3), (x+w-.04, y+d*s, h-.04), .032, 'wood')
    ship(.3, 1.05, .125, 1.52, .62, .27); a, b = gable(x, y, h, w, d, .56, 'red', .12, 'x', style='shingle', wallc=None, ridge='dark'); barge(x, y, h, w, d, .56, 'end', .12); shield(x+w+.13, y+d/2, h+.4, .13, (1, 0, 0), 'blue', 'gold')
    rod((x+w+.1, y+.18, h+.16), (x+w+.1, y+d-.18, h+.16), .032, 'end')
    # oars, rope and a barrel
    for i in range(3): p = (.36+.13*i, 1.93, .02); q = (.42+.13*i, 1.78, .98-.03*i); rod(p, q, .022, 'end'); poly([(q[0]-.045, q[1]+.0, q[2]-.02), (q[0]+.045, q[1], q[2]-.02), (q[0]+.035, q[1]-.03, q[2]+.18), (q[0]-.035, q[1]-.03, q[2]+.18)], .022, ['red', 'blue', 'red'][i], .008, 'y')
    barrel(1.82, .3, .03, .095, .21); barrel(1.62, .22, .03, .085, .18); crate(1.76, .5, .03, .17)
    for i in range(3): tube([(1.62+.1*cos(t), 1.82+.1*sin(t), .055+.035*i) for t in [2*pi*k/12 for k in range(13)]], .024, 'rope')
@sprite('helipad', s=2, up=1.35, levels=1)
def helipad(l):
    c = 1.; cyl(c, c, 0, .98, .03, '#4f9a3a', .95, n=44); cyl(c, c, .01, .8, .05, 'stone2', .78, n=40)
    for r0, r1, n in ((.44, .78, 16), (.2, .43, 10)):
        for i in range(n): a = 2*pi*i/n; arc_block(c, c, r1, r1-r0, a+.018, a+2*pi/n-.018, .05, .025+R.uniform(0, .008), ['stone', '#b7bbc2', '#9aa0aa'][(i*7) % 3], .014)
    for r, w in ((.445, .035), (.2, .03)):
        for i in range(36): a = 2*pi*i/36; arc_block(c, c, r+w/2, w, a, a+2*pi/36+.004, .055, .03, mat('rune', emit=1.5), 0)
    for i in range(8): # runes cut in the floor, readable from the front
        a = 2*pi*i/8+pi/8; x, y = c+.6*cos(a), c+.6*sin(a)
        with group() as g: rune(x, y, 0, .2, 'l', i)
        xform(g.objs, 0, 0, .09, 1, 0, -90, 'x', about=(x, y, 0)); spin(g.objs, x, y, -45)
    cyl(c, c, .06, .11, .06, 'marble'); ball(c, c, .13, .075, mat('rune', emit=1.8), 1, 1, .8)
    H = {0: .34, 1: .62, 2: .86, 3: .92, 4: .92, 5: .92, 6: .86, 7: .62, 8: .34}
    for i in range(9): # tall stones at the back, low ones in front
        a = pi/4+.62+(2*pi-1.24)*i/8; x, y = c+.86*cos(a), c+.86*sin(a); h = H[i]; w = .13
        with group() as g: box(x-.085, y-w, 0, .17, 2*w, h, ['#8f97a5', '#9aa2ae'][i % 2], .045, .022)
        spin(g.objs, x, y, math.degrees(a)); 
        if 2 < i < 6: # the back three carry a rune on the inner face
            with group() as g: rune(x, y+.085, h*.42, .25, 'l', i)
            spin(g.objs, x, y, math.degrees(a)+90)
        ball(x, y, h, .1, 'turf', 1.1, 1.1, .35)
    for i, j in ((3, 4), (4, 5)): # lintels over the three back stones
        a0, a1 = [pi/4+.62+(2*pi-1.24)*k/8 for k in (i, j)]; 
        P = lambda q, a, z: (c+q*cos(a), c+q*sin(a), z); e = .12; mesh([P(.76, a0-e, .9), P(.97, a0-e, .9), P(.97, a1+e*.0, .9), P(.76, a1+e*.0, .9), P(.77, a0-e, 1.06), P(.96, a0-e, 1.06), P(.96, a1, 1.06), P(.77, a1, 1.06)] if i == 3 else [P(.76, a0+.02, .9), P(.97, a0+.02, .9), P(.97, a1+e, .9), P(.76, a1+e, .9), P(.77, a0+.02, 1.06), P(.96, a0+.02, 1.06), P(.96, a1+e, 1.06), P(.77, a1+e, 1.06)], BOX, '#a3aab5', .035)
    for a in (pi/4+.3, pi/4-.3): x, y = c+.88*cos(a), c+.88*sin(a); brazier(x, y, .02, .1, 'iron', 'rune')
if __name__ == '__main__': main()
