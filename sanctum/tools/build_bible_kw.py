"""Build sanctum/bible-kw.json: the most distinctive words of every Bible chapter, used to check that a reading
summary is really about the chapters read (no AI; works across versions, since names, places and key nouns match).

Source: the World English Bible (public domain), verse-per-line text from ebible.org (engwebp_vpl.txt).
Run:  python3 -I sanctum/tools/build_bible_kw.py /path/to/engwebp_vpl.txt
"""
import json, math, re, sys
from collections import Counter, defaultdict
from pathlib import Path

BOOKS = [("GEN","Genesis"),("EXO","Exodus"),("LEV","Leviticus"),("NUM","Numbers"),("DEU","Deuteronomy"),("JOS","Joshua"),("JDG","Judges"),("RUT","Ruth"),
 ("1SA","1 Samuel"),("2SA","2 Samuel"),("1KI","1 Kings"),("2KI","2 Kings"),("1CH","1 Chronicles"),("2CH","2 Chronicles"),("EZR","Ezra"),("NEH","Nehemiah"),
 ("EST","Esther"),("JOB","Job"),("PSA","Psalms"),("PRO","Proverbs"),("ECC","Ecclesiastes"),("SOL","Song of Songs"),("ISA","Isaiah"),("JER","Jeremiah"),
 ("LAM","Lamentations"),("EZE","Ezekiel"),("DAN","Daniel"),("HOS","Hosea"),("JOE","Joel"),("AMO","Amos"),("OBA","Obadiah"),("JON","Jonah"),("MIC","Micah"),
 ("NAH","Nahum"),("HAB","Habakkuk"),("ZEP","Zephaniah"),("HAG","Haggai"),("ZEC","Zechariah"),("MAL","Malachi"),("MAT","Matthew"),("MAR","Mark"),("LUK","Luke"),
 ("JOH","John"),("ACT","Acts"),("ROM","Romans"),("1CO","1 Corinthians"),("2CO","2 Corinthians"),("GAL","Galatians"),("EPH","Ephesians"),("PHI","Philippians"),
 ("COL","Colossians"),("1TH","1 Thessalonians"),("2TH","2 Thessalonians"),("1TI","1 Timothy"),("2TI","2 Timothy"),("TIT","Titus"),("PHM","Philemon"),
 ("HEB","Hebrews"),("JAM","James"),("1PE","1 Peter"),("2PE","2 Peter"),("1JO","1 John"),("2JO","2 John"),("3JO","3 John"),("JUD","Jude"),("REV","Revelation")]

STOP = set("""a about above after again against all also am an and any are as at be because been before being below between both but by can
could did do does doing done down during each even every few for from further had has have having he her here hers herself him himself his how i if
in into is it its itself just let like made make many may me might more most much must my myself no nor not now of off on once one only or other our
ours ourselves out over own said same say says she should so some such than that the their theirs them themselves then there these they this those
through to too under until up upon very was we were what when where which while who whom why will with would yet you your yours yourself yourselves
shall unto thee thou thy thine ye hath doth also therefore according because came come comes coming went go goes going gone give gave given take took
taken put set saw see seen know knew known tell told speak spoke spoken answered answer behold day days man men people things thing word words
them again away back way among against before called call let lord god yahweh""".split())
# God, Lord and Yahweh appear almost everywhere, so they never prove anything about a particular chapter.

def stem(w):
    for suf in ("ings","ing","edly","ed","eth","est","es","s"):
        if len(w) > len(suf) + 3 and w.endswith(suf):
            return w[: -len(suf)]
    return w

def main(src):
    chap = defaultdict(list)
    for line in Path(src).read_text(encoding="utf-8").splitlines():
        m = re.match(r"^(\w{3}) (\d+):(\d+) (.*)$", line)
        if m:
            chap[(m.group(1), int(m.group(2)))].append(m.group(4))
    docs, caps = {}, {}
    for k, verses in chap.items():
        text = " ".join(verses)
        words = [w.lower() for w in re.findall(r"[A-Za-z][A-Za-z’']+", text)]
        words = [re.sub(r"[’']s?$", "", w) for w in words]
        docs[k] = Counter(stem(w) for w in words if len(w) >= 4 and w not in STOP)
        caps[k] = {stem(w.lower()) for w in re.findall(r"(?<![.!?“\"] )\b[A-Z][a-z]{3,}", text) if w.lower() not in STOP}
    df = Counter()
    for c in docs.values():
        df.update(set(c))
    N = len(docs)
    kw, counts = {}, {}
    for (b, n), c in docs.items():
        sc = {w: tf * math.log(N / df[w]) * (1.6 if w in caps[(b, n)] else 1) for w, tf in c.items() if df[w] < N * 0.25}
        kw[f"{b}.{n}"] = " ".join(w for w, _ in sorted(sc.items(), key=lambda x: -x[1])[:30])
        counts[b] = max(counts.get(b, 0), n)
    out = {"src": "World English Bible (public domain), ebible.org", "books": [[c, nm, counts[c]] for c, nm in BOOKS if c in counts], "kw": kw}
    dst = Path(__file__).resolve().parent.parent / "bible-kw.json"
    dst.write_text(json.dumps(out, separators=(",", ":")), encoding="utf-8")
    print(f"{len(kw)} chapters, {len(out['books'])} books, {dst.stat().st_size // 1024} KB -> {dst}")
    for k in ("JOH.3", "GEN.1", "PSA.23", "MAR.4"):
        print(k, kw.get(k, "")[:160])

if __name__ == "__main__":
    main(sys.argv[1])
