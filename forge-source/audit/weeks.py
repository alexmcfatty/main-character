# Lighter weeks where the checker found none (R5), and smoother base->build long runs (R9). Driven by the checker's own flags.
import json,re,sys,math,copy
d=json.load(open(sys.argv[1]));V=json.load(open(sys.argv[2]));P={p['id']:p for p in d['P']};LOG=[]
STR=re.compile(r'squat|deadlift|\brdl\b|romanian|press|row\b|pull-?up|chin-?up|pulldown|dip|lunge|step-up|thrust|clean|curl|carry|nordic|calf raise|push-?up|split squat|swing|extension|raise|fly|plank|bridge|hold',re.I)
def r5(x,v):return max(5,int(round(v/5.0))*5) if v>=20 else max(1,int(round(v)))
def scale_t(t,f=0.7):
    m=re.match(r'^(\{?)(\d+)(\}?)(\s*x\s*.*)$',t)
    if m:return m.group(1)+str(max(2,int(round(int(m.group(2))*f))))+m.group(3)+m.group(4)
    return re.sub(r'(\d+(?:\.\d+)?)(\s*(min|km|h\b|m\b))',lambda q:(str(r5(0,float(q.group(1))*f)) if float(q.group(1))>=3 else str(round(float(q.group(1))*f*4)/4))+q.group(2),t)
def lighter(days,strength):
    out=[]
    for nm,its in days:
        n=[]
        for x in its:
            x=list(x)
            if STR.search(x[0]) and not re.search(r'run|walk|ride|bike|swim|row(ing)?$|erg|jog',x[0],re.I):
                x[1]=max(1,math.ceil((x[1] or 1)/2));x[4]=(x[4]+'; ' if x[4] else '')+'deload: same weights, half the sets'
            else:
                hardn=re.search(r'interval|tempo|threshold|hill|sprint|race-?pace|repeat|simulation|compromised|quality|vo2',x[0]+' '+str(x[4]),re.I) and not re.search(r'stride',x[0],re.I)
                if hardn:
                    t=str(x[2]);m=re.match(r'^\{?(\d+)\}?\s*x\s*(\d+(?:\.\d+)?)\s*(min|km|s|m)\b',t)
                    tot=(int(m.group(1))*float(m.group(2))*(6 if m.group(3)=='km' else 1/60 if m.group(3)=='s' else 0.005 if m.group(3)=='m' else 1)*1.6) if m else None
                    nm='Swim' if re.search('swim',x[0],re.I) else 'Bike' if re.search('bike|ride',x[0],re.I) else 'Easy run'
                    x=[nm,1,(str(max(10,int(round(tot/5))*5))+' min') if tot else scale_t(t),0,'lighter week: easy and conversational']
                else:
                    x[2]=scale_t(str(x[2]));x[4]=(x[4]+'; ' if x[4] else '')+'lighter week: about 70% of the usual'
            n.append(x)
        out.append([nm,n])
    return out
def days_at(p,w):
    f=next((f for f in p['phases'] if f[1]<=w<=f[2]),None);k=p['phases'].index(f)
    for j in range(k,-1,-1):
        if len(p['phases'][j])>4 and p['phases'][j][4]:return f,p['phases'][j][4]
def make_light(p,w,strength):
    f,ds=days_at(p,w);k=p['phases'].index(f);parts=[]
    if f[1]<w:parts.append([f[0],f[1],w-1,f[3],copy.deepcopy(ds)])
    parts.append(['Deload' if strength else 'Recovery week',w,w,'Lighter week: '+('same exercises and weights, about half the sets.' if strength else 'about 70% of the usual volume, all easy except a few strides.'),lighter(copy.deepcopy(ds),strength)])
    if w<f[2]:parts.append([f[0],w+1,f[2],f[3],copy.deepcopy(ds)])
    p['phases'][k:k+1]=parts;LOG.append(f"R5 {p['id']}: week {w} is now a {'deload' if strength else 'recovery week'}")
done=set()
if '--r9' in sys.argv and '5k' in P:
    p=P['5k']
    def wk_days(n):
        f=next(f for f in p['phases'] if f[1]<=n<=f[2]);return copy.deepcopy(f[4])
    for after in (6,3):
        new=['Recovery week',after+1,after+1,'Repeat-style lighter week: about 70% of the last week, all easy. Repeating a week is normal.',lighter(wk_days(after),False)]
        for f in p['phases']:
            if f[1]>after:f[1]+=1;f[2]+=1
        k=next(i for i,f in enumerate(p['phases']) if f[2]==after)+1;p['phases'].insert(k,new)
    p['weeks']+=2;p['sum']=re.sub(r'nine weeks|9 weeks','11 weeks (9 plus two lighter repeat weeks)',p['sum']);LOG.append('R5 5k: two lighter repeat weeks added (after weeks 3 and 6), plan is now 11 weeks');done.add(('5k','R5 no lighter week in 4'))
for v in V:
    if not v['rule'].startswith('R5') or not v['ctx'].startswith('P:'):continue
    pid,wk=v['ctx'][2:].rsplit(' wk',1);wk=int(wk)
    if (pid,v['rule']) in done or pid=='5k':continue
    strength='deload' in v['rule'];w=wk-3 if strength else wk
    make_light(P[pid],w,strength);done.add((pid,v['rule']))
# R9: base long run close enough to build so the switch is not a spike
def long_item(days):
    for nm,its in days or []:
        lx=[x for x in its if re.match(r'long run',x[0],re.I)]
        if lx:
            m=re.match(r'\{(\d+(?:\.\d+)?)\}\s*(\w+)',str(lx[0][2]))
            if not m:return None,None
            u=m.group(2);tot=0
            for x in its:
                if re.search(r'run|jog',x[0],re.I) and not re.search(r'brick|ride|bike|swim',x[0],re.I):
                    q=re.match(r'\{?(\d+(?:\.\d+)?)\}?\s*(\w+)',str(x[2]))
                    if q and q.group(2)==u:tot+=float(q.group(1))
            return lx[0],(tot,u,float(m.group(1)))
    return None,None
DONE9={}
for e in d['EV'] if '--r9' in sys.argv else []:
    for t in [e['tpl']]+[b['tpl'] for b in e['brackets'] if b.get('tpl')]:
        bx,bv=long_item(t.get('base'));ux,uv=long_item(t.get('build'))
        if bx and uv and bv[1]==uv[1] and uv[0]*0.82>bv[0]*0.8*1.08 and not DONE9.get(id(t)):
            DONE9[id(t)]=1;other=bv[0]-bv[2];bv_u=bv[1];bv,uv=bv[2],uv[0]
            tgt=uv*0.82/0.8/1.08-other;nv=round(tgt) if tgt>=3 else round(tgt*4)/4
            bx[2]=re.sub(r'\{[\d.]+\}','{%s}'%((int(nv) if nv==int(nv) else nv) if bv_u!='h' else ('%.2f'%nv).rstrip('0').rstrip('.')+('.0' if nv==int(nv) else '')),str(bx[2]),count=1);LOG.append(f"R9 {e['id']}: base long run {bv:g} -> {nv:g} so build week 1 is not a spike")

# R9 weekly: base week running total close enough to build that the switch is not a >30% jump in short plans
def runtot(days):
    t=0
    for nm,its in days or []:
        for x in its:
            if re.search(r'run|jog|hill|tempo|interval|stride',x[0],re.I) and not re.search(r'brick|ride|bike|swim',x[0],re.I):
                s=str(x[2]);m=re.match(r'\{?(\d+(?:\.\d+)?)\}?\s*x\s*(\d+(?:\.\d+)?)\s*(s|min|km|m)\b',s)
                if m:t+=float(m.group(1))*float(m.group(2))*{'s':1/60,'min':1,'km':6,'m':0.006}[m.group(3)]*1.8;continue
                q=re.match(r'\{?(\d+(?:\.\d+)?)\}?\s*(h|min|km)\b',s)
                if q:t+=float(q.group(1))*{'h':60,'min':1,'km':6}[q.group(2)]
    return t
DONEW={}
for e in d['EV'] if '--r9' in sys.argv else []:
    for t in [e['tpl']]+[b['tpl'] for b in e['brackets'] if b.get('tpl')]:
        if id(t) in DONEW or not t.get('base') or not t.get('build'):continue
        DONEW[id(t)]=1;b0,u0=runtot(t['base']),runtot(t['build'])
        if b0>0 and u0>b0*1.2:
            k=min(1.35,u0/(b0*1.2))
            for nm,its in t['base']:
                for x in its:
                    if re.match(r'easy run',x[0],re.I) and not re.search(r'warm|cool',str(x[4]),re.I):
                        x[2]=re.sub(r'\{(\d+(?:\.\d+)?)\}',lambda q:'{%s}'%(int(round(float(q.group(1))*k)) if float(q.group(1))>=3 else round(float(q.group(1))*k*4)/4),str(x[2]),count=1)
            LOG.append(f"R9 {e['id']}: base easy runs x{k:.2f} so build week 1 is not a >30% jump")
json.dump(d,open(sys.argv[3],'w'));print('\n'.join(LOG))
