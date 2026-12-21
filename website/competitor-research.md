# Competitor research: what the best apps do, and what we built

Research done 18 Dec 2026 across habit, fitness, social, money and faith apps. Most numbers come from the companies themselves; caveats noted.

## Built into Main character as Labs (switch each on or off in Settings → Labs)
| Feature | Copied from | Evidence | Our rules |
|---|---|---|---|
| Streak Wager | Duolingo | +14% day-7 retention (Duolingo) | Streak 3+: stake 100 XP on 7 straight counted days, win 200 back; shields don't cover it |
| Divisions | Duolingo leagues | +17% learning time, 3x highly engaged learners | Iron → Obsidian. 3+ players that week: top third up, bottom third down. Fewer: up if weekly target hit, down if under 40% of it |
| Readiness score | Whoop, Oura | Industry standard; bands from Whoop | 50% sleep (2-night average vs 8 h), 30% load (last 7 days vs usual), 20% freshness. Green 67+, yellow 34–66, red 33 and under, with the weakest input named |
| Proof Drop | BeReal | Late/on-time mechanic drives daily opens | One random hour a day (9am–9pm, same for everyone). Photo proof inside it = double photo XP and an On time badge |
| Monthly challenges | Strava | Challenges plus trophy case are a core Strava loop | 12 counted days, 20 nights of 7 h+, 8 photo posts. +200 XP and a permanent trophy each |
| On This Day | Day One | Resurfacing old entries brings people back | Your Sanctum lines from 7, 30 and 365 days ago, plus a daily prompt |
| Savers | Up Bank | 1.7M+ Savers, 80% customised | Named goals with targets; log round-ups or skipped purchases (+5 XP, 25 a week); 50%+ milestones prompt a feed post |

## Strong ideas not built yet
- **Referee on stakes** (stickK): stakes with a referee succeed 59% of the time vs 29% without. A friend confirms Kept or Broke in the debrief.
- **Buddy streak** (Duolingo Friend Streaks, +22% daily completion): streak with up to 3 friends that only grows if both post proof that day.
- **Squad boss** (Habitica): 3–5 friends share one weekly boss; everyone's XP is damage.
- **Normalised 7-day duels** (Apple Fitness): duel on % of your own daily target, so commitment levels compete fairly. Max 600 points a day.
- **Live PR share card** (Hevy): canvas card for a new personal best, one tap to post. Needs the Forge to flag PRs as they happen.
- **Monthly Wrapped** (Strava Year in Sport): swipeable recap cards on the 1st.
- **Adaptive calorie target** (MacroFactor): adjust targets weekly from logged intake and weight trend, max ±150 kcal a week.
- **Days Ahead buffer** (YNAB): cash ÷ average daily spend; 30 days unlocks the next money level.
- **Crew challenges** (Hallow Pray40, 1.4M joined): 40-day group challenges with a live count of who's done today.

## Sources (selection)
Duolingo: blog.duolingo.com/improving-the-streak · making.duolingo.com (streak wager) · blog.duolingo.com/product-lessons-friend-streak · lennysnewsletter.com/p/how-duolingo-reignited-user-growth
Strava: support.strava.com (challenges, local legends) · Year in Sport 2025 coverage
Whoop: whoop.com/thelocker/how-does-whoop-recovery-work-101 · Oura: ouraring.com/blog/readiness-score
Hevy: hevyapp.com/features/live-pr · BeReal: TechCrunch 24 Jan 2024
YNAB: ynab.com/method · Up: up.com.au/press-releases/up-hits-1-million-customers
stickK: Yale Daily News; PMC5316505 · Hallow: churchleaders.com (Pray40)

---

# Round 2: deeper research (behaviour science, standout apps, young men's needs)

## Ranked ideas (evidence × fit for young men × how cleanly it fits the app)
| # | Idea | Rules | Why |
|---|---|---|---|
| 1 | **Never Miss Twice + Comeback** | One missed day "cracks" the streak instead of resetting it. Next day: clear your directives plus one bonus to repair it (+25 XP, Comeback tag). Two misses in a row resets. A lifetime "Days done" counter never resets. Returning after a miss shows a 20-second "what got in the way?" card, never a "streak lost" screen. | Milkman's 61,000-person gym megastudy: the best arm rewarded coming back after a miss. Lally: one missed day doesn't hurt habit formation. Broken-streak displays cause the "what-the-hell" quit. 75 Hard's restart rule is the main reason people drop it. |
| 2 | **Floor Day** | On a bad day, swap directives for 2-minute versions (10 push-ups, water, log spending, 2 min quiet). Keeps the streak, 25% XP. Max 4 a month, never 2 in a row. | Emergency-reserve research; r/getdisciplined "just 2 minutes"; Huberman's 85% rule. |
| 3 | **Crews + Man Down** | 3–6 mates, cooperative. Crew target = sum of members' minimums; all hit it → +10% weekly XP. Once a week you can give a mate one of your shields. If a mate hasn't logged for 48 h, a flag appears; send a "Nod" (+15 XP); if he logs within 24 h you both get +10. | 43% of Australians 15–25 feel lonely; 1 in 4 Aussie men have no one to share worries with; a friend's extra km adds about 0.3 km to yours (Aral, Nature Comms). |
| 4 | **If-then plans** | Each zone gets one plan: "When [cue], I will [action]". Shown on the directive. Doing it within 90 min of the planned time: +15% XP. After 3 "plan didn't fire", prompt a rewrite. | Implementation intentions: d=0.65 in the classic meta-analysis (smaller after bias correction, but consistently positive). |
| 5 | **Arcs (personal seasons)** | Named 6–12 week arcs ("Winter Arc", "Lock-In") that start only on a Monday, the 1st or your birthday. Own Arc XP; ends with a before/after card for the feed. | Fresh-start effect (Dai, Milkman & Riis); Winter Arc and Lock-In trends. |
| 6 | **Programme packs** | One-tap bundles: "75 Steady" (75 days, 1 rest day a week, Never Miss Twice), "Monk Week" (scheduled screen breaks, not total abstinence), "Huberman Basics", "Goggins lite". Under 60 seconds to set up. | Top complaint in habit-app reviews is too much setup; all-or-nothing programmes backfire. |
| 7 | **Post to unlock the feed** | Today's friends' posts are blurred until you post one proof. Posts after 10pm get a "late" tag. | BeReal's core loop. |
| 8 | **Nearby ranks + Most Improved + ghost race** | Show only 3 ranks above and below you. Bottom 30% also get a Most Improved board (vs your own 4-week average). Race this week against your own week from 4 weeks ago. | Leaderboards demotivate low performers; competition (Patel's STEP UP trial) was the only arm whose effect lasted. |
| 9 | **Cookie Jar** | Your PRs, streak milestones, finished arcs and best-liked posts are saved automatically. Before a miss or a low readiness score, it opens with 3 random past wins. | Goggins; self-compassion after lapses (Breines & Chen; Adams & Leary). |
| 10 | **Pattern Lab** | A quick 1–5 mood/energy rating each day. For each directive with 5+ done and 5+ missed days in 90 days, compare mood: 0.75+ gap is "strong". Monthly "top lever" and "top drain". | Bearable and Whoop journal correlations. |

## Also worth building later
- **Big Brother mentoring:** a ranked user takes one newcomer for 21 days; mentor earns XP at the newcomer's 7- and 21-day streaks. 65% of Aussie men would welcome a mentor.
- **Season pass with catch-up XP:** 8-week seasons, cosmetic rewards, double XP after missed days until you catch up (Fortnite's Supercharged XP).
- **Deload week + injured flag:** after 6 straight weeks of hitting the target, a lighter week that protects your streak and division. 47% of men who follow masculinity influencers have trained while injured (Movember).
- **Zone scoreboard metric:** one number per zone typed in weekly (bodyweight, savings, best lift, pages read), shown as an 8-week trend. Progress monitoring: d=0.40, stronger when public (Harkin 2016).
- **Training band (Gentler Streak):** green band of healthy load from your last 7 vs 28 days; rest days inside the band never cost a shield.
- **Stamp card (Pokémon Go):** 7 stamps, not necessarily consecutive, open a reward. A forgiving second loop for people who broke their streak.
- **Mystery cache:** clearing every directive opens a random small reward. Keep base XP predictable, and never use it for faith or mind, where rewards can crowd out intrinsic motivation (Deci 1999).
- **Pause before you quit (one sec):** a 5-second pause before using a shield or skipping, offering the 2-minute version instead. one sec's pause cut app opens 57% (PNAS 2023).

## Things the research says to avoid
- All-or-nothing restarts, total-abstinence rules, and shame language after a miss.
- Global leaderboards where the bottom half always sees itself losing.
- Rewards on activities people already enjoy (faith, reading).
- Paywalls, ads mid-check-off and notification spam (top 1-star complaints).

## Sources (round 2, selection)
Milkman megastudy (Nature 2021) · Lally 2010 (UCL) · Silverman & Barasch 2023 (broken streaks) · Gollwitzer & Sheeran 2006; Sheeran et al. 2024 · Dai, Milkman & Riis 2014 · Milkman 2014 temptation bundling · Deci, Koestner & Ryan 1999 · Kivetz 2006 goal gradient · Patel 2019 STEP UP · Harkin 2016 · Breines & Chen 2012 · Halpern 2015 (NEJM) · Volpp 2008 (JAMA) · Movember masculinities report · USyd loneliness 2025 · Orygen 2025 · Aral (Nature Comms) · one sec (PNAS 2023) · Gentler Streak · Rise · Fitbod · Bearable · Whoop · BeReal · Peloton · Fortnite.

---

## Round 3: matching people and getting them to talk (18 Dec 2026)

### Built into People
- **Match on goals plus a level band:** goals, focus zones, state and age band count toward the match. People 0–5 levels *ahead* score highest, and far-better partners score lower. Similarity predicts attraction most before people interact ([Montoya 2008](https://journals.sagepub.com/doi/10.1177/0265407512452989)). Exercise spreads between people, upward comparisons pull hardest, and men influence men most ([Aral & Nicolaides 2017](https://ide.mit.edu/wp-content/uploads/2017/04/ncomms14753.pdf)). A moderately better partner lifts persistence, but in an inverted U ([Köhler effect, PMC3440153](https://pmc.ncbi.nlm.nih.gov/articles/PMC3440153)).
- **Only people active in the last 7 days** are suggested, which avoids the empty room and ghosting ([Duolingo Friends Quests](https://blog.duolingo.com/friends-quests/)).
- **Implicit boost:** people whose posts you've liked or commented on rank higher, and crew mates get a boost (LinkedIn PYMK-style).
- **Three suggestions a day, with a "Best match today" and a reason line** (Hinge Most Compatible; its "8×" figure is a company claim).
- **Mutual opt-in:** you send a request with an opener and messages open only when they connect back. No open DMs, so no spam or creepy first messages.
- **Goal-tied openers** for each shared goal (Hinge-style prompts).
- **Structured first action:** "Go head to head this week" sets them as your rival. Just feeling that you're working together made people persist 48% longer on a hard task ([Carr & Walton 2014](https://news.stanford.edu/pr/2014/pr-motivation-walton-carr-091514.html)).
- **Safety:** you must be visible yourself to see anyone, 18+ notice, "not dating" framing, block, and no links or phone numbers in messages. Only your state is shown, never a suburb.

### Next, if wanted
- **Weekly check-in card per connection** (Sunday, one nudge each). The 76% vs 43% figure is from Gail Matthews' conference work and isn't peer reviewed.
- **"Your turn" limit:** no new connections while 3 are waiting on your reply. Hinge claims +20% responsiveness.
- **Fill crews with open slots before suggesting 1:1 matches.** Small groups build group identity.
- **A "welcomer" starter match for new users:** an active, slightly-ahead person who has opted in.
- **Profile prompts:** "PB I'm chasing", "Money goal this year", "Daily non-negotiable".

### Avoid
- Swiping, photo-first cards, "match!" confetti
- Showing inactive people, unlimited suggestions, open DMs
- Exact location, last-seen times, "who viewed you"
- Public shaming of unanswered messages
- Leaning on loneliness statistics (sources conflict)
- **Unverified, so don't use it:** "65%/95% goal completion with an accountability partner". No primary source exists.
