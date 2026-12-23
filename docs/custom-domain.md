# Moving the app to staydelusional.app

The app is at `https://alexmcfatty.github.io/main-character/` now. After these steps it lives at **https://staydelusional.app**, and GitHub sends the old link to the new one automatically.

Why `.app`: `staydelusional.com` is taken and `.app` is free. `.app` only works over HTTPS, which GitHub Pages gives you for free, so tick Enforce HTTPS as soon as it lets you. If you also want `staydelusional.au` (the registry lookup was down when I checked), buy it too and forward it.

## 1. Buy the name (you, about A$20–40 a year)
Buy `staydelusional.app` from any registrar: Cloudflare, Porkbun or VentraIP. Skip the add-ons: hosting, email and "privacy" bundles.

## 2. Point it at GitHub (you, in the registrar's DNS settings)
Delete any default "parked" records, then add these:

| Type | Name | Value |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | alexmcfatty.github.io |

## 3. Tell GitHub (you, or Claude if you OK it)
1. GitHub → your profile → Settings → Pages → **Add a domain** → `staydelusional.app`. Add the TXT record it shows you at your registrar, then press Verify. This stops anyone else from claiming the name on GitHub.
2. Repo `main-character` → Settings → Pages → **Custom domain** → `staydelusional.app` → Save.
3. Once the check turns green (minutes to a few hours), tick **Enforce HTTPS**.

## 4. Logins (you, in Supabase → Authentication → URL Configuration)
- **Site URL:** `https://staydelusional.app/`
- **Redirect URLs:** add `https://staydelusional.app/**`. Keep the old github.io entry for now.

## 5. Functions (you, in Supabase → Edge Functions)
Redeploy `garmin`, `strava` and `strava-hook` from the repo so they accept the new address. `strava-hook` keeps **Verify JWT OFF**.

## 6. Strava (you, at strava.com/settings/api)
- **Website:** `https://staydelusional.app/`
- **Authorization Callback Domain:** `staydelusional.app`

## 7. On your phone
- Open https://staydelusional.app and sign in again. Everything that syncs comes back from your account.
- Delete the old Home Screen app, then add the new address with Share → Add to Home Screen. Notifications are set up per address, so switch them back on in Settings → Connections.
