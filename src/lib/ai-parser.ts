import OpenAI from 'openai'
import { ParsedSubscription } from './types'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const PARSER_SYSTEM_PROMPT = `You are a subscription parser. Extract subscription information from user-provided text (bank statements, emails, lists).

Output ONLY a valid JSON array with this exact structure:
[{
  "name": "subscription name",
  "cost": number or null,
  "currency": "USD",
  "billing_cycle": "weekly" | "monthly" | "quarterly" | "yearly" | "custom",
  "next_renewal_date": "YYYY-MM-DD" or null,
  "confidence": 0.0 to 1.0,
  "notes": "any uncertainty or context"
}]

Rules:
- NEVER invent cost or date values
- If cost is unknown, use null
- If date is unknown, use null
- If ambiguous, set confidence < 0.6
- Always return an array (can be empty)
- No prose, ONLY JSON
- Common subscription names: Netflix, Spotify, Amazon Prime, etc.
- Look for recurring patterns like "monthly", "annual", "$X.XX"
`

export async function parseSubscriptionText(text: string): Promise<ParsedSubscription[]> {
  if (!text || text.trim().length === 0) {
    return []
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: PARSER_SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
      temperature: 0.1,
      response_format: { type: 'json_object' },
    })

    const content = completion.choices[0]?.message?.content
    if (!content) {
      return []
    }

    let parsed: any
    try {
      parsed = JSON.parse(content)
    } catch (e) {
      console.error('Failed to parse AI response as JSON:', content)
      return []
    }

    const subscriptions = Array.isArray(parsed) ? parsed : parsed.subscriptions || []

    return subscriptions.map((sub: any) => ({
      name: sub.name || 'Unknown',
      cost: typeof sub.cost === 'number' ? sub.cost : null,
      currency: sub.currency || 'USD',
      billing_cycle: ['weekly', 'monthly', 'quarterly', 'yearly', 'custom'].includes(sub.billing_cycle)
        ? sub.billing_cycle
        : 'monthly',
      next_renewal_date: sub.next_renewal_date || null,
      confidence: typeof sub.confidence === 'number' ? sub.confidence : 0.5,
      notes: sub.notes || '',
    }))
  } catch (error) {
    console.error('Error parsing subscription text:', error)
    throw new Error('Failed to parse subscription text. Please try manual entry.')
  }
}
