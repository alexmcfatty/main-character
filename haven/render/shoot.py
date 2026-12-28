#!/usr/bin/env python3
"""Render, shrink and register pictures for Haven.
  python3 haven/render/shoot.py WORKDIR [--mine bay.h] [--draft] [--night] [--spp 130] [--px 44] cake:1 cake:2 ...
--mine: use only your own models file, so nobody else's half-written one can stop yours building.
--draft: quick and rough, PNG in WORKDIR only (look at it, fix the model, repeat). Without it the picture goes into haven/pics and pics.json.
Each WORKDIR gets its own program, so people can work side by side. One render runs at a time across everyone, because each one uses every core."""
import sys, os, json, subprocess, pathlib, threading, http.server, time, tempfile, shutil
H = pathlib.Path(__file__).resolve().parent; PICS = H.parent / 'pics'; A = sys.argv[1:]
def opt(n, d):
    if n in A: i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
draft = '--draft' in A; night = '--night' in A; A = [a for a in A if a not in ('--draft', '--night')]
mine = opt('--mine', ''); spp = opt('--spp', '24' if draft else '130'); px = float(opt('--px', '44')); W = pathlib.Path(A.pop(0)).resolve(); W.mkdir(parents=True, exist_ok=True)
class Lock:
    def __init__(s, n): s.p = pathlib.Path(tempfile.gettempdir()) / ('haven-' + n)
    def __enter__(s):
        while True:
            try: os.mkdir(s.p); (s.p / 'pid').write_text(str(os.getpid())); return
            except FileExistsError:
                try: os.kill(int((s.p / 'pid').read_text()), 0)
                except ProcessLookupError: shutil.rmtree(s.p, ignore_errors=True)
                except Exception: pass
                time.sleep(.25)
    def __exit__(s, *a): shutil.rmtree(s.p, ignore_errors=True)
exe = W / 'hr'; SRC = W / 'src'; PARTS = {'show_a.h': 'showA', 'show_b.h': 'showB', 'show_s.h': 'showS', 'bay.h': 'bay', 'farm.h': 'farm', 'make.h': 'make'}
SRC.mkdir(exist_ok=True); changed = not exe.exists()
for f in [*H.glob('*.h'), H / 'main.cpp']:
    t = f.read_text()
    if mine and f.name in PARTS and f.name != mine: t = '#pragma once\ninline int %s(Kit&,Things&,const std::string&,int,int,const Shot&){return 0;}\n' % PARTS[f.name]
    g = SRC / f.name
    if not g.exists() or g.read_text() != t: g.write_text(t); changed = True
if changed:
    r = subprocess.run(['clang++', '-O3', '-ffast-math', '-std=c++17', str(SRC / 'main.cpp'), '-lz', '-o', str(exe) + '.new'], capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr[:3000])
    os.replace(str(exe) + '.new', exe)
new = {}
for s in A:
    n = s.replace(':', '-') + ('n' if night else '')
    with Lock('render'):
        r = subprocess.run(['nice', str(exe), s, n, spp, str(px), 'night' if night else 'day'], cwd=W, capture_output=True, text=True)
    q = r.stdout.split()
    if r.returncode or len(q) < 6: sys.exit(f'{s} did not render: {r.stderr[:500]}')
    new[n] = [int(q[1]), int(q[2]), float(q[3]), float(q[4]), int(px)]; print(n, q[1] + 'x' + q[2], q[5], 'triangles', W / (n + '.png'), flush=True)
if draft: sys.exit()
JS = """<script>const T=%s;(async()=>{for(const k of T){const i=new Image();i.src=k+'.png';await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const g=c.getContext('2d');g.drawImage(i,0,0);const W=c.width,H=c.height,land=/^(land|bayland)/.test(k);
if(land){g.globalCompositeOperation='destination-in';for(const v of[0,1]){const L=v?H:W,q=v?g.createLinearGradient(0,0,0,L):g.createLinearGradient(0,0,L,0),f=150/L;q.addColorStop(0,'#0000');q.addColorStop(f,'#000');q.addColorStop(1-f,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,W,H)}}
else{const I=g.getImageData(0,0,W,H),D=I.data,A=new Uint8ClampedArray(W*H),Z=new Uint8Array(W*H);for(let p=0;p<W*H;p++){const q=p*4;Z[p]=D[q+3]<190&&D[q]+D[q+1]+D[q+2]<60?1:0;A[p]=D[q+3]}
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x;if(!Z[p])continue;let t=0,n=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const r=Y*W+X;if(Z[r]){t+=A[r];n++}}t/=n;const v=t<5?0:Math.round(t/6)*6;D[p*4]=D[p*4+1]=D[p*4+2]=0;D[p*4+3]=v}g.putImageData(I,0,0)}
const o=await new Promise(r=>c.toBlob(r,'image/webp',.8));await fetch('/'+k+'.webp',{method:'POST',body:o})}await fetch('/done',{method:'POST',body:'ok'})})()</script>"""
done = threading.Event(); (W / 'conv.html').write_text(JS % json.dumps(list(new)))
class S(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=str(W), **k)
    def log_message(s, *a): pass
    def do_POST(s):
        d = s.rfile.read(int(s.headers['content-length'])); n = os.path.basename(s.path)
        if n == 'done': done.set()
        elif n.endswith('.webp'): (PICS / n).write_bytes(d)
        s.send_response(200); s.end_headers()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), S); threading.Thread(target=srv.serve_forever, daemon=True).start()
c = subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '--headless=new', '--disable-gpu', '--remote-debugging-port=0', f'--user-data-dir={W}/chrome', f'http://127.0.0.1:{srv.server_port}/conv.html'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
ok = done.wait(120); c.terminate(); srv.shutdown()
if not ok: sys.exit('the pictures rendered but did not shrink, try again')
with Lock('pics'):
    f = PICS / 'pics.json'; J = json.loads(f.read_text()); J.update(new); t = f.with_suffix('.tmp'); t.write_text(json.dumps(J, separators=(',', ':'))); t.replace(f)
print('saved', ', '.join(new))
