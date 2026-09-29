# ClearOut

See every subscription you're paying for. Cancel any of them in two taps.

**We never connect to your bank. You stay in control of your data.**

## Features

- 🔒 **Privacy-first**: No bank login, no Plaid, no screen-scraping
- ✅ **Cancel in 2 taps**: Direct links to cancellation pages
- 📊 **Track everything**: Monthly & annual totals, renewal reminders
- 🤖 **AI-powered paste parser**: Paste bank statements, we extract subscriptions
- 💾 **Your data, forever**: Export anytime, even after cancellation
- 🚫 **Zero dark patterns**: Cancel button at top of Settings, no retention maze

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (Postgres + Auth + RLS)
- **Payments**: Stripe Checkout
- **Email**: Resend
- **AI**: OpenAI GPT-4o-mini for text parsing
- **Deploy**: Vercel

## Local Setup

### Prerequisites

- Node.js 20+
- A Supabase account ([supabase.com](https://supabase.com))
- A Stripe account ([stripe.com](https://stripe.com))
- A Resend account ([resend.com](https://resend.com))
- An OpenAI API key ([platform.openai.com](https://platform.openai.com))

### Steps

1. **Clone and install**

```bash
cd clearout
npm install
```

2. **Set up Supabase**

- Create a new Supabase project
- Go to SQL Editor and run `/supabase/migrations/20260929_initial_schema.sql`
- Get your project URL and anon key from Settings → API

3. **Configure environment variables**

Copy `.env.example` to `.env` and fill in:

```bash
cp .env.example .env
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_PUBLIC_KEY` & `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_PRICE_ID_PRO_MONTHLY` & `STRIPE_PRICE_ID_LIFETIME`
- `RESEND_API_KEY`
- `OPENAI_API_KEY`

4. **Set up Stripe products**

- Create two products in Stripe:
  - **Pro Monthly**: Recurring subscription ($3/month)
  - **Lifetime**: One-time payment ($29)
- Copy the Price IDs to your `.env`

5. **Run locally**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

6. **Seed sample data** (optional)

After signing up through the app, get your user ID:

```sql
SELECT id FROM auth.users WHERE email = 'your-email@example.com';
```

Update the UUID in `supabase/seed.sql` and run it in Supabase SQL Editor.

## Deploy to Vercel

1. Push to GitHub
2. Connect repo to Vercel
3. Add all environment variables in Vercel dashboard
4. Deploy

Set up Stripe webhook:
- Add Vercel URL to Stripe webhook endpoints: `https://your-app.vercel.app/api/webhooks/stripe`
- Listen for: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
- Copy webhook secret to Vercel env vars

## Privacy & Anti-Dark-Pattern Principles

This app is built on 10 non-negotiable principles (see `ANTI_DARK_PATTERN_TESTS.md`):

1. Cancel button at top of Settings, always visible
2. Cancellation completes in one screen (max 2 taps)
3. No auto-renewing free trials without explicit consent
4. Pricing shown as real total (no "$0.33/day" tricks)
5. No fake urgency or scarcity
6. Data export free forever
7. Account deletion actually deletes
8. Never ask for bank credentials
9. No selling or sharing user data
10. Access continues until end of paid period after cancellation

## Project Structure

```
clearout/
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Landing page
│   │   ├── auth/page.tsx               # Magic link auth
│   │   ├── dashboard/
│   │   │   ├── page.tsx                # Main dashboard
│   │   │   └── add/page.tsx            # Add subscriptions
│   │   ├── subscription/[id]/page.tsx  # Subscription detail
│   │   ├── report/page.tsx             # Savings report
│   │   ├── settings/page.tsx           # Settings (Cancel at top!)
│   │   └── api/
│   │       ├── parse-text/route.ts     # AI paste parser
│   │       ├── export/route.ts         # Data export
│   │       ├── cancel-plan/route.ts    # Plan cancellation
│   │       └── webhooks/stripe/route.ts
│   └── lib/
│       ├── supabase/                   # Supabase clients
│       ├── business-logic.ts           # Core calculations
│       ├── ai-parser.ts                # OpenAI text parsing
│       └── duplicate-detection.ts      # Fuzzy matching
└── supabase/
    └── migrations/                     # SQL schema & RLS policies
```

## License

MIT

Built with trust, not dark patterns.
