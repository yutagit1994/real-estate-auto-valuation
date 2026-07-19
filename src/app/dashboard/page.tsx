'use client'

import { useEffect, useState } from 'react'
import { Header } from '@/src/components/Header'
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

        // Try to get user info from a hypothetical endpoint or from cookies
        // For now, we'll just show a generic user email
        // This would be enhanced if we add a /api/user endpoint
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

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">物件一覧</h2>
          <p className="mt-2 text-gray-600">
            登録済みの不動産物件をご確認いただけます
          </p>
        </div>

        <PropertyList
          properties={properties}
          isLoading={isLoading}
          error={error}
        />
      </main>
    </div>
  )
}
