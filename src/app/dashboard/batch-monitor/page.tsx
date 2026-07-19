'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/src/components/Header'

interface BatchStatus {
  today: string
  processedCount: number
  maxPerDay: number
  openaiTokensUsed: number
  openaiLimitPerDay: number
  percentageUsed: number
}

export default function BatchMonitorPage() {
  const [status, setStatus] = useState<BatchStatus | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        setIsLoading(true)
        const res = await fetch('/api/batch/status')
        if (!res.ok) throw new Error('Failed to fetch status')
        const data = await res.json()
        setStatus(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error fetching status')
      } finally {
        setIsLoading(false)
      }
    }

    fetchStatus()
    const interval = setInterval(fetchStatus, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleManualRun = async () => {
    try {
      setIsProcessing(true)
      const res = await fetch('/api/batch/process-properties', { method: 'POST' })
      if (!res.ok) throw new Error('Failed to run batch')
      const data = await res.json()
      setStatus((prev) => prev ? { ...prev, processedCount: prev.processedCount + data.processedCount } : prev)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error running batch')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">バッチ処理モニタリング</h2>
        </div>

        {isLoading ? (
          <div className="text-center text-gray-600">読み込み中...</div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">{error}</div>
        ) : status ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">本日の処理件数</h3>
                <p className="text-3xl font-bold text-gray-900">
                  {status.processedCount}/{status.maxPerDay}
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">OpenAI トークン使用</h3>
                <p className="text-3xl font-bold text-gray-900">
                  {Math.round(status.openaiTokensUsed / 1000)}K / {Math.round(status.openaiLimitPerDay / 1000)}K
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-sm font-medium text-gray-600 mb-2">使用率</h3>
                <div className="flex items-end gap-2">
                  <p className="text-3xl font-bold text-gray-900">{status.percentageUsed}%</p>
                  <div className="w-16 h-2 bg-gray-200 rounded-full">
                    <div
                      className={`h-full rounded-full ${status.percentageUsed > 80 ? 'bg-red-500' : 'bg-green-500'}`}
                      style={{ width: `${status.percentageUsed}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={handleManualRun}
              disabled={isProcessing}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 rounded-lg transition-colors"
            >
              {isProcessing ? '処理中...' : '手動実行'}
            </button>
          </div>
        ) : null}
      </main>
    </div>
  )
}
