import re,sys,os,glob,json
R='/private/tmp/claude-501/s/044102317328/scratchpad/research/'
V='/private/tmp/claude-501/s/044102317328/scratchpad/v3/'
OUT=sys.argv[1]
arrs=[];lib=[]
files=[R+f for f in ['strength.js','muscle.js','endurance.js'] if os.path.exists(R+f)]+sorted(glob.glob(R+'seq-*.js'))
for f in files:
    t=open(f).read()
    i=t.find('/*EVIDENCE')
    code=t[:i] if i>=0 else t
    ev=t[i:] if i>=0 else ''
    code=code.strip().rstrip(';')
    s=code.find('['); code=code[s:]
    arrs.append(code)
    k=ev.find('## Exercise library'); ev=ev[k:] if k>=0 else ''
    for l in ev.splitlines():
        l=l.strip().lstrip('-* ').strip()
        if l.count('|')>=3 and not l.lower().startswith('exercise name') and not set(l)<=set('|-: '):
            lib.append(l.replace('`','').strip('|').strip())
if not arrs:
    old=open('/private/tmp/claude-501/s/044102317328/scratchpad/P.js').read().replace('const P=','const P0=')
    pj=old+"\nP0.forEach(p=>{p.phases[0][4]=p.d.map(([n,ex])=>[n,ex.map(e=>[e[0],e[1],e[2],90,''])]);p.why=[];p.rules=[]});\nconst P=P0;\n"
else:
    order=['found','str','pwrb','quick','hyp','phys','lean','db','hybrid','hyb-beg','hyb-int','hyb-adv','hyb-ath','5k','ath','home','cali','two','nk-start','nk-musc','nk-lean']
    pj='const P=['+','.join('...'+a for a in arrs)+'].sort((a,b)=>{const o='+json.dumps(order)+';return (o.indexOf(a.id)+99)%99-(o.indexOf(b.id)+99)%99});\n'
evs=[]
for f in sorted(glob.glob(R+'ev-*.js')) or [V+'ev-stub.js']:
    t=open(f).read(); i=t.find('/*EVIDENCE'); code=(t[:i] if i>=0 else t).strip().rstrip(';'); code=code[code.find('['):]
    evs.append(code)
    ev=t[i:] if i>=0 else ''; k=ev.find('## Exercise library'); ev=ev[k:] if k>=0 else ''
    for l in ev.splitlines():
        l=l.strip().lstrip('-* ').strip()
        if l.count('|')>=3 and not l.lower().startswith('item name') and not l.lower().startswith('exercise name') and not set(l)<=set('|-: '):
            lib.append(l.replace('`','').strip('|').strip())
pj+='const EV=['+','.join('...'+a for a in evs)+'];\n'
def sched(L,T):
    T=min(T,max(1,L-2)); rem=L-T; nb=max(1,int(rem*.45+.5)); nu=rem-nb; o=[]
    ramp=lambda i,n,a,c: c if n<=1 else a+(c-a)*i/(n-1)
    for i in range(rem):
        base=i<nb or nu==0; j=i if base else i-nb
        f=ramp(j,nb,.6,.8) if base else ramp(j,nu,.82,1.0)
        rec=(i+1)%4==0 and i<rem-1
        if rec: f*=.7
        o.append(['Base' if base else 'Build',round(f,2),1 if rec else 0])
    for t in range(T):
        last=t==T-1
        f=.35 if last else ((.75 if t==0 else .6) if T>2 else .65)
        o.append(['Race week' if last else 'Taper',f,0])
    return o
S={f"{L}-{T}":sched(L,T) for L in range(4,31) for T in range(1,5)}
pj+='const SCHED='+json.dumps(S,separators=(',',':'))+';\n'
lib+=[l.strip() for l in open(V+'extra-lib.txt') if l.count('|')>=3]
libjs='const LIB='+json.dumps('\n'.join(lib))+';\n'
out=open(V+'head.html').read()+pj+libjs+open(V+'eq.js').read()+open(V+'app.js').read().replace('/*IMP*/',open(V+'imp.js').read()).replace('/*EV*/',open(V+'ev.js').read()+open(V+'fit.js').read())
open(OUT,'w').write(out)
print('programs from',len(arrs),'files; lib lines',len(lib),'; bytes',len(out))
