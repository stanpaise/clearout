import { createClient } from '@/lib/supabase/server'
import { calculateTotals, formatCurrency } from '@/lib/business-logic'
import Link from 'next/link'
import { format, isBefore, addDays } from 'date-fns'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: subscriptions = [] } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', user.id)
    .order('next_renewal_date', { ascending: true })

  const { monthlyTotals, annualTotals } = calculateTotals(subscriptions)
  
  const activeSubscriptions = subscriptions.filter(s => 
    s.status === 'active' || s.status === 'trial'
  )

  const now = new Date()
  const thirtyDaysFromNow = addDays(now, 30)
  
  const upcomingRenewals = activeSubscriptions.filter(s => {
    if (!s.next_renewal_date) return false
    const renewalDate = new Date(s.next_renewal_date)
    return isBefore(renewalDate, thirtyDaysFromNow)
  })

  const cancelledSubscriptions = subscriptions.filter(s => s.status === 'cancelled')

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Your Subscriptions</h1>
        <Link
          href="/dashboard/add"
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
        >
          + Add Subscription
        </Link>
      </div>

      {subscriptions.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">No subscriptions yet</h2>
          <p className="text-gray-600 mb-6">Start tracking your recurring expenses</p>
          <Link
            href="/dashboard/add"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Add your first subscription
          </Link>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6 border-2 border-blue-100">
              <div className="text-sm text-gray-600 mb-2">Monthly Total</div>
              {Object.entries(monthlyTotals).map(([currency, amount]) => (
                <div key={currency} className="text-3xl font-bold text-blue-600">
                  {formatCurrency(amount, currency)}
                </div>
              ))}
              {Object.keys(monthlyTotals).length === 0 && (
                <div className="text-3xl font-bold text-gray-400">$0.00</div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-md p-6 border-2 border-purple-100">
              <div className="text-sm text-gray-600 mb-2">Annual Total</div>
              {Object.entries(annualTotals).map(([currency, amount]) => (
                <div key={currency} className="text-3xl font-bold text-purple-600">
                  {formatCurrency(amount, currency)}
                </div>
              ))}
              {Object.keys(annualTotals).length === 0 && (
                <div className="text-3xl font-bold text-gray-400">$0.00</div>
              )}
            </div>
          </div>

          {upcomingRenewals.length > 0 && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Upcoming in the next 30 days
              </h2>
              <div className="space-y-3">
                {upcomingRenewals.map((sub) => (
                  <div key={sub.id} className="flex items-center justify-between bg-white p-4 rounded-lg">
                    <div>
                      <div className="font-semibold text-gray-900">{sub.name}</div>
                      <div className="text-sm text-gray-600">
                        Renews {sub.next_renewal_date ? format(new Date(sub.next_renewal_date), 'MMM dd, yyyy') : 'Unknown'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {formatCurrency(sub.cost, sub.currency)}
                      </div>
                      {sub.cancel_url && (
                        <a
                          href={sub.cancel_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          Cancel →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">All Active Subscriptions</h2>
            <div className="space-y-3">
              {activeSubscriptions.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/subscription/${sub.id}`}
                  className="block p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-sm transition"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900">{sub.name}</div>
                      <div className="text-sm text-gray-600 space-x-4">
                        <span className="capitalize">{sub.billing_cycle}</span>
                        {sub.category && <span>· {sub.category}</span>}
                        {sub.status === 'trial' && (
                          <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                            Trial
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">
                        {formatCurrency(sub.cost, sub.currency)}
                      </div>
                      {sub.next_renewal_date && (
                        <div className="text-sm text-gray-600">
                          {format(new Date(sub.next_renewal_date), 'MMM dd')}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {cancelledSubscriptions.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Cancelled — Saving you money
              </h2>
              <div className="space-y-3">
                {cancelledSubscriptions.map((sub) => (
                  <div key={sub.id} className="p-4 border border-gray-200 rounded-lg opacity-60">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-semibold text-gray-900">{sub.name}</div>
                        <div className="text-sm text-gray-600">
                          Cancelled {sub.cancelled_at ? format(new Date(sub.cancelled_at), 'MMM dd, yyyy') : 'recently'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold text-green-600">
                          Saving {formatCurrency(sub.cost, sub.currency)}/{sub.billing_cycle === 'yearly' ? 'yr' : 'mo'}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
