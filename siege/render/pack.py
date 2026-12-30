"""PNG sprites in /tmp/vk (from m_*.py --final; previews fill the gaps with --preview) -> siege/vk/<group>.pack + src/19-vk-data.js.
A pack is just webp files end to end; the index says where each one starts. python render/pack.py [--preview]"""
import sys, os, json, glob, io, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image
from multiprocessing import Pool
ROOT = Path(__file__).resolve().parent.parent; SRC = os.environ.get('VK_OUT', '/tmp/vk'); T = 128      # pixels a tile in the packed pictures
def one(f):
    from vk import grade
    d = json.load(open(f[:-3]+'json')); im = grade(Image.open(f)); k = T/d['tw']; bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox() or (0, 0, 1, 1); im = im.crop(bb)
    w, h = max(1, round(im.width*k)), max(1, round(im.height*k)); im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); b = io.BytesIO(); im.save(b, 'WEBP', quality=78, alpha_quality=88, method=6)
    return os.path.basename(f)[:-4], b.getvalue(), [w, h, round((d['ax']-bb[0])*k, 1), round((d['ay']-bb[1])*k, 1)], d.get('z', 0)
if __name__ == '__main__':
    pick = {}
    for pat in ([SRC+'/preview/*.png'] if '--preview' in sys.argv else [])+[SRC+'/*.png']:
        for f in glob.glob(pat):
            n = os.path.basename(f)[:-4]
            if os.path.exists(f[:-3]+'json') and re.match(r'^[a-z]+(\.[a-z]+)*_\d', n) and not n.startswith('s_'): pick[n] = f
    with Pool(3) as p: got = p.map(one, [pick[k] for k in sorted(pick)], 8)
    G, idx, H = {}, {}, {}; (ROOT/'vk').mkdir(exist_ok=True)
    for n, b, m, z in got:
        g = re.split(r'[._]', n)[0]; a = G.setdefault(g, bytearray()); idx.setdefault(g, {})[n[len(g):]] = [len(a), len(b), *m]; a += b
        q = re.fullmatch(r'([a-z]+)_(\d+)(?:_0)?', n)
        if q: H.setdefault(q[1], {})[int(q[2])] = z
    for g, a in G.items(): (ROOT/'vk'/(g+'.pack')).write_bytes(a)
    hs = {g: [h.get(l, max(h.values())) for l in range(1, max(h)+1)] for g, h in H.items()}
    (ROOT/'src'/'19-vk-data.js').write_text('// Made by siege/render/pack.py. VKD: group -> picture -> [start, bytes, w, h, ax, ay] in siege/vk/<group>.pack; VKH: height of each building by level.\nconst VKT='+str(T)+',VKD='+json.dumps(idx, separators=(',', ':'))+',VKH='+json.dumps(hs, separators=(',', ':'))+';\n')
    print(len(got), 'pictures', len(G), 'packs', sum(map(len, G.values()))//1024, 'KB'); [print(' ', g, len(a)//1024, 'KB') for g, a in sorted(G.items())]
