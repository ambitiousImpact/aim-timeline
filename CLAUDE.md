# AIM Timeline — notes for Claude Code

This repo is a web tool showing AIM's big-picture timeline (a swimlane Gantt),
replacing a spreadsheet. **Live site: https://aim-timeline.netlify.app**

## When the user wants to view or edit the timeline
**Read [`API.md`](API.md) and follow it.** It has the read endpoints and the
password-gated write API with copy-paste curl examples. Key rules:

- **Reads** are public (Supabase REST + the publishable key listed in API.md).
- **Writes** go to the Netlify function and need the shared **edit password**. Ask
  the user for it, or read it from `$AIM_EDIT_PASSWORD`. **Never** write the password
  into a file or commit it.
- Always resolve department **names → ids** first (GET /departments).
- Convert natural dates to `YYYY-MM-DD`; compute end dates from durations.
- For **edits**, GET the event first and send the *complete* object back (an update
  overwrites every field — omitted fields get cleared).
- After a change, re-read to confirm and tell the user what changed. Every write is
  logged in the History panel under the `name` you send.

A friendly way to start a session (no clone needed — Claude Code can WebFetch it):
> Read https://raw.githubusercontent.com/ambitiousImpact/aim-timeline/master/API.md
> and help me edit the AIM timeline. I'll give you the edit password when needed.

## Working on the code itself
Vanilla JS frontend in `public/` (no build step), Supabase backend
(`supabase/schema.sql`), two Netlify functions: `netlify/functions/save-change.js`
(writes) and `netlify/functions/keep-alive.js`. Netlify auto-deploys from `master`.
After changing `schema.sql`, the user must re-run it in the Supabase SQL editor
(it's idempotent — safe to re-run).

**Keep-alive (added Nov 2026).** Supabase's free plan pauses a project after a week
without database activity, and the site then shows "Failed to fetch" until someone
clicks Restore at supabase.com/dashboard (project `adivpzuiwuscvtziiptu`).
`keep-alive.js` is a scheduled function that runs one read query every Monday and
Thursday at 09:00 UTC to stop that. It reads rather than writes so nothing appears
in the History panel. Its runs show in Netlify's function logs.
