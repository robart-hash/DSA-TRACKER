# DSA QUEST

A Roblox-inspired C++ DSA roadmap and progress tracker built with Next.js, React, TypeScript and Supabase.

## Features

- Full 27-stage DSA roadmap, from C++/STL basics to advanced algorithms.
- Every stage includes detailed objectives, estimated hours and a difficulty level.
- Stage status controls: Not started, In progress and Mark cleared.
- Individual objective checkboxes; a stage clears automatically when every objective is checked.
- Search and group filters for the roadmap.
- Study calendar with daily session logs, notes and minutes studied.
- Editable start date and weekly study target.
- Estimated finish date calculated from the remaining estimated hours and weekly target.
- Guest mode saves to the current browser using localStorage.
- Google, X and phone sign-in, with private account storage for progress, sessions and settings.
- Player profile settings with a saved display name.
- Four visual worlds: Classic Light, Night Mode, Dua Lipa / After Hours and Prison Break / Fox River.
- Dua Radio page with local audio-file playback (audio stays on the current device).
- Prison Break dossier page with original Fox River blueprint graphics and crew files.
- PostgreSQL Row Level Security policies ensure users can access only their own rows.

## Requirements

- Node.js 22 or newer recommended (the current Supabase JS SDK has dropped Node 20 support).
- npm.
- A Supabase project for account sign-in and cross-device account storage. Guest mode works without Supabase credentials.


## Install DSA QUEST as an app (Windows, Android and iPhone)

This project is now a Progressive Web App (PWA). It can be installed from a supported browser and opens in its own app window. It is one shared web app, not a separately compiled `.exe` or `.apk`.

**Important:** install it from a deployed HTTPS address (for example, a Vercel deployment). `localhost` is only reachable on the computer running the development server, so it will not make the app available to your phone when you are away.

1. Deploy this Next.js project to a hosting provider such as Vercel. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in that project's environment variables.
2. In Supabase → Authentication → URL Configuration, set the production website URL as the Site URL and add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs.
3. Open the deployed HTTPS URL on your PC in Chrome or Edge. Use the install icon in the address bar, or the browser menu → **Install DSA QUEST** / **Apps → Install this site as an app**.
4. On Android, open the same URL in Chrome → browser menu → **Install app** or **Add to Home screen**.
5. On iPhone, open the URL in Safari → Share → **Add to Home Screen**.
6. Sign in with the same DSA QUEST account on each device to open the same roadmap progress, sessions and player settings.

The service worker caches the app shell and static assets for repeat launches and provides an offline fallback. Account sign-in and account-based saving require an internet connection. Guest-mode progress stays in that browser/device.

## 1. Install

Open PowerShell in the extracted project folder:

```powershell
npm install
npm run dev
```

Open the Local URL printed in the terminal (commonly http://localhost:3000; use http://localhost:3001 when port 3000 is already occupied).

Without Supabase environment variables, the app starts in **Local Save** mode. Progress is stored in this browser only.

## 2. One-time project-owner setup

This section is only for the person deploying/maintaining DSA QUEST. Regular players do not need to open SQL Editor, configure environment variables or run database commands; they simply use the sign-in popup. The app uses Supabase for account authentication and private progress storage.

1. Create a project at https://supabase.com/dashboard.
2. Open **SQL Editor** in that project.
3. Open `supabase/schema.sql` from this project, copy the entire file into the SQL Editor and click **Run**.
4. Open **Project Settings → API** (or the **Connect** dialog) and copy the **Project URL** and **Publishable key**. Do not use a secret or service-role key in the browser.
5. Copy `.env.example` to `.env.local` and fill in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
```

You can also use the legacy anon key name instead: `NEXT_PUBLIC_SUPABASE_ANON_KEY=...`. Use one key variable, not both. Never use a `sb_secret_` or `service_role` key in the browser.

6. If you created the project using an earlier DSA QUEST ZIP, rerun the complete updated `supabase/schema.sql`. It safely adds the `display_name` and `theme` columns required by Player Settings.
7. In Supabase **Authentication → URL Configuration**, set the Site URL to your local app address (for example `http://localhost:3001`) and add that same address plus `/auth/callback` to the Redirect URLs. If Next.js starts on port 3001, use port 3001 in both places.
8. In **Authentication → Sign In / Providers**, enable Google and X and enter their OAuth credentials. For phone login, enable the Phone provider and configure an SMS provider. The app uses the `/auth/callback` route for Google and X sign-in.
9. Restart the Next.js server after changing `.env.local`:

```powershell
# Stop the server with Ctrl+C, then:
npm run dev
```

10. Open DSA QUEST and choose **Sign In**. The app opens the account's saved progress. If the account is new, this browser's existing local progress is copied into the new account.

## 3. Verify the database setup

After signing in and changing one stage, updating your profile/theme or adding a study session, open Supabase **Table Editor** and verify that rows appear in:

- `roadmap_progress`
- `study_sessions`
- `roadmap_settings`

Each exposed table has RLS enabled and policies scoped to `auth.uid()`. The SQL grants table operations to `authenticated` only; the policies still enforce row ownership. Never put a Supabase `service_role` or secret key in a `NEXT_PUBLIC_` variable.

If the app reports a missing table or permission error, rerun `supabase/schema.sql` in the correct Supabase project's SQL Editor and confirm the project's Data API is enabled for the public schema.

## 4. Production build

```powershell
npm run typecheck
npm run build
npm run start
```

## How the estimate works

The roadmap contains about **513 estimated learning/practice hours**. For each stage, the remaining estimate is weighted by the unchecked objective count. The app divides the remaining hours by the selected weekly target and calculates a projected date from today. This is a planning estimate, not a guaranteed completion date. Change the weekly target in the calendar to see the forecast update.

## Data model

- `roadmap_progress`: one row per user and roadmap stage; stores status, checked objective IDs and update time.
- `study_sessions`: one row per logged session; stores date, duration, stage and note.
- `roadmap_settings`: one row per user; stores roadmap start date, weekly hours target, display name and theme choice.

Guest mode uses localStorage. Supabase mode uses Supabase Auth and the publishable key from the browser. All user-owned records are protected by Postgres RLS.

## Theme notes

- Dua Radio accepts audio files you choose from your device. These files are not uploaded to Supabase and are not retained after you close or refresh the page.
- The Dua Lipa and Prison Break worlds currently use original abstract graphic artwork; they do not bundle official show or artist photography. You can replace the SVG files in `public/themes/` with images you have permission to use.
- Peaky Blinders and Stranger Things are intentionally reserved for a later theme update.

## Typography

The interface includes the supplied **Lyl Bah Demo** font for major display headings. It is loaded locally from `public/fonts/Lyl-Bah-Demo.otf`; supporting text uses Space Grotesk / DM Mono for readability. The original font license is included at `public/fonts/LICENSE-Lyl-Bah-Demo.txt`. Lyl Bah Demo is licensed for personal use only; obtain written permission from its author before using it commercially.

## UI update v4

- Player HQ metric cards now use larger Lyl Bah display typography and improved hierarchy.
- Added a rolling 12-week activity heatmap. It is calculated from logged study sessions and shows active days, total logged hours and the longest study day.
- Roadmap accordion headers now use a responsive grid to prevent long topic names and theme typography from colliding with progress controls.
- Objective rows wrap cleanly, have larger tap targets and remain readable in every current theme.
- Stage-status actions have been restyled as larger segmented action controls.
- Added restrained page-entry, accordion, hover and button feedback transitions, with reduced-motion support.

The activity heatmap is driven by calendar sessions. A day only lights up after you log a study session for it; it does not infer study time from checked tasks.
