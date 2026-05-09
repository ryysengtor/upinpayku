---
Task ID: 3
Agent: Main Agent
Task: Full production-ready migration — remove SQLite, fix Supabase connection, update all code

Work Log:
- Deleted all SQLite remnants: `prisma/dev.db`, `db/custom.db`, `db/` folder
- Updated `.env.local` with Supabase official format (both pooler URLs)
- Updated `.env` with DATABASE_URL and DIRECT_URL (both using pooler host)
- Updated `prisma/schema.prisma` — url=pooler:6543 (runtime), directUrl=pooler:5432 (migrations)
- Updated `vercel.json` — clean build command with npx prisma generate
- Updated `lib/db.ts` — clean PrismaClient with graceful shutdown
- Updated `api/payment/generate/route.ts` — saves transaction to Supabase DB after Cashify API call
- Updated `api/payment/check-status/route.ts` — updates transaction status in DB
- Updated `api/payment/cancel/route.ts` — updates status to "cancel" in DB
- Updated frontend `page.tsx` — sends customerName & customerPhone to generate API
- Removed `pg` dependency (not needed, Prisma handles PostgreSQL)
- Updated `package.json` — all scripts use npx, build command clean
- Updated `.env.example` — complete template with Supabase instructions
- Successfully ran `npx prisma db push` — Transaction table created in Supabase!
- Lint check: zero errors
- Dev server: running successfully
- Verified: zero SQLite references, zero .db files, zero `file:` URLs

Stage Summary:
- ✅ SQLite 100% removed — no .db files, no sqlite references, no file: URLs
- ✅ Supabase PostgreSQL connected and working — schema pushed successfully
- ✅ All API routes now save/update transactions in the database
- ✅ Connection pooling configured: pgbouncer on port 6543 (runtime), direct on port 5432 (migrations)
- ✅ Production-ready for Vercel deployment
