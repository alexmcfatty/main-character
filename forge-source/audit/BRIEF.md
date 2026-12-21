# Evidence audit brief (the Forge training plans)

The app ships pre-built training plans for young Australian men: race plans (running, triathlon, swim, cycling, Hyrox, OCR, Kokoda, powerlifting meet, fight camp, ADF/police tests) and gym/home programs. The user wants every session type to be backed by evidence, and the sessions to be combined without negatives.

## Rules for you
- **Only cite sources you have actually opened in this task** (WebFetch the page, a PubMed abstract, a PMC full text, a position stand or a governing body's page). Give the URL for each. Never cite from memory. If you can only see a search snippet, say "(snippet only)".
- Plain English, UK/Australian spelling, metric.
- Grade each session type:
  - **A**: supported by trials or meta-analyses for this purpose.
  - **B**: indirect evidence (a related population or outcome) plus clear expert consensus.
  - **C**: coaching practice only, with no trials found.
- For C items, say what better-supported session could replace it, if any.

## Output
Write ONE markdown file at the path in your task with:
1. One section per session type:
   - What it is: one line, including the typical dose used in the plans.
   - Verdict: keep / keep, labelled as consensus / replace with X.
   - Grade: A, B or C.
   - 2–4 bullets of findings with numbers.
   - Sources, with URLs.
2. At the end, a "Replacements" list: `old name -> new name | why`.

Keep the reply you send me under 150 words: the file path, how many types you graded A, B and C, and the replacements.
