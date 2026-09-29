import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { stripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: userData } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    if (userData.plan === 'free') {
      return NextResponse.json({ error: 'No paid plan to cancel' }, { status: 400 })
    }

    if (userData.plan === 'lifetime') {
      return NextResponse.json({ error: 'Lifetime plan cannot be cancelled' }, { status: 400 })
    }

    // Cancel Stripe subscription
    if (userData.stripe_subscription_id) {
      await stripe.subscriptions.cancel(userData.stripe_subscription_id)
    }

    // Update user record - keep access until plan_renews_at
    await supabase
      .from('users')
      .update({
        plan: 'free',
        stripe_subscription_id: null,
      })
      .eq('id', user.id)

    return NextResponse.json({
      message: 'Plan cancelled successfully',
      access_until: userData.plan_renews_at,
    })
  } catch (error: any) {
    console.error('Cancel plan error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to cancel plan' },
      { status: 500 }
    )
  }
}
