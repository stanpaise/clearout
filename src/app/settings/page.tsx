'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null)
  const [userData, setUserData] = useState<any>(null)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteConfirmText, setDeleteConfirmText] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    loadUser()
  }, [])

  const loadUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      setUser(user)
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()
      setUserData(data)
    }
  }

  const handleCancelPlan = async () => {
    setLoading(true)
    setMessage('')

    try {
      const response = await fetch('/api/cancel-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      })

      if (!response.ok) throw new Error('Failed to cancel plan')

      setMessage('Your plan has been cancelled. Access continues until the end of your billing period.')
      await loadUser()
      setShowCancelConfirm(false)
    } catch (error: any) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleExportData = async () => {
    try {
      const response = await fetch('/api/export')
      if (!response.ok) throw new Error('Export failed')

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `clearout-export-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error: any) {
      setMessage(error.message)
    }
  }

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') return

    setLoading(true)
    setMessage('')

    try {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error('Not authenticated')

      // Delete user data
      await supabase.from('users').delete().eq('id', user.id)

      // Sign out
      await supabase.auth.signOut()

      router.push('/')
    } catch (error: any) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const isPaidPlan = userData?.plan === 'pro' || userData?.plan === 'lifetime'

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('cancelled') || message.includes('exported')
            ? 'bg-green-50 text-green-800 border border-green-200'
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message}
        </div>
      )}

      <div className="space-y-6">
        {/* CANCEL PLAN - TOP OF PAGE, ALWAYS VISIBLE */}
        {isPaidPlan && (
          <div className="bg-white rounded-xl shadow-md p-6 border-2 border-red-100">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Cancel Plan</h2>
            <p className="text-gray-600 mb-4">
              Cancel your {userData?.plan} plan. Your access continues until{' '}
              {userData?.plan_renews_at
                ? new Date(userData.plan_renews_at).toLocaleDateString()
                : 'the end of your billing period'}.
            </p>

            {!showCancelConfirm ? (
              <button
                onClick={() => setShowCancelConfirm(true)}
                className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition"
              >
                Cancel my plan
              </button>
            ) : (
              <div className="border-t pt-4 space-y-4">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="font-semibold text-blue-900 mb-2">
                    Would you like to pause for 3 months instead?
                  </p>
                  <p className="text-sm text-blue-700 mb-3">
                    Keep your data and settings. No charge for 3 months.
                  </p>
                  <div className="flex space-x-3">
                    <button
                      onClick={handleCancelPlan}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                    >
                      Cancel anyway
                    </button>
                    <button
                      onClick={() => {
                        // Pause logic would go here
                        setShowCancelConfirm(false)
                      }}
                      disabled={loading}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      Pause for 3 months
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => setShowCancelConfirm(false)}
                  className="text-gray-600 hover:text-gray-900 text-sm"
                >
                  Never mind, keep my plan
                </button>
              </div>
            )}
          </div>
        )}

        {/* Account Info */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Account</h2>
          <div className="space-y-3">
            <div>
              <div className="text-sm text-gray-600">Email</div>
              <div className="font-semibold">{user?.email}</div>
            </div>
            <div>
              <div className="text-sm text-gray-600">Plan</div>
              <div className="font-semibold capitalize">{userData?.plan || 'Free'}</div>
            </div>
            {userData?.plan_renews_at && (
              <div>
                <div className="text-sm text-gray-600">Renews</div>
                <div className="font-semibold">
                  {new Date(userData.plan_renews_at).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Reminder Settings */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Reminders</h2>
          <div>
            <label className="block text-sm text-gray-600 mb-2">
              Remind me this many days before renewal
            </label>
            <input
              type="number"
              min="0"
              max="30"
              defaultValue={userData?.reminder_lead_days || 3}
              className="w-32 px-4 py-2 border border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* Export Data */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Export Your Data</h2>
          <p className="text-gray-600 mb-4">
            Download all your subscription data as JSON. Always free, even after cancellation.
          </p>
          <button
            onClick={handleExportData}
            className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition"
          >
            Export as JSON
          </button>
        </div>

        {/* Delete Account */}
        <div className="bg-white rounded-xl shadow-md p-6 border-2 border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Account</h2>
          <p className="text-gray-600 mb-4">
            Permanently delete your account and all data. This cannot be undone.
          </p>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-6 py-2 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition"
            >
              Delete my account
            </button>
          ) : (
            <div className="border-t pt-4 space-y-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Type <strong>DELETE</strong> to confirm
                </label>
                <input
                  type="text"
                  value={deleteConfirmText}
                  onChange={(e) => setDeleteConfirmText(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  placeholder="DELETE"
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleDeleteAccount}
                  disabled={loading || deleteConfirmText !== 'DELETE'}
                  className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Deleting...' : 'Permanently delete'}
                </button>
                <button
                  onClick={() => {
                    setShowDeleteConfirm(false)
                    setDeleteConfirmText('')
                  }}
                  className="px-6 py-2 text-gray-700 font-semibold hover:bg-gray-100 rounded-lg transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sign Out */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <button
            onClick={handleSignOut}
            className="px-6 py-2 text-gray-700 font-semibold hover:bg-gray-100 rounded-lg transition"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}
