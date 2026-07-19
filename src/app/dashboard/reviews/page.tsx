'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/src/components/Header'
import { DashboardNav } from '@/src/components/DashboardNav'
import type { IPropertyReview } from '@/src/types/review-workflow'
import type { ReviewStatus } from '@/src/types/review-workflow'

interface ReviewsResponse {
  success: boolean
  status?: ReviewStatus
  reviews: IPropertyReview[]
  counts: Record<string, number>
  total: number
}

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<IPropertyReview[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({
    pending_review: 0,
    needs_revision: 0,
    approved: 0,
    rejected: 0,
    sent: 0,
  })
  const [selectedStatus, setSelectedStatus] = useState<ReviewStatus>('pending_review')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | undefined>()

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setIsLoading(true)
        setError(undefined)
        const res = await fetch(`/api/reviews?status=${selectedStatus}&limit=50`)
        if (!res.ok) throw new Error('Failed to fetch reviews')
        const data: ReviewsResponse = await res.json()
        setReviews(data.reviews)
        setCounts(data.counts)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error fetching reviews')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReviews()
  }, [selectedStatus])

  const statusLabels: Record<ReviewStatus, string> = {
    pending_review: 'レビュー待ち',
    needs_revision: '要修正',
    approved: '送信準備OK',
    rejected: '却下',
    sent: '送信済み',
  }

  const statusColors: Record<ReviewStatus, string> = {
    pending_review: 'bg-yellow-100 text-yellow-800',
    needs_revision: 'bg-orange-100 text-orange-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    sent: 'bg-blue-100 text-blue-800',
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <DashboardNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">レビュー一覧</h2>
          <p className="mt-2 text-gray-600">物件査定結果のレビューと承認を行います</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-600">レビュー待ち</p>
            <p className="text-2xl font-bold text-yellow-600">{counts.pending_review || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-600">要修正</p>
            <p className="text-2xl font-bold text-orange-600">{counts.needs_revision || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-600">送信OK</p>
            <p className="text-2xl font-bold text-green-600">{counts.approved || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-600">却下</p>
            <p className="text-2xl font-bold text-red-600">{counts.rejected || 0}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <p className="text-sm font-medium text-gray-600">送信済み</p>
            <p className="text-2xl font-bold text-blue-600">{counts.sent || 0}</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-8">
          <div className="border-b border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900">ステータスフィルタ</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {(Object.entries(statusLabels) as [ReviewStatus, string][]).map(([status, label]) => (
                <button
                  key={status}
                  onClick={() => setSelectedStatus(status)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedStatus === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label} ({counts[status] || 0})
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-gray-600">読み込み中...</div>
          ) : error ? (
            <div className="p-12 text-center text-red-600">
              <p className="font-medium">エラーが発生しました</p>
              <p className="text-sm mt-1">{error}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="p-12 text-center text-gray-600">
              <p className="font-medium">レビューがありません</p>
              <p className="text-sm mt-1">{statusLabels[selectedStatus]}のレビューはまだありません</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">物件情報</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">送信元</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">受信日時</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">信頼度</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">査定価格</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">ステータス</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 uppercase">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {reviews.map((review) => {
                    const propertyName = review.extractedData?.propertyName?.value || 'N/A'
                    const location = review.extractedData?.location?.value || 'N/A'
                    const confidence = review.extractedData?.propertyName?.confidence || 0
                    const valuation = review.valuationData?.finalValuation || 'N/A'
                    const status = review.status as ReviewStatus

                    return (
                      <tr key={review._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-medium text-gray-900">{propertyName}</p>
                            <p className="text-sm text-gray-600">{location}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600 truncate max-w-xs">
                            {review.extractedData?.senderEmail?.value || 'N/A'}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">
                            {new Date(review.createdAt).toLocaleDateString('ja-JP')}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-gray-600">{Math.round(confidence * 100)}%</p>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-gray-900">
                            {typeof valuation === 'number' ? `¥${valuation.toLocaleString('ja-JP')}` : valuation}
                          </p>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[status]}`}>
                            {statusLabels[status]}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Link
                            href={`/dashboard/reviews/${review._id}`}
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                          >
                            詳細
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
