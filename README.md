# GO DADDY — Digital Infrastructure & Web Services

Complete full-stack website for **GO DADDY**, built with Next.js App Router, TypeScript, Tailwind CSS, and persistent SQLite (`sql.js` stored at `data/godaddy.sqlite`).

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

The SQLite database is automatically created and seeded on first request with:
- All 10 infrastructure services and Basic/Standard/Premium packages
- Monthly plans (`Starter` ₹799/month, `Professional`, `Business`)
- Promo codes (`DEMO10`, `BUNDLE15`)
- Demo Customer (`customer@godaddy-infra.demo` / `Customer@1234`)
- Admin Account (`admin@godaddy-infra.demo` / `Admin@1234`)

## Key Routes

- `/` — Editorial homepage (10 distinct sections)
- `/services` & `/services/[slug]` — All 10 individual service pages with dynamic package comparison
- `/domain-hosting` — Domain search enquiry & hosting specifications
- `/pricing` — Separate Section A (Monthly Plans) and Section B (One-Time Purchase Plans)
- `/cart` — Global shopping cart with inline package switching
- `/checkout` & `/checkout/processing/[txRef]` — Combined checkout, demo payment methods, and 60-second refresh-persistent processing screen
- `/dashboard/*` — Customer dashboard (Overview, My Apps, My Services, Orders, Payments, Invoices with PDF download, Renewals, Support, Settings)
- `/admin` — Protected admin console
