"""Warriors made from real 3D models (Meshy: concept picture -> model -> skeleton -> library moves), rendered with the same camera and light as everything else.
Models live outside the repo (they are big): $GLB_DIR/<key>.glb plus <key>.<move>.glb and weapons. CREW below says which moves and frames make each pose.
    m_glb.py --row out.png brawler.runf_3_1 ...    a quick look
    m_glb.py --final brawler:3                     real pictures into $VK_OUT"""
import sys, os, math, json, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import m_crew as mc, vk
from vk import *
from mathutils import Matrix, Vector
D = os.environ.get('GLB_DIR', '/tmp/meshy/crew')
_C = {}
def grab(path):
    """Import a glb into its own hidden collection. -> (armature or None, meshes, action)"""
    if path in _C: return _C[path]
    before = set(bpy.data.objects); acts = set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]; arm = next((o for o in new if o.type == 'ARMATURE'), None); ms = [o for o in new if o.type == 'MESH' and not o.name.startswith('Icosphere')]
    for o in new:
        if o.name.startswith('Icosphere'): bpy.data.objects.remove(o); continue
        o.hide_render = True; o['src'] = 1
    for o in ms:
        for m in o.data.materials: soften(m)
    a = [x for x in bpy.data.actions if x not in acts]; _C[path] = r = (arm, ms, a[0] if a else None); return r
def soften(m):
    """Matte toy finish: no hard shine, colours a touch richer so they hold up at 100 px."""
    if not m or not m.use_nodes: return
    n, k = m.node_tree.nodes, m.node_tree.links; b = next((q for q in n if q.type == 'BSDF_PRINCIPLED'), None)
    if not b: return
    i = b.inputs['Base Color']
    if i.links:
        s = i.links[0].from_socket; h = n.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1.12; h.inputs['Value'].default_value = 1.18; k.new(s, h.inputs['Color']); k.new(h.outputs['Color'], i)
    if b.inputs['Metallic'].links: s = b.inputs['Metallic'].links[0].from_socket; q = n.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = .45; k.new(s, q.inputs[0]); k.new(q.outputs[0], b.inputs['Metallic'])
    if b.inputs['Normal'].links: pass
# height = how tall the model stands in tiles (z) at level 3; moves = pose -> (file suffix, frames); weapons = (file, bone, matrix)
CREW = json.load(open(D+'/crew.json')) if os.path.exists(D+'/crew.json') else {}
def bone_m(arm, name): p = arm.pose.bones[name]; return arm.matrix_world @ p.matrix
def aim(arm, name, d, twist=None):
    """Turn one bone so it points along world direction d."""
    p = arm.pose.bones[name]; W = arm.matrix_world; m = (W @ p.matrix).to_3x3().normalized(); cur = m @ Vector((0, 1, 0)); q = cur.rotation_difference(Vector(d).normalized())
    n = (q.to_matrix() @ m).to_4x4(); n.translation = (W @ p.matrix).translation; sc = p.matrix.to_scale(); p.matrix = (W.inverted() @ n).normalized() if 0 else Matrix.LocRotScale((W.inverted() @ n).translation, (W.to_3x3().normalized().inverted() @ n.to_3x3()).to_quaternion(), sc); bpy.context.view_layer.update()
def rot(arm, name, ax, deg):
    p = arm.pose.bones[name]; W = arm.matrix_world; m = (W @ p.matrix); n = Matrix.Rotation(math.radians(deg), 3, Vector(ax)) @ m.to_3x3().normalized()
    p.matrix = Matrix.LocRotScale(p.matrix.translation, (W.to_3x3().normalized().inverted() @ n).to_quaternion(), p.matrix.to_scale()); bpy.context.view_layer.update()
GRIP = {}
def pose_arms(arm, k, tall):
    """A hand-made moment on top of a library move. k: lean (deg forward), twist, head, R / L = where the fist goes, from between the shoulders, in body heights (forward, to its own side, up); gR / gL = which way the weapon points, same axes."""
    act = arm.animation_data.action; keep = {p.name: p.matrix_basis.copy() for p in arm.pose.bones}; arm.animation_data.action = None
    for p in arm.pose.bones: p.matrix_basis = keep[p.name]
    bpy.context.view_layer.update(); GRIP.clear(); fw, rt, up = Vector((0, -1, 0)), Vector((-1, 0, 0)), Vector((0, 0, 1))
    if k.get('square', 1):                      # face the front first
        s = bone_m(arm, 'RightArm').translation-bone_m(arm, 'LeftArm').translation; rot(arm, 'Hips', up, math.degrees(math.atan2(rt.y, rt.x)-math.atan2(s.y, s.x)))
    for b in ('Spine02', 'Spine01', 'Spine'): rot(arm, b, rt, -k.get('lean', 0)/3); rot(arm, b, up, k.get('twist', 0)/3)
    if 'head' in k: rot(arm, 'Head', rt, -k['head'])
    mid = (bone_m(arm, 'RightArm').translation+bone_m(arm, 'LeftArm').translation)/2
    for S_, side in (('Right', 1), ('Left', -1)):
        if S_[0] not in k: continue
        f, o, u = k[S_[0]]; t = mid+(fw*f+rt*side*o+up*u)*tall; a = bone_m(arm, S_+'Arm').translation; e = bone_m(arm, S_+'ForeArm').translation; h = bone_m(arm, S_+'Hand').translation
        l1, l2 = (e-a).length, (h-e).length; v = t-a; d = min(max(v.length, abs(l1-l2)*1.05+.001), (l1+l2)*.985); v.normalize(); x = (l1*l1-l2*l2+d*d)/(2*d); y = math.sqrt(max(0, l1*l1-x*x))
        pole = Vector(rt)*side*k.get('elbow', .8)-up*.6-fw*.2; pole = (pole-v*pole.dot(v)).normalized(); E = a+v*x+pole*y; T = a+v*d
        aim(arm, S_+'Arm', E-a); aim(arm, S_+'ForeArm', T-E); hd = Vector(T-E)
        if 'g'+S_[0] in k: g = k['g'+S_[0]]; GRIP[S_+'Hand'] = (fw*g[0]+rt*side*g[1]+up*g[2]).normalized()
        if 'h'+S_[0] in k: q = k['h'+S_[0]]; hd = fw*q[0]+rt*side*q[1]+up*q[2]
        aim(arm, S_+'Hand', hd)
_L = {}
def levelled(m, l, wpn=0):
    """The same material in a level's own colours: leather and cloth (dark warm parts) and iron (grey parts) change, skin and hair don't."""
    if l == 3 or not m or not m.node_tree: return m
    if (m.name, l) in _L: return _L[m.name, l]
    q = _L[m.name, l] = m.copy(); n, k = q.node_tree.nodes, q.node_tree.links; b = next(x for x in n if x.type == 'BSDF_PRINCIPLED'); i = b.inputs['Base Color']
    if not i.links: return q
    src = i.links[0].from_socket; sep = n.new('ShaderNodeSeparateColor'); sep.mode = 'HSV'; k.new(src, sep.inputs[0])
    def ramp(sock, a, b_, c, d):          # 1 between b_ and c, fading to 0 at a and d
        o = []
        for x, y in ((a, b_), (d, c)): r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = x; r.inputs['From Max'].default_value = y; k.new(sock, r.inputs['Value']); o.append(r.outputs['Result'])
        return mul(*o)
    def mul(x, y): z = n.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; k.new(x, z.inputs[0]); k.new(y, z.inputs[1]); return z.outputs[0]
    H, S, V = sep.outputs; leather = mul(ramp(V, .012, .022, .13, .2), ramp(S, .25, .4, 1.1, 1.2)); iron = mul(ramp(V, .05, .1, .75, .85), ramp(S, -.2, -.1, .34, .42))
    if wpn: iron = mul(ramp(V, .02, .05, 1.1, 1.2), ramp(H, .48, .54, .68, .72))      # a weapon's steel is painted blue-grey
    c = src
    for mask, col, gain in ((leather, LEATHER[l], 7), (iron, IRON[l], 1.5 if wpn else 2.1)):
        v = n.new('ShaderNodeMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = gain; k.new(V, v.inputs[0]); t = n.new('ShaderNodeMix'); t.data_type = 'RGBA'; t.blend_type = 'MULTIPLY'; t.inputs['Factor'].default_value = 1; t.inputs[6].default_value = (*vk.hx(col), 1); k.new(v.outputs[0], t.inputs[7])
        x = n.new('ShaderNodeMix'); x.data_type = 'RGBA'; k.new(mask, x.inputs['Factor']); k.new(c, x.inputs[6]); k.new(t.outputs[2], x.inputs[7]); c = x.outputs[2]
    k.new(c, i); return q
LEATHER = {1: '#b08a5c', 2: '#8a5530', 4: '#2f4f8f', 5: '#c01f2c'}; IRON = {1: '#8d7a64', 2: '#a9adb4', 4: '#5d6f92', 5: '#ffc232'}
def bake(src, M, dg, l=3, wpn=0):
    e = src.evaluated_get(dg); me = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg)
    for j, m in enumerate(list(me.materials)): me.materials[j] = levelled(m, l, wpn)
    o = bpy.data.objects.new('b', me); bpy.context.scene.collection.objects.link(o); o.matrix_basis = M @ src.matrix_world; o.matrix_basis = o.matrix_basis.copy()
    return o
def model(name):
    if name.startswith('face.'): return face(name)
    key, rest = name.split('.'); pose, l, i = rest.split('_'); l, i = int(l), int(i); c = CREW[key]; pz, back = pose[:-1], pose[-1] == 'b'
    mv, frames = c['moves'][pz]; arm, ms, act = grab(f'{D}/{key}.{mv}.glb'); f = frames[i % len(frames)]
    GRIP.clear(); arm.animation_data.action = act; bpy.context.scene.frame_set(int(f), subframe=f % 1); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    key_ = c.get('keys', {}).get(pz)
    if key_: pose_arms(arm, key_[i % len(key_)], c['tall']); dg = bpy.context.evaluated_depsgraph_get()
    turn = c.get('turn', {}).get(pose, -68 if back else 20); s = c['height']/c['tall']*mc.LS[l]
    hip = bone_m(arm, 'Hips').translation; off = Matrix.Translation((-hip.x, -hip.y, 0)) if c.get('pin', 1) else Matrix.Identity(4)      # stay on the spot
    M = Matrix.Translation((.5, -.5, c.get('lift', 0))) @ Matrix.Rotation(-math.radians(turn), 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'Z') @ Matrix.Scale(s, 4) @ off
    keep = [bake(o, M, dg, l) for o in ms]
    for w in c.get('weapons', []):         # held in a fist: the handle runs along what is "forward" when the arm hangs, the blade faces where the knuckles point
        if pz in w.get('hide', []): continue
        _, wm, _ = grab(f'{D}/{w["file"]}.glb'); A = arm.matrix_world.to_3x3().normalized(); rest = A @ arm.data.bones[w['bone']].matrix_local.to_3x3().normalized(); now = bone_m(arm, w['bone']); Q = now.to_3x3().normalized() @ rest.inverted()
        down = (rest @ Vector((0, 1, 0))).normalized(); z = Vector(w.get('along', (0, -1, 0))); z = (z-down*z.dot(down)).normalized(); x = down*w.get('flip', 1); y = z.cross(x); B = Matrix((x, y, z)).transposed()
        if w['bone'] in GRIP:                    # hand-made pose: the weapon points exactly where asked, blade towards the front and down
            z = GRIP[w['bone']]; x = Vector((0, -1, -.8))*w.get('flip', 1); x = (x-z*x.dot(z)).normalized(); y = z.cross(x); B = Q.inverted() @ Matrix((x, y, z)).transposed()
        W = Matrix.Translation(now.translation+Q @ down*w.get('out', .09)+Q @ Vector(w.get('shift', (0, 0, 0)))) @ (Q @ B).to_4x4() @ Matrix.Scale(w['size']*(.76+.08*l), 4) @ Matrix.Translation((0, 0, -w.get('grip', 0)))
        for o in wm: bake(o, M @ W, dg, l, 1)
def face(name):
    key, l = name[5:].split('_'); l = int(l); c = CREW[key]; mv, frames = c['moves']['idle']; arm, ms, act = grab(f'{D}/{key}.{mv}.glb'); GRIP.clear(); arm.animation_data.action = act; bpy.context.scene.frame_set(int(frames[0])); bpy.context.view_layer.update()
    pose_arms(arm, dict(lean=c.get('facelean', -14), head=c.get('facehead', -24), R=[.0, .3, -.4], L=[.0, .3, -.4]), c['tall']); dg = bpy.context.evaluated_depsgraph_get(); h = bone_m(arm, 'Head').translation; s = c.get('face', 2.7)
    M = Matrix.Translation((.5, -.5, 1.05+c.get('facey', 0))) @ Matrix.Rotation(-math.radians(24), 4, 'Z') @ Matrix.Rotation(math.pi/2, 4, 'Z') @ Matrix.Scale(s, 4) @ Matrix.Translation((-h.x, -h.y, -h.z-.14))
    for o in ms: bake(o, M, dg, l)
def shots(ns, tw, out, spp, *a):
    _C.clear(); _L.clear(); r0 = mc.reset
    return mc.shots([(n, lambda n=n: model(n)) for n in ns], tw, out, spp, *a)
if __name__ == '__main__':
    a = sys.argv[1:]; m = a[0]
    if m == '--row': mc.sheet([mc.slim(f) if 0 else f for f in shots(a[2:], 180, vk.OUT+'/glbprev', 10)], a[1], 8)
    elif m == '--final':
        O = os.environ.get('VK_OUT', '/tmp/vk')
        for q in a[1:]:
            if q.startswith('face.'): ns = [f'{q}_{l}' for l in range(1, 6)]; [mc.slim(f) for f in shots(ns, 200, O, 16, (-.86, -1.22, .86, .5), 9.5)]; print(q, 'done', flush=True); continue
            k, _, lv = q.partition(':')
            for l in [int(lv)] if lv else range(1, 6):
                ns = [n for n in mc.names(k) if f'_{l}_' in n and not os.path.exists(f'{O}/{n}.json')]; ns and [mc.slim(f) for f in shots(ns, 200, O, 12)]
            print(q, 'done', flush=True)
