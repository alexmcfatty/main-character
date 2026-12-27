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
Saved on the phone and synced as `lg.v1` (settings) and `lg.<code>` (progress).
