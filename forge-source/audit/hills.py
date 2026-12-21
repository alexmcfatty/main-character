# Hills out of every plan (user decision 21 Dec 2026: hard to find hills to train on). Athletic/jump programs had none.
import json,re,sys
d=json.load(open(sys.argv[1]));LOG=[]
def item(x,where,ev):
    n=x[0]
    if n=='Hill repeats':
        big=re.match(r'\{(\d+)\}',x[2]) and int(re.match(r'\{(\d+)\}',x[2]).group(1))>=12
        LOG.append(where+': hill repeats -> flat intervals')
        return ['Intervals',1,'{%d} x 3 min'%(5 if big else 4),0,('hard, at [tempo] effort or harder' if ev=='ocr' else 'at [int]')+', 2 min easy jog between; any flat route or a track']
    if n=='Hill intervals':LOG.append(where+': hill intervals -> flat intervals');return ['Intervals',1,x[2],0,'hard, at [tempo] effort or harder, 2 min easy jog between']
    if n=='Climbing repeats':LOG.append(where+': climbing repeats -> seated low-cadence intervals');return ['Bike intervals',1,x[2],0,('At [sst]' if 'sst' in x[4] else 'At [thr]')+', seated, low cadence (60-70 rpm) to mimic climbing; flat road or indoor trainer, 3-5 min easy between']
    if n=='Power hike':LOG.append(where+': power hike -> brisk walk with pack');return ['Brisk walk',1,x[2],0,'with your race pack, fast and steady; add stair sets if you have them']
    if n=='Uphill walk':LOG.append(where+': uphill walk -> stair climb');return ['Stair climb',x[1],x[2],x[3],'hard but steady, walk down; no stairs: fast brisk walk']
    if n in ('Hill sprint','Hill sprints'):
        s=int(re.match(r'(\d+)',str(x[2])).group(1)) if re.match(r'(\d+)',str(x[2])) else 10
        LOG.append(where+': hill sprints -> flat sprints')
        if s<=15:return ['Acceleration sprint',x[1],x[2],x[3],'flat, fast but relaxed (RPE 9); walk back, full recovery']
        return ['Fast run',x[1],x[2],x[3],'flat, hard but smooth; walk back; low impact: Stair climb 60s']
    return x
NOTE=[(r'low impact: Uphill walk 60s or Stair climb','low impact: Stair climb 60s or fast brisk walk'),(r'low impact: Uphill walk 60s','low impact: Stair climb 60s'),(r'low impact: Uphill walk','low impact: brisk walk'),
 (r',\s*hilly route',''),(r'hilly trail, walk steep bits','trail or path'),(r'hilly trail;','trail or path;'),(r'(steep|hilly) trail, pack','trail or path, pack'),(r'hilly trail','trail or path'),
 (r';?\s*include a long gradual climb if you can',''),(r',\s*hilly; run the climbs in the second half steadily','; finish the second half steadily'),(r';\s*walk breaks fine, include a hill','; walk breaks fine'),
 (r',\s*hilly; include a 2 km climb after halfway','; run the last 2 km a little stronger'),(r',\s*hilly; run the second-half climbs strongly','; run the second half strongly'),
 (r'hike steep climbs; ',''),(r'hike the climbs; ',''),(r'warm-up before the hills','warm-up')]
DAY=[(r'\bLong hills\b','Intervals'),(r'\bHill repeats\b','Intervals'),(r'\bHills\b','Intervals'),(r'hill sprints','sprints'),(r'strength and hills','strength and sprints'),(r'hills and core','sprints and core'),(r'Threshold \+ climbs','Threshold'),(r'\bClimbing\b','Threshold')]
def note(s):
    o=str(s)
    for a,b in NOTE:o=re.sub(a,b,o)
    if o!=s:LOG.append('note: '+s[:50]+' -> '+o[:50])
    return o
def days(ds,where,ev):
    for day in ds or []:
        nm=day[0]
        for a,b in DAY:nm=re.sub(a,b,nm)
        if nm!=day[0]:LOG.append(where+': day '+day[0]+' -> '+nm);day[0]=nm
        day[1]=[item(x,where,ev) for x in day[1]]
        for x in day[1]:x[4]=note(x[4])
for p in d['P']:
    for f in p['phases']:
        if len(f)>4:days(f[4],'P:'+p['id'],None)
for e in d['EV']:
    for t in [e['tpl']]+[b['tpl'] for b in e['brackets'] if b.get('tpl')]:
        for k in ('base','build'):days(t.get(k),'EV:'+e['id'],e['id'])
# Training instructions in plan text (course facts like "Heartbreak Hill is a 2 km climb" stay)
TXT={
'Run slowly enough to talk. No running yet, sore joints or a lot of extra weight: do Uphill walk for the same total time.':'Run slowly enough to talk. No running yet, sore joints or a lot of extra weight: do a brisk walk for the same total time.',
'Low-impact option: every run, sprint or jump can be Uphill walk, Stair climb at a steady pace or Marching on the spot for the same time.':'Low-impact option: every run, sprint or jump can be a brisk walk, Stair climb at a steady pace or Marching on the spot for the same time.',
'Uphill walk 6 x 3 min':'Stair climb 6 x 3 min',
'Hill sprint 6-10 x 10 s':'Acceleration sprint 6-10 x 10 s',
'Hill sprints are 10 s near max on a steep hill, walking down to recover fully. They build power, not fitness.':'Sprints are 10 s near max on flat ground, walking back to recover fully. They build power, not fitness.',
'Low-impact option: swap any Run-walk for Uphill walk or Stair climb at a pace where you can talk, same total time.':'Low-impact option: swap any Run-walk for a brisk walk or Stair climb at a pace where you can talk, same total time.',
'Intense uphill intervals improved 5 km time by about 2% on average, in already trained runners (Barnes 2013)':'Short, fast intervals with full recovery raise fitness quickly and prepare you for harder running (Gist 2014 meta-analysis)',
'Hills are fast but not flat out. Walk all the way down and start the next one when your breathing settles.':'Sprints are fast but not flat out. Walk back and start the next one when your breathing settles.',
'Keep both runs easy enough to talk. If shins or knees ache for more than two days, swap a run for Uphill walk.':'Keep both runs easy enough to talk. If shins or knees ache for more than two days, swap a run for a brisk walk.',
'Hill sprint 8 x 20s':'Fast run 8 x 20s',
'Take the first two stair or hill efforts at about 80%. Use dry stairs with a rail and walk down.':'Take the first two stair or sprint efforts at about 80%. Use dry stairs with a rail and walk down.',
'Hill sprint 8 x 30s':'Fast run 8 x 30s',
'Run off-road and on hills whenever you can, in the shoes you will race in.':'Run off-road whenever you can, in the shoes you will race in.',
'Keep about 80% of running easy. The hill repeats and the obstacle intervals are the hard days.':'Keep about 80% of running easy. The intervals are the hard days.',
'Long hilly runs of 2–3 hours':'Long runs of 2–3 hours, off-road when you can',
'Long hikes to 4 h on hilly trail':'Long hikes with a pack to 4 h, plus stair sets',
'Weekly hill repeats and power hiking':'Weekly intervals and brisk walks with your pack',
'4-minute hill repeats at threshold effort':'Threshold intervals and stair sets',
'5-minute uphill threshold repeats':'5-minute threshold repeats',
'Short hill repeats weekly':'Short intervals weekly',
'Hill repeats every week':'Intervals every week',
'Long hill repeats of 2 minutes':'3-minute intervals at 10 km effort',
'3-minute hill repeats at threshold effort':'3-minute threshold repeats',
'25-minute tempo runs with a climb':'25-minute tempo runs',
'Long hilly run building to 14 km':'Long run building to 14 km',
'Long hilly run of 15 km':'Long run of 15 km',
'Long hilly run of 17-18 km':'Long run of 17-18 km',
'Long run-walk building to about 100 minutes on hilly ground':'Long run-walk building to about 100 minutes',
'Run your long runs on hilly routes, with a climb in the second half when you can.':'Run the second half of your long runs a little stronger, to rehearse the climb.',
'Weekly threshold and climbing sessions':'Weekly threshold sessions, seated and low cadence to mimic climbs',
}
SUB=[('one hill-walking day','one stair-climbing day'),('the harder hills and stairs in block 2','the harder stair and sprint efforts in block 2'),('short hill sprints and sled pushes','short sprints and sled pushes'),
 ('Hill sprints rise from 6 to 10','Sprints rise from 6 to 10'),('one short hill session a week','one short sprint session a week'),('swaps one easy run for short hills','swaps one easy run for short fast runs'),
 ('hills add one repeat','sprints add one repeat'),('one hill session and one easy run a week','one fast-run session and one easy run a week'),('Hills and stairs add a repeat','Fast runs and stairs add a repeat'),
 ('adds short hard efforts uphill','adds short hard efforts on stairs and flat ground'),('so aerobic and hill work come first','so aerobic work comes first'),('This plan builds loaded hill and stair fitness','This plan builds loaded stair and walking fitness'),
 ('so train on stairs and steep hills','so train on stairs with a pack'),('with strides and hills, then adds intervals','with strides, then adds intervals'),('with weekly hill work so the hill does not break your race','with weekly intervals and stronger second halves so the hill does not break your race'),
 ('This plan builds weekly hours, hill strength and back-to-back long days','This plan builds weekly hours, leg strength and back-to-back long days'),('Keep most running easy and hike the steep climbs, just as you will on race day.','Keep most running easy, and practise power-walking with your pack, as you will on the race climbs.'),
 ('Steep descents for knees and quads','Stair descents with a pack for knees and quads')]
CTW='Weekly hill repeats build leg strength and uphill running economy safely'
def fixtext(o,path):
    if isinstance(o,str):
        n=TXT.get(o,o)
        for a,b in SUB:n=n.replace(a,b)
        if n.startswith(CTW):n='Without a hill to train on, the plan builds the strength for Heartbreak Hill with leg strength work, and the pacing with effort-based intervals and stronger second halves (coaching consensus, unsourced).'
        if n!=o:LOG.append('text '+path+': '+o[:60])
        return n
    if isinstance(o,list):return [fixtext(x,path) for x in o]
    return o
for p in d['P']:
    for k in ('sum','why','rules','follows','key','prog'):
        if k in p:p[k]=fixtext(p[k],p['id']+'.'+k)
for e in d['EV']:
    for k in ('sum','why','rules'):
        if k in e:e[k]=fixtext(e[k],e['id']+'.'+k)
    for b in e['brackets']:
        for k in ('key','ready','bench'):
            if k in b:b[k]=fixtext(b[k],e['id']+'/'+b['id']+'.'+k)
json.dump(d,open(sys.argv[2],'w'));print(len(LOG),'edits')
import collections;print(collections.Counter(l.split(':')[0] if l.startswith(('note','text')) else l.split(': ',1)[1].split(' ->')[0] for l in LOG))
