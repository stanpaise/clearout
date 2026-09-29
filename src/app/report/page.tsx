import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { calculateTotals, normalizeToMonthly, formatCurrency } from '@/lib/business-logic'

export default async function ReportPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: subscriptions = [] } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)

  const { monthlyTotals, annualTotals } = calculateTotals(subscriptions)

  const cancelledSubs = subscriptions.filter(s => s.status === 'cancelled')
  const cancelledSavingsMonthly = cancelledSubs.reduce((sum, sub) => {
    try {
      return sum + normalizeToMonthly(sub.cost, sub.billing_cycle, sub.custom_cycle_days)
    } catch {
      return sum
    }
  }, 0)

  const cancelledSavingsAnnual = cancelledSavingsMonthly * 12

  const activeSubs = subscriptions.filter(s => s.status === 'active' || s.status === 'trial')

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Your Savings Report</h1>

      {/* Shareable Card */}
      <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-12 text-white text-center mb-8 shadow-xl">
        <div className="text-lg mb-2">I found</div>
        <div className="text-5xl font-bold mb-2">
          {Object.entries(annualTotals).map(([currency, amount]) => (
            <div key={currency}>{formatCurrency(amount, currency)}/year</div>
          ))}
        </div>
        <div className="text-lg mb-6">in subscriptions</div>
        {cancelledSubs.length > 0 && (
          <div className="text-xl">
            Cancelled {cancelledSubs.length} of them
          </div>
        )}
        <div className="mt-8 text-sm opacity-80">ClearOut</div>
      </div>

      <div className="flex justify-center space-x-4 mb-12">
        <button
          onClick={() => {
            // Download card as image logic would go here
            alert('Download feature coming soon!')
          }}
          className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          Download Card
        </button>
        <button
          onClick={() => {
            const text = `I found ${Object.values(annualTotals)[0]}/year in subscriptions using ClearOut!`
            navigator.clipboard.writeText(text)
            alert('Copied to clipboard!')
          }}
          className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
        >
          Copy Share Text
        </button>
      </div>

      {/* Detailed Breakdown */}
      <div className="bg-white rounded-xl shadow-md p-8 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Breakdown</h2>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="bg-blue-50 p-6 rounded-xl">
              <div className="text-sm text-gray-600 mb-1">Active Subscriptions</div>
              <div className="text-3xl font-bold text-blue-600">{activeSubs.length}</div>
            </div>

            <div className="bg-green-50 p-6 rounded-xl">
              <div className="text-sm text-gray-600 mb-1">Cancelled Subscriptions</div>
              <div className="text-3xl font-bold text-green-600">{cancelledSubs.length}</div>
            </div>

            <div className="bg-purple-50 p-6 rounded-xl">
              <div className="text-sm text-gray-600 mb-1">Monthly Spending</div>
              {Object.entries(monthlyTotals).map(([currency, amount]) => (
                <div key={currency} className="text-3xl font-bold text-purple-600">
                  {formatCurrency(amount, currency)}
                </div>
              ))}
            </div>

            <div className="bg-orange-50 p-6 rounded-xl">
              <div className="text-sm text-gray-600 mb-1">Annual Spending</div>
              {Object.entries(annualTotals).map(([currency, amount]) => (
                <div key={currency} className="text-3xl font-bold text-orange-600">
                  {formatCurrency(amount, currency)}
                </div>
              ))}
            </div>
          </div>

          {cancelledSavingsAnnual > 0 && (
            <div className="bg-green-100 border-2 border-green-300 rounded-xl p-6 text-center">
              <div className="text-sm text-green-700 mb-2">You're saving</div>
              <div className="text-4xl font-bold text-green-700">
                {formatCurrency(cancelledSavingsAnnual, 'USD')}/year
              </div>
              <div className="text-sm text-green-700 mt-2">
                by cancelling {cancelledSubs.length} subscription{cancelledSubs.length !== 1 ? 's' : ''}
              </div>
            </div>
          )}
        </div>

        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">By Category</h3>
          <div className="space-y-2">
            {Array.from(new Set(activeSubs.map(s => s.category).filter(Boolean))).map(category => {
              const categorySubs = activeSubs.filter(s => s.category === category)
              const categoryTotal = categorySubs.reduce((sum, sub) => {
                try {
                  return sum + normalizeToMonthly(sub.cost, sub.billing_cycle, sub.custom_cycle_days)
                } catch {
                  return sum
                }
              }, 0)

              return (
                <div key={category} className="flex justify-between items-center py-2 border-b">
                  <div>
                    <span className="font-medium">{category}</span>
                    <span className="text-gray-600 text-sm ml-2">({categorySubs.length})</span>
                  </div>
                  <div className="font-semibold">{formatCurrency(categoryTotal, 'USD')}/mo</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
