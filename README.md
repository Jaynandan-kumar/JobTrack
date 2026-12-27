# JobTrack

JobTrack is a cloud-backed job application tracker presented as a searchable spreadsheet. It brings company career links, application status, dates, locations, and personal notes into one place.

## Features

- Search company names, career links, locations, categories, statuses, dates, and notes with one keyword search.
- Filter the company sheet by Product, MNC / GCC, Payments & fintech, Startups, IT services, Banking & finance, or Other sectors.
- Filter by Alembic City, Vadodara, Gurugram, Noida, and Delhi.
- Open a company link, update application status, choose dates, and edit notes directly in the sheet.
- Add, edit, and remove companies. Upload an optional custom logo.
- Switch between light and dark themes.
- Sign in with email and password.
- Save each user's sheet in Supabase Postgres with row-level security.
- Keep a local browser cache for faster display and first sign-in migration.

A fresh user starts with the current company directory, which includes a curated India-wide list and city-linked records. On first sign-in, the app imports the current browser sheet if Supabase has no rows for that user. Each user's cloud records are scoped to their account. The directory is useful for discovery and does not represent every employer or confirm current job openings. Some company links lead to a general company or public profile page. Check the company site for current roles.

## Technology

- React and TypeScript for the interactive interface and typed application data.
- Vite for local development and production builds.
- Tailwind CSS v4 with custom CSS for layout, tables, responsive behavior, and themes.
- Lucide React for interface icons.
- Supabase Auth for email and password sign-in.
- Supabase Postgres for application records, protected by Row Level Security.
- Browser localStorage for a per-user cache and migration from the earlier local-only sheet.

## Run locally

Install Node.js, then create a local environment file named `.env.local` beside `package.json`. Use your Supabase project URL and publishable key:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

The local environment file is ignored by Git. Never add a Supabase secret or service-role key to a browser app.

In Supabase, open **Authentication → URL Configuration** and add your local app URL (for example, `http://127.0.0.1:5173/**`) to the allowed redirect URLs. After deployment, add the deployed site URL there as well so confirmation emails can return to JobTrack.

Open PowerShell in the project folder and run:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. The app stores data in that browser profile, so localStorage data does not automatically sync to another browser or device.

To create and preview a production build:

```powershell
npm run build
npm run preview
```

The production files are written to `dist/`. The project can be deployed as a static Vite site. Vercel detects Vite automatically. Use `npm run build` as the build command and `dist` as the output directory. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the Vercel project's environment variables, then redeploy.

## How the app is organized

- `src/main.tsx` renders the page, handles search and filters, and manages company edits, authentication state, database loading, and saving.
- `src/AuthGate.tsx` provides email sign-up and sign-in.
- `src/lib/supabase.ts` creates the browser Supabase client from Vite environment variables.
- `supabase/schema.sql` documents the table and Row Level Security policies for a new Supabase project.
- `src/sheet.ts` defines row types, status values, localStorage loading, and migration from earlier JobTrack sheet formats.
- `src/catalog.ts` groups the company directory into categories.
- `src/companies.ts` contains the base company directory.
- `src/companyAssets.json` maps company names to bundled logos and links.
- `src/locationCompanies.json` stores company location tags and the public sources used for those tags.
- `public/logos/` contains local logo files. Initials appear when a logo is unavailable.
- `scripts/` contains optional maintenance scripts used to prepare company links and logo assets.

## Data and persistence

Each company row stores an ID, user ID, name, career URL, category, status, date, and notes. It can also store a custom logo and one or more location tags. Supabase stores the rows in `public.applications`. Row Level Security policies compare `user_id` to the signed-in user's `auth.uid()` for select, insert, update, and delete.

For a new Supabase project, run `supabase/schema.sql` in the SQL Editor. Do not rerun it on a project with different application columns without reviewing the existing schema first.

When a user signs in and their database has no rows, the app imports the existing browser sheet, then saves it under that user's account. If Supabase already has rows for that user, those cloud rows load instead. The browser keeps a per-user cache under a user-specific localStorage key.

The browser communicates with Supabase using the publishable key and the signed-in user's session. Row Level Security is what limits access to the user's own records. Do not use a service-role key in this frontend.

## Interview walkthrough

Use the points below to prepare an answer in your own words. Be clear about which parts you personally implemented or modified.

### “Tell me about JobTrack.”

> JobTrack is a React and TypeScript job application tracker. I designed it as a searchable spreadsheet so someone can find a company and manage its career link, application status, date, location, and notes in the same row. I used Vite for the build and localStorage to keep the app frontend-only. I also added categories and city filters to make a large company directory easier to browse.

Adjust this summary to match your own contribution and explain one feature you worked on in more detail.

### “How does search work?”

The app builds a searchable string from each row’s company name, URL, category, locations, status, date, and notes. It lowercases the text and matches every search term. Category and location filters are applied alongside the keyword search.

### “How is the data saved?”

React state is the working copy while the page is open. An effect writes changes as JSON to localStorage. On startup, the app reads and validates saved rows, then falls back to the company catalog when no saved sheet is available. The data stays in the current browser profile.

### “Why use Supabase?”

It provides hosted Postgres and authentication without requiring this project to run its own server. Row Level Security keeps each user's application rows private. The trade-offs include dependence on the hosted service and the need to configure keys, authentication settings, database policies, and backups carefully.

### “How would you improve it next?”

Possible next steps include editable interview dates, CSV export and import, stronger validation, duplicate-company warnings, and moving uploaded logo files into Supabase Storage. Prioritize them based on user needs and protect existing data during storage changes.

## Company directory sources

The company directory uses public references including [Indian product and SaaS companies](https://www.peterindia.net/IndianProductSaaSCompanies.html), [Indian startup listings](https://inc42.com/features/indias-unicorn-club-the-comprehensive-list-of-unicorns-in-india/), [payment gateway companies in India](https://www.imarcgroup.com/blog/top-india-payment-gateways-companies), and [technology careers in India](https://www.serversidestory.com/blog/official-career-pages-tech-companies-india). City-linked records are cross-checked against [city-wise GCC records](https://gccexplorer.com/list-of-gcc-companies-in-india). Alembic City entries use [tenant announcements](https://in.linkedin.com/showcase/alembic-city/) and [published Vadodara office reporting](https://www.barandbench.com/amp/story/law-firms/dealstreet/elp-assists-air-products-india-in-acquiring-office-space-in-vadodara).

Office locations and hiring pages can change. Review the linked company site before applying. Logos belong to their respective owners. Some logo source notes are included in `src/companyAssets.json`.
