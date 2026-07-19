'use client'

import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false)
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const handleGoogleLogin = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isLoading) {
      e.preventDefault()
      return
    }
    setIsLoading(true)
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Real Estate Auto Valuation
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            自動不動産査定システムへログイン
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {error && (
            <div className="rounded-md bg-red-50 border border-red-200 p-4">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="rounded-md bg-white p-6 shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Gmailで接続
            </h2>
            <p className="mb-4 text-sm text-gray-600">
              Google Gmailアカウントで接続して、物件情報を自動取得・査定できます。
            </p>
            <a
              href="/api/auth/google"
              onClick={handleGoogleLogin}
              aria-disabled={isLoading}
              className={`w-full flex items-center justify-center gap-3 rounded-md px-4 py-2.5 text-sm font-semibold text-white transition-colors ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed pointer-events-none'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              {isLoading ? 'ログイン中...' : 'Google Gmailで接続'}
            </a>
          </div>

          <div className="rounded-md bg-blue-50 p-4">
            <h3 className="text-sm font-semibold text-blue-900 mb-2">
              このアプリについて
            </h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Gmailから物件情報メールを自動取得</li>
              <li>• AIで物件情報を自動抽出</li>
              <li>• 3つの査定方式で価格を算出</li>
              <li>• 買付推奨価格を提示</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen flex-col items-center justify-center bg-gray-50">
          <div className="text-gray-600">読み込み中...</div>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
