# ClearOut File Tree

```
clearout/
├── .env.example
├── .gitignore
├── README.md
├── ANTI_DARK_PATTERN_TESTS.md
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
├── postcss.config.js
├── supabase/
│   ├── migrations/
│   │   └── 20260929_initial_schema.sql
│   └── seed.sql
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Landing page
│   │   ├── auth/
│   │   │   └── page.tsx                # Magic link auth
│   │   ├── dashboard/
│   │   │   ├── page.tsx                # Main dashboard
│   │   │   ├── layout.tsx
│   │   │   └── add/
│   │   │       └── page.tsx            # Add subscriptions
│   │   ├── subscription/
│   │   │   └── [id]/
│   │   │       └── page.tsx            # Subscription detail
│   │   ├── report/
│   │   │   └── page.tsx                # Savings report & shareable card
│   │   ├── settings/
│   │   │   └── page.tsx                # Settings (with CANCEL at top)
│   │   └── api/
│   │       ├── parse-text/
│   │       │   └── route.ts            # AI paste parser
│   │       ├── webhooks/
│   │       │   └── stripe/
│   │       │       └── route.ts        # Stripe webhook
│   │       ├── export/
│   │       │   └── route.ts            # Data export
│   │       └── cancel-plan/
│   │           └── route.ts            # Plan cancellation
│   ├── components/
│   │   ├── SubscriptionCard.tsx
│   │   ├── SubscriptionForm.tsx
│   │   ├── PasteParser.tsx
│   │   ├── CSVImporter.tsx
│   │   ├── SavingsCard.tsx
│   │   ├── DuplicateDetector.tsx
│   │   ├── CancelButton.tsx
│   │   └── EmptyState.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts
│   │   │   ├── server.ts
│   │   │   └── middleware.ts
│   │   ├── stripe.ts
│   │   ├── resend.ts
│   │   ├── business-logic.ts           # normalizeToMonthly, etc.
│   │   ├── ai-parser.ts                # AI text parser
│   │   ├── duplicate-detection.ts
│   │   └── types.ts
│   └── utils/
│       ├── cn.ts
│       └── currency.ts
└── public/
    └── logo.svg
```
