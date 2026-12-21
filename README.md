# LeadPilot AI

A lead-generation and website-auditing workspace for discovering local businesses and managing prospects.\n\n**Current release: v0.2.3** — prospect pipeline status management, removal controls, and date-grouped prospect cards.nded audit reports with collapsible details, SEO recommendations, critical findings, and client conversation guidance.n tokens, responsive typography, shared component primitives, and unified dashboard styling. The application version is read from `package.json`; bump that version for each release and the sidebar/dashboard labels update automatically.

## Current foundation

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Responsive dark workspace dashboard with shared design tokens, typography, surfaces, controls, and Lucide iconography
- ESLint and TypeScript validation scripts

## Getting started

Use Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000 to view the application.

## Available checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Current features

1. Supabase email/password authentication
2. Google Places (New) text search for local businesses
3. Save Google Place IDs into the Supabase leads table
4. Duplicate detection for previously saved Google Place IDs
5. Saved Prospects page with live business details retrieved by Place ID
6. Authenticated mobile website audits using Google PageSpeed Insights and Lighthouse
7. Saved audit history with performance, SEO, accessibility, and best-practices scores
8. Key mobile metrics, failed audits, and performance opportunities in audit reports

Google Places business details are fetched live for search results and the Prospects page; they are not persisted. Only exempt Place IDs are retained, in line with Google Maps Platform storage rules. The Prospects page limits each view to the 20 most recent saved records to keep live Places lookups bounded.

## Planned platform capabilities

1. Prospect qualification and pipeline management

## Environment variables

Copy `.env.example` to `.env.local` for local development and fill in the values. Never commit real API keys, Supabase secret keys, or service-role keys.

## Deployment

The application is designed for deployment on Vercel from the `main` branch.


## Supabase environment variables

Configure these in Vercel for Production, Preview, and Development:

- `NEXT_PUBLIC_SUPABASE_URL` — the Supabase project URL. This is public configuration.
- `SUPABASE_PUBLISHABLE_KEY` — the Supabase publishable key, stored as a server-side Config variable in Vercel.

The app deliberately does not use a `NEXT_PUBLIC_` key variable. Supabase access is initialized on the server and authentication sessions are persisted with secure cookies. Never add a Supabase secret/service-role key to this application.

New signups use email confirmation. Configure the Supabase Auth email confirmation template to send users to `/auth/confirm` with `token_hash` and `type` query parameters, and add the deployed application URL to Supabase Auth's allowed redirect URLs.


## Google Places setup

Enable **Places API (New)** in the Google Cloud project, configure billing, and create an API key restricted to Places API (New). Add the key to Vercel as a server-side Config environment variable:

- `GOOGLE_MAPS_API_KEY` — private Google Maps Platform API key. Do not prefix it with `NEXT_PUBLIC_`.

The key is only used by authenticated server-side code for Text Search (New) and Place Details (New), with explicit field masks. Search requests up to 20 results per search.

Google Places content is subject to Google Maps Platform terms, attribution, and storage/display policies. This app retains only Place IDs from Places results; other Google Maps content is displayed transiently and not stored. Review the official [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies) before production use.


## Website audits

Website audits use the Google PageSpeed Insights v5 API with the mobile Lighthouse strategy and request the Performance, SEO, Accessibility, and Best Practices categories. Audit summaries and scores are saved to the existing `website_audits` table under the authenticated workspace. Full Lighthouse payloads are not stored; the app retains a compact summary of scores, key metrics, and improvement findings.

The PageSpeed Insights API can be called without an API key for limited usage. For regular automated use, create a separate API key, enable PageSpeed Insights API in Google Cloud, and add it to Vercel as the private server-side `PAGESPEED_API_KEY` variable. Keep this separate from the Places-restricted `GOOGLE_MAPS_API_KEY`.
