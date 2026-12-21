# Hard endurance and strength on the same day: split into AM run and PM strength, 6+ h apart (Robineau 2016; Schumann 2022).
import json,re,sys
d=json.load(open(sys.argv[1]));LOG=[]
HARD=re.compile(r'interval|tempo|threshold|hill repeat|race-?pace|compromised|simulation|quality|vo2|sweet spot|shuttle|\bhard\b|rpe (8|9)|stair (climb|sprint)|hill (run|climb)',re.I)
STR=re.compile(r'squat|deadlift|\brdl\b|romanian|press|\brow\b|pull-?up|chin-?up|pulldown|\bdip|lunge|step-up|thrust|clean|curl|carry|nordic|calf raise|push-?up|split squat|swing|extension|raise|fly',re.I)
END=re.compile(r'run|ride|bike|swim|rowing|erg|hike|jog|stair|interval|tempo|hill|sprint|shuttle',re.I)
def fix(days,where,power):
    for d in days or []:
        if re.search(r'\b(AM|PM)\b',d[0]):continue
        its=d[1];st=[x for x in its if STR.search(x[0]) and not END.search(x[0])];hd=[x for x in its if HARD.search(x[0]+' '+str(x[4])) and END.search(x[0]) and not re.search('stride',x[0],re.I) and not STR.search(x[0])]
        if st and hd and not power:
            d[0]=d[0]+' (run AM, strength PM)'
            for x in st:x[4]=(x[4]+'; ' if x[4] else '')+'PM, 6+ hours after the run'
            d[1]=[x for x in its if x not in st]+st;LOG.append(where+': '+d[0])
for p in d['P']:
    for f in p['phases']:
        if len(f)>4:fix(f[4],'P:'+p['id'],False)
for e in d['EV']:
    for t in [e['tpl']]+[b['tpl'] for b in e['brackets'] if b.get('tpl')]:
        for k in ('base','build'):fix(t.get(k),'EV:'+e['id'],e['id'] in ('fight','adf'))
json.dump(d,open(sys.argv[2],'w'));print(len(LOG),'AM/PM splits');print('\n'.join(sorted(set(LOG))[:40]))
