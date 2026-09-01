# PRIME LINK COMMERCE OS - VERCEL DEPLOYMENT GUIDE

## COMPLETE ENVIRONMENT VARIABLES REFERENCE

This document provides the authoritative list of all environment variables required to deploy Prime Link Commerce OS to Vercel.

---

## QUICK SUMMARY

| Variable | Required | Purpose | Format/Example |
|----------|----------|---------|----------------|
| `DATABASE_URL` | **YES** | PostgreSQL connection string | `postgresql://user:pass@host.neon.tech/db?sslmode=require` |
| `PAYMENT_WEBHOOK_SECRET` | **YES** | HMAC secret for webhook verification | 64-char hex string (32 bytes) |
| `APP_URL` | No (optional) | Base URL for future features | `https://your-app.vercel.app` |

**Total variables needed in Vercel: 2 required, 1 optional**

---

## DETAILED VARIABLE DOCUMENTATION

### 1. DATABASE_URL (REQUIRED)

**Purpose:** 
PostgreSQL connection string used by Prisma ORM to connect to your database.

**Required for:**
- Application build ✓
- Application runtime ✓
- Database migrations ✓

**Format:**
Standard PostgreSQL connection string compatible with:
- **Neon** (recommended for Vercel)
- **Supabase**
- **Railway**
- Any standard PostgreSQL host

**Connection String Format:**
```
postgresql://[user]:[password]@[host]:[port]/[database]?sslmode=require
```

**Examples by Provider:**

**Neon:**
```
postgresql://prime_link_user:AbC123XyZ@ep-cool-king-123456.us-east-1.aws.neon.tech/prime_link_db?sslmode=require
```

**Supabase:**
```
postgresql://postgres:[YOUR-PASSWORD]@db.xvzabcdefgh.supabase.co:5432/postgres?sslmode=require
```

**Important Notes:**
- ✅ **Always include `?sslmode=require`** for production (Vercel requires SSL)
- ✅ This is a **standard PostgreSQL URL** - no Prisma-specific format needed
- ❌ **No DIRECT_URL needed** - Prisma works with just `DATABASE_URL` for serverless deployments
- The Prisma schema only references `env("DATABASE_URL")` - no other database env vars exist

**How to Get:**

*Neon:*
1. Go to https://console.neon.tech
2. Create a project or select existing
3. Click "Connect" → Get the connection string
4. Copy the "Pooler" or "Direct" connection string

*Supabase:*
1. Go to Project Settings → Database
2. Under "Connection string", select "URI" mode
3. Copy and replace `[YOUR-PASSWORD]` with your actual password

---

### 2. PAYMENT_WEBHOOK_SECRET (REQUIRED)

**Purpose:**
HMAC-SHA256 secret key used to verify the authenticity of payment webhook signatures. Prevents malicious actors from faking payment confirmations.

**Required for:**
- Payment webhook verification (`/api/webhooks/payment`)
- Security of payment processing

**Format:**
64-character hexadecimal string (32 bytes, hex-encoded)

**Current Production Value:**
```
f7a5c4bbedaa9df82c2259110e26f68ba80b5ddf3637653020a93fab97ede98e
```

**Status:** ✅ **This is a real, cryptographically-generated secret** (not a placeholder)

**Generate Your Own (Recommended for Production):**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Or use any secure random generator that produces 32 bytes (64 hex chars).

**Security Notes:**
- 🔒 Use a **different secret for each environment** (dev, staging, production)
- 🔒 Never share this secret publicly
- 🔒 If compromised, generate a new one and update your deployment immediately
- ⚠️ For manual payment provider (current implementation), webhooks are not actively used, but the infrastructure is ready for future payment providers (Paystack, Flutterwave, Stripe, etc.)

---

### 3. APP_URL (OPTIONAL)

**Purpose:**
Base URL of your deployed application. Reserved for future features like:
- Email notifications with absolute links
- SMS messages with tracking URLs
- Social media sharing metadata

**Required for:**
- Currently: **NOT USED** in the codebase
- Future: Will be used for notification templates

**Format:**
Full HTTPS URL without trailing slash

**Examples:**
```
# Vercel production
https://your-app.vercel.app

# Custom domain
https://commerce.yourbusiness.com

# Local development (in .env.local only)
http://localhost:3000
```

**Default Behavior if Not Set:**
The application will function normally. When this feature is implemented, it will fall back to request headers or provide relative URLs.

---

## VARIABLES READ IN CODEBASE

Complete audit of all `process.env` usage in the codebase:

| File | Variable | Usage |
|------|----------|-------|
| `lib/prisma.ts` | `NODE_ENV` | Determines Prisma global caching (automatic) |
| `app/api/webhooks/payment/route.ts` | `PAYMENT_WEBHOOK_SECRET` | Webhook signature verification |
| `prisma/schema.prisma` | `DATABASE_URL` | Database connection (via Prisma) |

**Note:** `NODE_ENV` is **automatically set** by Next.js and Vercel. Do NOT set this manually.

---

## NODE_ENV - SPECIAL CASE

**Variable:** `NODE_ENV`

**Should you set it in Vercel?** ❌ **NO**

**Why:**
- Automatically managed by Next.js and Vercel
- Development: `"development"` (enables Prisma connection pooling optimization)
- Production builds: `"production"` (disables global Prisma caching for serverless)
- Vercel preview deployments: `"production"`

**What happens if you set it manually:**
Could break the Prisma connection pooling logic in `lib/prisma.ts`:
```typescript
if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

---

## LOCAL VS PRODUCTION DIFFERENCES

| Variable | Local Development | Production (Vercel) |
|----------|------------------|---------------------|
| `DATABASE_URL` | `postgresql://...@localhost:5432/...` | Neon/Supabase URL with `?sslmode=require` |
| `PAYMENT_WEBHOOK_SECRET` | Can use same as prod OR different | Generate unique per environment |
| `APP_URL` | `http://localhost:3000` | `https://your-app.vercel.app` |
| `NODE_ENV` | Automatic (`development`) | Automatic (`production`) |

**Files:**
- `.env` - Local development (gitignored)
- `.env.example` - Template for reference (committed to git)
- Vercel Environment Variables - Production (set in Vercel dashboard)

---

## VERCEL SETUP STEPS

### Step 1: Create Database (Neon recommended)

1. Go to https://neon.tech
2. Sign up / Log in
3. Create new project: `prime-link-commerce`
4. Copy the connection string (includes database name, user, password, host)
5. Ensure it ends with `?sslmode=require`

### Step 2: Generate Payment Secret

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output (64 characters).

### Step 3: Configure Vercel Project

1. Go to https://vercel.com/dashboard
2. Import your GitHub repository
3. Before deploying, click **"Environment Variables"**
4. Add the following:

| Name | Value (Production) |
|------|-------------------|
| `DATABASE_URL` | `postgresql://user:pass@host.neon.tech/db?sslmode=require` |
| `PAYMENT_WEBHOOK_SECRET` | (your 64-char secret from Step 2) |

5. Click **Save**

### Step 4: Deploy

1. Click **Deploy**
2. Wait for build to complete (~2-3 minutes)
3. Your app is live!

### Step 5: Run Database Migrations

After first deployment, you need to initialize the database:

**Option A - Vercel CLI (Recommended):**
```bash
npm i -g vercel
vercel link          # Link to your project
vercel env pull      # Pull env vars locally
npx prisma migrate deploy --schema=./prisma/schema.prisma
```

**Option B - Vercel Build Hook:**
Add to `package.json` postinstall script:
```json
{
  "scripts": {
    "postinstall": "prisma generate && prisma migrate deploy"
  }
}
```

---

## TROUBLESHOOTING

### Build fails with "DATABASE_URL is not set"

**Cause:** Environment variable not configured in Vercel

**Fix:**
1. Go to Vercel Project Settings → Environment Variables
2. Add `DATABASE_URL` with your Neon/Supabase connection string
3. Redeploy

### Webhook returns 401 Unauthorized

**Cause:** `PAYMENT_WEBHOOK_SECRET` mismatch or missing

**Fix:**
1. Verify the secret in Vercel matches what your payment provider uses
2. Ensure no extra whitespace in the value
3. Regenerate the secret if compromised

### Prisma client errors at runtime

**Cause:** Prisma client not generated during build

**Fix:**
Add to `package.json`:
```json
{
  "scripts": {
    "build": "prisma generate && next build"
  }
}
```

Or ensure `prisma` is in `devDependencies` (it already is).

### Connection timeout to database

**Cause:** Missing SSL configuration

**Fix:**
Ensure `DATABASE_URL` includes `?sslmode=require`:
```
postgresql://user:pass@host.neon.tech/db?sslmode=require
```

---

## SECURITY CHECKLIST

Before going live:

- [ ] `DATABASE_URL` uses a strong, unique password
- [ ] `DATABASE_URL` includes `?sslmode=require` for encrypted connections
- [ ] `PAYMENT_WEBHOOK_SECRET` is a fresh, randomly-generated 64-char hex string
- [ ] `.env` file is in `.gitignore` (✅ confirmed: it is)
- [ ] Different secrets used for development vs production
- [ ] Database user has only necessary permissions (not superuser)

---

## FUTURE PAYMENT PROVIDERS

When integrating real payment providers (Paystack, Flutterwave, Stripe, etc.), you may need additional variables:

```bash
# Example - Paystack
PAYSTACK_SECRET_KEY=sk_live_xxxxx
PAYSTACK_PUBLIC_KEY=pk_live_xxxxx

# Example - Flutterwave
FLW_SECRET_KEY=FLWSECK_xxxxx
FLW_PUBLIC_KEY=FLWPUBK_xxxxx

# Example - Stripe
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
```

These will be added to the codebase when payment provider integrations are implemented.

---

## CONTACT & SUPPORT

For issues related to deployment:
1. Check this guide first
2. Review Vercel deployment logs
3. Verify all environment variables are set correctly
4. Test database connection locally with the same connection string

---

**Last Updated:** 2026
**Version:** 1.0.0
**Platform Compatibility:** Vercel, Neon, Supabase, Next.js 15+, Prisma 6+
