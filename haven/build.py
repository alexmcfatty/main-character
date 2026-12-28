#!/usr/bin/env python3
"""Builds haven/index.html from haven/src plus the portrait half of lang/kit.js (drawing only, nothing from the language course)."""
import pathlib
R = pathlib.Path(__file__).resolve().parent; S = R / 'src'
kit = (R.parent / 'lang' / 'kit.js').read_text(); a = kit.index('const hx='); b = kit.index('const PEOPLE_CSS=`'); e = kit.index('\n', kit.index('`;', b))
people = kit[kit.index('`', b) + 1:kit.index('`;', b)]
portrait = '\n'.join(l for l in kit[a:e].split('\n'))
js = portrait + '\nconst PICS=' + (R / 'pics' / 'pics.json').read_text() + ',SEA=["#5dc6d8","#1b4660"];\n' + '\n'.join(p.read_text() for p in sorted(S.glob('*.js')))
(R / 'index.html').write_text(f'''<!DOCTYPE html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Haven</title>
<style>{(S / 'style.css').read_text()}{people}</style></head><body>{(S / 'body.html').read_text()}<script>{{{js}}}</script></body></html>''')
print('Built haven/index.html', len((R / 'index.html').read_text()) // 1024, 'KB')
