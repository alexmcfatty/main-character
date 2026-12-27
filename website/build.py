#!/usr/bin/env python3
"""Builds the website into website/site/ from the app's source files.

The claude.ai version and the website share the same pages. The only website extras are
config.js, the sign-in screen and the Supabase adapter, which this adds to the hub page.
Run it again whenever a page changes:  python3 website/build.py
"""
import hashlib, json, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
WEB = ROOT / 'website'
OUT = WEB / 'site'
PAGES = {               # served name: source file
    'index.html': 'hub/index.html',
    'train.html': 'training/index.html',
    'fuel.html': 'food/index.html',
    'dojo.html': 'habits/index.html',
    'vault.html': 'money/index.html',
    'sanctum.html': 'sanctum/index.html',
    'siege.html': 'siege/index.html',
}
EXTRAS = ['config.js', 'auth-early.js', 'auth.js', 'supabase-adapter.js']
# The email people write to for data requests (shown on the privacy page). Set this before launch.
CONTACT_EMAIL = 'hello@example.com'
SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.57.4/dist/umd/supabase.min.js'
HEAD = ('<link rel="preconnect" href="https://cdn.jsdelivr.net"><link rel="preconnect" href="https://dfqnzshyxxysrmofgsfq.supabase.co">'
        '<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="apple-touch-icon.png">'
        '<meta name="theme-color" content="#060607"><meta name="apple-mobile-web-app-capable" content="yes">'
        '<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black">'
        '<meta name="apple-mobile-web-app-title" content="Delusional">'
        '<script src="config.js"></script><script src="auth-early.js"></script>')
TAIL = (f'<script defer src="{SUPABASE_JS}"></script><script defer src="supabase-adapter.js"></script><script defer src="auth.js"></script>'
        "<script>" + (WEB / 'updates.js').read_text().strip() + "</script>")
# already signed in: show the app now, without waiting for the account library
READY = "<script>if(!document.documentElement.classList.contains('mc-gate')){const l=document.getElementById('mcload');if(l)l.remove()}</script>"

OUT.mkdir(exist_ok=True)
for name, src in PAGES.items():
    html = (ROOT / src).read_text()
    if name == 'index.html':
        a = html.index('<meta charset="utf-8">') + len('<meta charset="utf-8">')
        html = html[:a] + '\n' + HEAD + html[a:]
        b = html.rindex('</body>')
        html = html[:b] + READY + TAIL + '\n' + html[b:]
    # fonts load alongside the page instead of holding it up
    html = re.sub(r'<link href="(https://fonts\.googleapis\.com/css2[^"]+)" rel="stylesheet">', r'''<link href="\1" rel="stylesheet" media="print" onload="this.media='all'">''', html)
    if name == 'train.html':   # a megabyte of programs: phones read it much faster as data than as code
        for v in ('P', 'EV'):
            m = re.search(r'^const ' + v + r'=(\[.*\]);?$', html, re.M)
            if not m: sys.exit('train.html: could not find ' + v)
            data = json.dumps(json.loads(m[1]), ensure_ascii=False, separators=(',', ':'))
            js = json.dumps(data, ensure_ascii=False).replace('</', '<\\/').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')
            html = html[:m.start()] + f'const {v}=JSON.parse({js});' + html[m.end():]
    (OUT / name).write_text(html)
for f in EXTRAS:
    shutil.copy(WEB / f, OUT / f)
# the Lab's food database: downloaded only when someone first searches, then cached on the phone
shutil.copy(ROOT / 'food' / 'foods-au.json', OUT / 'foods-au.json')
shutil.copy(ROOT / 'food' / 'foods-extra.json', OUT / 'foods-extra.json')
shutil.copy(ROOT / 'sanctum' / 'bible-kw.json', OUT / 'bible-kw.json')   # Bible chapter key words (World English Bible, public domain)
(OUT / 'watch').mkdir(exist_ok=True)
shutil.copy(ROOT / 'garmin-watch' / 'test-run.fit', OUT / 'watch' / 'test-run.fit')   # one test run for the Garmin watch app
shutil.copytree(ROOT / 'siege' / 'crew', OUT / 'crew', dirs_exist_ok=True)   # Siege's raider pictures
shutil.copytree(WEB / 'masters', OUT / 'masters', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*'))   # the head for each zone, in the app and on notifications
# install files (icon, manifest, offline worker), privacy page and hosting headers
for f in (WEB / 'pwa').iterdir():
    if f.name == 'icon.svg':
        continue
    data = f.read_bytes()
    if f.name == 'privacy.html':
        data = data.replace(b'CONTACT_EMAIL', CONTACT_EMAIL.encode())
    (OUT / f.name).write_bytes(data)
# the offline worker gets a list of every file and its fingerprint, so phones only download what changed
CORE = [*PAGES, *EXTRAS, 'manifest.webmanifest', 'icon-192.png'] + sorted('masters/' + f.name for f in (WEB / 'masters').glob('*.jpg'))
def print_of(f): return hashlib.sha256((OUT / f).read_bytes()).hexdigest()[:16]
LAZY = ['foods-au.json', 'foods-extra.json', 'bible-kw.json'] + sorted('crew/' + f.name for f in (OUT / 'crew').iterdir() if f.is_file() and not f.name.startswith('.'))
sw = (WEB / 'pwa' / 'sw.js').read_text()
for tag, L in (('__CORE__', CORE), ('__LAZY__', LAZY)):
    assert sw.count(tag) == 1
    sw = sw.replace(tag, json.dumps({f: print_of(f) for f in L}))
(OUT / 'sw.js').write_text(sw.replace('__LIB__', json.dumps(SUPABASE_JS)))
# stop the deploy if any training plan stacks sessions too close together
import subprocess, sys
if subprocess.run([sys.executable, str(ROOT / 'training' / 'tools' / 'check_spacing.py')]).returncode:
    sys.exit('Not published: fix the training plan spacing above first')
print('Built', len(PAGES), 'pages and', len(EXTRAS), 'scripts into', OUT.relative_to(ROOT))
