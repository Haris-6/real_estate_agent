import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-blue-800 flex flex-col items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-white mb-4">Ethad Town</h1>
        <p className="text-xl text-blue-100 mb-8">Real Estate Message Inbox MVP</p>
        <p className="text-lg text-blue-50 mb-12">
          AI-powered message routing system for real estate management
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Link href="/login" className="bg-white hover:bg-blue-50 text-blue-600 font-bold py-3 px-6 rounded-lg transition">
            🔐 Login
          </Link>
          <Link href="/inbox" className="bg-white hover:bg-blue-50 text-blue-600 font-bold py-3 px-6 rounded-lg transition">
            ✉️ Send Message
          </Link>
          <Link href="/admin/dashboard" className="bg-white hover:bg-blue-50 text-blue-600 font-bold py-3 px-6 rounded-lg transition">
            📊 Dashboard
          </Link>
        </div>

        <div className="bg-white bg-opacity-10 backdrop-blur-md rounded-lg p-8 text-left text-white">
          <h2 className="text-2xl font-bold mb-4">Features</h2>
          <ul className="space-y-2">
            <li>✅ Text message submission</li>
            <li>✅ Voice message transcription</li>
            <li>✅ Image text extraction</li>
            <li>✅ AI-powered department routing</li>
            <li>✅ Staff approval dashboard</li>
            <li>✅ Secure authentication</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
