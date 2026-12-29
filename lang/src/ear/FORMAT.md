# Spoken lesson scripts (`src/ear/<code>.txt`)
For the hands-free tutor. The learner is jogging with earbuds in. They see nothing, and never will during the lesson. An English voice (Australian) teaches and a native voice says everything in the language.

Check a file with `python3 lang/tools/ear.py <code>` (from the repo root). It must say OK.

    #1                                the place's number, same as in src/<code>.txt. Every place, same order
    i: spoken introduction            who you're meeting, where, and what you'll be able to do. 20 to 45 words
    p: parts | tip | cue              one line for every phrase of the place, same order as in the pack
    h: spoken rule                    one line for every rule of the place, same order. 20 to 50 words
    w group: tip                      one line for every word group. 8 to 25 words

**parts**: the FIRST version of the phrase, cut into 1 to 4 pieces a runner can hold in their head, in order, each with what it means: `Je suis = I am ; en vacances = on holiday`. Joined up, the pieces must be exactly the phrase (punctuation and capitals don't matter). Meanings are natural when they can be, literal when that helps ("I call myself"). Never cut inside a word or a contraction. Short phrases can be one piece.
**tip**: 8 to 28 words. What makes it stick by ear: how to say the hard sound (compare it with English), a memory hook, the literal meaning, or when people really say it. One idea, not three.
**cue**: 6 to 16 words. A tiny real-life situation that makes them say this phrase without giving a translation: "Someone at the hostel asks why you're in France. You're not working." It must lead to this phrase and to no other phrase in the place. End by telling them what to do if it isn't obvious ("Tell him.").
**w tip**: something true of the whole group that helps by ear: which little word goes with which, a pattern, a sound to watch.

## Rules
- Anything in the language goes in [square brackets], so the native voice says it: `[Moi, c'est…] is what people say at a party.` Everything outside the brackets is read by the English voice, so no foreign words, no phonetic spelling the voice would mangle, no symbols, no abbreviations. Names of people and cities can stay outside.
- Audio only. Never mention spelling, letters on a page, accents, silent letters, writing, capitals, reading, seeing, lists, tapping or the screen. "The last sound isn't said" is fine, "the t is silent" is not. Describe sounds with English words that contain them ("like the u in put"), or by what the mouth does.
- Say it like a good mate who teaches: warm, plain, short sentences, Australian English, no hype, no exclamation marks in English, no dashes. The learner is out of breath: one idea per sentence.
- Correct first. If you aren't sure something is true of the living language, leave it out. Don't repeat a note word for word if it was made to be read.
- Gender neutral about the learner.
