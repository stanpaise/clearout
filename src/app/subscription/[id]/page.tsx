import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { formatCurrency, getCancellationScript } from '@/lib/business-logic'
import Link from 'next/link'
import { format } from 'date-fns'

export default async function SubscriptionDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth')

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!subscription) notFound()

  const cancellationScript = getCancellationScript(subscription)

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <Link href="/dashboard" className="text-blue-600 hover:text-blue-800">
          ← Back to Dashboard
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{subscription.name}</h1>
            {subscription.status === 'trial' && (
              <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded">
                Trial
              </span>
            )}
            {subscription.status === 'cancelled' && (
              <span className="inline-block mt-2 px-3 py-1 bg-gray-100 text-gray-800 text-sm font-semibold rounded">
                Cancelled
              </span>
            )}
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600">
              {formatCurrency(subscription.cost, subscription.currency)}
            </div>
            <div className="text-gray-600 capitalize">{subscription.billing_cycle}</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div>
            <div className="text-sm text-gray-600 mb-1">Next Renewal</div>
            <div className="font-semibold">
              {subscription.next_renewal_date
                ? format(new Date(subscription.next_renewal_date), 'MMMM dd, yyyy')
                : 'Not set'}
            </div>
          </div>

          {subscription.category && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Category</div>
              <div className="font-semibold">{subscription.category}</div>
            </div>
          )}

          {subscription.custom_cycle_days && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Custom Cycle</div>
              <div className="font-semibold">{subscription.custom_cycle_days} days</div>
            </div>
          )}

          {subscription.cancelled_at && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Cancelled On</div>
              <div className="font-semibold">
                {format(new Date(subscription.cancelled_at), 'MMMM dd, yyyy')}
              </div>
            </div>
          )}
        </div>

        {subscription.status === 'active' && (
          <div className="space-y-4">
            <div className="border-t pt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Cancel This Subscription</h2>

              {subscription.cancel_url && (
                <div className="mb-4">
                  <a
                    href={subscription.cancel_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
                  >
                    Open cancel page →
                  </a>
                </div>
              )}

              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <div className="text-sm text-gray-600 mb-2">Cancellation script:</div>
                <div className="text-gray-900">{cancellationScript}</div>
              </div>

              <button
                onClick={() => {
                  navigator.clipboard.writeText(cancellationScript)
                  alert('Copied to clipboard!')
                }}
                className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition mr-3"
              >
                Copy cancellation script
              </button>

              <form action="/api/mark-cancelled" method="POST" className="inline">
                <input type="hidden" name="subscription_id" value={subscription.id} />
                <button
                  type="submit"
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                >
                  Mark as cancelled
                </button>
              </form>
            </div>
          </div>
        )}

        {subscription.cancel_notes && (
          <div className="mt-6 border-t pt-6">
            <div className="text-sm text-gray-600 mb-1">Cancellation Notes</div>
            <div className="text-gray-900">{subscription.cancel_notes}</div>
          </div>
        )}
      </div>
    </div>
  )
}
