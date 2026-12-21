import sys,json
import re as _re
def codeonly(s):
    # Keyword swaps for jsc only, applied to code and never to plan data: whole words, at statement starts.
    return _re.sub(r'(^|[;{}\n]\s*)(const|let)\b',lambda m:m.group(1)+'var',s)
h=open(sys.argv[1]).read();d=json.load(open(sys.argv[2]))
s=h.index('const SCHED=');e=h.index('const LIB=')
sched=h[s:e]
i=h.index('const pace=');j=h.index('function setActive',i);fn=h[i:j];fn=fn[:fn.index('function pickVersion')]+fn[fn.index('function schedFor'):]
import os
if os.path.exists('sched.json'):sched='var SCHED='+open('sched.json').read()+';'
fn=fn.replace("v>=100?Math.round(x/10)*10:v>=20?Math.round(x/5)*5","v>=100?Math.round(x/5)*5:v>=20?Math.round(x)") # ROUNDFIX
fn=fn.replace("['Base',0.45,1]","['Base',0.5,1]") # PREFIXFIX
out='var EX={};function guessM(){return "Cardio"}\nvar P='+json.dumps(d['P'])+';\nvar EV='+json.dumps(d['EV'])+';\n'+sched+'\n'+fn
open(sys.argv[3],'w').write('var EX={};function guessM(){return "Cardio"}\nvar P='+json.dumps(d['P'])+';\nvar EV='+json.dumps(d['EV'])+';\n'+codeonly(sched)+'\n'+codeonly(fn))
