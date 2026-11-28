# Nearwise — Local Business Discovery

A responsive React + Vite local business directory with Home, Businesses, Business Details, Login, Signup, User Dashboard, Add Business, and Admin Panel views. Includes category/location search, saved listings, demo registration, business submission/review, and sample listings including ABC Restaurant (Delhi) and XYZ Web Solutions (Greater Noida).

## Start locally

Install dependencies with `npm install`, then run `npm run dev` and open the local address printed by Vite.

## Build

Run `npm run build` to create a production build in `dist/`.

## Deploy to GitHub Pages

The `Deploy to GitHub Pages` workflow builds and publishes the site when changes are pushed to `main`.
In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**.
After the first successful workflow run, the site will be available at
[`https://rinku987384-blip.github.io/Business-Listing/`](https://rinku987384-blip.github.io/Business-Listing/).

## Deploy to Render

The `render.yaml` Blueprint config creates a free Render static site, builds with `npm ci && npm run build`, and serves the Vite app with SPA route fallback.
In Render, choose **New → Blueprint**, connect this GitHub repository, and apply the blueprint. The configured public URL is
[`https://nearwise-business-directory.onrender.com/`](https://nearwise-business-directory.onrender.com/).
If Render assigns a different URL, update the canonical URL and sitemap in `index.html`, `public/robots.txt`, and `public/sitemap.xml`.
After deployment, add the site to Google Search Console and submit `/sitemap.xml`; search indexing can take time.

## Supabase database setup

The initial PostgreSQL schema, indexes, starter categories, auth profile trigger, and Row Level Security policies are in
[`supabase/migrations/20261002150000_initial_business_directory.sql`](./supabase/migrations/20261002150000_initial_business_directory.sql).

### Google sign-in configuration

1. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project's API settings. Never put a Supabase `service_role` key in the frontend.
2. In Supabase **Authentication → Providers**, enable Google and add the Google OAuth client ID and secret. In Google Cloud, use the Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) as the authorized redirect URI.
3. In Supabase **Authentication → URL Configuration**, allow the local callback `http://localhost:5173/dashboard` and the production callback `https://nearwise-business-directory.onrender.com/dashboard`.
4. Add the same two public Vite variables to the Render service's environment, then redeploy.

The app restores Supabase sessions, starts Google OAuth, and signs users out. Email/password demo forms are still local-only.

To install it in the Supabase project:

1. Open the project's **SQL Editor**.
2. Open the migration file above, copy its full contents, and run it in the SQL Editor.
3. To promote an account to admin, first sign up in the app, then run this in the SQL Editor after replacing the email:

   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'admin@example.com';
   ```

The migration creates the database structure and access policies. Business listings still use local storage and are not yet written to the shared Supabase database. Supabase Auth owns Google sessions; `profiles` is automatically populated when an Auth user is created.

## Notes

Listings and prototype account data are stored in this browser's local storage. A live Render deployment makes the site public, but visitor-submitted listings are not shared across browsers until the app is connected to its database and authentication backend.
