# Evidence-led content changes. Each change names its reason; see the research notes.
import json,re,sys
d=json.load(open(sys.argv[1]));P,EV=d['P'],d['EV'];LOG=[]
def tpls(e):
    yield ('tpl',e['tpl'],e['brackets'][0])
    for b in e['brackets']:
        if b.get('tpl'):yield (b['id'],b['tpl'],b)
FLAT={'5k','10k','half','marathon'}
for e in EV:
    for tn,t,b in tpls(e):
        for k in ('base','build'):
            for day in t.get(k) or []:
                new=[]
                for x in day[1]:
                    n=x[0]
                    if n=='Hill repeats':
                        cnt=re.match(r'\{(\d+)\}',x[2]);c=int(cnt.group(1)) if cnt else 8;c=max(8,min(12,round(c*1.3)))
                        note='fast but controlled uphill (about 6-10% grade), jog back down'+('; every second week do flat intervals instead: {5} x 3 min at [int], 2 min jog' if e['id'] in FLAT and '[int]' in json.dumps(b.get('paces',{})) or e['id'] in FLAT and 'int' in (b.get('paces') or {}) else '')
                        x=['Hill repeats',1,'{%d} x 30 s'%c,0,note];LOG.append(f'{e["id"]}/{tn}/{k}: hill repeats -> {c} x 30 s fast (Ferley 2016)')
                    elif n=='Strength circuit':
                        beg=b['level']=='Beginner' and tn!='tpl' or re.search(r'Bodyweight|RPE 6',x[4]);up=e['id']=='ocean'
                        if up:
                            new+= [['Pull-up',3,'5-8',120,'RPE 7-8; band-assisted if needed'],['Push-up',3,'8-12',90,'RPE 7-8'],['Romanian deadlift',3,'6',120,'RPE 7']]
                        elif beg:
                            new+= [['Goblet squat',3,'8',90,'RPE 7, learn the squat before going heavy'],['Romanian deadlift',3,'8',90,'RPE 7'],['Single-leg calf raise',3,'12',60,'each leg']]
                        else:
                            m='heavy, about RPE 8 (3-4 x 4-6); keep it away from your hardest ride or run' if k=='base' else 'maintenance: 2 heavy sets of 4-6 at RPE 7-8'
                            new+= [['Back squat',3 if k=='base' else 2,'4-6',150,m+'; or leg press'],['Romanian deadlift',3 if k=='base' else 2,'5-6',120,'RPE 7-8'],['Single-leg calf raise',3,'10-12',60,'each leg, slow lowering']]
                        LOG.append(f'{e["id"]}/{tn}/{k}: strength circuit -> heavy strength (Rønnestad; Støren 2008)');continue
                    elif n=='Hyrox simulation' and re.match(r'\{8\}',x[2]):
                        x=['Hyrox simulation',1,'{4} x (1 km + station)',0,'half simulation: runs at [race], stations in race order at race weight; do one full simulation 3-4 weeks before race day at most'];LOG.append(f'hyrox/{tn}: full sim -> half sim')
                    elif n=='OCR intervals':
                        x=['Hill intervals',1,'{5} x 3 min',0,'hard uphill on a trail at [tempo] effort or harder, walk or jog down'];LOG.append('ocr: OCR intervals -> trail hill intervals')
                    elif n=='Dead hang':
                        x=['Weighted dead hang',3,'10-20 s',90,'hold a dumbbell or wear a pack; add 1-2.5 kg a week once 20 s is easy'];LOG.append(f'{e["id"]}: timed dead hang -> weighted hang')
                    elif n=='Illinois agility run':
                        new+= [['Acceleration sprint',6,'20 m',90,'full rest between'],['Illinois agility run',2,'1',180,'test rehearsal every second week, full effort, time it']];LOG.append('adf: Illinois drills -> sprints + rehearsal');continue
                    elif n=='Back-to-back hike':
                        x=[x[0],x[1],x[2],x[3],(x[4]+'; use only in the last 6 weeks, otherwise an easy 45 min walk')];LOG.append('kokoda: back-to-back hike limited to final 6 weeks')
                    new.append(x)
                day[1]=new
        # obstacle skills as a separate, fresh session for OCR
        if e['id']=='ocr' and tn=='tpl':
            for day in t.get('build') or []:
                if 'grip' in day[0].lower() or 'Easy run' in [y[0] for y in day[1]]:
                    if not any(y[0]=='Obstacle skill practice' for y in day[1]):day[1].append(['Obstacle skill practice',1,'20 min',0,'fresh, before you are tired: monkey bars, rope climb, wall technique']);LOG.append('ocr: obstacle skills added fresh');break
TXT={'Runs grow under 10% a week and no single run jumps far past your recent longest, the pattern linked to fewer injuries (Frandsen/Nielsen 2025 BJSM cohort)':'No single run jumps more than 10% past your longest run of the last 30 days, the pattern linked to fewer overuse injuries (Frandsen 2025 BJSM, 5,205 runners)',
 'Increase total running by about 10% a week and keep single runs within 10% of your recent longest (Frandsen 2025 BJSM)':'Keep every single run within 10% of your longest run of the last 30 days; that predicted injuries better than weekly totals (Frandsen 2025 BJSM)',
 'Add no more than about 10% to your weekly distance at a time, and never 30% in two weeks.':'Keep any single run within about 10% of your longest run in the last 30 days, and never add 30% to your weekly distance in two weeks.'}
def fix(o):
    if isinstance(o,list):
        for i,v in enumerate(o):
            if isinstance(v,str) and v in TXT:o[i]=TXT[v];LOG.append('text: weekly 10% rule -> single-run rule')
            else:fix(v)
    elif isinstance(o,dict):
        for v in o.values():fix(v)
fix(P);fix(EV)
for p in P:
    for f in p['phases']:
        for day in (f[4] if len(f)>4 and f[4] else []):
            for i,x in enumerate(day[1]):
                if x[0]=='Hyrox simulation' and x[2].startswith('8 x') and 'test' not in x[4] and 'last full' not in x[4]:day[1][i]=[x[0],1,'4 x (1 km + station)',0,'half simulation: race order and weight, goal pace'];LOG.append(p['id']+': full sim -> half sim')
# whole-hour targets round to whole hours in the app (2.4 h shows as 2 h); give them a decimal so they round to quarter hours
def dec(days):
    for nm,its in days or []:
        for x in its:
            if isinstance(x[2],str) and re.search(r'\{\d+\}\s*h\b',x[2]):x[2]=re.sub(r'\{(\d+)\}(\s*h\b)',r'{\1.0}\2',x[2])
for e in EV:
    for tn,t,b in tpls(e):
        for k in ('base','build'):dec(t.get(k))
json.dump(d,open(sys.argv[2],'w'));print(len(LOG),'changes');print('\n'.join(sorted(set(LOG))))
