# Editing the website from a Google Sheet

The publish step reads these tabs: **Settings**, **Contact**, **Schedule**, **Team**, **Airlines**.
Everything else (programs, photos, partners, blog, other page text) is still edited in the files.
While the Sheet is connected, do not use `/admin/` for these five sections.

## Connect it (once)
1. Share the Sheet: **Share** → **General access** → **Anyone with the link** → **Viewer**.
   Add staff by email as **Editor**. Never give "anyone with the link" edit access.
2. In GitHub: **Settings** → **Secrets and variables** → **Actions** → new secret `SHEET_ID`
   with the long ID from the Sheet's address.
3. **Actions** → **Publish website** → **Run workflow**.

## Changing the website
Edit the Sheet. The site updates at about 05:00 Phnom Penh time, or at once with **Run workflow**.
Keep the column names in row 1. Write dates as `YYYY-MM-DD`; leave `intake_date` empty for "To be announced".
In `chips`, `creds`, `dates` and `reqs`, put one item per line (Alt+Enter).
`dates`: `2027-01-05 | City | Country | Note`. `reqs`: `icon | Title | Detail`.
Photos are a path such as `assets/team-ian.webp` or a direct `https://` picture link.

Everything in the Sheet should be treated as public: no student details or private notes.
If a publish fails, the website keeps the last good version and the run's log names the problem.
