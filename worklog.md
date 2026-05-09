---
Task ID: 1
Agent: Main Agent
Task: Integrate Supabase into UpinPay project

Work Log:
- Installed `@supabase/supabase-js` and `@supabase/ssr` packages
- Added `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to `.env.local`
- Created `src/utils/supabase/server.ts` — Supabase server-side client helper
- Created `src/utils/supabase/client.ts` — Supabase browser client helper
- Created `src/utils/supabase/middleware.ts` — Supabase middleware helper for session refresh
- Created `src/middleware.ts` — Next.js middleware that refreshes Supabase auth sessions
- Updated `prisma/schema.prisma` with `directUrl` pointing to DATABASE_URL for Supabase compatibility
- Simplified `src/lib/db.ts` — removed custom datasources override (Prisma schema now handles it)
- Verified project compiles cleanly with `bun run lint` (no errors)
- Dev server runs successfully on port 3000
- Note: `prisma db push` could not be executed from sandbox (network restriction) — user needs to run it locally

Stage Summary:
- Supabase SDK integration complete: client, server, and middleware helpers created
- Prisma schema configured for Supabase PostgreSQL with directUrl
- Environment variables configured in `.env.local`
- User needs to run `npx prisma db push` from their local machine (Termux/Vercel) to create the Transaction table in Supabase
- Next.js 16 shows deprecation warning for middleware.ts (replaced by proxy.ts convention in future) but it still works
