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
    if '__PRACTICES__' in html:   # the mind practices' rules, shared by the Standards page and the Games and Chess page
        assert html.count('__PRACTICES__') == 1; html = html.replace('__PRACTICES__', (ROOT / 'sanctum' / 'practices.js').read_text())
    c = html.index('<meta charset="utf-8">') + len('<meta charset="utf-8">')
    html = html[:c] + '<script>' + (WEB / 'nofill.js').read_text().strip() + '</script>' + html[c:]   # no "AutoFill Contact" over the keyboard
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
shutil.copy(ROOT / 'food' / 'foods-brands.json', OUT / 'foods-brands.json')
shutil.copy(ROOT / 'food' / 'food-voice.js', OUT / 'food-voice.js')   # say what you ate: loaded after the Lab has opened
shutil.copy(ROOT / 'sanctum' / 'bible-kw.json', OUT / 'bible-kw.json')   # Bible chapter key words (World English Bible, public domain)
(OUT / 'watch').mkdir(exist_ok=True)
shutil.copy(ROOT / 'garmin-watch' / 'test-run.fit', OUT / 'watch' / 'test-run.fit')   # one test run for the Garmin watch app
# Languages: its own page and one file per language, downloaded only when opened
lang = (ROOT / 'lang' / 'index.html').read_text()
for tag, f in (('__ENGINE__', 'engine.js'), ('__KIT__', 'kit.js'), ('__GROW__', 'grow.js'), ('__APP__', 'app.js'), ('__LX__', 'lx.js'), ('__WRITE__', 'write.js'), ('__EAR__', 'ear.js'), ('__DRILLS__', 'drills.js'), ('__RULES__', 'rules.js')):   # rules, places and people, screens
    assert lang.count(tag) == 1; lang = lang.replace(tag, (ROOT / 'lang' / f).read_text().replace('</script', '<\\/script'))
lang = re.sub(r'<link href="(https://fonts\.googleapis\.com/css2[^"]+)" rel="stylesheet">', r'''<link href="\1" rel="stylesheet" media="print" onload="this.media='all'">''', lang)
(OUT / 'lang.html').write_text(lang)
shutil.copytree(ROOT / 'lang' / 'packs', OUT / 'lang', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*'))
shutil.copytree(ROOT / 'siege' / 'vk', OUT / 'vk', dirs_exist_ok=True)   # the Viking village's pictures
# Haven, the women's version of Siege's spot: one page plus its pictures, downloaded only when opened. The look and words go inside the hub
import runpy
runpy.run_path(str(ROOT / 'haven' / 'build.py'))
hv = (ROOT / 'haven' / 'index.html').read_text(); assert 'pics/' in hv
(OUT / 'haven.html').write_text(hv.replace('pics/', 'haven/'))
shutil.copytree(ROOT / 'haven' / 'pics', OUT / 'haven', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*', '*.json'))
hp = (OUT / 'index.html').read_text()
for tag, f in (('/*__HERCSS__*/', 'her.css'), ('/*__HERJS__*/', 'her.js')):
    assert hp.count(tag) == 1; hp = hp.replace(tag, (ROOT / 'haven' / 'look' / f).read_text())
(OUT / 'index.html').write_text(hp)
# the character: his code goes inside the hub, his painted pictures are downloaded only when he's looked at
shutil.copytree(WEB / 'him', OUT / 'him', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*'))
hp = (OUT / 'index.html').read_text(); assert hp.count('/*__HIM__*/') == 1
(OUT / 'index.html').write_text(hp.replace('/*__HIM__*/', (ROOT / 'hub' / 'him.js').read_text()))
shutil.copytree(WEB / 'masters', OUT / 'masters', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*'))   # the head for each zone, in the app and on notifications
# Alex's video editor, a separate app with its own offline copy at /editor/ (built from its own source, not here)
shutil.copytree(WEB / 'editor', OUT / 'editor', dirs_exist_ok=True, ignore=shutil.ignore_patterns('.*'))
# install files (icon, manifest, offline worker), privacy page and hosting headers
for f in (WEB / 'pwa').iterdir():
    if f.name == 'icon.svg':
        continue
    data = f.read_bytes()
    if f.name in ('privacy.html', 'terms.html'):
        data = data.replace(b'CONTACT_EMAIL', CONTACT_EMAIL.encode())
    (OUT / f.name).write_bytes(data)
# the offline worker gets a list of every file and its fingerprint, so phones only download what changed
CORE = [*PAGES, *EXTRAS, 'manifest.webmanifest', 'icon-192.png'] + sorted('masters/' + f.name for f in (WEB / 'masters').glob('*.jpg'))
def print_of(f): return hashlib.sha256((OUT / f).read_bytes()).hexdigest()[:16]
LAZY = ['haven.html'] + sorted('haven/' + f.name for f in (OUT / 'haven').iterdir() if f.suffix in ('.webp', '.jpg')) + ['foods-au.json', 'foods-extra.json', 'foods-brands.json', 'food-voice.js', 'bible-kw.json', 'lang.html'] + sorted('him/' + f.name for f in (OUT / 'him').iterdir() if not f.name.startswith('.')) + sorted('lang/' + f.name for f in (OUT / 'lang').glob('*.json')) + sorted('vk/' + f.name for f in (OUT / 'vk').glob('*.pack'))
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

# ---------- the iPhone app's copy: python3 website/build.py --ios  (into ios/www, which Xcode puts inside the app) ----------
if '--ios' in sys.argv:
    IOS = ROOT / 'ios' / 'www'
    if IOS.exists(): shutil.rmtree(IOS)
    shutil.copytree(OUT, IOS, ignore=shutil.ignore_patterns('sw.js', 'manifest.webmanifest', '_headers', 'strava-app.html', 'watch', 'editor', '.*'))
    shutil.copy(WEB / 'native.js', IOS / 'native.js')
    lib = ROOT / 'ios' / 'vendor' / 'supabase.min.js'   # the sign-in library, kept inside the app
    page = (IOS / 'index.html').read_text()
    def swap(a, b):
        global page
        assert page.count(a) == 1, a[:60]
        page = page.replace(a, b)
    swap('<link rel="manifest" href="manifest.webmanifest">', '')
    swap('<link rel="preconnect" href="https://cdn.jsdelivr.net">', '')
    swap('<script src="config.js"></script>', '<script src="config.js"></script><script src="native.js"></script>')
    swap('<script>' + (WEB / 'updates.js').read_text().strip() + '</script>', '')   # updates come through the App Store
    if lib.exists():
        shutil.copy(lib, IOS / 'supabase.min.js')
        swap(SUPABASE_JS, 'supabase.min.js')
    (IOS / 'index.html').write_text(page)
    # the barcode reader too: the website fetches it when it's first needed, but an app may not download code
    shutil.copy(ROOT / 'ios' / 'vendor' / 'zxing.min.js', IOS / 'zxing.min.js')
    fu = (IOS / 'fuel.html').read_text(); old = "'https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js'"
    assert fu.count(old) == 1; (IOS / 'fuel.html').write_text(fu.replace(old, "'zxing.min.js'"))
    # speaking and hearing go through the phone's own recogniser (ios/App/Voice.swift), so the languages page may use the microphone in the app
    vj = '<script>' + (WEB / 'voice.js').read_text().strip() + '</script>'
    for f in IOS.glob('*.html'):
        h = f.read_text(); m = '<meta charset="utf-8">'
        if m in h: f.write_text(h.replace(m, m + vj, 1))
    lg = (IOS / 'lang.html').read_text(); old = "&&!(window.SDN||top_&&(()=>{try{return parent.SDN}catch(e){return 0}})())"
    assert lg.count(old) == 1; (IOS / 'lang.html').write_text(lg.replace(old, ''))
    # what the review rules ask for: delete my account, agree to the rules, no hate posts
    shutil.copy(WEB / 'store.js', IOS / 'store.js')
    ix = (IOS / 'index.html').read_text(); assert ix.count('<script defer src="auth.js"></script>') == 1
    (IOS / 'index.html').write_text(ix.replace('<script defer src="auth.js"></script>', '<script defer src="store.js"></script><script defer src="auth.js"></script>'))
    for f in ('terms.html', 'privacy.html'): (IOS / f).write_text((ROOT / 'ios' / 'pages' / f).read_text().replace('CONTACT_EMAIL', CONTACT_EMAIL))
    # links in emails open in a browser, which can't open the app's own pages: send those to the website
    au = (IOS / 'auth.js').read_text(); site = "'https://alexmcfatty.github.io/main-character/'"
    for old, now in (('emailRedirectTo: here', 'emailRedirectTo: ' + site), ("new URL('reset.html', here)", f"new URL('reset.html', {site})")):
        assert au.count(old) == 1; au = au.replace(old, now)
    (IOS / 'auth.js').write_text(au)
    # the betting course isn't in the iPhone app at all: Apple wants gambling apps from registered companies only
    v = (IOS / 'vault.html').read_text()
    a, b = v.index('// ---------- matched betting course'), v.index('// ---------- this week')
    v = v[:a] + "const mbCard=()=>'';\n" + v[b:]
    v = re.sub(r'\.mbc[^{}]*\{[^}]*\}', '', v)
    (IOS / 'vault.html').write_text(v)
    for f in IOS.rglob('*.html'):
        assert not re.search(r'matched.?bet|bookmaker|betstop|1800 858', f.read_text(), re.I), f'{f.name} still mentions betting'
    for f in [*IOS.rglob('*.html'), *IOS.rglob('*.js')]:   # nothing in the app may fetch a script from the internet
        for u in re.findall(r"""(?:src\s*=\s*|_SRC\s*=\s*|import\()['"](https?://[^'"]+)""", f.read_text()):
            assert re.search(r'\.(png|jpe?g|webp|svg)(\?|$)', u) or '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"' in f.read_text(), f'{f.name} fetches code: {u}'
    todo = [m for ok, m in ((lib.exists(), 'ios/vendor/supabase.min.js is missing (the app would download code, which Apple rejects)'),
                            ('example.com' not in CONTACT_EMAIL, 'CONTACT_EMAIL is still the placeholder')) if not ok]
    print('iPhone copy in ios/www.', 'NOT READY FOR THE STORE: ' + '; '.join(todo) if todo else 'Ready for Xcode.')
