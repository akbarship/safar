# Safar

Safar is a mobile-first Quran learning and prayer guide PWA built with Next.js and Supabase.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and add Supabase values.
3. Run `supabase/migrations/001_initial.sql` in the Supabase SQL editor and enable anonymous sign-ins.
4. Start with `npm run dev`.

The app still works without Supabase: settings, reading progress, bookmarks and offline surahs are kept on the device. Quran content is served from Al Quran Cloud and QuranEnc through Next.js route handlers.
