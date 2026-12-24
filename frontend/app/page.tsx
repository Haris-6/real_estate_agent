export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black flex flex-col items-center justify-center px-4">
      <main className="text-center max-w-2xl mx-auto">
        {/* Logo/Header */}
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-600 rounded-2xl mb-6 shadow-lg">
            <span className="text-5xl">🏘️</span>
          </div>
          <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-2">
            Ethad Town
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Real Estate Message Management System
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">📝</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Text Messages
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Send text messages directly to our team
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">🎤</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Voice Messages
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Record or upload audio messages
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">🖼️</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Image Documents
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Upload images for automatic text extraction
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow">
            <div className="text-3xl mb-3">🤖</div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              AI Processing
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Automatic routing and intelligent analysis
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <div className="mb-12">
          <a
            href="/inbox"
            className="inline-flex items-center justify-center px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-xl"
          >
            <span className="mr-2">💬</span>
            Start Sending Messages
          </a>
        </div>

        {/* Info Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-8 border border-gray-200 dark:border-gray-700 shadow-sm">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            How It Works
          </h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                1
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Send Your Message
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Choose text, voice, or image format
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                2
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  AI Processing
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Message is analyzed and routed automatically
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                3
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Team Review
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Department staff reviews and approves
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
                4
              </div>
              <div className="text-left">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Action Taken
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your request is processed by the team
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-600 dark:text-gray-400">
          <p>© 2026 Ethad Town Real Estate. All rights reserved.</p>
        </div>
      </main>
    </div>
  );
}
