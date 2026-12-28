#!/usr/bin/env python3
"""Checks lang/src/*.txt and writes lang/packs/*.json.  python3 lang/tools/pack.py [codes]"""
import json, pathlib, re, subprocess, sys
import readfix   # corrections to the Mac's Japanese and Chinese readings
L = pathlib.Path(__file__).resolve().parent.parent
bad = []
def pair(s, where):
    if s.count(' = ') != 1: bad.append(f'{where}: needs one " = ": {s[:80]}'); return [s, '']
    a, b = s.split(' = '); return [a.strip(), b.strip()]
def parse(f):
    P = {'sounds': [], 'stages': [], 'units': []}; u = None; turn = None
    for n, l in enumerate(f.read_text().split('\n'), 1):
        l = l.strip(); w = f'{f.name}:{n}'
        if not l or l.startswith('//'): continue
        if l[0] == '@': P.update(zip(('code', 'name', 'native', 'locale', 'hello'), [x.strip() for x in l[1:].split('|')])); continue
        if l.startswith('~ '):
            k, v = l[2:].split(':', 1); k = k.strip()
            P[k] = [x.split() for x in v.split(';')] if k == 'mix' else v.split() if k == 'stop' else [x.strip() for x in v.split(';')]; continue
        if l.startswith('== '): P['stages'].append([l[3:].strip(), len(P['units'])]); continue
        m = re.match(r'#(\d*) ', l)
        if m:
            t = [x.strip() for x in l[m.end():].split('|')]; u = {**({'id': int(m[1])} if m[1] else {}), 'n': t[0], 'can': t[1], 'd': [], 'p': [], 'w': {}, 'f': [], 'h': []}; P['units'].append(u); turn = None; continue
        k, _, v = l.partition(' ') if l[0] in '<?>+' else l.partition(':'); v = v.strip()
        if k == 's': a = [x.strip() for x in v.split('|')]; P['sounds'].append({'n': a[0], 't': a[1], 'e': [x.strip() for x in a[2].split(';')], 'x': []})
        elif k == 'x': P['sounds'][-1]['x'].append([x.strip() for x in v.split(' / ')])
        elif k == 'g': u['g'] = [x.strip() for x in v.split('|')]; len(u['g']) == 4 or bad.append(f'{w}: gist needs 4 parts')
        elif k == 'd': who, _, r = v.partition(': '); u['d'].append([who, *pair(r, w)])
        elif k == 'p': a, _, note = v.partition(' | '); t, e = pair(a, w); u['p'].append([[x.strip() for x in t.split(' / ')], e, note.strip()])
        elif k.startswith('w '): g = k[2:].strip(); u['w'].setdefault(g, []).extend(pair(x, w) for x in v.split(';') if x.strip())
        elif k == 'f': u['f'].append(pair(v, w))
        elif k == 'h': u['h'].append([x.strip() for x in v.split('|', 1)])
        elif k == 't': a = [x.strip() for x in v.split('|')]; u['t'] = {'who': a[0], 'at': a[1], 'goal': a[2], 'q': []}; turn = None
        elif k == '<':
            if turn is None or 'a' in turn: turn = {'b': []}; u['t']['q'].append(turn)
            turn['b'].append(pair(v, w))
        elif k == '?': turn['ask'] = v
        elif k == '>': turn['a'] = turn.get('a', []) + [[x.strip() for x in v.split(' / ')]]
        elif k == '+': turn['r'] = pair(v, w)
        elif k == 'm': u['m'] = v
        else: bad.append(f'{w}: what is this? {l[:60]}')
    ids = [u['id'] for u in P['units'] if 'id' in u]
    if ids and (len(ids) != len(P['units']) or len(set(ids)) != len(ids)): bad.append(f'{f.name}: every place needs its own number, or none do')
    groups = {}
    for i, u in enumerate(P['units'], 1):
        w = f"{f.stem} {i} {u['n']}"
        for g, it in u['w'].items(): groups.setdefault(g, []).extend(it)
        for k, least in (('d', 5), ('p', 5), ('f', 1), ('h', 1)): len(u[k]) >= least or bad.append(f'{w}: too few "{k}"')
        for k in ('g', 't', 'm'): k in u or bad.append(f'{w}: no "{k}"')
        for t, e in u['f']:
            b = re.findall(r'\{(\w+)\}', e); a = b
            for alt in t.split(' / '):
                a = re.findall(r'\{(\w+)\}', alt)
                if not a or sorted(a) != sorted(b): bad.append(f'{w}: slots differ: {alt}')
            for g in a: g in groups or bad.append(f'{w}: no words yet for {{{g}}}')
        for g in u['w']:
            any('{' + g + '}' in t for x in P['units'][:i] for t, _ in x['f']) or any('{' + g + '}' in t for x in P['units'][i:] for t, _ in x['f']) or bad.append(f'{w}: words "{g}" are never used in a sentence')
        for q in u.get('t', {}).get('q', []):
            if 'a' in q and 'ask' not in q: bad.append(f'{w}: answer without a prompt')
            for a in sum(q.get('a', []), []):
                for g in re.findall(r'\{(\w+)\}', a): g in groups or bad.append(f'{w}: talk uses unknown {{{g}}}')
    return P
def gram(f, P):
    """src/gram/<code>.txt: words to sort, endings that give it away, and now > yesterday sentences"""
    G = {'s': [], 'v': [], 'x': [], 'e': []}
    for n, l in enumerate(f.read_text().split('\n'), 1):
        l = l.strip(); w = f'gram/{f.name}:{n}'
        if not l: continue
        k, _, v = l.partition(':'); v = v.strip(); a = [x.strip() for x in v.split('|')]
        if k == 's': G['s'].append({'n': a[0], 't': a[1], 'b': [], **({'w': a[2]} if len(a) > 2 else {})})
        elif k == 'b': G['s'][-1]['b'].append([a[0], a[1], []]); G.setdefault('d', []).append(a[2].split())   # a gendered pair: label, "the" form, the little words that show it
        elif k == 'c': c, _, r = a[0].partition('='); G['s'][-1]['b'].append([c, a[1], [], r])                            # a counter: label, what it's for
        elif k.isdigit(): G['s'][-1]['b'][int(k) - 1][2].extend(pair(x, w) for x in v.split(';') if x.strip())
        elif k[0] == '+': i = int(k[1:]) - 1; G['x'].extend([''] * (i + 1 - len(G['x']))); G['x'][i] = v
        elif k == 'e': G['e'].append([a[0].split(','), int(a[1]) - 1, a[2]])
        elif k == 'o': G['v'].append({'n': a[0], 't': a[1], 'q': []})
        elif k == 'v':
            m = v.split(' > '); len(m) == 2 or bad.append(f'{w}: needs one >')
            x, y = pair(m[0], w), pair(m[1], w); G['v'][-1]['q'].append([x[0], x[1], [z.strip() for z in y[0].split(' / ')], y[1]])
        else: bad.append(f'{w}: what is this? {l[:50]}')
    # a word can only sit in one bucket, and a tip has to be true of the words we show
    for s in G['s']:
        seen = {}
        for i, b in enumerate(s['b']):
            for t, e in b[2]:
                c = re.sub(r"^(\w+ |un')", '', t) if 'd' in G else t
                if c in seen: bad.append(f'gram {f.stem}: {c} is in twice')
                seen[c] = i
                if 'd' in G and t.split(' ')[0].split("'")[0] not in re.split(r'\W+', b[0] + ' ' + b[1]): bad.append(f'gram {f.stem}: {t} is under {b[0]}')
    if 'd' in G:
        side = {}
        for i, b in enumerate(G['s'][0]['b']):
            for w_ in [re.sub(r"^(\w+ |un')", '', t) for t, _ in b[2]] + G['x'][i].split():
                if side.setdefault(w_, i) != i: bad.append(f'gram {f.stem}: {w_} is on both sides')
    return G
def why(f):
    """src/why/<code>.txt: why an answer is wrong. p: who each verb form is for, m: small words, f: verb | when | forms, w: wrong > right | reason, o: word order"""
    W = {'p': [], 'm': {}, 'f': [], 'w': [], 'o': ''}
    for n, l in enumerate(f.read_text().split('\n'), 1):
        l = l.strip()
        if not l: continue
        k, _, v = l.partition(':'); v = v.strip(); a = [x.strip() for x in v.split('|')]; at = f'why/{f.name}:{n}'
        if k == 'p': W['p'] = a
        elif k == 'o': W['o'] = v
        elif k == 'm':
            for x in v.split(';'):
                t, _, e = x.partition('='); t = t.strip()
                if not e.strip() or t in W['m']: bad.append(f'{at}: check {t}')
                W['m'][t] = e.strip()
        elif k == 'f':
            c = [x.split() for x in a[2:]]; len(c) in (1, 6) or bad.append(f'{at}: needs 1 or 6 forms')
            W['f'].append([a[0], a[1], c])
        elif k == 'w':
            m = a[0].split(' > '); len(m) == 2 and len(a) == 2 or bad.append(f'{at}: needs wrong > right | reason')
            W['w'].append([[] if m[0] == '-' else m[0].split(','), m[1].split(','), a[1]])
        else: bad.append(f'{at}: what is this? {l[:50]}')
    return W
ids_ = lambda P: 'id' in P['units'][0]
def segs(P):
    """every bit of target text that can appear on its own, for readings"""
    o = set(); cut = lambda t: [o.add(x.strip()) for x in re.split(r'\{[^}]*\}', t) if x.strip()]
    for s in P['sounds']: [cut(x) for x in s['e']]; [cut(x) for p in s['x'] for x in p]
    [cut(x) for x in P.get('help', []) + [P['hello']]]
    for u in P['units']:
        for d in u['d']: cut(d[1])
        for p in u['p']: [cut(x) for x in p[0]]
        for it in u['w'].values(): [cut(x[0]) for x in it]
        for t, _ in u['f']: [cut(x) for x in t.split(' / ')]
        for q in u['t']['q']:
            [cut(b[0]) for b in q['b']]; [cut(a) for a in sum(q.get('a', []), [])]
            if 'r' in q: cut(q['r'][0])
    for x in P.get('gram', {}).get('s', []): [cut(w[0]) for b in x['b'] for w in b[2]]; [cut(x['w'].replace('{w}', w[0]).replace('{c}', b[0])) for b in x['b'] for w in b[2] if 'w' in x]
    for x in P.get('gram', {}).get('v', []): [cut(t) for q in x['q'] for t in [q[0]] + q[2]]
    return sorted(o)
only = sys.argv[1:]
RD = L / 'src' / 'readings.json'
for f in sorted((L / 'src').glob('??.txt')):
    if only and f.stem not in only: continue
    P = parse(f)
    if bad: continue
    g = f.parent / 'gram' / f.name
    if g.exists(): P['gram'] = gram(g, P)
    y = g.parent.parent / 'why' / g.name
    if y.exists(): P['why'] = why(y)
    if bad: continue
    if P['code'] in ('ja', 'zh'):
        have = json.loads(RD.read_text()) if RD.exists() else {}; S = segs(P); need = [s for s in S if s not in have.get(P['code'], {})]
        if need:
            r = subprocess.run(['swift', str(L / 'tools' / 'readings.swift'), P['code']], input='\n'.join(need), capture_output=True, text=True)
            if r.returncode: sys.exit(r.stderr)
            have.setdefault(P['code'], {}).update(json.loads(r.stdout)); RD.write_text(json.dumps(have, ensure_ascii=False, indent=0, sort_keys=True))
        P['rd'] = {x: getattr(readfix, P['code'])(have[P['code']][x]) for x in S}
        for v in list(P['rd'].values()):
            for w, r in v:
                if len(w) > 1 and r: P['rd'].setdefault(w, [[w, r]])
        if P['code'] == 'zh':   # single characters too, so a sentence built in the app never has a gap
            for w, r in readfix.C1.items(): P['rd'].setdefault(w, [[w, r]])
        if readfix.MISS: print('  characters with no reading:', ' '.join(sorted(readfix.MISS)))
    if P['code'] == 'fr': P = json.loads(re.sub(r' ([?!:»])', '\u00a0\\1', json.dumps(P, ensure_ascii=False)).replace('« ', '«\u00a0'))
    out = json.dumps(P, ensure_ascii=False, separators=(',', ':')); (L / 'packs' / f"{f.stem}{'2' if ids_(P) else ''}.json").write_text(out)   # numbered places: a new file name, so an older app on a phone never reads it
    U = P['units']; print(f"{P['name']}: {len(U)} situations, {sum(len(u['p']) for u in U)} phrases, {sum(len(i) for u in U for i in u['w'].values())} words, {sum(len(u['t']['q']) for u in U)} conversation turns, {len(out.encode())//1024} KB")
if bad: print('\n'.join(bad[:60])); sys.exit(1)
