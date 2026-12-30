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
    def stilt(l, p, i): H = ST[l]/1.0; c = pick(l, '#d9c7a0', '#e8c78a', '#e0b06c', '#b9c4d2', 'gold'); m = pick(l, 'rope', 'leather', 'red', 'steel', 'cream'); rod((.05, .02, 0), (H+.10, .0, 0), .040, c, .034); [rod((x, .01, 0), (x+.05, .01, 0), .052, m) for x in (.075, H*.55+.05, H+.045)]
    def bow_(l, p, i): pull = [.05, .20, 0, 0, 0][i] if p == 'atk' else 0; bow(pick(l, .50, .56, .62, .68, .74), pick(l, 'drift', 'wood', 'dark', 'steel', 'gold'), pick(l, 'rope', 'leather', 'red', 'gold', 'red'), pull, p == 'atk' and i < 2, 1.25, 'cream' if l < 5 else glow('rune', 2), r=.026)
    A = dict(gL=[0, 0, 1], xL=[1, 0, 0], stand=[-.07, .10]); up = [[.05, .05, -.05]]
    C['archer'] = dict(face=3.15, height=1.55, tall=1.4, moves={**std, 'run': ['walk', None]}, lift=lambda l, p, i: 0 if p == 'fall' else (ST[l]+.05)*1.55*1.55/1.4*.97, turn=dict(atkf=-10), weapons=[fist('LeftHand', bow_, 1.5, out=.08), *[dict(bone=b+'Leg', end=b+'Foot', fn=stilt, size=1.55, way='limb', hide=['fall']) for b in ('Left', 'Right')]],
        keys=dict(atk=[dict(twist=-30, L=[.30, .05, -.02], R=[.22, .02, -.04], **A), dict(twist=-50, lean=-4, L=[.40, -.05, .03], R=[.02, .18, .03], **A), dict(twist=-50, lean=-6, L=[.40, -.05, .04], R=[-.12, .24, .06], **A), dict(twist=-45, L=[.38, -.03, .02], R=[-.08, .28, .02], **A), dict(twist=-20, L=[.30, .1, -.10], R=[.05, .26, -.2], **A)],
        run=[dict(square=0, L=[.20, .24, -.12], gL=[.35, 0, 1], xL=[1, 0, -.3], R=[.05+.10*S1(q), .24, -.22]) for q in range(8)], idle=[dict(L=[.18, .24, -.14], gL=[.1, .2, 1], xL=[1, 0, 0], R=[.02, .28, -.25], stand=[.02, .11]), dict(lean=2, L=[.18, .24, -.12], gL=[.1, .2, 1], xL=[1, 0, 0], R=[.02, .29, -.24], stand=[.02, .11])],
        win=[dict(lean=-6, L=[.05, .24, .34], gL=[0, .2, 1], xL=[1, 0, 0], R=[.05, .28, .25], stand=[0, .10]), dict(lean=-9, L=[.05, .20, .42], gL=[0, .1, 1], xL=[1, 0, 0], R=[.05, .24, .36], stand=[0, .10])]))
    C['breaker'] = dict(height=1.6, tall=1.4, moves=std, weapons=[], keys=dict(atk=[dict(lean=-4, R=[.05, .3, .2], L=[.05, .3, .2]), dict(lean=-12, R=[-.02, .28, .35], L=[-.02, .28, .35]), dict(lean=16, R=[.3, .25, .15], L=[.3, .25, .15]), dict(lean=20, R=[.3, .3, .0], L=[.3, .3, .0]), dict(R=[.05, .32, .15], L=[.05, .32, .15])]))
    dr = dict(L=[.26, .24, -.22])
    C['heavy'] = dict(face=3.15, height=2.1, tall=1.4, moves={**std, 'run': ['walk', None]}, weapons=[fist('RightHand', lambda l, p, i: ham(l), 1.5, out=.10), dict(bone='LeftHand', fn=lambda l, p, i: door_(l), size=1.35, way='front', at=(.08, .02, .0), yaw=20, hide=['fall'])],
        keys=dict(atk=[{**k, **dr} for k in over()], run=[dict(square=0, **dr)], idle=[dict(square=1, **dr), dict(square=1, lean=2, **dr)], win=[dict(R=[.0, .25, .40], gR=[0, .2, 1], lean=-6, **dr), dict(R=[.0, .22, .46], gR=[0, .1, 1], lean=-10, **dr)]))
    hn = lambda l, p, i: warhorn(l); SW = lambda l, p, i: sword(pick(l, .50, .56, .62, .68, .76), pick(l, '#9c958a', 'steel', 'steel', 'steel', 'steel'), pick(l, 'drift', 'bronze', 'gold', 'gold', 'gold'), w=pick(l, .036, .04, .046, .05, .056), glowc=None if l < 5 else 'rune')
    hl = dict(L=[.16, .26, -.20])
    C['warden'] = dict(grey=1, leather={1: '#a08058', 2: '#8a5a34', 4: '#4a4658', 5: '#eef2fa'}, height=2.0, tall=1.4, moves=std, weapons=[fist('RightHand', SW, 1.6, out=.09), dict(bone='LeftHand', fn=hn, size=1.15, way='front', at=(.02, 0, .02), yaw=20)], keys=dict(atk=[{**k, **hl} for k in over(lean=24)], win=[dict(R=[.02, .24, .40], gR=[0, .15, 1], lean=-8, L=[.24, -.02, .10]), dict(R=[.02, .22, .46], gR=[0, .1, 1], lean=-14, L=[.24, -.02, .12])]))
    def wings(l, p, i):
        u = 20+36*S1(i) if p == 'run' else [40, 62, -12, 4, 26][i] if p == 'atk' else 4 if p == 'fall' else 26+18*(1 if i else -1)
        for q in (1, -1): wing(q, max(l, 3), u)
    sp = lambda l, p, i: spear(pick(l, .62, .7, .78, .84, .92), pick(l, '#9c958a', 'steel', 'steel', 'gold', glow('#bff4ff', 1.3)), pick(l, 'drift', 'wood', 'cream', 'cream', 'gold'), pick(l, 1, 1.15, 1.3, 1.45, 1.65), 'gold'); sh = lambda l, p, i: disc((.03, 0, 0), (1, 0, 0), .13+.012*l, .035, 'gold2') and None or ball(.055, 0, 0, .035, 'cream')
    C['glider'] = dict(face=3.15, height=1.85, tall=1.4, moves={**std, 'run': ['idle', [1]*8]}, weapons=[dict(bone='Spine', fn=wings, size=1.55, way='body', at=(.0, 0, -.40)), fist('RightHand', sp, 1.45, out=.09), dict(bone='LeftHand', fn=sh, size=1.5, way='front', at=(.05, 0, 0), yaw=25)],
        keys=dict(run=[dict(lean=20+3*S1(i), head=-20, FR=[-.16+.03*S1(i), .07, -.38], FL=[-.26-.03*S1(i), .07, -.34], R=[.22, .20, -.16], gR=[1, 0, .25], L=[.12, .26, -.16]) for i in range(8)], idle=[dict(lean=2, R=[.12, .30, -.12], gR=[-.1, .3, 1], L=[.14, .26, -.18]), dict(lean=4, R=[.12, .31, -.09], gR=[-.1, .3, 1], L=[.14, .27, -.15])],
        atk=[dict(lean=4, head=6, R=[.2, .22, -.1], gR=[.1, .4, 1], L=[.2, .2, -.1]), dict(lean=14, head=12, R=[.24, .12, -.06], gR=[.1, .3, 1], L=[.26, .1, -.06]), dict(lean=-14, head=-24, R=[.10, .36, .24], gR=[.1, .6, 1], L=[.12, .36, .24]), dict(lean=-12, head=-20, R=[.10, .36, .20], gR=[.1, .6, 1], L=[.12, .36, .20]), dict(R=[.14, .3, -.02], gR=[.1, .5, 1], L=[.14, .28, -.05])]))
    ld = lambda l, p, i: ladle(l)
    C['mender'] = dict(grey=1, height=1.5, tall=1.4, moves={**std, 'run': ['run', std['run'][1]]}, weapons=[fist('RightHand', ld, 1.55, out=.08)], keys=dict(atk=[dict(R=[.22, .22, -.05], gR=[.2, .1, 1], L=[.2, .2, -.1]), dict(lean=-6, R=[.10, .24, .30], gR=[-.4, .1, 1], L=[.15, .26, .1]), dict(lean=12, head=-8, R=[.40, .10, .10], gR=[1, 0, .5], L=[.3, .2, .05]), dict(lean=14, head=-8, R=[.38, -.02, .02], gR=[1, -.4, .2], L=[.28, .22, 0]), dict(R=[.22, .24, -.08], gR=[.2, .1, 1], L=[.14, .26, -.12])]))
    rein = dict(L=[.24, .03, -.24])
    C['blur'] = dict(grey=0, height=1.55, tall=1.4, moves=std, special={k: ride for k in ('run', 'idle', 'atk', 'win', 'fall')}, weapons=[fist('RightHand', lambda l, p, i: pan(l), 1.6)], ride=dict(
        run=[dict(lean=14+4*S1(q), head=-8, R=[-.02, .26, .16+.05*S1(q)], gR=[-.35, .35, 1], xR=[1, 0, .3], **rein) for q in range(8)], idle=[dict(R=[.16, .28, -.16], gR=[.4, .3, 1], xR=[1, 0, 0], **rein), dict(lean=2, R=[.16, .29, -.14], gR=[.4, .3, 1], xR=[1, 0, 0], **rein)],
        win=[dict(lean=-4, R=[.02, .24, .34], gR=[0, .3, 1], xR=[1, 0, 0], **rein), dict(lean=2, R=[.02, .2, .42], gR=[0, .1, 1], xR=[1, 0, 0], **rein)],
        atk=[dict(R=[-.04, .28, .16], gR=[-.4, .3, 1], xR=[1, 0, 0], **rein), dict(lean=-8, R=[-.08, .2, .38], gR=[-.8, .2, .8], xR=[.7, 0, .7], **rein), dict(lean=22, head=-8, R=[.38, .16, .04], gR=[1, .1, .25], xR=[0, 0, -1], **rein), dict(lean=24, head=-8, R=[.36, .12, -.10], gR=[.9, .1, -.3], xR=[-.3, 0, -1], **rein), dict(lean=6, R=[.18, .28, .0], gR=[.5, .3, .8], xR=[1, 0, -.3], **rein)]))
    dg = lambda l, p, i: dagger(pick(l, .24, .28, .32, .36, .42), 'steel' if l > 1 else '#9c958a', pick(l, 'drift', 'bronze', 'iron', 'gold', 'gold'), w=pick(l, .03, .034, .038, .042, .048), glowc=None if l < 4 else pick(l, 0, 0, 0, '#b070ff', '#f070ff'))
    C['shade'] = dict(face=3.15, height=1.65, tall=1.4, moves=std, special=dict(run=bush, idle=bush), weapons=[fist(b, dg, 1.6, out=.08) for b in ('RightHand', 'LeftHand')], keys=dict(atk=[dict(lean=6, twist=-15, R=[-.05, .24, .02], gR=[1, 0, .2], L=[.24, .08, -.02], gL=[1, 0, .1]), dict(lean=0, twist=-35, R=[-.16, .22, .10], gR=[1, 0, .1], L=[.3, .02, 0], gL=[1, 0, .2]), dict(lean=26, head=-14, twist=25, R=[.46, .04, 0], gR=[1, 0, 0], L=[-.05, .26, -.05], gL=[.6, .6, .3]), dict(lean=28, head=-14, twist=-25, R=[.02, .28, -.05], gR=[.3, .8, .3], L=[.44, .02, .0], gL=[1, 0, 0]), dict(lean=10, R=[.2, .24, -.1], gR=[1, 0, .4], L=[.22, .2, -.08], gL=[1, 0, .4])]))
    def stf(l, p, i):
        k = pick(l, .9, 1.1, 1.25, 1.45, 1.7); Ln = pick(l, .72, .78, .84, .9, .98); r = .022; H = Ln*.58; c = pick(l, 'drift', 'dark', 'iron', 'steel', 'gold'); z = '#4fd4ff'; rod((0, 0, -Ln*.42), (0, 0, H-.03), r, c)
        for q in (1, -1): sweep([(0, 0, H-.07), (q*.075*k, 0, H-.02), (q*.085*k, 0, H+.06*k), (q*.05*k, 0, H+.13*k)], [r, r*1.1, r*.9, .005], c)
        zig((0, 0, H-.03), (0, 0, H+.14*k), .017*k, 4, .035, z, 2.6, l+i); ball(0, 0, H+.04*k, .036*k, glow('#d8f8ff', 1.2))
        if p == 'atk' and i in (1, 2, 3): [zig((0, 0, H+.05*k), (.22*k*math.cos(a), .22*k*math.sin(a), H+.14*k), .012*k, 5, .05, z, 2.8, l+i+int(a*3)) for a in (.4, 2.3, 4.4)]
    C['spark'] = dict(grey=1, height=1.7, tall=1.4, moves=std, weapons=[fist('RightHand', stf, 1.4, out=.08)], keys=dict(atk=[dict(lean=-2, R=[.12, .26, .05], gR=[-.2, .1, 1], L=[.15, .2, 0]), dict(lean=-10, head=-6, R=[.02, .22, .36], gR=[-.35, .1, 1], L=[.05, .3, .25]), dict(lean=20, head=-10, R=[.42, .10, .08], gR=[.95, -.1, .5], L=[.3, .18, .12]), dict(lean=16, head=-10, R=[.40, .12, .04], gR=[.8, -.1, .7], L=[.25, .22, .08]), dict(R=[.18, .26, -.06], gR=[.15, 0, 1], L=[.12, .26, -.15])]))
    def fire(l, p, i):                         # the furnace door in his chest
        f = pick(l, '#ff9a3a', '#ff8a1f', '#ff7a14', '#ff5a12', '#ffd23a'); f2 = '#ffd86a' if l < 5 else '#fff6c0'; disc((0, 0, 0), (1, 0, 0), .112, .03, glow(f, 1.5), 22)
        for y, h in ((-.05, .07), (0, .11), (.048, .08)): sweep([(.018, y, -.085), (.022, y*1.1, -.085+h*.6), (.018, y*.9, -.085+h*1.3)], [.030, .024, .004], glow(f2, 1.6), .5)
        for y in (-.055, 0, .055): rod((.035, y, -.10), (.035, y, .10), .010, '#2a2530')
        torus((.02, 0, 0), (1, 0, 0), .118, .020, pick(l, '#8a5a3e', 'iron', 'steel', 'bronze', 'gold'), 22)
    def eyes(l, p, i): f = pick(l, '#ff9a3a', '#ff8a1f', '#ff7a14', '#ff5a12', '#ffd23a'); [sweep([(0, q*.018, -.006), (-.008, q*.066, .012)], [.012, .013], glow(f, 2)) for q in (1, -1)]
    C['titan'] = dict(height=2.55, tall=1.4, moves={**std, 'run': ['walk', None]}, weapons=[fist('RightHand', lambda l, p, i: anchor(l), 1.25), dict(bone='Spine', fn=fire, size=1, way='body', face=1, at=(.345, 0, -.035)), dict(bone='Head', fn=eyes, size=1, way='body', face=1, at=(.262, 0, .10))], keys=dict(atk=over(lean=26), run=[dict(square=0, R=[.12, .34, -.10], gR=[-.5, .25, 1])], idle=[dict(R=[.14, .34, -.16], gR=[-.4, .25, 1], L=[.08, .36, -.2]), dict(lean=2, R=[.14, .35, -.14], gR=[-.4, .25, 1], L=[.08, .37, -.18])]))
    C['thief'] = dict(face=3.15, height=2.15, tall=1.4, moves=std, weapons=[dict(bone='LeftShoulder', fn=lambda l, p, i: raven(None, l), size=1.05, way='body', at=(.02, .20, .06), hide=['fall', 'atk'])], keys=dict(atk=[dict(R=[.14, .2, .05], L=[.05, .2, -.2]), dict(lean=-8, twist=-20, R=[.0, .22, .24], L=[.05, .2, -.2]), dict(lean=14, twist=14, head=-8, R=[.34, .06, .10], L=[-.05, .2, -.2]), dict(lean=10, twist=10, R=[.33, .06, .13], L=[-.05, .2, -.2]), dict(R=[.16, .2, -.05], L=[.05, .2, -.2])]))
def place(g, back, L, x=0, y=0, z=0, pitch=0, roll=0, s=1):
    """World matrix for something that faces the enemy like the warriors do. x forward, y to its left, z up, in tiles at level 3."""
    from mathutils import Matrix
    return Matrix.Translation((.5, -.5, 0)) @ Matrix.Rotation(-math.radians(-68 if back else 20), 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'Z') @ Matrix.Scale(L, 4) @ Matrix.Translation((y, -x, z)) @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y') @ Matrix.Scale(s, 4)
def bush(g, c, l, pose, i):
    """Skuld in disguise: the bush itself hops along, eyes and all."""
    from mathutils import Matrix
    run_ = pose[:3] == 'run'; t = i/8 if run_ else i/2; hop = abs(math.sin(2*math.pi*t))*.16 if run_ else 0; rock = 8*math.sin(2*math.pi*t) if run_ else 0; sq = (1-.10*math.cos(4*math.pi*t)) if run_ else 1+.015*(1 if i else -1)
    with g.vk.group() as q:
        shrub(l); ball(.10, 0, .30, .17, '#1c1426', 1, 1.1, .9)
        for y in (.062, -.062): ball(.255, y, .335, .046, glow('#ffe45a' if l < 5 else '#f070ff', 1.3)); ball(.296, y+.006, .335, .018, '#15101c')
        for y in (.09, -.09): sweep([(.0, y, -.02), (.02, y, -.12)], [.05, .045], '#3a3040'); ball(.055, y, -.135, .06, '#6a4a30', 1.4, .9, .7)
    g.bpy.context.view_layer.update(); W = place(g, pose[-1] == 'b', g.mc.LS[l], z=hop+.32, roll=rock) @ Matrix.Rotation(-math.pi/2, 4, 'Z') @ Matrix.Diagonal((1.75/sq**.5, 1.75/sq**.5, 1.75*sq, 1))
    for o in q.objs: o.matrix_basis = W @ o.matrix_basis
def ride(g, c, l, pose, i):
    """Sigrun on Gruff. He gallops and butts, she whacks."""
    V = g.Vector; from mathutils import Matrix
    pz, back = pose[:-1], pose[-1] == 'b'; L = g.mc.LS[l]; t = i/8; S = 1.42; _, ms, _ = g.grab(g.D+'/ram.run.glb'); th = 2*math.pi*t
    z, pitch, x, roll, amp = dict(run=(.10*max(0, math.sin(th)), 11*math.cos(th), 0, 0, 38), idle=(0, 1*(i or -1), 0, 0, 0), win=(.12*i, -16*i-6, 0, 0, 0), fall=(-.40, 0, -.25, 82, 8), atk=([0, .02, .06, .02, 0][i % 5], [-6, -15, 15, 18, 4][i % 5], [-.05, -.16, .24, .20, .05][i % 5], 0, [4, 14, 24, 14, 4][i % 5]))[pz]
    M = place(g, back, L, x=x, z=z+.44*S) @ Matrix.Rotation(math.radians(pitch), 4, 'X') @ Matrix.Rotation(math.radians(roll), 4, 'Y') @ Matrix.Scale(S, 4)
    dg = g.bpy.context.evaluated_depsgraph_get()
    for o in ms:
        b = g.bake(o, M, dg, l); inv = o.matrix_world.inverted()
        if amp:
            for v in b.data.vertices:
                p = o.matrix_world @ v.co; w = max(0, min(1, (-.14-p.z)/.14))
                if not w: continue
                f = p.y < .08; ph = (0 if f else math.pi*.9)+(.5 if p.x > 0 else 0); a = math.radians(amp)*(math.sin(th+ph) if pz == 'run' else (-1 if f else 1)); py = -.17 if f else .28; kn = max(0, min(1, (-.27-p.z)/.05))*max(0, math.cos(th+ph))*.9 if pz == 'run' else 0
                r = V((0, p.y-py, p.z+.12)); r = Matrix.Rotation(-a*w, 3, 'X') @ r
                v.co = inv @ V((p.x, py+r.y+kn*.05, -.12+r.z+kn*.06))
    fl = pz == 'fall'; arm, rs = g.stand('blur', 'fall' if fl else 'idle', c['moves'][pz][1] if fl else [1], i); H = 1.55/1.4
    if not fl:
        k = dict(c['ride'][pz][i % len(c['ride'][pz])]); k.setdefault('lean', 0); k['lean'] -= 18; k['head'] = k.get('head', 0)-8; k['FR'] = k['FL'] = [.17, .21, -.20]; g.pose_arms(arm, k, 1.4)
    dg = g.bpy.context.evaluated_depsgraph_get(); hip = g.bone_m(arm, 'Hips').translation
    if fl: R = place(g, back, L, x=.45) @ Matrix.Scale(H, 4) @ Matrix.Translation((-hip.x, -hip.y, 0))
    else: R = M @ Matrix.Scale(1/S, 4) @ Matrix.Translation((0, .10*S, .255*S)) @ Matrix.Scale(H, 4) @ Matrix.Translation(-hip)
    for o in rs: g.bake(o, R, dg, l)
    for w in c['weapons']: g.hold(w, arm, R, dg, l, pz, i, back)
