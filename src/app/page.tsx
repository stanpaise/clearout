import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="text-2xl font-bold text-blue-600">ClearOut</div>
        <Link
          href="/auth"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Get Started
        </Link>
      </nav>

      <main className="container mx-auto px-4 py-20">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            See every subscription you're paying for. Cancel any of them in two taps.
          </h1>
          
          <p className="text-xl text-gray-600 mb-12">
            We never connect to your bank. You stay in control of your data.
          </p>

          <div className="bg-white rounded-2xl shadow-xl p-8 mb-16 border-2 border-blue-100">
            <div className="text-sm text-gray-500 mb-2">Sample Savings</div>
            <div className="text-4xl font-bold text-blue-600 mb-2">$847.88/year</div>
            <div className="text-gray-600">Found in subscriptions you forgot about</div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-20">
            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-3xl mb-4">🔒</div>
              <h3 className="text-lg font-semibold mb-2">Never see your bank</h3>
              <p className="text-gray-600 text-sm">
                You enter your own data. No Plaid, no screen-scraping, no passwords.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-3xl mb-4">✅</div>
              <h3 className="text-lg font-semibold mb-2">Cancel in 2 taps</h3>
              <p className="text-gray-600 text-sm">
                Direct links to cancel pages. No maze, no retention calls.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md">
              <div className="text-3xl mb-4">📊</div>
              <h3 className="text-lg font-semibold mb-2">Your data, forever</h3>
              <p className="text-gray-600 text-sm">
                Export anytime. We never sell it. Delete your account in one click.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-12 mb-12">
            <h2 className="text-3xl font-bold mb-10">Simple, honest pricing</h2>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="bg-white p-8 rounded-xl shadow-md border-2 border-transparent hover:border-blue-200 transition">
                <h3 className="text-xl font-bold mb-2">Free</h3>
                <div className="text-3xl font-bold mb-4">$0</div>
                <div className="text-gray-600 mb-6">Up to 5 subscriptions</div>
                <ul className="text-left text-sm text-gray-600 space-y-2">
                  <li>✓ Manual entry</li>
                  <li>✓ Renewal reminders</li>
                  <li>✓ Data export</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-lg border-2 border-blue-500 relative">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Popular
                </div>
                <h3 className="text-xl font-bold mb-2">Pro</h3>
                <div className="text-3xl font-bold mb-1">$3.00/mo</div>
                <div className="text-sm text-gray-500 mb-4">$36.00/year</div>
                <div className="text-gray-600 mb-6">Unlimited subscriptions</div>
                <ul className="text-left text-sm text-gray-600 space-y-2">
                  <li>✓ Everything in Free</li>
                  <li>✓ AI paste parser</li>
                  <li>✓ CSV import</li>
                  <li>✓ Savings reports</li>
                </ul>
              </div>

              <div className="bg-white p-8 rounded-xl shadow-md border-2 border-transparent hover:border-blue-200 transition">
                <h3 className="text-xl font-bold mb-2">Lifetime</h3>
                <div className="text-3xl font-bold mb-1">$29</div>
                <div className="text-sm text-gray-500 mb-4">one-time payment</div>
                <div className="text-gray-600 mb-6">Pay once, own forever</div>
                <ul className="text-left text-sm text-gray-600 space-y-2">
                  <li>✓ Everything in Pro</li>
                  <li>✓ Never pay again</li>
                  <li>✓ Priority support</li>
                  <li>✓ Future features included</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 mb-12">
            <h3 className="text-xl font-bold mb-4">Our Privacy Promise</h3>
            <div className="text-left max-w-2xl mx-auto space-y-2 text-gray-700">
              <p>✓ We never sell or share your data. Ever.</p>
              <p>✓ We never connect to your bank or store credentials.</p>
              <p>✓ Cancel your plan in one click from Settings. No surveys, no retention maze.</p>
              <p>✓ Export your data anytime, even after cancellation.</p>
              <p>✓ Delete your account and we actually delete it. No 90-day holds.</p>
            </div>
          </div>

          <Link
            href="/auth"
            className="inline-block px-8 py-4 bg-blue-600 text-white text-lg font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg"
          >
            Start tracking free
          </Link>
        </div>
      </main>

      <footer className="container mx-auto px-4 py-12 text-center text-gray-600 text-sm">
        <p>© 2026 ClearOut. Built with trust, not dark patterns.</p>
      </footer>
    </div>
  )
}
