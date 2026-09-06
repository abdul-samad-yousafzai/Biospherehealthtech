# Biosphere Healthtech

Biosphere Healthtech is a modern React + Vite + TypeScript marketing site and admin dashboard for a medical equipment company. The project includes public pages for services, team, gallery, news, careers and job applications, along with an authenticated admin interface powered by Supabase.

## Stack

- React 18
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Supabase JS
- Framer Motion
- Vitest

## Project structure

- Public marketing pages under src/pages
- Shared UI components under src/components/ui
- Layout and section components under src/components/layout and src/components/sections
- Data access and Supabase logic under src/lib
- Authentication provider in src/contexts/AuthContext.tsx
- Admin pages under src/pages/admin
- Database migrations under supabase/migrations

## Local setup

1. Install dependencies:
   npm install
2. Create a local environment file from the template:
   cp .env.example .env.local
3. Fill in your actual Supabase values in .env.local:
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
4. Start the app:
   npm run dev

## Supabase setup

This project expects the following Supabase resources to exist:

- public tables for jobs, applications, gallery items, team members, and news/events
- authenticated admin access via the admins table
- storage buckets for CV uploads, gallery images, team images, and news images
- RLS policies appropriate for public reads and admin-only writes

Keep the Supabase URL and anon key in environment variables only. Never expose service-role or secret keys in the frontend.

## Development

- Run the app: npm run dev
- Run tests: npm test
- Run lint: npm run lint
- Build for production: npm run build

## Production build

The Vite production build is generated with:

npm run build

The output is emitted to dist/ and is suitable for deployment to a static hosting provider such as Vercel.

## Deployment notes

- Ensure the environment variables are set in the deployment provider
- Keep the admin routes protected by Supabase auth
- Preserve the private CV bucket and avoid exposing any private storage URLs publicly
- Use the provided vercel.json configuration if deploying to Vercel
