"""Turns a built copy of the app's pages into the one the store screenshots are taken from: no sign-in, a made-up person's data."""
import pathlib, re, sys
W = pathlib.Path(sys.argv[1]); p = W / 'index.html'; t = p.read_text()
t = t.replace('<script src="auth-early.js"></script>', '<script>' + (pathlib.Path(__file__).parent / 'seed.js').read_text() + '</script>')
t, n = re.subn(r'<script defer src="[^"]*"></script>', '', t); assert n == 3, n
p.write_text(t)
