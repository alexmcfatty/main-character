"""Who the twelve are: which library moves they use, what they carry and how they fight. Read by m_glb.py.
Hands in keys: (forward, out to that side, up) from between the shoulders, in body heights. lean: degrees forward. Attack = wind-up, peak, strike, follow through, recover."""
import math
from m_crew import *
S1 = lambda i, n=8: math.sin(i/n*2*math.pi)
def over(R=.16, two=False, lean=30):       # one heavy thing from behind the head down to the ground
    k = [dict(lean=-6, twist=10, R=[-.02, .26, .20], gR=[-.5, .3, 1]), dict(lean=-18, head=-6, R=[-.10, .16, .42], gR=[-1, .05, .55]), dict(lean=lean, head=-14, R=[.42, R-.04, -.02], gR=[1, -.05, .05]), dict(lean=lean+8, head=-18, R=[.36, R-.10, -.22], gR=[.85, -.2, -.5]), dict(lean=8, R=[.24, .24, -.12], gR=[.5, .1, 1])]
    if two:
        for q in k: q['L'] = [q['R'][0], .06-q['R'][1]*.6, q['R'][2]-.05]
    return k
def fill(g):
    std = dict(run=['run', [1, 3, 5, 7, 9, 11, 13, 15]], atk=['idle', [1]], idle=['idle', [1, 20]], win=['win', [20, 40]], fall=['fall', [60]]); C = g.CREW
    fist = lambda b, fn, size, **k: dict(bone=b, fn=fn, size=size, **k)
    C['brawler'] = dict(height=1.95, tall=1.4, face=2.3, facelean=-20, facehead=-14, facey=0, moves=std, weapons=[dict(file='axe', bone=b, size=.85, grip=-.28) for b in ('RightHand', 'LeftHand')], keys=dict(atk=[
        dict(lean=-6, R=[.02, .30, .18], L=[.02, .30, .18], gR=[-.3, .3, 1], gL=[-.3, .3, 1]), dict(lean=-16, head=-8, R=[-.05, .22, .42], L=[-.05, .22, .42], gR=[-1, .15, .7], gL=[-1, .15, .7]),
        dict(lean=26, head=-14, R=[.42, .16, -.05], L=[.42, .16, -.05], gR=[1, 0, .15], gL=[1, 0, .15]), dict(lean=34, head=-18, R=[.36, .10, -.24], L=[.36, .10, -.24], gR=[.8, -.3, -.5], gL=[.8, -.3, -.5]), dict(lean=8, R=[.22, .30, -.14], L=[.22, .30, -.14], gR=[.6, .3, .8], gL=[.6, .3, .8])],
        idle=[dict(square=0, R=[.14, .34, -.22], gR=[.8, .55, .35], L=[.14, .34, -.22], gL=[.8, .55, .35]), dict(square=0, lean=2, R=[.15, .35, -.20], gR=[.8, .55, .42], L=[.15, .35, -.20], gL=[.8, .55, .42])],
        win=[dict(lean=-8, head=8, R=[.04, .30, .30], gR=[0, .35, 1], L=[.04, .30, .30], gL=[0, .35, 1]), dict(lean=-12, head=10, R=[.02, .24, .40], gR=[0, .2, 1], L=[.02, .24, .40], gL=[0, .2, 1])]))
    # Astrid: stilts under the boots, a bow that bends
    ST = [0, .34, .40, .46, .52, .58]
    def stilt(l, p, i): H = ST[l]/1.0; c = pick(l, '#d9c7a0', '#e8c78a', '#e0b06c', '#b9c4d2', 'gold'); m = pick(l, 'rope', 'leather', 'red', 'steel', 'cream'); rod((-.04, 0, 0), (H+.05, 0, 0), .040, c, .034); [rod((x, 0, 0), (x+.05, 0, 0), .052, m) for x in (.02, H*.55, H-.01)]
    def bow_(l, p, i): pull = [.05, .20, 0, 0, 0][i] if p == 'atk' else 0; bow(pick(l, .50, .56, .62, .68, .74), pick(l, 'drift', 'wood', 'dark', 'steel', 'gold'), pick(l, 'rope', 'leather', 'red', 'gold', 'red'), pull, p == 'atk' and i < 2, 1.25, 'cream' if l < 5 else glow('rune', 2), r=.026)
    A = dict(gL=[0, 0, 1], xL=[1, 0, 0]); up = [[.05, .05, -.05]]
    C['archer'] = dict(height=1.55, tall=1.4, moves={**std, 'run': ['walk', None]}, lift=lambda l, p, i: 0 if p == 'fall' else ST[l]*1.55*1.55/1.4*.97, turn=dict(atkf=-10), weapons=[fist('LeftHand', bow_, 1.5, out=.08), *[dict(bone=b+'Leg', end=b+'Foot', fn=stilt, size=1.55, way='limb', hide=['fall']) for b in ('Left', 'Right')]],
        keys=dict(atk=[dict(twist=-30, L=[.30, .05, -.02], R=[.22, .02, -.04], **A), dict(twist=-50, lean=-4, L=[.40, -.05, .03], R=[.02, .18, .03], **A), dict(twist=-50, lean=-6, L=[.40, -.05, .04], R=[-.12, .24, .06], **A), dict(twist=-45, L=[.38, -.03, .02], R=[-.08, .28, .02], **A), dict(twist=-20, L=[.30, .1, -.10], R=[.05, .26, -.2], **A)]))
    C['breaker'] = dict(height=1.6, tall=1.4, moves=std, weapons=[], keys=dict(atk=[dict(lean=-4, R=[.05, .3, .2], L=[.05, .3, .2]), dict(lean=-12, R=[-.02, .28, .35], L=[-.02, .28, .35]), dict(lean=16, R=[.3, .25, .15], L=[.3, .25, .15]), dict(lean=20, R=[.3, .3, .0], L=[.3, .3, .0]), dict(R=[.05, .32, .15], L=[.05, .32, .15])]))
    dr = dict(L=[.36, .10, -.22])
    C['heavy'] = dict(height=2.1, tall=1.4, moves={**std, 'run': ['walk', None]}, weapons=[fist('RightHand', lambda l, p, i: ham(l), 1.75, out=.10), dict(bone='LeftHand', fn=lambda l, p, i: door_(l), size=1.55, way='front', at=(.10, -.06, .0), yaw=8, hide=['fall'])],
        keys=dict(atk=[{**k, **dr} for k in over()], run=[dict(square=0, **dr)], idle=[dict(square=1, **dr), dict(square=1, lean=2, **dr)], win=[dict(R=[.0, .25, .40], gR=[0, .2, 1], lean=-6, **dr), dict(R=[.0, .22, .46], gR=[0, .1, 1], lean=-10, **dr)]))
    hn = lambda l, p, i: warhorn(l); SW = lambda l, p, i: sword(pick(l, .50, .56, .62, .68, .76), pick(l, '#9c958a', 'steel', 'steel', 'steel', 'steel'), pick(l, 'drift', 'bronze', 'gold', 'gold', 'gold'), w=pick(l, .036, .04, .046, .05, .056), glowc=None if l < 5 else 'rune')
    hl = dict(L=[.16, .26, -.20])
    C['warden'] = dict(height=2.0, tall=1.4, moves=std, weapons=[fist('RightHand', SW, 1.6, out=.09), dict(bone='LeftHand', fn=hn, size=1.35, way='front', at=(.02, 0, .02), yaw=20)], keys=dict(atk=[{**k, **hl} for k in over(lean=24)], win=[dict(R=[.02, .24, .40], gR=[0, .15, 1], lean=-8, L=[.24, -.02, .10]), dict(R=[.02, .22, .46], gR=[0, .1, 1], lean=-14, L=[.24, -.02, .12])]))
    def wings(l, p, i):
        u = 20+36*S1(i) if p == 'run' else [40, 62, -12, 4, 26][i] if p == 'atk' else 4 if p == 'fall' else 26+18*(1 if i else -1)
        for q in (1, -1): wing(q, max(l, 3), u)
    sp = lambda l, p, i: spear(pick(l, .62, .7, .78, .84, .92), pick(l, '#9c958a', 'steel', 'steel', 'gold', glow('#bff4ff', 1.3)), pick(l, 'drift', 'wood', 'cream', 'cream', 'gold'), pick(l, 1, 1.15, 1.3, 1.45, 1.65), 'gold'); sh = lambda l, p, i: disc((.03, 0, 0), (1, 0, 0), .13+.012*l, .035, 'gold2') and None or ball(.055, 0, 0, .035, 'cream')
    C['glider'] = dict(height=1.85, tall=1.4, moves={**std, 'run': ['idle', [1]*8]}, weapons=[dict(bone='Spine', fn=wings, size=1.7, way='body', at=(-.10, 0, -.10)), fist('RightHand', sp, 1.45, out=.09), dict(bone='LeftHand', fn=sh, size=1.5, way='front', at=(.05, 0, 0), yaw=25)],
        keys=dict(run=[dict(lean=20+3*S1(i), head=-20, R=[.22, .20, -.16], gR=[1, 0, .25], L=[.12, .26, -.16]) for i in range(8)], idle=[dict(lean=2, R=[.12, .30, -.12], gR=[-.1, .3, 1], L=[.14, .26, -.18]), dict(lean=4, R=[.12, .31, -.09], gR=[-.1, .3, 1], L=[.14, .27, -.15])],
        atk=[dict(lean=4, head=6, R=[.2, .22, -.1], gR=[.1, .4, 1], L=[.2, .2, -.1]), dict(lean=14, head=12, R=[.24, .12, -.06], gR=[.1, .3, 1], L=[.26, .1, -.06]), dict(lean=-14, head=-24, R=[.10, .36, .24], gR=[.1, .6, 1], L=[.12, .36, .24]), dict(lean=-12, head=-20, R=[.10, .36, .20], gR=[.1, .6, 1], L=[.12, .36, .20]), dict(R=[.14, .3, -.02], gR=[.1, .5, 1], L=[.14, .28, -.05])]))
    ld = lambda l, p, i: ladle(l)
    C['mender'] = dict(height=1.5, tall=1.4, moves={**std, 'run': ['run', std['run'][1]]}, weapons=[fist('RightHand', ld, 1.55, out=.08)], keys=dict(atk=[dict(R=[.22, .22, -.05], gR=[.2, .1, 1], L=[.2, .2, -.1]), dict(lean=-6, R=[.10, .24, .30], gR=[-.4, .1, 1], L=[.15, .26, .1]), dict(lean=12, head=-8, R=[.40, .10, .10], gR=[1, 0, .5], L=[.3, .2, .05]), dict(lean=14, head=-8, R=[.38, -.02, .02], gR=[1, -.4, .2], L=[.28, .22, 0]), dict(R=[.22, .24, -.08], gR=[.2, .1, 1], L=[.14, .26, -.12])]))
    dg = lambda l, p, i: dagger(pick(l, .24, .28, .32, .36, .42), 'steel' if l > 1 else '#9c958a', pick(l, 'drift', 'bronze', 'iron', 'gold', 'gold'), w=pick(l, .03, .034, .038, .042, .048), glowc=None if l < 4 else pick(l, 0, 0, 0, '#b070ff', '#f070ff'))
    C['shade'] = dict(height=1.65, tall=1.4, moves=std, special=dict(run=bush, idle=bush), weapons=[fist(b, dg, 1.6, out=.08) for b in ('RightHand', 'LeftHand')], keys=dict(atk=[dict(lean=6, twist=-15, R=[-.05, .24, .02], gR=[1, 0, .2], L=[.24, .08, -.02], gL=[1, 0, .1]), dict(lean=0, twist=-35, R=[-.16, .22, .10], gR=[1, 0, .1], L=[.3, .02, 0], gL=[1, 0, .2]), dict(lean=26, head=-14, twist=25, R=[.46, .04, 0], gR=[1, 0, 0], L=[-.05, .26, -.05], gL=[.6, .6, .3]), dict(lean=28, head=-14, twist=-25, R=[.02, .28, -.05], gR=[.3, .8, .3], L=[.44, .02, .0], gL=[1, 0, 0]), dict(lean=10, R=[.2, .24, -.1], gR=[1, 0, .4], L=[.22, .2, -.08], gL=[1, 0, .4])]))
    def stf(l, p, i):
        k = pick(l, .9, 1.1, 1.25, 1.45, 1.7); Ln = pick(l, .72, .78, .84, .9, .98); r = .022; H = Ln*.58; c = pick(l, 'drift', 'dark', 'iron', 'steel', 'gold'); z = '#4fd4ff'; rod((0, 0, -Ln*.42), (0, 0, H-.03), r, c)
        for q in (1, -1): sweep([(0, 0, H-.07), (q*.075*k, 0, H-.02), (q*.085*k, 0, H+.06*k), (q*.05*k, 0, H+.13*k)], [r, r*1.1, r*.9, .005], c)
        zig((0, 0, H-.03), (0, 0, H+.14*k), .017*k, 4, .035, z, 2.6, l+i); ball(0, 0, H+.04*k, .036*k, glow('#d8f8ff', 1.2))
        if p == 'atk' and i in (1, 2, 3): [zig((0, 0, H+.05*k), (.22*k*math.cos(a), .22*k*math.sin(a), H+.14*k), .012*k, 5, .05, z, 2.8, l+i+int(a*3)) for a in (.4, 2.3, 4.4)]
    C['spark'] = dict(height=1.7, tall=1.4, moves=std, weapons=[fist('RightHand', stf, 1.4, out=.08)], keys=dict(atk=[dict(lean=-2, R=[.12, .26, .05], gR=[-.2, .1, 1], L=[.15, .2, 0]), dict(lean=-10, head=-6, R=[.02, .22, .36], gR=[-.35, .1, 1], L=[.05, .3, .25]), dict(lean=20, head=-10, R=[.42, .10, .08], gR=[.95, -.1, .5], L=[.3, .18, .12]), dict(lean=16, head=-10, R=[.40, .12, .04], gR=[.8, -.1, .7], L=[.25, .22, .08]), dict(R=[.18, .26, -.06], gR=[.15, 0, 1], L=[.12, .26, -.15])]))
    C['titan'] = dict(height=2.55, tall=1.4, moves={**std, 'run': ['walk', None]}, weapons=[fist('RightHand', lambda l, p, i: anchor(l), 1.35, out=.12)], keys=dict(atk=over(lean=26), run=[dict(square=0, R=[.12, .34, -.10], gR=[-.5, .25, 1])], idle=[dict(R=[.14, .34, -.16], gR=[-.4, .25, 1], L=[.08, .36, -.2]), dict(lean=2, R=[.14, .35, -.14], gR=[-.4, .25, 1], L=[.08, .37, -.18])]))
    C['thief'] = dict(height=2.15, tall=1.4, moves=std, weapons=[dict(bone='LeftShoulder', fn=lambda l, p, i: raven(None, l), size=1.05, way='body', at=(.02, .20, .06), hide=['fall', 'atk'])], keys=dict(atk=[dict(R=[.14, .2, .05], L=[.05, .2, -.2]), dict(lean=-8, twist=-20, R=[.0, .22, .24], L=[.05, .2, -.2]), dict(lean=14, twist=14, head=-8, R=[.34, .06, .10], L=[-.05, .2, -.2]), dict(lean=10, twist=10, R=[.33, .06, .13], L=[-.05, .2, -.2]), dict(R=[.16, .2, -.05], L=[.05, .2, -.2])]))
def bush(g, c, l, pose, i):
    """Skuld in disguise: the bush itself hops along."""
    from mathutils import Matrix
    _, ms, _ = g.grab(g.D+'/bush.glb'); run_ = pose[:3] == 'run'; t = i/8 if run_ else i/2; hop = abs(math.sin(2*math.pi*t))*.16 if run_ else 0; rock = 7*math.sin(2*math.pi*t) if run_ else 0; sq = (1-.10*math.cos(4*math.pi*t)) if run_ else 1+.02*(i or -1); turn = -68 if pose[-1] == 'b' else 20
    z0 = min((o.matrix_world @ g.Vector(v)).z for o in ms for v in o.bound_box); z1 = max((o.matrix_world @ g.Vector(v)).z for o in ms for v in o.bound_box); s = 1.5*g.mc.LS[l]/(z1-z0)
    M = Matrix.Translation((.5, -.5, hop*g.mc.LS[l])) @ Matrix.Rotation(-math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.radians(rock), 4, 'X') @ Matrix.Rotation(math.pi/2, 4, 'Z') @ Matrix.Diagonal((s/sq**.5, s/sq**.5, s*sq, 1)) @ Matrix.Translation((0, 0, -z0))
    dg = g.bpy.context.evaluated_depsgraph_get(); [g.bake(o, M, dg, l) for o in ms]
