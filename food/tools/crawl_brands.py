#!/usr/bin/env python3
"""Read product pages that brands publish themselves, one gentle request at a time and only where robots.txt allows.
Usage: crawl_brands.py OUTDIR SITES.TXT   (one https://site per line)"""
import subprocess,random,urllib.robotparser as rp
from concurrent.futures import ThreadPoolExecutor
UA='food-diary-index/1.0'
def get(u,t=12):
    r=subprocess.run(['curl','-sL','--compressed','-m',str(t),'--max-filesize','3000000','-A',UA,'-w','\n%{http_code} %{url_effective}',u],capture_output=True)
    b=r.stdout.decode('utf8','ignore');i=b.rfind('\n');return b[:i],b[i+1:].split(' ',1)
import json,re,sys,time,html,os
OUT=sys.argv[1];os.makedirs(OUT,exist_ok=True)
def urls(d):
    t,(c,u)=get(d+'/robots.txt',9);ok=c=='200' and '<html' not in t[:500].lower();R=rp.RobotFileParser();R.parse(t.splitlines() if ok else [])
    q=(re.findall(r'(?im)^sitemap:\s*(\S+)',t) if ok else [])[:4] or [d+'/sitemap.xml'];L=[];n=0;seen=set()
    while q and n<14:
        m=q.pop(0)
        if m in seen:continue
        seen.add(m);x,_=get(m,15);n+=1;time.sleep(.4)
        locs=[html.unescape(l).strip() for l in re.findall(r'<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)',x)];sm=[l for l in locs if '.xml' in l]
        pr=[l for l in sm if 'product' in l.lower() and 'cat' not in l.lower()];q=pr+q if pr else q+sm[:5];L+=[l for l in locs if '.xml' not in l]
    P=[l for l in dict.fromkeys(L) if re.search(r'/(products?|shop|our-products|range|store|item)s?/[^/]+',l)] or list(dict.fromkeys(L))
    return [l for l in P if R.can_fetch(UA,l) and not re.search(r'gift|bundle|t-shirt|tote|hoodie|shaker|/blog|recipe',l)][:260]
def text(x):
    b=re.sub(r'<(script|style|svg)[\s\S]*?</\1>',' ',x);b=re.sub(r'</(td|th|tr|p|li|div|h\d|span)>|<br[^>]*>',' ',b,flags=re.I)
    return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',b)))
def site(d):
    f=OUT+'/'+re.sub(r'\W+','_',d)+'.jsonl'
    if os.path.exists(f):return
    rows=[]
    for u in urls(d):
        x,(c,_)=get(u,12);time.sleep(.5)
        if c!='200':continue
        t=re.search(r'property="og:title"\s+content="([^"]+)"',x) or re.search(r'<title[^>]*>([^<]+)',x);br=re.search(r'property="og:site_name"\s+content="([^"]+)"',x)
        g=list(dict.fromkeys(re.findall(r'"(?:gtin\d*|barcode)"\s*:\s*"?(\d{8,14})',x)));v=re.findall(r'"(?:public_title|title)"\s*:\s*"([^"]{1,60})"[^{}]{0,900}?"barcode"\s*:\s*"(\d{8,14})"',x)
        b=text(x);nip=[]
        for m in re.finditer(r'energy',b,re.I):
            s=b[max(0,m.start()-330):m.start()+800]
            if re.search(r'protein',s,re.I) and re.search(r'\d\s*k\s*j',s,re.I) and not(nip and m.start()-nip[-1][0]<350):nip.append((m.start(),s))
            if len(nip)>5:break
        if nip or g:rows.append(dict(u=u,t=html.unescape(t[1]) if t else '',b=html.unescape(br[1]) if br else '',g=g,v=v[:12],nip=[s for _,s in nip]))
    json.dump(rows,open(f+'.tmp','w'));os.replace(f+'.tmp',f);print(d,len(rows),sum(1 for r in rows if r['nip']),sum(1 for r in rows if r['g']),flush=True)
D=[l.strip() for l in open(sys.argv[2]) if l.strip()]
def safe(d):
    try:site(d)
    except Exception as e:print(d,'ERR',e,flush=True)
with ThreadPoolExecutor(16) as ex:list(ex.map(safe,D))
