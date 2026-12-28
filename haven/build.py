#!/usr/bin/env python3
"""Builds haven/index.html from haven/src plus the portrait half of lang/kit.js (drawing only, nothing from the language course)."""
import pathlib, sys
# python3 haven/build.py [--out FILE] [--skip 27-games-b,28-bay]   (skip leaves out a part someone else is still writing)
A = sys.argv; OUT = pathlib.Path(A[A.index('--out') + 1]) if '--out' in A else None; SKIP = A[A.index('--skip') + 1].split(',') if '--skip' in A else []
R = pathlib.Path(__file__).resolve().parent; S = R / 'src'
kit = (R.parent / 'lang' / 'kit.js').read_text(); a = kit.index('const hx='); b = kit.index('const PEOPLE_CSS=`'); e = kit.index('\n', kit.index('`;', b))
people = kit[kit.index('`', b) + 1:kit.index('`;', b)]
portrait = '\n'.join(l for l in kit[a:e].split('\n'))
js = portrait + '\nconst PICS=' + (R / 'pics' / 'pics.json').read_text() + ',SEA=["#5dc6d8","#1b4660"];\n' + '\n'.join(p.read_text() for p in sorted(S.glob('*.js')) if p.stem not in SKIP)
css = '\n'.join(p.read_text() for p in sorted(S.glob('*.css')) if p.stem not in SKIP)
OUT = OUT or R / 'index.html'
OUT.write_text(f'''<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Haven</title>
<style>{css}{people}</style></head><body>{(S / 'body.html').read_text()}<script>{{{js}}}</script></body></html>''')
print('Built', OUT, len(OUT.read_text()) // 1024, 'KB')
