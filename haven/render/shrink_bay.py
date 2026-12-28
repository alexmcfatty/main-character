import sys,glob,os,numpy as np
from PIL import Image
import sys,pathlib
W=sys.argv[1].rstrip('/')+'/';OUT=str(pathlib.Path(__file__).resolve().parent.parent/'pics')+'/'  # python3 shrink_bay.py FOLDER_WITH_PNGS
def box(a):
    r=4;p=np.pad(a.astype(float),((r+1,r),(r+1,r)));c=p.cumsum(0).cumsum(1);k=2*r+1
    return c[k:,k:]-c[:-k,k:]-c[k:,:-k]+c[:-k,:-k]
tot=0
for n in sys.argv[1:]:
    i=np.array(Image.open(W+n+'.png').convert('RGBA'));o=OUT+n+'.webp'
    if n=='bayland-0n':# bring the night sea down to the app's own night sea, and the land to dusk with it
        f_=i[...,:3].astype(float);e=np.concatenate([f_[:60].reshape(-1,3),f_[-60:].reshape(-1,3)]).mean(0);m=np.array([27,70,96])/e;print('edge',e)
        w=np.clip((f_[...,2]-f_[...,0]*1.25-14)/40,0,1);w=np.array(Image.fromarray((w*255).astype('uint8')).resize((i.shape[1]//4,i.shape[0]//4)).resize((i.shape[1],i.shape[0])))/255.
        i[...,:3]=np.clip(f_*((1-w)[...,None]*np.array([.7,.71,.8])+w[...,None]*m),0,255).astype('uint8')
    if n.startswith('bayland'):
        h,w=i.shape[:2];f=lambda L:np.clip(np.minimum(np.arange(L)+.5,L-np.arange(L)-.5)/150,0,1)
        i[...,3]=(i[...,3]*f(w)[None,:]*f(h)[:,None]).astype('uint8');q=78
    else:
        z=(i[...,3]<190)&(i[...,:3].sum(2,dtype=int)<150);A=i[...,3]*z;t=box(A)/np.maximum(box(z),1);v=np.where(t<3,0,np.round(t/2)*2);i[z,:3]=(13,18,41) if n.endswith('n') else (36,43,56);i[...,3]=np.where(z,v,i[...,3]);q=82
        # one quiet pass over render grain, keeping edges
    Image.fromarray(i).save(o,'WEBP',quality=q,exact=False,method=6,alpha_quality=96);tot+=os.path.getsize(o)
print(len(sys.argv)-1,tot//1024,'KB')
