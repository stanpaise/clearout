'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function AddSubscriptionPage() {
  const [activeTab, setActiveTab] = useState<'manual' | 'paste' | 'csv'>('manual')
  const router = useRouter()
  const supabase = createClient()

  const [formData, setFormData] = useState({
    name: '',
    cost: '',
    currency: 'USD',
    billing_cycle: 'monthly',
    custom_cycle_days: '',
    next_renewal_date: '',
    category: '',
    cancel_url: '',
    cancel_method: 'web',
    status: 'active',
  })

  const [pasteText, setPasteText] = useState('')
  const [parsedResults, setParsedResults] = useState<any[]>([])
  const [parsing, setParsing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const { error: insertError } = await supabase.from('subscriptions').insert({
        user_id: user.id,
        name: formData.name,
        cost: parseFloat(formData.cost),
        currency: formData.currency,
        billing_cycle: formData.billing_cycle as any,
        custom_cycle_days: formData.custom_cycle_days ? parseInt(formData.custom_cycle_days) : null,
        next_renewal_date: formData.next_renewal_date || null,
        category: formData.category || null,
        cancel_url: formData.cancel_url || null,
        cancel_method: formData.cancel_method as any,
        status: formData.status as any,
        source: 'manual',
      })

      if (insertError) throw insertError

      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleParse = async () => {
    if (!pasteText.trim()) return

    setParsing(true)
    setError('')

    try {
      const response = await fetch('/api/parse-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: pasteText }),
      })

      if (!response.ok) throw new Error('Failed to parse')

      const data = await response.json()
      setParsedResults(data.subscriptions || [])
    } catch (err: any) {
      setError(err.message)
    } finally {
      setParsing(false)
    }
  }

  const handleSaveParsed = async () => {
    setLoading(true)
    setError('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      const toInsert = parsedResults.map(sub => ({
        user_id: user.id,
        name: sub.name,
        cost: sub.cost || 0,
        currency: sub.currency || 'USD',
        billing_cycle: sub.billing_cycle,
        next_renewal_date: sub.next_renewal_date || null,
        status: 'active',
        source: 'paste',
        ai_confidence: sub.confidence,
      }))

      const { error: insertError } = await supabase.from('subscriptions').insert(toInsert)

      if (insertError) throw insertError

      router.push('/dashboard')
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Add Subscriptions</h1>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 px-6 py-4 font-semibold transition ${
              activeTab === 'manual'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Manual Entry
          </button>
          <button
            onClick={() => setActiveTab('paste')}
            className={`flex-1 px-6 py-4 font-semibold transition ${
              activeTab === 'paste'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Paste Text
          </button>
          <button
            onClick={() => setActiveTab('csv')}
            className={`flex-1 px-6 py-4 font-semibold transition ${
              activeTab === 'csv'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            CSV Import
          </button>
        </div>

        <div className="p-8">
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subscription Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Netflix, Spotify, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cost *
                  </label>
                  <div className="flex space-x-2">
                    <select
                      value={formData.currency}
                      onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="USD">USD</option>
                      <option value="EUR">EUR</option>
                      <option value="GBP">GBP</option>
                      <option value="CAD">CAD</option>
                      <option value="AUD">AUD</option>
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={formData.cost}
                      onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      placeholder="9.99"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Billing Cycle *
                  </label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => setFormData({ ...formData, billing_cycle: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="quarterly">Quarterly</option>
                    <option value="yearly">Yearly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                {formData.billing_cycle === 'custom' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Custom Cycle (days) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required={formData.billing_cycle === 'custom'}
                      value={formData.custom_cycle_days}
                      onChange={(e) => setFormData({ ...formData, custom_cycle_days: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                      placeholder="30"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Next Renewal Date
                  </label>
                  <input
                    type="date"
                    value={formData.next_renewal_date}
                    onChange={(e) => setFormData({ ...formData, next_renewal_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="Entertainment, Software, etc."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cancel URL
                  </label>
                  <input
                    type="url"
                    value={formData.cancel_url}
                    onChange={(e) => setFormData({ ...formData, cancel_url: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cancel Method
                  </label>
                  <select
                    value={formData.cancel_method}
                    onChange={(e) => setFormData({ ...formData, cancel_method: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <option value="web">Web</option>
                    <option value="app">App</option>
                    <option value="email">Email</option>
                    <option value="phone">Phone</option>
                    <option value="unknown">Unknown</option>
                  </select>
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

              <div className="flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="px-6 py-2 text-gray-700 font-semibold hover:bg-gray-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Subscription'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'paste' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Paste your bank statement, email, or list
                </label>
                <textarea
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  rows={10}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Paste your subscription details here..."
                />
              </div>

              <button
                onClick={handleParse}
                disabled={parsing || !pasteText.trim()}
                className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
              >
                {parsing ? 'Parsing...' : 'Parse Subscriptions'}
              </button>

              {parsedResults.length > 0 && (
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Review and confirm</h3>
                  <div className="space-y-3 mb-6">
                    {parsedResults.map((sub, idx) => (
                      <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex justify-between">
                          <div>
                            <div className="font-semibold">{sub.name}</div>
                            <div className="text-sm text-gray-600">
                              {sub.cost ? `${sub.currency} ${sub.cost}` : 'Cost unknown'} · {sub.billing_cycle}
                            </div>
                            {sub.confidence < 0.6 && (
                              <div className="text-xs text-yellow-600 mt-1">
                                Low confidence - please verify
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleSaveParsed}
                    disabled={loading}
                    className="w-full px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : `Save ${parsedResults.length} subscriptions`}
                  </button>
                </div>
              )}

              {error && (
                <div className="p-4 bg-red-50 text-red-800 border border-red-200 rounded-lg">
                  {error}
                </div>
              )}

              <div className="text-sm text-gray-600 text-center mt-4">
                This data stays in your account. We never sell it.
              </div>
            </div>
          )}

          {activeTab === 'csv' && (
            <div className="text-center py-12">
              <div className="text-4xl mb-4">📁</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">CSV Import</h3>
              <p className="text-gray-600 mb-6">
                Upload a CSV file with columns: name, cost, currency, billing_cycle
              </p>
              <p className="text-sm text-gray-500">Coming soon...</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 text-sm text-gray-600 text-center">
        This data stays in your account. We never sell it.
      </div>
    </div>
  )
}
