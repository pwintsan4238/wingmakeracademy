# Editing the website from a Google Sheet

The publish step reads these tabs: **Settings**, **Contact**, **Schedule**, **Team**, **Airlines**.
Everything else (programs, photos, partners, blog, other page text) is still edited in the files.
Staff can edit them in the Sheet, or at `/admin/` once it is set up (below).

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

## The editor at /admin (Google sign-in)
Saves go into the same Sheet. Only the emails in `ADMINS` can sign in.

1. **Sign-in client:** at console.cloud.google.com create a project → **Google Auth Platform** → set it up
   (audience **External**, then **Publish app**) → **Clients** → **Create client** → **Web application**.
   Under **Authorised JavaScript origins** add `https://wingmaker-kh.com` and `https://www.wingmaker-kh.com`.
   Copy the **Client ID**.
2. **Save service:** at script.google.com press **New project** (do not open it from the Sheet).
   Paste in `apps-script/Code.gs`.
3. **Project Settings** → **Script properties**: `SHEET_ID`, `CLIENT_ID`, `ADMINS` (comma separated).
4. **Deploy** → **New deployment** → **Web app**; Execute as **Me**; Who has access **Anyone**.
   Authorise it, and copy the address ending `/exec`.
5. Put that address in `sheetApi` and the client ID in `googleClientId` in `cms-config.js`.

**Publish on save (optional):** add the script property `GITHUB_TOKEN`: a fine-grained token for this
repository only, with **Actions: Read and write**. Without it, saves go live at the next publish.

Photos are not uploaded from the editor: paste a path (`assets/…`) or a picture link.
