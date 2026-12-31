#!/usr/bin/env python3
"""Organic and niche Australian brand foods for the scanner, from product pages the brands publish themselves.
Usage: build_brands.py RAWDIR LABEL.JS   (RAWDIR holds the crawler's one-file-per-site output)
Keeps only products whose panel has a per 100 g column and whose energy agrees with its protein, carbs and fat."""
import json,re,sys,glob,os,subprocess,hashlib,tempfile,datetime
from pathlib import Path
RAW,LAB=sys.argv[1:3];OUT=Path(__file__).resolve().parent.parent/'foods-brands.json';JSC='/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc'
NAMES=json.loads((Path(__file__).parent/'brand_names.json').read_text())
rows=[]
for f in sorted(glob.glob(RAW+'/*.jsonl')):
    for r in json.load(open(f)):
        d=re.sub(r'^https?://(www\.)?','',r['u']).split('/')[0];snips=[s for s in r['nip'] if re.search(r'100\s*(g|ml|gm)',s,re.I) and not re.search(r'\bin \d+\s*ml (of )?(water|milk)|as prepared|when prepared',s,re.I)]
        if snips:rows.append({**r,'d':d,'nip':snips})
with tempfile.TemporaryDirectory() as t:
    Path(t,'i.json').write_text(json.dumps([r['nip'] for r in rows]));Path(t,'r.js').write_text("load(%s);const R=JSON.parse(readFile(%s));print(JSON.stringify(R.map(a=>{for(const s of a){const x=readLabel(s);if(x&&x.sure)return x}return null})))"%(json.dumps(os.path.abspath(LAB)),json.dumps(t+'/i.json')))
    P=json.loads(subprocess.run([JSC,t+'/r.js'],capture_output=True,text=True,check=True).stdout)
JUNK=re.compile(r'\b(gift|bundle|pack of|mixed|sampler|variety|starter|trial pack|subscription|hamper|book|mug|bottle opener|capsules?|tablets?|dog|cat|pet|candle|soap|infant formula|follow-on formula|formula|foodservice|food service|voucher|wholesale)\b',re.I)
SIZE=re.compile(r'default|\d\s*(g|kg|ml|l|gm|pack|x)\b|\bx\s*\d|single|carton|case|box',re.I)
def ean(c):
    c=c.lstrip('0').zfill(13)
    if not 8<=len(c.lstrip('0'))<=13:return None
    s=sum(int(x)*(3 if i%2 else 1) for i,x in enumerate(c[:12]));return c if (10-s%10)%10==int(c[12]) else None
brands=[];bi={};out={};why={}
def drop(k):why[k]=why.get(k,0)+1
for r,x in zip(rows,P):
    if not x:drop('panel unclear');continue
    brand=NAMES.get(r['d'])
    if not brand:drop('no brand name: '+r['d']);continue
    n=re.split(r'\s+[|–—]\s+|\s+-\s+(?=%s\b)'%re.escape(brand[:12]),r['t'])[0]
    n=re.sub(r'\s*[-–(]?\s*\b(buy|shop)\b.*$|®|™','',n,flags=re.I).strip(' -–|,');n=re.sub(r'\s+',' ',n)
    if n.isupper():n=n.capitalize()
    n=re.sub(r'\s*-?\s*(100% )?Australian (Made|Air Dried).*$|\s+Online$','',n)
    n=re.sub(r'\s*[-–|]\s*%s.*$'%re.escape(brand),'',n,flags=re.I);n=n if n[:2]=='a2' else n[:1].upper()+n[1:]
    n=re.sub(r'\b[A-Z]{4,}\S*',lambda m:m[0].capitalize(),n)
    if len(n)<3 or JUNK.search(n):drop('not one food');continue
    if n.lower().startswith(brand.lower()+' '):n=n[len(brand)+1:]
    if len(n.split())<2 or brand=='a2 Milk':n=brand+' '+n
    if x['kj']<=0 or x['kj']>3800 or any((x.get(k) or 0)>100 for k in('p','c','f')):drop('impossible');continue
    v=r['v'];codes=r['g'] if len(r['g'])<=1 else ([c for t,c in v if SIZE.search(t)] if v and all(SIZE.search(t) for t,_ in v) else [])
    codes=sorted({c for c in map(ean,codes) if c});org=1 if re.search(r'\borganic\b',n,re.I) or r['d'] in NAMES['_organic'] else 0
    g=lambda k:None if x.get(k) is None else round(x[k],1)
    key=(brand,re.sub(r'\W+|\d+(g|kg|ml|l)\b','',re.sub(r'\s*\b\d+(\.\d+)?\s*(g|kg|ml|l)\b','',n.lower())))
    if key in out:out[key][13]=sorted(set(out[key][13])|set(codes));continue
    if brand not in bi:bi[brand]=len(brands);brands.append([brand,r['d']])
    out[key]=[hashlib.sha1('|'.join(key).encode()).hexdigest()[:9],n[:70],bi[brand],org,round(x['kj']/4.184),g('p') or 0,g('c') or 0,g('f') or 0,g('fb'),g('su'),g('sf'),None if x.get('na') is None else round(x['na']),x['sv'] if 1<x.get('sv',0)<=600 else None,codes]
# Pages whose "per 100 g" column really holds one serve (a 25 g slice, a 5 g knob, a 250 ml glass). Their energy still agrees with their macros, so only the size gives them away. 0 = leave out.
SERVE={'c92326a34':250,'bea1ad856':250,'3edcad258':250,'620ce2f6b':250,'e0cb04cb7':250,'4e12cea9c':250,'b84c572fb':250,'7fdeee1bb':250,'2be0a7951':25,'2fa4ea39b':25,'ca7eb8e2d':25,'a803bf783':25,'44ecce7c2':25,'7c028f120':25,'a884db37f':5,'600678966':5,'fe1629944':5,'7035eaaa3':5,'2156d1d78':5,'7f03b24c3':10,'81c081c09':15,'9db613cf7':0,'e9ec94b01':0}
for k,a in list(out.items()):
    if a[0] not in SERVE:continue
    if not SERVE[a[0]]:del out[k];continue
    for i in range(4,12):
        if a[i] is not None and not (SERVE[a[0]]<=25 and a[i]==1 and i in(5,6,9)):a[i]=round(a[i]*100/SERVE[a[0]],1) if i not in(4,11) else round(a[i]*100/SERVE[a[0]])  # a bare 1 is "less than 1 g"
F=sorted(out.values(),key=lambda a:(brands[a[2]][0],a[1]));own={}
for a in F:
    for c in a[13]:own[c]=own.get(c,0)+1
for a in F:a[13]=[c for c in a[13] if own[c]==1]   # one barcode on two products can't be trusted
OUT.write_text(json.dumps({'v':1,'at':datetime.date.today().isoformat(),'brands':brands,'f':F},ensure_ascii=False,separators=(',',':')))
print(len(F),'foods,',sum(1 for a in F if a[13]),'with a barcode,',len(brands),'brands,',sum(a[3] for a in F),'organic,',OUT.stat().st_size//1024,'KB');print(why)
