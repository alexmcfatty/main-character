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
TK = ('not', 'ask', 'past', 'soon', 'we', 'he', 'she', 'vous')
def extra(code, out):
    """listening scenes and talk back drills: src/ear/<code>-listen*.txt and <code>-ask*.txt (FORMAT-listen.md)"""
    err = []; n = {}
    for f in sorted([*(L/'src/ear').glob(f'{code}-listen*.txt'), *(L/'src/ear').glob(f'{code}-ask*.txt'), *(L/'src/ear').glob(f'{code}-words*.txt')]):
        cur = None; lv = 1
        for k, line in enumerate(f.read_text().splitlines(), 1):
            s = line.strip()
            if not s or s.startswith('//'): continue
            E = lambda m: err.append(f'{f.name} {k}: {m}: {s[:90]}')
            if s[0] == '#':
                cur = out.get(int(s[1:].split('//')[0])); lv = 1
                if cur is None: E('no such place')
                continue
            if cur is None: E('before any place'); continue
            if s[0] == '@': lv = int(s[1:]); continue
            if '—' in s or '–' in s: E('dash')
            if s[:2] in ('F ', 'M '):
                T = [x.strip() for x in s.split(' / ')]
                if len({x[:2] for x in T} - {'F ', 'M '}):
                    if all(x[:2] not in ('F ', 'M ') for x in T[1:]): T = [T[0]] + [s[:2] + x for x in T[1:]]
                    else: E('who says it?')
                cur.setdefault('l', []).append([lv, [[x[0], x[2:]] for x in T], []])
            elif s[:2] == '? ':
                a = s[2:].split(' = ')
                if len(a) != 3 or not cur.get('l'): E('needs question = answer = words'); continue
                cur['l'][-1][2].append(a)
            elif s[:2] == 'W ':
                a = [x.strip() for x in s[2:].split(' | ')]
                if len(a) != 4 or ' = ' not in a[1]: E('needs group | word = english | hook | cue'); continue
                if a[2] in ('HOOK', '') or a[3] in ('CUE', ''): continue
                cur.setdefault('kk', []).append([a[0], a[1].split(' = ')[0], a[2], a[3]])
            elif s[:2] == 'A ':
                a = [x.split(' = ') for x in s[2:].split(' | ')]
                if len(a) != 3 or len(a[0]) != 2 or len(a[1]) != 2: E('needs q = e | model = e | words'); continue
                cur.setdefault('a', []).append([*a[0], *a[1], a[2][0]])
            elif s[:2] == 'T ':
                a = s[2:].split(' | ')
                if len(a) != 3 or a[0] not in TK or a[1].count(' = ') != 1 or a[2].count(' = ') != 1: E('needs kind | line = e | answers = e'); continue
                t, e = a[1].split(' = '); x, xe = a[2].split(' = ')
                cur.setdefault('t', []).append([a[0], t, e, [y.strip() for y in x.split(' / ')], xe])
            else: E('not understood')
    U = {u.get('id', k + 1): u for k, u in enumerate(json.loads((L/f'packs/{code}2.json').read_text())['units'])}
    for i, o in out.items():
        W = o.pop('kk', []); k = {}
        for g, w, h, c in W:
            T = [x[0].replace('\u00a0', ' ') for x in U[i]['w'].get(g, [])]
            if w not in T: err.append(f'place {i}: no word {w} in {g}'); continue
            k.setdefault(g, {})[T.index(w)] = [h, c]; n['hooks'] = n.get('hooks', 0) + 1
        if k: o['k'] = k
    for i, o in out.items():
        for x in o.get('l', []):
            if not 2 <= len(x[2]) <= 3: err.append(f'place {i}: {len(x[2])} questions: {x[1][0][1]}')
        for z in 'lat': n[z] = n.get(z, 0) + len(o.get(z, []))
    return err, n
def rules(code):
    """the rules that matter: src/rules/<code>.txt (FORMAT.md there)"""
    f = L/f'src/rules/{code}.txt'
    if not f.exists(): return []
    err = []; R = []; seen = {}
    for k, line in enumerate(f.read_text().splitlines(), 1):
        s = line.strip()
        if not s or s[0] in '#/': continue
        if s[:2] == 'R ':
            a = [x.strip() for x in s[2:].split(' | ')]; R.append(dict(k=a[0], n=a[1], u=int(a[2]), slip=[], q=[])); continue
        t, _, v = s.partition(': '); r = R[-1]; v = v.strip()
        if t in ('say', 'tag', 'use'): r[t] = v
        elif t == 'slip':
            for z in v.split():
                if z in seen: err.append(f'rules {k}: {z} is in {seen[z]} too')
                seen[z] = r['k']; r['slip'].append(z)
        elif t == 'q':
            e, _, x = v.partition(' = '); r['q'].append([e, [y.strip() for y in x.split(' / ')]])
        else: err.append(f'rules {k}: {s[:60]}')
    for r in R:
        if len(r['q']) < 4 or not all(r.get(z) for z in ('say', 'tag', 'use')): err.append(f"rule {r['k']}: not finished")
    if not err: (L/f'packs/{code}-rules.json').write_text(json.dumps(R, ensure_ascii=False, separators=(',', ':'))); print(code, len(R), 'rules')
    return err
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
    for c in A or [f.stem for f in sorted((L/'src/ear').glob('*.txt')) if '-' not in f.stem]:
        out, err = run(c); e2, n = extra(c, out); err += e2 + rules(c)
        if err: bad = 1; print(c, len(err), 'problems'); print('\n'.join(err[:60]))
        else: (L/f'packs/{c}-ear.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':'))); print(c, 'OK', len(out), 'places', n)
    sys.exit(bad)
