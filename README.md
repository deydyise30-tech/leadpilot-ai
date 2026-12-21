# LeadPilot AI

A lead-generation and website-auditing workspace for discovering local businesses and managing prospects.

## Current foundation

- Next.js App Router
- React and TypeScript
- Tailwind CSS
- Responsive dark workspace dashboard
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

Google Places business details are fetched live for search results and are not persisted. Only exempt Place IDs are retained, in line with Google Maps Platform storage rules.

## Planned platform capabilities

1. Prospect management and qualification
2. Website performance audits with PageSpeed Insights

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

The key is only read by the authenticated server action. Search uses Google's Text Search (New) endpoint with an explicit field mask and requests up to 20 results per search.

Google Places content is subject to Google Maps Platform terms, attribution, and storage/display policies. This app retains only Place IDs from Places results; other Google Maps content is displayed transiently and not stored. Review the official [Places API policies](https://developers.google.com/maps/documentation/places/web-service/policies) before production use.
