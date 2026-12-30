# Home Screen widget: setup

An iPhone widget that shows the next planned meal with an "Ate it" button, what's left to eat today, and the day's session. It's a Claude widget (iOS 26.4 or later, newest Claude app); its code is in `widget/`.

## Server (once)
1. Supabase → **SQL Editor** → paste all of `supabase/widget.sql` → **Run**.
2. Supabase → **Edge Functions** → new function `widget` → paste `supabase/functions/widget/index.ts` → **Deploy**.
3. Turn **Verify JWT off** for it (the widget has its own secret instead of a sign-in).

## Link it
Add the widget, tap **Get code**, then in the app: Settings → **Connections** → **Home Screen widget** → type the code. Tap **Done** on the widget.

## How it works
- The app sends the next 7 days each time it's opened or something is logged. After 7 days without opening the app the widget has nothing left to show.
- A tap on the widget waits in `widget_taps`. The app writes it into the food log the next time it opens, with the time of the tap, then clears it. The server never edits the food log.
- Unlinking deletes the plan, the taps and the link from the server.
