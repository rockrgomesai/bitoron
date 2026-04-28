import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold text-center mb-8">
          Welcome to Bitoron
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Production-grade MERN stack with Next.js and Express
        </p>
        
        <div className="flex gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            Login
          </Link>
          <Link
            href="/auth/register"
            className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
          >
            Register
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">🔐 Authentication</h2>
            <p className="text-gray-600 text-sm">
              JWT with refresh token rotation, httpOnly cookies, and secure session management
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">🛡️ Security</h2>
            <p className="text-gray-600 text-sm">
              Helmet, CORS allowlist, rate limiting, MongoDB sanitization, and Zod validation
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">⚡ Performance</h2>
            <p className="text-gray-600 text-sm">
              Compression, optimized indexes, connection pooling, and efficient queries
            </p>
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-2">📝 Best Practices</h2>
            <p className="text-gray-600 text-sm">
              TypeScript strict mode, centralized error handling, structured logging with Pino
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
