import { NextRequest, NextResponse } from 'next/server'
import { parseSubscriptionText } from '@/lib/ai-parser'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { text } = await request.json()

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 })
    }

    const subscriptions = await parseSubscriptionText(text)

    return NextResponse.json({ subscriptions })
  } catch (error: any) {
    console.error('Parse error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to parse text' },
      { status: 500 }
    )
  }
}
