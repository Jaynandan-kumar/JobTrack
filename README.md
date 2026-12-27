# JobTrack

JobTrack is a browser-based job application tracker presented as a searchable spreadsheet. It brings company career links, application status, dates, locations, and personal notes into one place.

## Features

- Search company names, career links, locations, categories, statuses, dates, and notes with one keyword search.
- Filter the company sheet by Product, MNC / GCC, Payments & fintech, Startups, IT services, Banking & finance, or Other sectors.
- Filter by Alembic City, Vadodara, Gurugram, Noida, and Delhi.
- Open a company link, update application status, choose dates, and edit notes directly in the sheet.
- Add, edit, and remove companies. Upload an optional custom logo.
- Switch between light and dark themes.
- Save the sheet and theme in browser localStorage.

A fresh browser profile starts with about 570 company records. This includes a curated India-wide directory and city-linked records. The directory is useful for discovery and does not represent every employer or confirm current job openings. Some company links lead to a general company or public profile page. Check the company site for current roles.

## Technology

- React and TypeScript for the interactive interface and typed application data.
- Vite for local development and production builds.
- Tailwind CSS v4 with custom CSS for layout, tables, responsive behavior, and themes.
- Lucide React for interface icons.
- Browser localStorage for persistence. There is no backend, database, or authentication service.

## Run locally

Install Node.js, then open PowerShell in the project folder and run:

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

The production files are written to `dist/`. The project can be deployed as a static Vite site. Vercel detects Vite automatically. Use `npm run build` as the build command and `dist` as the output directory.

## How the app is organized

- `src/main.tsx` renders the page, handles search and filters, and manages company edits and theme changes.
- `src/sheet.ts` defines row types, status values, localStorage loading, and migration from earlier JobTrack sheet formats.
- `src/catalog.ts` groups the company directory into categories.
- `src/companies.ts` contains the base company directory.
- `src/companyAssets.json` maps company names to bundled logos and links.
- `src/locationCompanies.json` stores company location tags and the public sources used for those tags.
- `public/logos/` contains local logo files. Initials appear when a logo is unavailable.
- `scripts/` contains optional maintenance scripts used to prepare company links and logo assets.

## Data and persistence

Each company row stores an ID, name, career URL, category, status, date, and notes. It can also store a custom logo and one or more location tags. The sheet is saved as JSON under the `jobtrack-sheet-v3` localStorage key. The theme has a separate key.

When the new sheet format is opened in a browser containing an earlier JobTrack format, the app imports the existing company and application information, then adds the expanded directory. Existing custom links, statuses, dates, and notes are kept during migration.

This local-first design makes the project easy to run without setting up a server. It also means there is no shared account, remote backup, or cross-device sync. A future multi-device version would need an API, a database, and user authentication.

## Interview walkthrough

Use the points below to prepare an answer in your own words. Be clear about which parts you personally implemented or modified.

### “Tell me about JobTrack.”

> JobTrack is a React and TypeScript job application tracker. I designed it as a searchable spreadsheet so someone can find a company and manage its career link, application status, date, location, and notes in the same row. I used Vite for the build and localStorage to keep the app frontend-only. I also added categories and city filters to make a large company directory easier to browse.

Adjust this summary to match your own contribution and explain one feature you worked on in more detail.

### “How does search work?”

The app builds a searchable string from each row’s company name, URL, category, locations, status, date, and notes. It lowercases the text and matches every search term. Category and location filters are applied alongside the keyword search.

### “How is the data saved?”

React state is the working copy while the page is open. An effect writes changes as JSON to localStorage. On startup, the app reads and validates saved rows, then falls back to the company catalog when no saved sheet is available. The data stays in the current browser profile.

### “Why use localStorage?”

It keeps this prototype simple to run and requires no backend setup. The trade-off is that data is tied to one browser profile and is not shared or backed up on a server. For a production version with accounts or sync, I would add an API and database, then keep the current sheet UI as the client.

### “How would you improve it next?”

Possible next steps include editable interview dates, CSV export and import, stronger validation, duplicate-company warnings, and cloud sync. Prioritize them based on user needs and protect existing local data during any storage changes.

## Company directory sources

The company directory uses public references including [Indian product and SaaS companies](https://www.peterindia.net/IndianProductSaaSCompanies.html), [Indian startup listings](https://inc42.com/features/indias-unicorn-club-the-comprehensive-list-of-unicorns-in-india/), [payment gateway companies in India](https://www.imarcgroup.com/blog/top-india-payment-gateways-companies), and [technology careers in India](https://www.serversidestory.com/blog/official-career-pages-tech-companies-india). City-linked records are cross-checked against [city-wise GCC records](https://gccexplorer.com/list-of-gcc-companies-in-india). Alembic City entries use [tenant announcements](https://in.linkedin.com/showcase/alembic-city/) and [published Vadodara office reporting](https://www.barandbench.com/amp/story/law-firms/dealstreet/elp-assists-air-products-india-in-acquiring-office-space-in-vadodara).

Office locations and hiring pages can change. Review the linked company site before applying. Logos belong to their respective owners. Some logo source notes are included in `src/companyAssets.json`.
