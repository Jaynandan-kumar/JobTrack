# JobTrack Application Sheet

A single-page, local-first job application sheet built with React, Vite, TypeScript, Tailwind CSS and Lucide React.

## Run

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Run `npm run build` to check the production build.

## Use

- Search company names, links, statuses, dates and notes by keyword.
- Filter the 375-company catalog by Product, MNC / GCC, Payments & fintech, Startups, IT services, Banking & finance, or Other.
- Company icons are bundled locally where available. Entries without an available logo show initials. You can upload a custom logo when adding or editing a company.
- Add companies or click a company name to edit its career link.
- Open **Apply** to visit the saved link. Update the status using its dropdown after applying.
- Select a date with the calendar input and type notes directly in the sheet.
- Switch between light and dark mode using the button at the top.

Changes are saved in the current browser's localStorage. Existing personal applications and company links are imported from the previous JobTrack layout when the sheet is first opened. Company links can change and can be edited. There is no backend or account synchronization.

The catalog draws on public company directories including [Indian Product and SaaS Companies](https://www.peterindia.net/IndianProductSaaSCompanies.html), [India's unicorn list](https://inc42.com/features/indias-unicorn-club-the-comprehensive-list-of-unicorns-in-india/), [India payment gateway companies](https://www.imarcgroup.com/blog/top-india-payment-gateways-companies), and [India technology career pages](https://www.serversidestory.com/blog/official-career-pages-tech-companies-india). City tags include Vadodara, Gurugram, Noida and Delhi entries cross checked against [city-wise GCC records](https://gccexplorer.com/list-of-gcc-companies-in-india). Alembic City tenants use [Alembic City tenant announcements](https://in.linkedin.com/showcase/alembic-city/) and [published Vadodara office reports](https://www.barandbench.com/amp/story/law-firms/dealstreet/elp-assists-air-products-india-in-acquiring-office-space-in-vadodara). The selection is broad but cannot include every company or hiring team in these cities. Verify current office locations and openings on each linked company site. Company-specific location source links are saved in `src/locationCompanies.json`.

Some entries link to a company website or a public company profile when a career page was unavailable. Logos come from Simple Icons, public website icons, or Wikimedia Commons and remain the property of their respective owners. Wikimedia source pages are recorded in `src/companyAssets.json`.

The optional scripts in `scripts/` refresh public links and icons during catalog maintenance. The app itself serves bundled icons without contacting external logo services.
