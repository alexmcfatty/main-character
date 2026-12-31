#!/usr/bin/env python3
"""Stops a deploy if any built-in program or race plan stacks sessions too close together.
Runs the app's own rules (the "spacing guard" block in training/index.html) over every week of every plan.
  python3 training/tools/check_spacing.py        uses node, or the Mac's built-in JavaScript engine
"""
import json, pathlib, re, shutil, subprocess, sys, tempfile
SRC = (pathlib.Path(__file__).resolve().parents[1] / 'index.html').read_text()
L = SRC.split('\n')
def line(start): return next(x for x in L if x.startswith(start))
def data(name):
    pre = f'const {name}='
    return json.dumps(json.JSONDecoder().raw_decode(line(pre)[len(pre):])[0])
guard = SRC[SRC.index('// ---------- spacing guard'):SRC.index('// ---------- end spacing guard')]
parts = [line('const LIB='), 'const EX={};', line("LIB.trim().split"), line('const muscle='), line('const exKey='), line('const NICK='), line('let EXIX='), line('const exFind='), line('function guessM'),
         line('const WLAY='), line('const WDI='), guard, f'const P={data("P")};', f'const EV={data("EV")};', r'''
const say=typeof console!=='undefined'?x=>console.log(x):print;let n=0,bad=0;
const chk=(id,d)=>{n++;const r=spacing(d);if(r.length){bad++;say('FAIL '+id+': '+r.map(x=>x.t).join('; ')+'  ['+d.map(x=>x[0]).join(' / ')+']')}};
P.forEach(p=>p.phases.forEach(f=>f[4]&&chk(p.id+' '+f[0],f[4])));
EV.forEach(e=>[['main',e.tpl],...e.brackets.map(b=>[b.id,b.tpl])].forEach(([k,t])=>t&&['base','build'].forEach(b=>t[b]&&chk(e.id+' '+k+' '+b,t[b]))));
// the checker itself must still catch the plan that started this: swimming Monday, Tuesday and Wednesday
const swim=d=>[d+' - Swim',[['Swim',1,'1700 m',0,'']]];if(!spacing(['Mon','Tue','Wed'].map(swim)).length||spacing(respace(['Mon','Tue','Wed'].map(swim))).length){bad++;say('FAIL the spacing rules or the fixer no longer work')}
say(bad?bad+' problem(s) in '+n+' plan weeks':'OK: '+n+' plan weeks, none stack sessions too close');''']
jsc = '/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc'
exe = shutil.which('node') or (jsc if pathlib.Path(jsc).exists() else None)
if not exe: sys.exit('No JavaScript engine found (node or jsc)')
with tempfile.NamedTemporaryFile('w', suffix='.js') as f:
    f.write('\n'.join(parts)); f.flush()
    r = subprocess.run([exe, f.name], capture_output=True, text=True, timeout=120)
print((r.stdout + r.stderr).strip())
sys.exit(0 if r.returncode == 0 and re.search(r'^OK: \d+ plan weeks', r.stdout, re.M) else 1)
