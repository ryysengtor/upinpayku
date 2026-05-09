---
Task ID: 1
Agent: main
Task: Update project structure for Vercel + Termux deployment

Work Log:
- Fixed next.config.ts: removed standalone output, added Vercel-optimized config (security headers, image formats, serverExternalPackages for @napi-rs/canvas and sharp)
- Updated Prisma schema: replaced unused User/Post models with proper Transaction model for the app
- Fixed .env: changed DATABASE_URL from absolute path to relative path (file:../db/custom.db)
- Created .env.example: documented all required environment variables
- Updated .env.local: added NEXT_PUBLIC_WHATSAPP_NUMBER variable
- Updated .gitignore: proper exclusion of env files, db files, sandbox files, Caddyfile, examples
- Updated package.json: renamed from "nextjs_tailwind_shadcn_ts" to "upinpay", cleaned scripts, removed unused deps, added @napi-rs/canvas, added postinstall hook for prisma generate, added engines field
- Updated page.tsx: replaced hardcoded WhatsApp number with env variable (NEXT_PUBLIC_WHATSAPP_NUMBER)
- Replaced canvas with @napi-rs/canvas in both telegram API routes for Vercel serverless compatibility
- Removed unused bottom navigation CSS from globals.css
- Created vercel.json with proper framework config
- Updated layout.tsx: added OpenGraph metadata, themeColor, robots config
- Updated db.ts: disabled verbose query logging in production
- Verified: lint passes, dev server compiles and serves HTTP 200

Stage Summary:
- Project is now fully deployable to Vercel and runnable on Termux
- All secrets are in .env.local (gitignored), .env.example documents required vars
- @napi-rs/canvas replaces canvas for serverless compatibility
- Proper Transaction model in Prisma for payment tracking
