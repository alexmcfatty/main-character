#!/usr/bin/env python3
"""Checks the spoken lesson scripts and writes packs/<code>-ear.json.  python3 lang/tools/ear.py [code …] [--show N]"""
import json, re, sys, unicodedata, pathlib
L = pathlib.Path(__file__).resolve().parent.parent
def norm(s): return re.sub(r'[^\w]', '', unicodedata.normalize('NFC', s).lower().replace('_', ''))
BAD = re.compile(r"\b(spell(ed|ing|t)?|written|writes?|writing|letters?|silent|capital|accents?|screen|tap|read(ing)?|see below|apostrophe|hyphen|page|vowels? letters?)\b", re.I)
def words(s): return len(re.findall(r"[^\s]+", re.sub(r'\[[^\]]*\]', ' x ', s)))
def run(code):
    P = json.loads((L/f'packs/{code}2.json').read_text()); f = L/f'src/ear/{code}.txt'; err = []; out = {}; order = []; cur = None
    U = {u['id']: u for u in P['units']}
    for n, line in enumerate(f.read_text().splitlines(), 1):
        s = line.strip()
        if not s or s.startswith('//'): continue
        E = lambda m: err.append(f'line {n}: {m}: {s[:90]}')
        m = re.match(r'#(\d+)$', s)
        if m:
            k = int(m[1])
            if k not in U: E('no such place')
            cur = out[k] = {'i': '', 'p': [], 'h': [], 'w': {}}; order.append(k); continue
        m = re.match(r'(i|p|h|w \w+): (.+)$', s)
        if not m or cur is None: E('not understood'); continue
        k, v = m[1], m[2]
        for t in ([v] if k != 'p' else v.split(' | ')[1:]):
            if t.count('[') != t.count(']'): E('brackets')
            o = re.sub(r'\[[^\]]*\]', ' ', t)
            b = BAD.search(o)
            if b: E(f'"{b[0]}" needs eyes')
            if re.search(r'[—–/*_#@&%]|\d{3,}', o): E('symbol')
            if code in ('ja', 'zh') and re.search(r'[\u3040-\u30ff\u3400-\u9fff]', o): E('characters outside brackets')
            for q in re.findall(r'\[([^\]]*)\]', t):
                if code in ('ja', 'zh') and not re.search(r'[\u3040-\u30ff\u3400-\u9fff]', q): E('Latin letters in brackets: '+q)
        if k == 'i':
            if not 15 <= words(v) <= 50: E(f'{words(v)} words')
            cur['i'] = v
        elif k == 'h':
            if not 12 <= words(v) <= 56: E(f'{words(v)} words')
            cur['h'].append(v)
        elif k[0] == 'w':
            if not 5 <= words(v) <= 30: E(f'{words(v)} words')
            cur['w'][k[2:]] = v
        else:
            a = v.split(' | ')
            if len(a) != 3: E('needs parts | tip | cue'); continue
            parts = [[y.strip() for y in x.split(' = ')] for x in a[0].split(' ; ')]
            if any(len(x) != 2 or not x[0] or not x[1] for x in parts): E('a part has no meaning'); continue
            if len(parts) > 4: E('too many parts')
            i = len(cur['p']); u = U.get(order[-1])
            if u and i < len(u['p']):
                want = u['p'][i][0][0]
                if norm(''.join(x[0] for x in parts)) != norm(want): E(f'parts should make "{want}"')
            if not 5 <= words(a[1]) <= 32: E(f'tip {words(a[1])} words')
            if not 4 <= words(a[2]) <= 20: E(f'cue {words(a[2])} words')
            cur['p'].append([parts, a[1], a[2]])
    for u in P['units']:
        o = out.get(u['id'])
        if not o: err.append(f"place {u['id']} {u['n']} is missing"); continue
        if len(o['p']) != len(u['p']): err.append(f"place {u['id']}: {len(o['p'])} phrases, needs {len(u['p'])}")
        if len(o['h']) != len(u['h']): err.append(f"place {u['id']}: {len(o['h'])} rules, needs {len(u['h'])}")
        if set(o['w']) != set(u['w']): err.append(f"place {u['id']}: word groups {sorted(set(u['w'])^set(o['w']))}")
        if not o['i']: err.append(f"place {u['id']}: no introduction")
    return out, err
if __name__ == '__main__':
    A = sys.argv[1:]
    if '--show' in A:   # the material for some places, to write from:  ear.py fr --show 1-8
        P = json.loads((L/f'packs/{A[0]}2.json').read_text()); a, b = map(int, A[2].split('-'))
        for u in P['units'][a-1:b]:
            print(f"\n#{u['id']} {u['n']} | {u['can']} | with {u['t']['who']}, {u['t']['at']} | {u['t']['goal']}")
            for p in u['p']: print('  p', ' / '.join(p[0]), '=', p[1], '|', p[2])
            for g, W in u['w'].items(): print('  w', g, '; '.join(f'{x[0]} = {x[1]}' for x in W))
            for x in u['f']: print('  f', x[0], '=', x[1])
            for h in u['h']: print('  h', h[0], '|', h[1])
        sys.exit()
    bad = 0
    for c in A or [f.stem for f in sorted((L/'src/ear').glob('*.txt'))]:
        out, err = run(c)
        if err: bad = 1; print(c, len(err), 'problems'); print('\n'.join(err[:60]))
        else: (L/f'packs/{c}-ear.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':'))); print(c, 'OK', len(out), 'places')
    sys.exit(bad)
