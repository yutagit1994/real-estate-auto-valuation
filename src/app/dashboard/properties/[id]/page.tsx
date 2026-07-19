'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/src/components/Header'
import { PropertyDetail } from '@/src/components/PropertyDetail'
import { ValuationResultCard } from '@/src/components/ValuationResultCard'
import { InvestmentDecisionBadge } from '@/src/components/InvestmentDecisionBadge'
import { formatJPY } from '@/src/lib/format'
import type { IProperty, IValuation } from '@/src/types/mongodb-models'

interface PageProps {
  params: {
    id: string
  }
}

export default function PropertyDetailPage({ params }: PageProps) {
  const [property, setProperty] = useState<IProperty | null>(null)
  const [valuation, setValuation] = useState<IValuation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | undefined>()

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true)
        setError(undefined)

        // Fetch property detail
        const propertyRes = await fetch(`/api/properties/${params.id}`)
        if (propertyRes.status === 404) {
          throw new Error('物件が見つかりません')
        }
        if (!propertyRes.ok) {
          throw new Error(`物件取得エラー: ${propertyRes.status}`)
        }
        const propertyData = await propertyRes.json()
        setProperty(propertyData.property)

        // Fetch valuation for this property
        const valuationRes = await fetch(`/api/valuations/${params.id}`)
        if (valuationRes.ok) {
          const valuationData = await valuationRes.json()
          setValuation(valuationData.valuation || null)
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'エラーが発生しました'
        setError(message)
        console.error('Property detail error:', err)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [params.id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-4">
            <div className="h-12 bg-gray-300 rounded w-3/4 animate-pulse"></div>
            <div className="space-y-2">
              <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-6 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </main>
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
          >
            <span>←</span> 戻る
          </Link>
          <div className="rounded-lg border border-red-200 bg-red-50 p-6">
            <p className="text-red-900 font-medium">エラーが発生しました</p>
            <p className="text-red-700 text-sm mt-1">{error}</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <span>←</span> 物件一覧に戻る
        </Link>

        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">
                {property.address || '住所未取得'}
              </h1>
              <p className="mt-2 text-gray-600">
                {property.propertyType || '物件種別未定'} • 登録日:{' '}
                {new Date(property.createdAt).toLocaleDateString('ja-JP')}
              </p>
            </div>
            {property.price && (
              <div className="text-right">
                <p className="text-gray-600 text-sm">提示価格</p>
                <p className="text-3xl font-bold text-blue-600">
                  {formatJPY(property.price)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Valuation Summary */}
        {valuation ? (
          <div className="mb-8 rounded-lg border border-blue-200 bg-blue-50 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-blue-900 mb-2">
                  💰 総合査定価格
                </h2>
                {valuation.aggregatedValue ? (
                  <p className="text-4xl font-bold text-blue-600">
                    {formatJPY(valuation.aggregatedValue)}
                  </p>
                ) : (
                  <p className="text-lg text-blue-700">査定データなし</p>
                )}
              </div>
              {valuation.investmentDecision && (
                <div className="flex flex-col items-start sm:items-end gap-3">
                  <p className="text-sm text-blue-900 font-medium">投資判断:</p>
                  <InvestmentDecisionBadge
                    decision={valuation.investmentDecision}
                    size="lg"
                  />
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Property Details */}
          <div className="lg:col-span-2">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">
                物件情報
              </h2>
              <PropertyDetail property={property} />
            </div>
          </div>

          {/* Right Column - Valuation Results */}
          <div className="lg:col-span-1">
            {valuation ? (
              <div className="sticky top-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  査定結果
                </h2>
                <div className="space-y-4">
                  <div className="rounded-lg border border-green-200 bg-green-50 p-4">
                    <h3 className="text-sm font-semibold text-green-900 mb-2">
                      ✅ 推奨買付価格
                    </h3>
                    <p className="text-2xl font-bold text-green-700">
                      {valuation.recommendedOfferPrice
                        ? formatJPY(valuation.recommendedOfferPrice)
                        : 'データ不足'}
                    </p>
                    <p className="text-xs text-green-700 mt-2">
                      この価格での交渉を推奨
                    </p>
                  </div>

                  <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
                    <h3 className="text-sm font-semibold text-orange-900 mb-2">
                      📈 買付上限価格
                    </h3>
                    <p className="text-2xl font-bold text-orange-700">
                      {valuation.maximumOfferPrice
                        ? formatJPY(valuation.maximumOfferPrice)
                        : 'データ不足'}
                    </p>
                    <p className="text-xs text-orange-700 mt-2">
                      これ以上は非推奨
                    </p>
                  </div>

                  <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">
                      📊 査定方式別
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">収益還元法:</span>
                        <span className="font-bold text-gray-900">
                          {valuation.incomeApproach.value
                            ? formatJPY(valuation.incomeApproach.value)
                            : 'データ不足'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">取引事例比較法:</span>
                        <span className="font-bold text-gray-900">
                          {valuation.comparableApproach.value
                            ? formatJPY(valuation.comparableApproach.value)
                            : 'データ不足'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">原価法:</span>
                        <span className="font-bold text-gray-900">
                          {valuation.costApproach.value
                            ? formatJPY(valuation.costApproach.value)
                            : 'データ不足'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
                <p className="text-gray-600 font-medium">📋 査定未実施</p>
                <p className="text-gray-500 text-sm mt-2">
                  この物件はまだ査定されていません
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Full Width Valuation Details */}
        {valuation && (
          <div className="mt-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              詳細査定情報
            </h2>
            <ValuationResultCard valuation={valuation} />
          </div>
        )}
      </main>
    </div>
  )
}
