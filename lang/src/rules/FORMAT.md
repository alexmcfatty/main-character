# The rules that matter (`lang/src/rules/<code>.txt`)
The app teaches a rule when it first applies, reminds people when it comes up again, and gives a one minute fix-it lesson when they keep breaking it. This file is what it says and what it drills. The same text is spoken by the hands-free tutor and shown on screen.

    R gender | Male or female words | 1
    say: Every noun is male or female, and the little word in front has to match. [un ami], [une amie]. Learn them together, as one lump.
    tag: Female word, so it's ma, une or la.
    use: \b(un|une|le|la|mon|ma|ton|ta)\b
    slip: un>une une>un le>la la>le mon>ma ma>mon ton>ta ta>ton
    q: my brother = mon frère
    q: my sister = ma sœur

- **R** `key | name | place`. key: one short lowercase word. name: 2 to 6 plain words, no grammar jargon (say "yesterday", not "perfect tense"; "male or female", not "gender agreement"). place: the id of the place where the rule is first taught (each unit in packs/<code>2.json has an `id` and its rules in `h`, IN COURSE ORDER, which is not number order).
- **say**: 15 to 45 words. The rule as a good mate would explain it out loud: what to do, then one or two examples in [square brackets] (only the language goes in brackets, everything else is English). True, short, memorable. If there's a trick that always works, that's the lesson.
- **tag**: up to 12 words. A quick reminder for when it comes up again. It must be true EVERY time the rule applies or is slipped on, whichever way round, so keep it general: "Ask yourself: male or female?" is better than one that only fits half the cases.
- **use**: a JavaScript regex (flags i and u) that finds the rule in a correct sentence. Precise beats broad. `\b` doesn't work next to accented letters, kana or characters, so use (?<!\p{L}) and (?!\p{L}) there.
- **slip**: space separated single-word swaps that mean THIS rule was broken: `said>right`. `-pas` = they left pas out. `+est` = they said est and shouldn't have. Lowercase, one token each, the way the app cuts words (at spaces and after apostrophes: `j'` and `ai` are two tokens; for Japanese and Mandarin, romaji or pinyin WITHOUT tone marks as well as the characters, both forms). At least the ones an English speaker really makes. The same swap must not appear under two rules.
- **q**: 6 to 8 lines, `English = answer / other right answer`. Each can only be got right by using the rule, and neighbours CONTRAST (my brother, my sister; I'm hungry, I'm tired). 1 to 5 words each, easy, everyday. The English must make the answer unambiguous: add "to a mate", "to a stranger", "she's talking" and so on where it matters. Use only words taught in the course by the rule's place or a few places later. List every natural right answer.

12 to 18 rules per language, in course order, covering what really trips up English speakers: little words and male/female (where the language has it), word order, saying no, asking, the common verbs changing with who, yesterday and soon, polite and friendly, counting words or particles, and so on. Leave out rules nobody needs in conversation.

Rules for the writing: Australian English, plain, warm, short sentences. No exclamation marks in the English, no dashes as punctuation, no mention of spelling, letters, accents or anything you'd have to see, because it's spoken too (for Mandarin and Japanese, sounds and tones are fine to describe). No symbols, no phonetic respelling. Never use | or = inside the text. Gender neutral about the learner.
