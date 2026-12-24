import MessageInput from '../components/MessageInput';

export default function InboxPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-black py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💬</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
                Ethad Town Inbox
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Send messages to our real estate team
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-2">
            <MessageInput />
          </div>

          {/* Info Section */}
          <div className="space-y-6">
            {/* Features */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                📋 Features
              </h3>
              <ul className="space-y-3">
                <li className="flex gap-2">
                  <span className="text-blue-600 dark:text-blue-400">✓</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Send text messages
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 dark:text-blue-400">✓</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Upload voice messages
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 dark:text-blue-400">✓</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Upload images for OCR
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-blue-600 dark:text-blue-400">✓</span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    Real-time processing
                  </span>
                </li>
              </ul>
            </div>

            {/* Supported Formats */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                📁 Supported Formats
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">
                    Voice
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    MP3, WAV, M4A, OGG, WebM, FLAC (Max 25MB)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">
                    Image
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    JPG, PNG, GIF, WebP, PDF (Max 20MB)
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">
                    Text
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Up to 5000 characters
                  </p>
                </div>
              </div>
            </div>

            {/* Help */}
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-300 mb-3">
                ℹ️ Help
              </h3>
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                Our AI system will automatically:
              </p>
              <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                <li>• Transcribe voice messages</li>
                <li>• Extract text from images</li>
                <li>• Route to correct department</li>
                <li>• Generate message ID</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
