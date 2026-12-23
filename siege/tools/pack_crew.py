#!/usr/bin/env python3
"""Turns raider sheets (5 levels across; standing, running, hitting down) on a flat green or magenta
background into siege/crew/<key>.webp plus siege/src/48-crew-data.js. Needs Pillow and numpy.
  python3 siege/tools/pack_crew.py <folder of key.png sheets> [key ...]
"""
import sys,json,pathlib
from collections import deque
import numpy as np
from PIL import Image
ROOT=pathlib.Path(__file__).resolve().parent.parent
KEYS='brawler archer breaker heavy blur warden glider mender shade spark titan thief'.split()
TALL=[236,264,296,326,360]          # body height in px for each level: every level clearly bigger
D=4
def key(a):
    r,g,b=[a[...,i].astype(float) for i in range(3)]
    bg=np.median(a[:12].reshape(-1,3),axis=0)
    if bg[1]>bg[0]: s=(g-np.maximum(r,b))/np.maximum(g,1);lo,hi=.30,.44
    else: s=(np.minimum(r,b)-g)/np.maximum(np.maximum(r,b),1);lo,hi=.14,.30
    al=1-np.clip((s-lo)/(hi-lo),0,1)
    # colour under a soft edge: take the background back out, then stop any tint
    loc=np.stack([np.full_like(r,v) for v in bg],-1);A=np.maximum(al,.15)[...,None]
    c=np.where(al[...,None]<1,(a-(1-A)*loc)/A,a)
    # near the edge, clamp leftover tint
    e=np.asarray(Image.fromarray((al*255).astype('uint8')).resize((a.shape[1]//2,a.shape[0]//2)).resize((a.shape[1],a.shape[0])))<250
    R,G,B=c[...,0],c[...,1],c[...,2]
    if bg[1]>bg[0]: G=np.where(e,np.minimum(G,np.maximum(R,B)*1.02),G)
    else: B=np.where(e,np.minimum(B,np.maximum(G,R*.45)),B)
    return np.clip(np.stack([R,G,B],-1),0,255),al
def comps(m):
    H,W=m.shape;lab=np.zeros((H,W),int);out=[];n=0
    for y,x in zip(*np.nonzero(m)):
        if lab[y,x]: continue
        n+=1;q=deque([(y,x)]);lab[y,x]=n;px=[]
        while q:
            i,j=q.popleft();px.append((i,j))
            for u,v in((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if 0<=u<H and 0<=v<W and m[u,v] and not lab[u,v]: lab[u,v]=n;q.append((u,v))
        p=np.array(px);out.append(dict(n=n,a=len(px),y0=p[:,0].min(),y1=p[:,0].max()+1,x0=p[:,1].min(),x1=p[:,1].max()+1,cy=p[:,0].mean(),cx=p[:,1].mean()))
    return lab,out
FACE=224
def head(s,top,h,c):
    b=s[top:top+int(h*.2),max(0,c-int(h*.2)):c+int(h*.25)].sum(0);return max(0,c-int(h*.2))+int((b*np.arange(len(b))).sum()/max(1,b.sum()))
def sheet(path,k):
    a=np.asarray(Image.open(path).convert('RGB'));a=a[:a.shape[0]//D*D,:a.shape[1]//D*D];rgb,al=key(a);H,W=al.shape
    small=al.reshape(H//D,D,W//D,D).mean((1,3))>.4;lab,cs=comps(small)
    big=[c for c in cs if c['a']>1500]
    if len(big)!=15: sys.exit(f'{k}: found {len(big)} figures, expected 15: '+str([(c["a"],int(c["cx"]),int(c["cy"])) for c in big]))
    big.sort(key=lambda c:c['cy']);cells=[sorted(big[i*5:i*5+5],key=lambda c:c['cx']) for i in range(3)]
    own={c['n']:c['n'] for c in big}
    for c in cs:
        if c['n'] in own or c['a']<5: continue
        d=[(max(b['x0']-c['cx'],c['cx']-b['x1'],0)+max(b['y0']-c['cy'],c['cy']-b['y1'],0),b['n']) for b in big];m=min(d)
        if m[0]<6 and al[c['y0']*D:c['y1']*D,c['x0']*D:c['x1']*D].max()>.9: own[c['n']]=m[1]
    fr=[[None]*5 for _ in range(3)]
    for r in range(3):
        for l in range(5):
            c=cells[r][l];mine=np.isin(lab,[n for n,o in own.items() if o==c['n']])
            ys,xs=np.nonzero(mine);y0,y1,x0,x1=max(0,ys.min()-1),ys.max()+2,max(0,xs.min()-1),xs.max()+2
            mk=mine[y0:y1,x0:x1];g=mk.copy();g[1:]|=mk[:-1];g[:-1]|=mk[1:];g[:,1:]|=mk[:,:-1];g[:,:-1]|=mk[:,1:]
            M=np.kron(g,np.ones((D,D)));s=np.s_[y0*D:y1*D,x0*D:x1*D];A=al[s];M=M[:A.shape[0],:A.shape[1]]
            im=np.dstack([rgb[s],A*M*255]).astype('uint8');solid=(A*M)>.5
            # body: where the feet are (bottom tenth), and how tall the person is above them
            hh=solid.shape[0];col=solid.sum(0);cx=float((col*np.arange(len(col))).sum()/col.sum())
            fr[r][l]=dict(im=im,cx=cx,solid=solid)
    for l in range(5):
        s=fr[0][l]['solid'];h=s.shape[0];c=int(fr[0][l]['cx']);band=s[:,max(0,c-int(h*.10)):c+int(h*.12)]
        rows=np.nonzero(band.mean(1)>.45)[0];bodyh=h-rows[0]
        z=TALL[l]/bodyh
        for r in range(3):
            f=fr[r][l];im=Image.fromarray(f['im'],'RGBA');w,hh=max(1,round(im.width*z)),max(1,round(im.height*z))
            # resize with the colour weighted by alpha so edges stay clean
            f['out']=im.convert('RGBa').resize((w,hh),Image.LANCZOS).convert('RGBA');f['ax']=round(f['cx']*z)
        # Squeegee's water falls below the boots: hang all three pictures from the same height
        base=fr[0][l]['out'].height
        for r in range(3): f=fr[r][l];f['ay']=min(f['out'].height,base) if k=='glider' else f['out'].height
        # close-up for the menu cards: head and shoulders from the full-size sheet
        F=Image.fromarray(fr[0][l]['im'],'RGBA');top=rows[0];side=int(bodyh*(.62 if l<2 else .5));hx=head(s,top,bodyh,c)
        P=Image.new('RGBA',(side,side));P.paste(F,(side//2-hx,int(side*.07)-top));fr[0][l]['face']=P.convert('RGBa').resize((FACE,FACE),Image.LANCZOS).convert('RGBA')
    return fr
def pack(k,fr):
    pad=2;X=Y=rowh=0;W=1400;pos=[];im=Image.new('RGBA',(W,4000))
    for r in range(3):
        for l in range(5):
            o=fr[r][l]['out']
            if X+o.width+pad>W: X=0;Y+=rowh+pad;rowh=0
            im.paste(o,(X,Y));pos.append([X,Y,o.width,o.height,fr[r][l]['ax'],fr[r][l]['ay']]);X+=o.width+pad;rowh=max(rowh,o.height)
    im=im.crop((0,0,W,Y+rowh));p=ROOT/'crew'/f'{k}.webp';im.save(p,quality=82,alpha_quality=90,method=6);return pos,p.stat().st_size,im.size
if __name__=='__main__':
    src=pathlib.Path(sys.argv[1]);only=sys.argv[2:] or KEYS;data=ROOT/'src'/'48-crew-data.js'
    old=json.loads(data.read_text().split('CREW3D=',1)[1].rstrip().rstrip(';')) if data.exists() else {}
    fp=ROOT/'crew'/'faces.webp';faces=Image.open(fp).convert('RGBA') if fp.exists() else Image.new('RGBA',(FACE*5,FACE*len(KEYS)))
    for k in only:
        fr=sheet(src/f'{k}.png',k);p,sz,wh=pack(k,fr);old[k]=p;print(k,wh,sz//1024,'KB')
        for l in range(5): faces.paste(fr[0][l]['face'],(l*FACE,KEYS.index(k)*FACE))
    faces.save(fp,quality=84,method=6);print('faces',fp.stat().st_size//1024,'KB')
    data.write_text('// Made by siege/tools/pack_crew.py: where each raider picture sits in siege/crew/<key>.webp.\n// 15 per raider (standing, running, hitting; levels 1 to 5): x, y, width, height, middle of the body, feet\nconst CREW3D='+json.dumps(old,separators=(',',':'))+';\n')
