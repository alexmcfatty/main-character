# Hands-free listening and speaking material (French)

Everything is spoken aloud by the phone. The learner is an Australian adult, hands and eyes busy, answering out loud. Nothing can need reading, spelling or a screen.
Place ids and their words and phrases are in `../fr.txt` (`#1 Meeting someone` …). The ORDER of places in `fr.txt` is the order people learn them, not the id number. Use words from that place and earlier ones as much as you can; one or two new words that can be guessed are fine at level 2, a few more at level 3. Everyday spoken French that a person from France would really say. Correct genders, agreements, tenses. A man speaks the M lines and a woman the F lines, so past participles and adjectives must agree with the speaker.
No brand names, no politics, no health claims, nothing sexual. No em dashes. Plain Australian English.

## Scenes (`fr-listen*.txt`)
```
#5
@2
F First line in French. / M Second line. / F Third line.
? Question in English = Short answer, read out. = accepted words
```
- `#id` starts a place. `@2` or `@3` sets the level for the scenes after it (nothing = level 1, short and slow).
- A scene is one line: F or M, a space, then what they say, turns split by ` / `.
- Level 2: 4 to 6 turns, a small real situation with a twist, 3 questions.
- Level 3: either 6 to 8 quick turns, or one person telling a story in 5 to 7 sentences (all F or all M), the way French people talk (`t'as`, `y a`, `chais pas`, `du coup`, dropped `ne`), 3 questions.
- Questions are asked AFTER listening, in the order the answers come up, except the last one, which is about the gist or why. Never answerable by common sense alone, never yes/no more than once per scene, never ask for a person's name.
- Accepted words: alternatives split by ` / ` or `/`. An alternative is right when EVERY word in it is somewhere in the learner's English answer. Matching is on the first letters of a word: `friend` matches friends, `cycl` matches cycling, `expensive` matches expensive only. Numbers as digits (`12`, `7 15`); the app turns spoken numbers into digits. List the ways an Australian would really answer (dear, pricey, arvo, footy), but nothing that would let a wrong answer through.

## Talk back (`fr-ask*.txt`)
```
#5
A Tu paies par carte ? = Are you paying by card? | Oui, je paie par carte. = Yes, I'm paying by card. | oui / non / carte / liquide
T not | Je paie par carte. = I'm paying by card. | Je ne paie pas par carte. / Je paie pas par carte. = I'm not paying by card.
```
- `A`: a natural question to the learner in French = English | a good model answer = English | French words, any one of which makes the reply a sensible one. Questions about the learner's own life, tastes and plans, or a quick role ("You're the waiter"). Answers have to be sayable with words from that place or earlier.
- `T`: change a sentence. `not` (make it negative), `ask` (make it a question), `past` (say it happened yesterday), `soon` (say you're going to do it, with aller), `we` (say it about us, with on), `he` / `she` (say it about him / her), `vous` (say it politely). Start = English | every right answer, split by ` / `, best first = English. Only use a change the learner has met by then (check the grammar notes, `h:` lines, in `fr.txt`). 4 to 8 words, no trick sentences. Give every natural right answer, including the spoken one without `ne`. For `ask`, give rising voice, est-ce que and inversion where natural.
