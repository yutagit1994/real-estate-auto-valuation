'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/src/components/Header'
import { DashboardNav } from '@/src/components/DashboardNav'
import { PropertyList } from '@/src/components/PropertyList'
import type { IProperty } from '@/src/types/mongodb-models'

export default function DashboardPage() {
  const [properties, setProperties] = useState<IProperty[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [userEmail, setUserEmail] = useState<string>()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(undefined)

        // Fetch properties
        const propertiesRes = await fetch('/api/properties?limit=100')
        if (!propertiesRes.ok) {
          throw new Error(`プロパティ取得エラー: ${propertiesRes.status}`)
        }
        const propertiesData = await propertiesRes.json()
        setProperties(propertiesData.properties || [])

        setUserEmail('ユーザー')
      } catch (err) {
        const message = err instanceof Error ? err.message : 'エラーが発生しました'
        setError(message)
        console.error('Dashboard error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Header userEmail={userEmail} />
      <DashboardNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">物件一覧</h2>
          <p className="mt-2 text-gray-600">
            登録済みの不動産物件をご確認いただけます
          </p>
        </div>

        {properties.length === 0 && !isLoading && !error && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-600 mb-6">物件がまだ登録されていません</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/dashboard/batch-monitor"
                className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                バッチ処理状況を確認
              </Link>
              <Link
                href="/dashboard/reviews"
                className="inline-flex items-center px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg transition-colors"
              >
                レビュー一覧を確認
              </Link>
            </div>
          </div>
        )}

        {!error && (
          <PropertyList
            properties={properties}
            isLoading={isLoading}
            error={error}
          />
        )}
      </main>
    </div>
  )
}
