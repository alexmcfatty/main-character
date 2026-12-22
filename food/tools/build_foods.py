#!/usr/bin/env python3
"""Builds food/foods-au.json from the FSANZ AUSNUT 2023 spreadsheets.

Usage (read the data files only; run with -I so nothing is imported from the data folder):
    python3 -I food/tools/build_foods.py "/path/to/AUSNUT 2023 - All Files" food/foods-au.json

Output, kept small for phones:
    {"v":1, "src":"...", "cols":[...], "f":[[id, name, group, v1, v2, ..., [[measure, grams], ...]], ...]}
    Values are per 100 g. Energy is kcal (kJ with fibre / 4.184). id = AUSNUT survey ID.
"""
import json, re, site, sys
sys.path.append(site.getusersitepackages())  # openpyxl lives in the user site; -I hides it
import openpyxl

SRC, OUT = sys.argv[1], sys.argv[2]
P = lambda n: f'{SRC}/AUSNUT 2023 - {n}.xlsx'

# short key, AUSNUT column, decimals
COLS = [
    ('k',   'Energy with dietary fibre (kJ)', 'kcal'),
    ('p',   'Protein (g)', 1),
    ('c',   'Available carbohydrate, with sugar alcohols (g)', 1),
    ('f',   'Total fat (g)', 1),
    ('fb',  'Dietary fibre (g)', 1),
    ('su',  'Total sugars (g)', 1),
    ('sf',  'Total saturated fat (g)', 1),
    ('na',  'Sodium (Na) (mg)', 0),
    ('fe',  'Iron (Fe) (mg)', 1),
    ('ca',  'Calcium (Ca) (mg)', 0),
    ('zn',  'Zinc (Zn) (mg)', 1),
    ('mg',  'Magnesium (Mg) (mg)', 0),
    ('ka',  'Potassium (K) (mg)', 0),
    ('vc',  'Vitamin C (mg)', 0),
    ('fo',  'Dietary folate equivalents (ug)', 0),
    ('b12', 'Cobalamin (B12) (ug)', 1),
    ('va',  'Vitamin A retinol equivalents (ug)', 0),
    ('vd',  'Vitamin D3 equivalents (ug)', 1),
    ('se',  'Selenium (Se) (ug)', 0),
    ('io',  'Iodine (I) (ug)', 0),
]
MAX_MEASURES = 6

def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return 0.0

def rnd(v, d):
    if d == 'kcal':
        return round(v / 4.184)
    if v and abs(v) < 1 and d == 0:   # keep small trace amounts visible (e.g. 0.4 mg vitamin C)
        d = 1
    r = round(v, d)
    return int(r) if r == int(r) else r

def rows(path, sheet_index, header_row):
    ws = openpyxl.load_workbook(path, read_only=True, data_only=True).worksheets[sheet_index]
    it = ws.iter_rows(min_row=header_row, values_only=True)
    return next(it), it

# names and classification
hd, it = rows(P('Food details'), 1, 3)
group = {}
for r in it:
    if r[0] is None or not isinstance(r[0], (int, float)):
        continue
    group[int(r[0])] = int(num(r[13]) // 1000) if r[13] else 0   # 2-digit major food group

# nutrients
hn, it = rows(P('Food nutrient profiles'), 1, 3)
idx = {h: i for i, h in enumerate(hn) if h}
for _, col, _ in COLS:
    assert col in idx, col
foods = {}
for r in it:
    if not isinstance(r[0], (int, float)):
        continue
    sid = int(r[0])
    foods[sid] = [sid, str(r[3]).strip(), group.get(sid, 0)] + [rnd(num(r[idx[c]]), d) for _, c, d in COLS]

# serving measures
def label(q, d1, d2, d3, d4):
    q = num(q) or 1
    qs = str(int(q)) if q == int(q) else ('½' if q == 0.5 else ('¼' if q == 0.25 else f'{q:g}'))
    s = f'{qs} {d1.strip()}'
    extra = [x.strip() for x in (d2, d3) if x and str(x).strip()]
    if extra:
        s += ', ' + ', '.join(extra)
    if d4 and str(d4).strip():
        s += f' ({str(d4).strip()[:28]})'
    return re.sub(r'\s+', ' ', s)[:60]

hm, it = rows(P('Food measures'), 1, 3)
meas = {}
for r in it:
    if not isinstance(r[0], (int, float)):
        continue
    sid, q, d1, d2, d3, d4, g, vol = int(r[0]), r[4], r[5], r[6], r[7], r[8], num(r[9]), num(r[10])
    if sid not in foods or not d1 or g <= 0:
        continue
    lst = meas.setdefault(sid, [])
    if str(d1).strip().lower() == 'density':
        if vol == 1 and not d2 and group.get(sid) in (11, 19, 20, 29):     # drinks and milks: offer a glass and a cup
            lst.append(('1 cup (250 ml)', round(250 * g, 1), 2))
            lst.append(('1 glass (200 ml)', round(200 * g, 1), 2))
        continue
    lst.append((label(q, str(d1), d2, d3, d4), round(g, 1), 0 if not d4 else 1))

out = []
for sid, row in foods.items():
    seen, ms = set(), []
    for lab, g, pri in sorted(meas.get(sid, []), key=lambda x: x[2]):
        if lab in seen or g > 3000:
            continue
        seen.add(lab)
        ms.append([lab, int(g) if g == int(g) else g])
        if len(ms) >= MAX_MEASURES:
            break
    if ms:
        row.append(ms)
    out.append(row)

doc = {'v': 1, 'src': 'FSANZ AUSNUT 2023 (per 100 g; energy in kcal)',
       'cols': ['id', 'name', 'grp'] + [k for k, _, _ in COLS] + ['ms'], 'f': out}
with open(OUT, 'w') as fh:
    json.dump(doc, fh, ensure_ascii=False, separators=(',', ':'))
print('Wrote', len(out), 'foods,', sum(len(r) > 3 + len(COLS) for r in out), 'with measures, to', OUT)
