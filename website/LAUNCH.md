# Launch checklist: Main character as a website anyone can use

The site is built and works against the real Supabase project. These steps put it online.
**You** = something only you can do (accounts, money, sending). **Claude** = something I do once you've done yours.

## 1. Put it online with GitHub Pages
- [ ] **You:** OK Claude to create the repo `alexmcfatty/main-character`, commit, push and turn on Pages.
  - Pages is free for **public** repos, so the code is visible. It holds no secrets: the Supabase key in `config.js` is the public one, and the database rules protect the data. A private repo with Pages needs GitHub Pro.
- [ ] **Automatic:** every push to `main` runs `.github/workflows/pages.yml`, which builds the site with `website/build.py` and publishes it to `https://alexmcfatty.github.io/main-character/`.
- [ ] **Claude:** after any change, commit and push (with your OK); the site updates in about a minute.

## 2. Tell Supabase where the site lives (2 minutes)
- [ ] **You:** in Supabase → Authentication → URL Configuration, set **Site URL** to `https://alexmcfatty.github.io/main-character/` and add it under **Redirect URLs**. Without this, password-reset emails link to the wrong place.

## 3. Emails that reach real people (15 minutes)
Supabase's built-in email only reaches your own team and is rate limited, so strangers can't get password resets.
- [ ] **You:** create a free Resend account, add the domain or use their test sender, make an API key, and paste the SMTP details into Supabase → Authentication → Emails → SMTP Settings. (The key goes into Supabase only. Don't send it to me.)
- [ ] **Decide:** turn **Confirm email** back on once emails work (it's off for testing). On: fewer fake accounts. Off: one less step at sign-up.

## 4. Privacy page
- [ ] **You:** pick the email people write to about their data. I'll put it in `CONTACT_EMAIL` in `website/build.py` (it shows on `privacy.html`). It's a plain-English page, not legal advice; if this grows, get it checked.

## 5. Test with real people before sharing widely
- [ ] **You:** on your iPhone, open the link in Safari → Share → **Add to Home Screen**. It opens full screen with the shield icon.
- [ ] **You + a mate:** two accounts, two phones: connect, post a Friends photo, message, join groups, raid in Siege, and check the boards show server scores.
- [ ] **Claude:** fix whatever that turns up.

## 6. Nice to have, later
- A custom domain (about A$20 a year), connected in the repo's Pages settings.
- Push notifications (streak at risk, a mate posted).
- Garmin and Strava sync (apply to the Garmin developer program now; approval takes weeks).
- Siege raids against real players' bases.
- Comment privacy on Friends posts, and a time zone per user (see SETUP.md).

## Already done
- Sign-in, sign-up, password reset, sign-out; account switching on one phone.
- Everything syncs to Supabase (Sydney), including Siege.
- Database rules: Friends-only posts and photos, server-scored XP, one group per zone, 20 per group.
- Installable app: icon, full-screen mode, opens offline with what it last loaded (service worker, live sites only).
