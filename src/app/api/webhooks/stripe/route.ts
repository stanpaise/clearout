import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = (await headers()).get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 })
  }

  try {
    const event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )

    const supabase = await createClient()

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as any

        const userId = session.client_reference_id
        const customerId = session.customer
        const subscriptionId = session.subscription

        if (session.mode === 'payment') {
          // Lifetime purchase
          await supabase
            .from('users')
            .update({
              plan: 'lifetime',
              stripe_customer_id: customerId,
            })
            .eq('id', userId)
        } else if (session.mode === 'subscription') {
          // Pro monthly subscription
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)

          await supabase
            .from('users')
            .update({
              plan: 'pro',
              stripe_customer_id: customerId,
              stripe_subscription_id: subscriptionId,
              plan_renews_at: new Date(subscription.current_period_end * 1000).toISOString(),
            })
            .eq('id', userId)
        }
        break
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as any

        await supabase
          .from('users')
          .update({
            plan_renews_at: new Date(subscription.current_period_end * 1000).toISOString(),
          })
          .eq('stripe_subscription_id', subscription.id)
        break
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as any

        await supabase
          .from('users')
          .update({
            plan: 'free',
            stripe_subscription_id: null,
            plan_renews_at: null,
          })
          .eq('stripe_subscription_id', subscription.id)
        break
      }
    }

    return NextResponse.json({ received: true })
  } catch (error: any) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: error.message || 'Webhook failed' },
      { status: 400 }
    )
  }
}
