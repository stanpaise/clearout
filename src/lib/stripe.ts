import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const PLANS = {
  PRO_MONTHLY: {
    priceId: process.env.STRIPE_PRICE_ID_PRO_MONTHLY!,
    name: 'Pro Monthly',
    price: 3.00,
    interval: 'month' as const,
  },
  LIFETIME: {
    priceId: process.env.STRIPE_PRICE_ID_LIFETIME!,
    name: 'Lifetime',
    price: 29.00,
    interval: null,
  },
}
