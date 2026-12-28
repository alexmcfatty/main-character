# re-save my own ga* webps from the final PNGs so each fits the budget
import pathlib,io,json
from PIL import Image,ImageFilter
W=pathlib.Path(__file__).parent;H=pathlib.Path(__file__).resolve().parent.parent/'pics';T=0
reg=json.loads((H/'pics.json').read_text())
log=(W/'final.log').read_text()
SQ='gabake gabasket-0 gabatter gabowl gacake-0 gaplate gastable gatop gabloom gaspray'.split()+['gapony-%d'%i for i in range(7)]+['gafruit-%d-%d'%(i,j) for i in range(5) for j in (0,1)]
done={'gaknife'}|{n for l in log.splitlines() if l.startswith('saved ') for n in l[6:].split(', ')}
for n in sorted(k for k in reg if k.startswith('ga') and not k.startswith(('garden','gate','gall')) and (H/(k+'.webp')).exists()):
    f=H/(n+'.webp');sz=f.stat().st_size;lim={'gabatter':64000,'gabasket-0':60000,'gabloom':60000,'gaspray':58000,'gafruit-0-1':48000,'gabowl':58000,'gaplate':58000,'gacake-0':58000}.get(n,42000)
    if n in SQ and n in done and (W/(n+'.png')).exists():
        i=Image.open(W/(n+'.png')).convert('RGBA');a=i.getchannel('A');assert list(i.size)==reg[n][:2],n
        j=i.convert('RGBa').filter(ImageFilter.GaussianBlur(1.0 if n=='gabatter' else .7 if n in('gabasket-0','gaspray') else .45)).convert('RGBA');j.putalpha(a)
        for q in range(80,40,-3):
            b=io.BytesIO();j.save(b,'WEBP',quality=q,method=6,alpha_quality=75 if n in('gabowl','gaplate','gacake-0') else 35)
            if len(b.getvalue())<=lim:break
        pass
        f.write_bytes(b.getvalue());print(n,sz,'->',len(b.getvalue()),'q',q)
    T+=f.stat().st_size
print('total',T)
