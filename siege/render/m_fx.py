"""Small pictures for battle effects (group 'fx'). Flying things are modelled along the screen's own right-hand direction,
so the game can turn them to any angle (fzSpr in 41-fx-battle.js). Nothing here has a shadow: the game draws that itself."""
from vk import *
K = dict(shadow=False, side=.45, down=.25, tw=110)
D = 1/math.sqrt(2)
def F(f, u=0, q=0, z=0, c=.5):
    """f forward (screen right), u up, q towards the viewer."""
    return (c+f*D+q*D, c-f*D+q*D, z+u)
def fins(f, L, h, c, c2):
    # two flat feathers, one up and one towards us
    for up, side in ((1, 0), (-1, 0), (0, 1)):
        p = [(f, .02), (f+L, .02), (f+L*.75, h), (f-L*.3, h)]
        v = [F(a, b*up, b*side) for a, b in p]; n = (.012*D, .012*D, 0) if up else (0, 0, .012)
        mesh(v+[(x+n[0], y+n[1], z+n[2]) for x, y, z in v], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], c if up > 0 else c2, .004)
def tip(f, L, r, c): rod(F(f), F(f+L*.35), r*.75, c, r, 6); rod(F(f+L*.35), F(f+L), r, c, .004, 6)
@sprite('fx.bolt', s=1, up=.9, levels=[1], **K)
def bolt(l):
    rod(F(-.46), F(.36), .05, 'wood'); tip(.34, .3, .13, 'steel'); fins(-.5, .26, .19, 'red', 'red2')
    for f in (-.2, .28): rod(F(f), F(f+.06), .066, 'gold')
@sprite('fx.arrow', s=1, up=.9, levels=[1], **K)
def arrow(l):
    rod(F(-.4), F(.32), .035, 'end'); tip(.3, .22, .09, 'steel'); fins(-.44, .26, .15, 'snow', 'snow')
@sprite('fx.harpoon', s=1, up=.9, levels=[1], **K)
def harpoon(l):
    rod(F(-.5), F(.34), .042, 'dark'); tip(.32, .32, .1, 'steel')
    for u in (1, -1): rod(F(.42, .03*u), F(.24, .19*u), .035, 'steel', .008, 8)
    rod(F(.18), F(.27), .062, 'gold'); tube([F(-.5), F(-.58, .06), F(-.64, 0), F(-.58, -.06), F(-.5)], .022, 'rope')
@sprite('fx.boulder', s=1, up=.9, levels=[1], variants=8, **K)
def boulder(l, v):
    # the same rock every time, rolled a little further about the axis across its path
    R.seed(5)
    with group() as g:
        ball(.5, .5, .35, .3, 'stone', 1.05, .95, .95, 2)
        for i in range(9):
            a, b = R.uniform(0, 6.28), R.uniform(-1, 1); k = math.sqrt(1-b*b); ball(.5+.2*k*math.cos(a), .5+.2*k*math.sin(a), .35+.2*b, R.uniform(.12, .18), ['stone', 'rock', 'stone2'][i % 3], 1, 1, 1, 1)
        for a, b in ((.6, .5), (2.7, -.1), (4.6, .3)): k = math.sqrt(1-b*b); ball(.5+.25*k*math.cos(a), .5+.25*k*math.sin(a), .35+.25*b, .1, 'turf', 1, 1, .8, 2)
    bpy.context.view_layer.update(); c = G(.5, .5, .35); M = Matrix.Translation(c) @ Matrix.Rotation(-v*math.pi/4, 4, Vector((D, D, 0)).cross(Vector((0, 0, 1)))) @ Matrix.Translation(-c)
    for o in g.objs: o.matrix_world = M @ o.matrix_world
@sprite('fx.keg', s=1, up=1.1, levels=[1], **K)
def keg(l):
    barrel(.5, .5, .05, .24, .52, 'red', 'iron'); tube([(.5, .5, .56), (.52, .48, .68), (.6, .5, .74)], .025, 'rope'); flame(.61, .5, .7, .15)
@sprite('fx.plank', s=1, up=.9, levels=[1], variants=2, **K)
def plank(l, v):
    if v: box(.12, .4, .3, .76, .2, .09, 'plank', .02); box(.2, .38, .37, .1, .24, .04, 'iron', .01)
    else: rod(F(-.3, 0, 0, .3), F(.26, 0, 0, .3), .1, 'log'); rod(F(.25, 0, 0, .3), F(.28, 0, 0, .3), .085, 'end'); rod(F(-.32, 0, 0, .3), F(-.29, 0, 0, .3), .085, 'end')
@sprite('fx.stone', s=1, up=.9, levels=[1], variants=2, **K)
def stone(l, v):
    if v: box(.2, .28, .15, .6, .44, .36, 'stone', .07, .05)
    else: ball(.5, .5, .33, .3, 'rock', 1.1, .85, .8, 1)
@sprite('fx.coin', s=1, up=.9, levels=[1], variants=4, **K)
def coin(l, v):
    a = [0, .7, 1.2, 1.5][v]; n = (D*math.cos(a)+D*math.sin(a), D*math.cos(a)-D*math.sin(a), .25*math.cos(a)); p = (.5, .5, .33); nn = Vector(n).normalized()
    disc(p, n, .32, .09, 'gold', 28, .02); disc(tuple(Vector(p)+nn*.03), n, .24, .07, '#ffdf4d', 28, .012)
    q = Vector(p)+nn*.075; side = nn.cross(Vector((0, 0, 1))).normalized(); up = side.cross(nn).normalized()
    pt = lambda s, u: tuple(q+side*s+up*u)
    rod(pt(-.05, -.14), pt(-.05, .14), .028, 'gold2'); rod(pt(-.05, .13), pt(.08, .03), .026, 'gold2'); rod(pt(-.05, .02), pt(.08, -.08), .026, 'gold2')
if __name__ == '__main__': main()
