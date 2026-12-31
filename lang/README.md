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

## Corrections, comebacks and word games

- `src/why/<code>.txt` holds why an answer is wrong. `p:` who each verb form is for, `m:` small words and what they mean, `f:` verb | when | forms (6, or 1 with no person), `w:` wrong > right | reason (`-` means missing or not needed, `{a}` what they said, `{b}` the right word), `o:` word order. `tools/pack.py` puts it in the pack.
- `reasons(j)` in `write.js` picks the explanation: gender, verb form or time, the `w:` table, then plain meanings. `selfCheck` reads people's own sentences in conversations and messages, and only flags slips that are wrong whatever they meant. Every sentence in the course must pass it with no false alarms.
- Anything missed comes back in the same lesson, in another form the app can check, until it is right without help (a little help is fine from the fourth go). Conversation questions that needed help are asked again at the end, up to three times. A place opens once the ones before it are done, or by passing the quick check.
- Word games: `pop` (catch what they say), `memo` (turn over pairs), `snap` (quick fire), `spell` (build the word), `fade` (the disappearing sentence). `gameOf` rotates them so a batch of words is never the same game twice running.
- "Can't talk right now" (`QUIET` in `app.js`) turns everything spoken, and building sentences from tiles, into writing with a space for every letter (`slots`). It lasts until they tap "I can talk now" or reopen the app.
- Missing accents, apostrophes and gaps always count as right, and the app shows where they go (`ACCENT` in `engine.js`, `accHTML` and `accFix` in `write.js`).
- Recap rounds (`recap` in `write.js`): after every second lot of words, 8 from the place so far; a final one at the end of Build covers what no recap has asked yet, plus three from earlier places; and one at the end of Phrases. They pick just-missed words first, mix choosing, listening and writing, give no hints, and repeat misses another way. Also in Practise, across the last eight places.

## Hands-free French and Swedish (`ear.js`)

French and Swedish for now (`EARL` in `lx.js`). It needs `packs/<code>-ear.json` and `packs/<code>-rules.json`.

`ear.js`, `drills.js` and `rules.js` hold the French tables; `lx.js` holds the same tables for every other language (numbers, clock, sound coaching, words people mix up, praise, greetings), picked with `lx(key, frenchOne)`. To add a language: fill in `LX.<code>`, add the code to `EARL`, write the lessons, rules, word hooks, scenes and questions, then run the checker. Write the script in `src/ear/<code>.txt` (format in `src/ear/FORMAT.md`), then run `python3 lang/tools/ear.py <code>`.

- Replies don't wait for the phone to say it's finished listening. `earMic` grades what's come in so far (`sureOf`): the exact line is answered after about a third of a second, a right answer in their own words waits longer in case there's more, and a line they've started but not finished waits longest. A first word lost while the mic was opening is forgiven (`clipped`), a pause mid-sentence is joined up (`kept`), and everyday contractions count (`CAS`). iOS 27 can't be cut short, so it still waits for the phone.
- Microphone "Always on" (`G.set.lm`, start screen, off unless chosen): one continuous listen stays open while the app talks (`LM`, `liveMic`), so they can answer early or over the question. `LM.quiet` works out whether they've got headphones in, `LM.gave` stops the app's own voice counting as the answer, and if the phone can't cope it goes back to turns ("MIC ALWAYS ON: off" in the log). Not on iOS 27. Web pages can't choose the speaker, so holding the mic open may make an iPhone's voice quiet; not tried on a real phone yet.
- A place goes through five stages out loud, like the steps on screen: Listen, Phrases, Build, Recap, Talk (`EST`, `eStage`, `stageUp`). Finished stages are saved as `ST.a[place+'stg'+0-4]` and never undone. A step already done on screen counts.
- Phrases and Build finish when every line has been taught and said right alone once, or had a good few goes (`got`). Recap is one go at each of up to 13, misses once more. Talk needs half of it alone the first time, and gets easier to pass on later goes, so nobody is stuck on one place.
- Finishing Talk finishes the place everywhere (`earPass`). `ST.u[i].ve` is the day, and until `vk` is set the next lesson on screen opens with a checkup (`vPlace`, `OPEN.vrec`). A bad checkup never undoes the place; it comes back the next day (`vr`).
- Lines from before come back as a memory check: up to six at the start, then one every few questions. They never hold a stage back.
- A right answer moves on by itself. Anything else: what they have so far, or just the word that was off, or a second and third go with more help each time, then it builds the line with them a piece at a time (`turn_`, `walk_`). Never more than that on one line.
- A bad accent isn't the same as not knowing (`look1`, `KIN`, `PAIR`, `TIPS`): sounds English speakers mix up cost a third of a real miss. They get told what it heard and how to make the sound, once per run, then it counts.
- Spoken answers have no typos, so `judge1` doesn't forgive a letter the way typing does: only what sounds the same (`asWord`), plus everyday other ways to say it (`same_`, `boil`: clock times, est-ce que, time first or last, resto for restaurant). A short right line inside a different longer one doesn't count (`straddle`, `more_`). Each language has its own tables for that (`SAME`, and `TURN` in `lx.js` for word order that moves when the time goes first). Extra right answers go in `src/<code>.txt` after a ` / `.
- In conversations (`C.talk`) a pattern with little fixed in it ("C'est {*}", "À {*}") only counts if that's how they started. When their own words work but had un for une, they hear it put right once and carry on (`selfSay`).
- Every run keeps a log on the phone (`lg.runs`, last three, words only). "Go over your last session" shows the trouble lines and copies the lot (`earLog`, `runText`).
- They can talk to it in plain English at any time (`CMDE`): I don't know, repeat that, slower, what's that in English, tell me the answer, explain it, next, where am I, take a break, stop.
- "Till I stop" rolls one session into the next with a short look back between them.
- If the microphone goes quiet for good it becomes listen and repeat, which never counts, and it keeps trying the microphone.
