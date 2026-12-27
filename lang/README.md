# Languages
Its own part of the app (`lang/index.html` → `lang.html` on the site), opened from the Languages tab in the Dojo. It loads only when opened, and each language (`packs/*.json`) downloads only when picked.

- `engine.js` rules and memory, `kit.js` places and people (all drawn in code), `grow.js` levels, skills and the landmark that gets built, `write.js` the writing, box and matching exercises, `app.js` screens. `website/build.py` joins them.
- `src/<code>.txt`: the courses, written by hand in the small format below.
- `python3 lang/tools/pack.py`: checks every course and writes `packs/*.json`. Commit the packs: the deploy only copies them.
- Japanese and Mandarin readings come from macOS (`tools/readings.swift`), kept in `src/readings.json`, corrected by `tools/readfix.py`.

## Format
    @ fr | French | Français | fr-FR | Bonjour
    ~ stop: words that carry little meaning      ~ free: polite phrases that can be left out     ~ mix: word sets people swap by mistake (a b c; d e)
    ~ help: phrases that ask the other person to repeat
    s: sound title | how it works | example ; example      x: word / word  (a pair to tell apart)
    == Stage name
    # Title | what you can do afterwards
    #27 Title | …   (a place with its own number. All or none. Progress is saved under the number, so places can be added or moved. Never change or reuse a number, and only add words and phrases to the end of a list. The pack is then `<code>2.json`; the old `packs/<code>.json` stay for phones still on the older app)
    g: question about the dialogue | right | wrong | wrong
    d: Name: line = English
    p: phrase / other way to say it = English | note
    w group: word = English; word = English
    f: sentence with {group} = English with {group}
    h: rule title | rule in plain words
    t: Name | where you are | your goal
    < what they say = English        (several in a row: one is picked at random)
    ? what you need to do
    > good answer / another          ({group} = any word from it, {*} = anything)
    + their reaction = English
    m: something to do for real

## Grammar practice
`src/gram/<code>.txt`, added to the same pack as `gram` (older copies of the app ignore it). The packer stops if a word is in two groups.

    s: set name | explanation | {w}が{c}   (last part only for counting words: how the word and counter sit together)
    b: un | le | un le du au …            a male/female group: label, "the", little words that show it (these get coloured)
    c: 本=hon | long things                a counter: reading, what it is for
    1: un café = coffee; …                 words to sort into group 1 (2:, 3:, 4: for the others)
    +1: ami frère …                        more words in that group, only used for colouring
    e: tion,sion | 2 | tip                 word endings that give the group away
    o: past group | how it works
    v: now = English > past / other right answer = English

Colouring, sorting and the past tense drill are at the end of `write.js`. Memory is kept in `lg.<code>` under `h`, as `G<set>:<word>` and `V<group>:<number>`.

Saved on the phone and synced as `lg.v1` (settings) and `lg.<code>` (progress).
