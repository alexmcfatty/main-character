"""PNG sprites in /tmp/vk (from m_*.py --final; previews fill the gaps with --preview) -> siege/vk/<group>.pack + src/19-vk-data.js.
A pack is just webp files end to end; the index says where each one starts. python render/pack.py [--preview]"""
import sys, os, json, glob, io, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from PIL import Image
from multiprocessing import Pool
ROOT = Path(__file__).resolve().parent.parent; SRC = os.environ.get('VK_OUT', '/tmp/vk'); T = 128      # pixels a tile in the packed pictures
CREWP = re.compile(r'\.(?:run|atk|idle|win|fall)[fb]_(\d)')
def rim(n): g = re.split(r'[._]', n)[0]; return g not in ('land', 'wall', 'fx', 'folk', 'beast', 'face', 'ruin', 'oil') and not n.startswith('tower.rail')
def outline(im, tw):
    """A thin dark edge round the solid part (not its shadow), so a building stands clear of whatever is behind it."""
    from PIL import ImageFilter, ImageChops
    m = im.getchannel('A').point(lambda v: max(0, v-200)*255//55); r = max(1, round(tw*.016)); e = m.filter(ImageFilter.MaxFilter(2*r+1)).filter(ImageFilter.GaussianBlur(r*.45)).point(lambda v: v*8//10)
    b = Image.new('RGBA', im.size, (46, 24, 20, 0)); b.putalpha(e); sh = im.copy(); sh.putalpha(ImageChops.subtract(im.getchannel('A'), m)); out = Image.alpha_composite(im.copy(), b); return Image.alpha_composite(out, im)
def one(f):
    """One picture, kept in <source>/.packed so a second pack only redoes what changed."""
    import pickle; r = os.path.realpath(f); c = Path(SRC)/'.packed'; k = c/(os.path.basename(f)+'.p'); key = (r, os.path.getmtime(r), os.path.getmtime(os.path.realpath(f[:-3]+'json')), os.path.getmtime(__file__)); c.mkdir(exist_ok=True)
    if k.exists():
        a, v = pickle.loads(k.read_bytes())
        if a == key: return v
    v = squash(f); k.write_bytes(pickle.dumps((key, v))); return v
def squash(f):
    from vk import grade
    n = os.path.basename(f)[:-4]; d = json.load(open(f[:-3]+'json')); im = grade(Image.open(f)); tw = d['tw']; s = max(1, tw/T); k = 1 if s > 1 else T/tw      # sharper than T: keep every pixel, note the scale
    if rim(n): im = outline(im, tw)
    bb = im.getchannel('A').point(lambda v: 255 if v > 6 else 0).getbbox() or (0, 0, 1, 1); im = im.crop(bb)
    w, h = max(1, round(im.width*k)), max(1, round(im.height*k)); im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'); b = io.BytesIO(); crew = CREWP.search(n); im.save(b, 'WEBP', quality=66 if crew else 78, alpha_quality=70 if crew else 88, method=6)
    q = lambda v: round(v/s, 1) if s > 1 else v
    return n, b.getvalue(), [q(w), q(h), q(round((d['ax']-bb[0])*k, 1)), q(round((d['ay']-bb[1])*k, 1))]+([round(s, 3)] if s > 1 else []), d.get('z', 0)
if __name__ == '__main__':
    pick = {}
    for pat in ([SRC+'/preview/*.png'] if '--preview' in sys.argv else [])+[SRC+'/*.png']:
        for f in glob.glob(pat):
            n = os.path.basename(f)[:-4]
            if os.path.exists(f[:-3]+'json') and re.match(r'^[a-z]+(\.[a-z]+)*_\d', n) and not n.startswith('s_'): pick[n] = f
    with Pool(3) as p: got = p.map(one, [pick[k] for k in sorted(pick)], 8)
    G, idx, H = {}, {}, {}; (ROOT/'vk').mkdir(exist_ok=True)
    for n, b, m, z in got:
        g = re.split(r'[._]', n)[0]; c = CREWP.match(n[len(g):]); a = G.setdefault(g+'_'+c[1] if c else g, bytearray());      # warriors: one file per level
        idx.setdefault(g, {})[n[len(g):]] = [len(a), len(b), *m]; a += b
        q = re.fullmatch(r'([a-z]+)_(\d+)(?:_0)?', n)
        if q: H.setdefault(q[1], {})[int(q[2])] = z
    for f in (ROOT/'vk').glob('*.pack'):
        if f.stem not in G and f.stem+'_1' in G: f.unlink()      # a warrior's old single file
    for g, a in G.items(): (ROOT/'vk'/(g+'.pack')).write_bytes(a)
    hs = {g: [h.get(l, max(h.values())) for l in range(1, max(h)+1)] for g, h in H.items()}
    (ROOT/'src'/'19-vk-data.js').write_text('// Made by siege/render/pack.py. VKD: group -> picture -> [start, bytes, w, h, ax, ay] in siege/vk/<group>.pack; VKH: height of each building by level.\nconst VKT='+str(T)+',VKD='+json.dumps(idx, separators=(',', ':'))+',VKH='+json.dumps(hs, separators=(',', ':'))+';\n')
    print(len(got), 'pictures', len(G), 'packs', sum(map(len, G.values()))//1024, 'KB'); [print(' ', g, len(a)//1024, 'KB') for g, a in sorted(G.items())]
