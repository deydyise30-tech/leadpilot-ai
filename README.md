# LeadPilot AI

A clean, multi-user lead-generation and website-auditing platform.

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

## Planned platform capabilities

1. Supabase authentication, organizations, and role-based access
2. Business discovery with Google Places
3. Website performance audits with PageSpeed Insights
4. Prospect qualification and lead management

## Environment variables

Add local secrets to `.env.local` when integrations are introduced. Never commit API keys, service-role keys, or other secrets. A documented `.env.example` will be added alongside the first integration.

## Deployment

The application is designed for deployment on Vercel from the `main` branch.


## Supabase environment variables

Configure these in Vercel for Production, Preview, and Development:

- `NEXT_PUBLIC_SUPABASE_URL` — the Supabase project URL. This is public configuration.
- `SUPABASE_PUBLISHABLE_KEY` — the Supabase publishable key, stored as a server-side Config variable in Vercel.

The app deliberately does not use a `NEXT_PUBLIC_` key variable. Supabase access is initialized on the server and authentication sessions are persisted with secure cookies. Never add a Supabase secret/service-role key to this application.

New signups use email confirmation. Configure the Supabase Auth email confirmation template to send users to `/auth/confirm` with `token_hash` and `type` query parameters, and add the deployed application URL to Supabase Auth's allowed redirect URLs.
