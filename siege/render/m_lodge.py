"""The War Lodge (barracks), levels 1 to 10. Always tall and narrow with a practice yard in front; its sign is a giant axe (1 to 5),
then the whole roof becomes a giant war helm (6 to 10). Big-building parts are borrowed from m_hall.py."""
import vk
from m_hall import *
vk.SPRITES.clear()                       # only the lodge is made when this file runs
#            wall     metal   edge     haft    cloth
KIT = [None, ('drift', 'rock', 'stone', 'drift', 'hide'), ('log', 'stone', 'cream', 'log', 'red'), ('wood', 'steel', 'cream', 'log', 'red'), ('plank', 'steel', 'cream', 'dark', 'red'), ('plank', 'steel', 'gold', 'red2', 'blue'),
       ('dark', 'iron', 'steel', 'deep', 'blue'), (AMB, 'bronze', 'gold', 'red2', 'red'), (ICEW, 'steel', 'ice', 'slate2', 'slate'), (OBS2, OBS, 'ember', 'deep', EMB), ('marble', 'gold', 'cream', 'gold2', 'purple')]

def dummy(x, y, l, z=.04):
    """Practice post: straw man with a shield, better dressed as the lodge grows."""
    _, m, e, h, cl = KIT[l]; rod((x, y, z), (x, y, z+.5), .04, 'log'); rod((x+.15, y-.15, z+.34), (x-.15, y+.15, z+.34), .035, 'log')
    ball(x, y, z+.28, .1, 'thatch', 1, 1, 1.25); ball(x, y, z+.53, .085, 'thatch'); cyl(x, y, z+.19, .1, .035, 'leather'); shield(x-.13, y+.17, z+.32, .1, (.7, 1, 0), 'red' if l < 6 else cl, 'cream' if l < 6 else m, 'steel')
    if l > 2: cyl(x, y, z+.55, .1, .03, m); ball(x, y, z+.57, .088, m, 1, 1, .8)
def rack(x, y, l, w=.5, z=.04, face='l'):
    """Weapon stand with swords, spears and axes in the lodge's metal."""
    _, m, e, h, cl = KIT[l]; wood = 'drift' if l == 1 else 'dark' if l < 8 else h; q = (lambda a, o, u: (x+a, y+o, z+u)) if face == 'l' else (lambda a, o, u: (x+o, y-a, z+u)); n = (0, 1, .25) if face == 'l' else (1, 0, .25)
    for a in (0, w): rod(q(a, .08, 0), q(a, -.02, .36), .03, wood); rod(q(a, -.1, 0), q(a, -.02, .36), .026, wood)
    rod(q(-.04, 0, .3), q(w+.04, 0, .3), .026, wood)
    M = m if m not in ('rock', OBS) else 'steel' if l > 1 else 'stone'
    rod(q(w*.14, .1, 0), q(w*.14, -.01, .5), .02, 'end'); rod(q(w*.14, -.01, .5), q(w*.14, -.045, .68), .045, M, .004)
    p = q(w*.5, .07, .02); plate(p, n, [(-.032, 0), (.032, 0), (.034, .3), (-.034, .3)], .022, M); plate(p, n, [(-.09, .3), (.09, .3), (.09, .335), (-.09, .335)], .04, 'gold2'); rod(tuple(V(p)+V((0, -.08, .33))), tuple(V(p)+V((0, -.105, .44))), .022, 'leather')
    axe(q(w*.86, .05, .24), n, .46, M, 'end', 0)
def crossed(p, n, s, l, a=38):
    _, m, e, h, cl = KIT[l]; P, u, v, N = frame_at(p, n)
    for g in (1, -1): axe(tuple(P+N*(.03 if g > 0 else 0)), n, s, m, h, g*a, l >= 5, e, 'gold' if l in (5, 7) else None)
def crest(x, y, z, r, sz, c, a0=.62, a1=2.7, big=.34):
    """Brush of dyed hair along the top of a helm, front to back."""
    q = .7071; P = lambda a, k, s: (x+q*r*k*math.cos(a)+q*s, y+q*r*k*math.cos(a)-q*s, z+r*(sz+k-1)*math.sin(a)); n = 14; rg = []
    for i in range(n+1): t = i/n; a = a0+(a1-a0)*t; e = 1.06+big*math.sin(math.pi*min(1, .22+t*.9))**.7; rg.append([P(a, 1.0, .07), P(a, e, .1), P(a, e, -.1), P(a, 1.0, -.07)])
    loft(rg, c, .02, False); tube([P(a0+(a1-a0)*i/8, 1.05, 0) for i in range(9)], .055, 'marble')
def yardpad(l):
    c, e = [None, ('dirt', None), ('dirt', None), ('dirt', 'log'), ('dirt', 'stone'), ('stone', 'stone'), ('stone2', 'stone2'), ('stone', 'stone'), ('snow', ICEW), (OBS2, OBS), ('marble', 'gold')][l]; pad(1.5, c, .04, .03, e)

def lo1(l):
    # a leaning hide tent on lashed poles, with a stone axe taller than a man
    x, y, H = .62, .6, 1.12; n = 9
    f = lambda t, i: (x+.05*t+.5*(1-t)*math.cos(2*math.pi*i/n+.35), y+.5*(1-t)*math.sin(2*math.pi*i/n+.35), H*t)
    for i in range(n):
        a, b = i, i+1
        if i == 1: loft([[f(.02, a), f(.02, a+.42), f(.6, a+.8), f(.6, a)], [tuple(V(q)+V((.02, .02, .01))) for q in (f(.02, a), f(.02, a+.42), f(.6, a+.8), f(.6, a))]], 'leather', .005, False); loft([[f(.6, a), f(.6, b), f(.9, b), f(.9, a)], [tuple(V(q)*1+V((-.02, -.02, 0))) for q in (f(.6, a), f(.6, b), f(.9, b), f(.9, a))]], 'hide', .005, False); continue
        c = ['sail', '#c8854a', '#e0b06c', '#c8854a'][i % 4]; Q = [f(.02, a), f(.02, b), f(.9, b), f(.9, a)]; loft([Q, [(p[0]*.96+x*.04, p[1]*.96+y*.04, p[2]) for p in Q]], c, .008, False)
    cyl(x, y, .02, .4, .7, 'black', .12)
    for i in range(0, n): p, q = f(0, i), V(f(1.22, i)); rod((p[0], p[1], 0), tuple(q), .03, 'drift')
    tube([(f(.9, i)[0]+.0, f(.9, i)[1], .98+.012*i) for i in range(n+1)], .035, 'rope')
    for i in range(n):
        if i != 1: rod(f(.36, i), f(.36, i+1), .032, 'red')
    plate((x+.33, y+.34, .3), (.8, .8, .62), [(-.08, -.08), (.09, -.06), (.07, .09), (-.09, .07)], .015, 'sail', 12)
    axe((.2, 1.18, .46), (.2, 1, .12), .95, 'rock', 'drift', 10, False, 'stone'); rocks(.2, 1.22, 5, .08, .09); [rod((.17+.0*i, 1.1, .7+.035*i), (.26, 1.26, .7+.035*i), .018, 'rope') for i in range(3)]
    dummy(1.12, .95, 1); rack(.72, 1.3, 1, .42); rod((1.3, .2, 0), (1.32, .2, .3), .05, 'log'); tuft(1.35, 1.35, 0, .11)
def lo2(l):
    # narrow log lodge under a shaggy sod roof that nearly reaches the ground
    x, y, w, d = .28, .18, .68, .78; wall_logs(x+.07, y, .03, w-.14, d, .3, 'log', .06); gable(x, y, .47, w, d, .92, 'turf', .15, 'y', th=.085, style='thatch', wallc='wood', ridge='turf2', rows=6)
    for i in range(16): a = R.uniform(-.1, .85); t = R.uniform(.1, .95); tuft(x+w/2+(w/2+.1)*(1-t), y+a*d, .4+t*.95, .08, R.choice(['turf2', '#8fd04a']))
    barge(x, y, .47, w, d, .92, 'log', .15, 'y', .14, .04); door(x+w/2, y+d+.05, .03, .26, .4, 'l', 'plank', 'dark'); axe((x+w/2, y+d+.17, .92), (0, 1, 0), .74, 'stone', 'log', 0, True, 'cream')
    dummy(1.22, .88, 2); rack(.8, 1.3, 2, .44); barrel(.34, 1.32, 0, .08, .18); tuft(1.38, 1.38, 0, .1); torch(.98, 1.1, 0, .42)
def tower_box(x, y, z, w, d, h1, h2, l, wall, trim, base, j=.07):
    """Narrow two-floor block, the upper floor jutting out on brackets."""
    wall_stone(x-.03, y-.03, z, w+.06, d+.06, .2, base, .1, .19); wall_planks(x, y, z+.2, w, d, h1-.2, wall, .13, trim=trim); box(x-j, y-j, z+h1, w+2*j, d+2*j, .06, trim, .015)
    for t in (.12, .5, .88): rod((x+w*t, y+d, z+h1-.16), (x+w*t, y+d+j*.9, z+h1+.01), .03, trim); rod((x+w, y+d*t, z+h1-.16), (x+w+j*.9, y+d*t, z+h1+.01), .03, trim)
    wall_planks(x-j, y-j, z+h1+.06, w+2*j, d+2*j, h2, wall, .13, trim=trim); return x-j, y-j, z+h1+.06+h2, w+2*j, d+2*j
def lo3(l):
    X, Y, Z, W, D = tower_box(.24, .2, .03, .62, .66, .46, .3, 3, 'wood', 'log', 'stone'); gable(X, Y, Z, W, D, .72, 'thatch', .13, 'y', th=.08, style='thatch', wallc='plank', ridge='thatch2', rows=5); barge(X, Y, Z, W, D, .72, 'dark', .13, 'y', .13, .038)
    door(.55, .87, .05, .25, .38, 'l', 'dark', 'end'); crossed((.55, Y+D+.17, .9), (0, 1, 0), .8, 3); shield(.55, Y+D+.25, .9, .13, (0, 1, 0), 'red', 'cream')
    window(.88, .4, .24, .14, .16, 'r'); window(X+W+.01, .55, .6, .16, .16, 'r'); dummy(1.24, .85, 3); rack(.8, 1.26, 3, .44); barrel(.2, 1.24, 0, .08, .18); torch(.34, 1.06, 0, .42)
def lo4(l):
    X, Y, Z, W, D = tower_box(.24, .2, .04, .64, .66, .5, .36, 4, 'plank', 'dark', 'stone'); pyr(X, Y, Z, W, D, .86, 'red', .12, 0, rows=7, step=.12, ridge='end', r=.03)
    axe((X+W/2, Y+D/2, Z+.93), (1, 1, 0), .86, 'steel', 'dark', 0, True, 'cream', 'iron')
    door(.56, .87, .05, .26, .4, 'l', 'dark', 'end'); [shield(.36+.2*i, Y+D+.06, .74, .1, (0, 1, 0), c, c2) for i, (c, c2) in enumerate((('red', 'cream'), ('blue', 'gold'), ('red', 'cream')))]
    [shield(X+W+.06, .32+.22*i, .74, .1, (1, 0, 0), c, c2) for i, (c, c2) in enumerate((('gold', 'red'), ('green', 'cream'), ('gold', 'red')))]; window(.9, .52, .26, .15, .17, 'r')
    dummy(1.22, .84, 4); rack(.78, 1.27, 4, .46); torch(.24, 1.1, 0, .46); barrel(.2, 1.3, 0, .08, .18); banner(1.32, .22, .04, 1.05, .22, .4, 'red', 'gold', along=(0, 1))
def lo5(l):
    X, Y, Z, W, D = tower_box(.24, .2, .06, .66, .68, .56, .5, 5, 'plank', 'red2', 'stone', .08); a, b = gable(X, Y, Z, W, D, .8, 'red', .12, 'y', wallc='wood', ridge='gold2', curve=.06); barge(X, Y, Z, W, D, .8, 'gold', .12, 'y', 0, .034); dragon(b[0], b[1]-.06, b[2]-.02, .38, 'gold', (0, 1), eye='red')
    door(.57, .9, .06, .28, .44, 'l', 'dark', 'gold', 'gold'); crossed((.57, Y+D+.17, 1.02), (0, 1, 0), .92, 5, 42); shield(.57, Y+D+.25, 1.02, .15, (0, 1, 0), 'blue', 'gold', 'gold', 6)
    hang(X+W+.03, .4, .97, .2, .4, 'blue', 'gold', 'r', sym='disc'); hang(X+W+.03, .72, .97, .2, .4, 'blue', 'gold', 'r', sym='disc'); window(.93, .54, .28, .16, .18, 'r', 'gold2')
    dummy(1.24, .84, 5); rack(.78, 1.27, 5, .46); brazier(.24, 1.18, .05, .1, 'bronze'); banner(1.34, .2, .05, 1.35, .24, .5, 'blue', 'gold', along=(0, 1))
def square_tower(x, y, w, h, wall, trim, base, bands=(), stud=None):
    wall_stone(x-.03, y-.03, .05, w+.06, w+.06, .26, base, .12, .2, 'iron'); wall_planks(x, y, .3, w, w, h-.3, wall, .14, trim=trim)
    for z in bands:
        box(x-.025, y-.025, z, w+.05, w+.05, .07, trim, .012)
        for i in range(4): t = w*(i+.5)/4; ball(x+t, y+w+.03, z+.035, .022, stud, n=2); ball(x+w+.03, y+t, z+.035, .022, stud, n=2)
def lo6(l):
    square_tower(.24, .22, .66, 1.18, 'dark', 'iron', 'stone2', (.62, 1.06), 'steel'); c = .57; box(.18, .16, 1.17, .78, .78, .08, 'iron', .02); helm(c, .55, 1.3, .43, '#6d7686', 'steel', 'bone', 'fire', sz=1.12)
    door(c, .92, .05, .28, .44, 'l', 'deep', 'iron', 'steel'); crossed((c, .93, .86), (0, 1, 0), .66, 6, 44); hang(.92, .55, 1.02, .24, .5, 'blue', 'steel', 'r', sym='disc')
    dummy(1.24, .84, 6); rack(.78, 1.27, 6, .46); torch(.22, 1.16, .04, .46); chain((1.3, 1.36, .12), (1.36, 1.05, .12), 4, 0); spike = [rod((1.36, .2+.17*i, .05), (1.4, .2+.17*i, .36), .035, 'steel', .004) for i in range(3)]
def lo7(l):
    c, d = .58, .56; wall_stone(.2, .18, .05, .76, .76, .2, 'stone', .1, .19); wall_planks(.24, .22, .25, .68, .68, .36, AMB, .13, trim='red2'); pyr(.24, .22, .6, .68, .68, .28, TAR, .13, .56, rows=3, step=.12, ridge='gold', r=.026, alt=TAR2)
    wall_planks(c-.27, d-.27, .84, .54, .54, .34, AMB, .12, trim='red2'); pyr(c-.27, d-.27, 1.17, .54, .54, .24, TAR, .13, .5, rows=3, step=.12, ridge='gold', r=.026, alt=TAR2); cyl(c, d, 1.36, .3, .1, 'red2')
    helm(c, d, 1.5, .42, 'bronze', 'gold', 'bone', 'fire', sz=1.35)
    door(c, .92, .25, .26, .34, 'l', 'red2', 'gold', 'gold'); steps(c, .94, .04, .3, 2, .1, .06, 'stone'); window(c, d+.28, .92, .14, .18, 'l', 'dark', 'gold2'); window(c+.28, d, .92, .14, .18, 'r', 'dark', 'gold2'); window(.93, .56, .32, .16, .18, 'r', 'dark', 'gold2')
    for a, b, q in ((.98, 1.0, (1, 1)), ): dragon(a, b, .72, .3, 'gold', q, eye='red')
    for g, p in ((1, (.2, 1.06, .62)), ): axe(p, (.2, 1, .1), 1.02, 'bronze', 'red2', 6, True, 'gold', 'gold')
    dummy(1.26, .86, 7); rack(.8, 1.29, 7, .46); torch(1.36, .3, .04, .5)
def lo8(l):
    c, d = .58, .56; round_stone(c, d, .05, .42, 1.36, ICEW, .15, 'slate', 12, .04); cyl(c, d, 1.4, .47, .1, 'steel', .47, 26, .02); cyl(c, d, 1.5, .44, .06, 'snow', .4, 26, .02)
    helm(c, d, 1.62, .46, '#8fc4e8', 'steel', 'ice', 'rune', sz=1.25, hs=1.12)
    for i in range(11): a = -.75+i*.29; rod((c+.47*math.cos(a), d+.47*math.sin(a), 1.41), (c+.47*math.cos(a), d+.47*math.sin(a), 1.2-.09*(i % 2)), .028, 'ice', .003, 8, 0)
    ball(c, d, 2.1, .27, 'snow', 1, 1, .5); [ball(c+.26*math.cos(a), d+.26*math.sin(a), 2.07, .085, 'snow', 1, 1, .8) for a in (.1, .8, 1.5)]
    door(c, d+.43, .06, .28, .44, 'l', 'slate2', 'steel', 'steel'); crossed((c, d+.42, .92), (0, 1, 0), .78, 8, 42); rune(c+.44, d, .6, .34, 'r', 1); rune(c+.42, d, 1.04, .26, 'r', 3)
    dummy(1.24, .9, 8, .05); rack(.78, 1.28, 8, .46); brazier(.2, 1.18, .05, .1, 'steel', 'rune'); crystal(1.32, .34, .04, .09, .5, 'ice', .05, 0); crystal(1.34, .52, .04, .06, .28, 'ice2', .05, .05); ball(1.36, 1.36, .05, .1, 'snow', 1.3, 1.2, .55); ball(.12, .98, .05, .1, 'snow', 1.3, 1.2, .55)
def lo9(l):
    x, y, w, c, d = .22, .2, .72, .58, .56; wall_stone(x, y, .05, w, w, 1.42, OBS, .15, .24, 'ember'); box(x-.07, y-.07, 1.46, w+.14, w+.14, .1, OBS2, .02); merlons(x-.07, y-.07, 1.55, w+.14, w+.14, OBS, .1, .09, .1)
    helm(c, d, 1.62, .45, '#38333f', EMB, '#e2472a', 'fire', sz=1.25, hs=1.2)
    for i in range(5): t = -.5+i*.25; a = math.pi/2+t*1.25; fire(c-.707*.52*math.cos(a), d-.707*.52*math.cos(a), 1.62+.54*math.sin(a), .22+.09*(i in (1, 2, 3))-.04*(i == 4)) 
    door(c, y+w+.04, .06, .3, .46, 'l', 'deep', OBS2, 'ember'); crossed((c, y+w+.05, 1.0), (0, 1, 0), .88, 9, 42); lava([(x+.08, y+w+.03, .95), (x+.14, y+w+.03, .55), (x+.06, y+w+.03, .12)], .018, 'l'); lava([(x+w+.03, .82, 1.36), (x+w+.03, .74, .8), (x+w+.03, .84, .2)], .02, 'r'); lava([(x+w+.03, .34, 1.1), (x+w+.03, .42, .6), (x+w+.03, .3, .15)], .02, 'r')
    lava([(1.06, .2, .055), (1.3, .5, .055), (1.12, .72, .055)], .016); lava([(.3, 1.4, .055), (.62, 1.3, .055)], .016)
    dummy(1.26, .9, 9); rack(.8, 1.28, 9, .46); brazier(.2, 1.16, .05, .11, OBS); tube([(1.36, .16, .05), (1.44, .12, .3), (1.36, .1, .6)], .07, OBS2, .008)
def lo10(l):
    x, y, w, c, d = .24, .22, .68, .58, .56; box(x-.1, y-.1, .06, w+.2, w+.2, .14, 'marble', .025); box(x-.12, y-.12, .19, w+.24, w+.24, .045, 'gold', .012); box(x, y, .22, w, w, 1.38, 'marble', .02)
    for px, py in ((x, y+w), (x+w, y+w), (x+w, y)): cyl(px, py, .22, .075, 1.36, '#fffaf0', n=16); [cyl(px, py, z, .095, .07, 'gold') for z in (.23, .84, 1.5)]
    box(x-.1, y-.1, 1.56, w+.2, w+.2, .1, 'gold', .02); helm(c, d, 1.76, .47, 'gold', 'marble', '#fffaf0', 'rune', wings=True, sz=1.25, hs=1.25)
    crest(c, d, 1.76, .47, 1.25, 'purple')
    door(c, y+w+.03, .22, .28, .5, 'l', 'gold2', 'gold', 'cream'); steps(c, y+w+.1, .05, .34, 2, .08, .06, 'marble'); crossed((c, y+w+.06, 1.1), (0, 1, 0), .92, 10, 40)
    rune(x+w+.0, d, .9, .42, 'r', 1); rune(x+w, d+.14, .4, .3, 'r', 3); rune(x+w, d-.14, .4, .3, 'r', 0)
    dummy(1.27, .92, 10, .06); rack(.82, 1.3, 10, .46, .06); brazier(.2, 1.2, .06, .1, 'gold', 'rune'); spear(1.36, .18, .05, 1.0, .055, 'marble', 'gold', .9)
LUP = [0, 1.45, 1.9, 1.95, 2.4, 2.5, 2.5, 2.75, 2.95, 3.0, 3.3]
@sprite('barracks', s=1.5, up=3.3, levels=10)
def lodge(l): vk.SPRITES['barracks']['up'] = LUP[l]; yardpad(l); globals()[f'lo{l}'](l)

if __name__ == '__main__': main()
