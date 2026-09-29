import { Subscription, MonthlyTotals } from './types'

export function normalizeToMonthly(
  cost: number,
  billing_cycle: string,
  custom_cycle_days: number | null
): number {
  switch (billing_cycle) {
    case 'weekly':
      return (cost * 52) / 12
    case 'monthly':
      return cost
    case 'quarterly':
      return cost / 3
    case 'yearly':
      return cost / 12
    case 'custom':
      if (!custom_cycle_days || custom_cycle_days <= 0) {
        throw new Error('Custom cycle requires valid custom_cycle_days')
      }
      return (cost * (365.25 / custom_cycle_days)) / 12
    default:
      throw new Error(`Unknown billing cycle: ${billing_cycle}`)
  }
}

export function calculateTotals(subscriptions: Subscription[]): {
  monthlyTotals: MonthlyTotals
  annualTotals: MonthlyTotals
  supportedCurrencies: string[]
} {
  const monthlyTotals: MonthlyTotals = {}
  const annualTotals: MonthlyTotals = {}
  const supportedCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD']

  subscriptions
    .filter(sub => sub.status === 'active' || sub.status === 'trial')
    .forEach(sub => {
      if (sub.cost === 0) return

      const currency = sub.currency

      if (!supportedCurrencies.includes(currency)) {
        return
      }

      try {
        const monthly = normalizeToMonthly(
          sub.cost,
          sub.billing_cycle,
          sub.custom_cycle_days
        )

        if (!monthlyTotals[currency]) {
          monthlyTotals[currency] = 0
          annualTotals[currency] = 0
        }

        monthlyTotals[currency] += monthly
        annualTotals[currency] += monthly * 12
      } catch (error) {
        console.error(`Error calculating total for subscription ${sub.id}:`, error)
      }
    })

  Object.keys(monthlyTotals).forEach(currency => {
    monthlyTotals[currency] = Math.round(monthlyTotals[currency] * 100) / 100
    annualTotals[currency] = Math.round(annualTotals[currency] * 100) / 100
  })

  return { monthlyTotals, annualTotals, supportedCurrencies }
}

export function getNextRenewalDate(
  currentDate: Date,
  day: number,
  billing_cycle: string,
  custom_cycle_days?: number | null
): Date {
  const result = new Date(currentDate)

  switch (billing_cycle) {
    case 'weekly':
      result.setDate(result.getDate() + 7)
      break
    case 'monthly':
      result.setMonth(result.getMonth() + 1)
      result.setDate(day)
      if (result.getDate() !== day) {
        result.setDate(0)
      }
      break
    case 'quarterly':
      result.setMonth(result.getMonth() + 3)
      result.setDate(day)
      if (result.getDate() !== day) {
        result.setDate(0)
      }
      break
    case 'yearly':
      result.setFullYear(result.getFullYear() + 1)
      if (result.getMonth() === 1 && day === 29 && !isLeapYear(result.getFullYear())) {
        result.setDate(28)
      }
      break
    case 'custom':
      if (custom_cycle_days && custom_cycle_days > 0) {
        result.setDate(result.getDate() + custom_cycle_days)
      }
      break
  }

  return result
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

export function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  } catch (error) {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export function getCancellationScript(subscription: Subscription): string {
  const baseName = subscription.name
  const method = subscription.cancel_method || 'unknown'

  const scripts: Record<string, string> = {
    web: `Go to ${subscription.cancel_url || 'your account settings'} and look for "Cancel" or "Cancel subscription." Follow the prompts to complete cancellation.`,
    app: `Open the ${baseName} app, go to Settings → Subscription → Cancel. Confirm the cancellation.`,
    email: `Send an email to ${baseName} support requesting to cancel your subscription. Include your account email and request written confirmation of the cancellation.`,
    phone: `Call ${baseName} customer service and say: "I want to cancel my subscription effective immediately. Please confirm my cancellation and send me written confirmation via email."`,
    unknown: `Contact ${baseName} customer support and request to cancel your subscription. Request written confirmation of the cancellation.`,
  }

  return scripts[method] || scripts.unknown
}
