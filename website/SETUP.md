# Supabase setup: what you click, what I do

## Before you start: the 2-project limit
Supabase's free plan allows 2 active free projects, and you already have 2. Pick one:
- **Pause one you're not using** (Project → Settings → General → Pause). It's free, and paused projects don't count. **Recommended to start.**
- Or move to Pro (about US$25/month). Wait until real people are using it.

## You (about 10 minutes, on your laptop)
1. Go to supabase.com and sign in.
2. **New project**: name it `main-character` and set the region to **Sydney (ap-southeast-2)**, so it's fast for Aussie users.
3. Set a database password and save it in your password manager. Don't send it to me.
4. When it's ready, open **SQL Editor → New query**, paste all of `schema.sql`, and press Run. Or let me do it through the browser while you watch.
5. **Authentication → Sign In / Providers**: keep Email on. Magic links are the simplest login.
6. **Project Settings → API**: copy the **Project URL** and the **anon / publishable key** and send me both. They're meant to be public.
   **Never send the `service_role` / secret key.** That one goes only into Edge Function secrets, which you paste in yourself.

## Me (once I have the URL and anon key)
1. Build the website version: the hub and the five tools as static pages, plus a sign-in page.
2. Wire in `supabase-adapter.js`, so all saves, the feed, reactions, messages and groups go through Supabase.
3. Make it installable (home-screen icon, works offline) and set up push notifications.
4. Test with two accounts: sync between two devices, posting a photo, messages between connected people only.
5. Write the Garmin and Strava Edge Functions (OAuth plus webhooks) once you're approved.

## Still to decide
- **Hosting.** Supabase doesn't host the pages. Pick: **Vercel or Cloudflare Pages** (both free). You sign up; I prepare the files.
- **Domain.** Buy one when you're happy with it (about A$20/year).

## Security and fairness (updated 21 Dec)
- **Fixed:** messages could be sent to anyone, not only mutual connections, because the policy compared a column with itself.
- **Fixed:** people could write their own "synced" watch activities. Now only the server can.
- **Fixed:** posts are now one row each. Friends posts (and their photos, in a private store with short-lived links) can only be read by the owner and people they've both connected with.
- **Fixed:** XP, level, streak and weekly XP on boards, the feed and group targets are worked out by the server. A phone can only say "I did X". The server decides the points, uses its own clock (no backdating), caps each kind per day, and only scores photo posts whose fresh photo really was uploaded.
- **Fixed:** groups are real tables. The database makes a second group in the same zone impossible and refuses a 21st member.
- **Open:** comments and likes are stored in a table any signed-in user can read, so a comment on a friends-only post isn't private. Fix: one row per comment, with the post's visibility check.
- **Open:** the database day is Sydney time, so Perth users' days roll over 2 to 3 hours late. Fix later with a time zone per user.
- **By design:** your own Today screen still shows your phone's XP (it's only yours). Boards and groups show the server's numbers, so the two can differ a little.
- **Tested** against a fake in-memory database in the browser: Friends label, private photo links, server numbers on the board and feed, full group refused, points requests. **Not yet run on real Supabase**, so the database rules themselves are untested until the SQL runs in your project.

## Status (21 Dec, evening)
- Project `main-character` is live in Sydney on the free plan (content bank is paused to make room). schema.sql ran with no errors; all tables answer, and signed-out visitors see nothing.
- The website is built into `site/` by `python3 website/build.py`, from the same pages as the claude.ai version, plus `config.js` (URL and publishable key), the sign-in screen (`auth-early.js`, `auth.js`) and the adapter.
- Sign-in is email and password, with "Forgot password?". Signing in on a phone that had someone else's save clears that copy from the phone first; the cloud save wins for anything it has. "Sign out" is at the bottom of Settings.
- **Before real users:** Supabase's built-in email only reaches your own team's addresses and is heavily rate limited, so confirmation and reset emails won't reach strangers. Add a free email sender (Resend) under Authentication → Emails → SMTP, and set the Site URL and redirect URLs to the real web address once it's hosted.
- **22 Dec:** Siege saves (`sg.v1`) now sync. The live database's `saves_key_check` was widened to allow `sg.` (run in the SQL editor), and schema.sql matches.
