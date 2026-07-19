'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/src/components/Header'
import { DashboardNav } from '@/src/components/DashboardNav'
import type { IPropertyReview, ReviewStatus } from '@/src/types/review-workflow'

interface ReviewDetailProps {
  params: { id: string }
}

const VALID_STATUS_TRANSITIONS: Record<ReviewStatus, ReviewStatus[]> = {
  pending_review: ['needs_revision', 'approved', 'rejected'],
  needs_revision: ['pending_review', 'approved', 'rejected'],
  approved: ['sent', 'rejected'],
  rejected: [],
  sent: [],
}

const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending_review: 'レビュー待ち',
  needs_revision: '要修正',
  approved: '送信準備OK',
  rejected: '却下',
  sent: '送信済み',
}

const STATUS_COLORS: Record<ReviewStatus, string> = {
  pending_review: 'bg-yellow-100 text-yellow-800',
  needs_revision: 'bg-orange-100 text-orange-800',
  approved: 'bg-green-100 text-green-800',
  rejected: 'bg-red-100 text-red-800',
  sent: 'bg-blue-100 text-blue-800',
}

export default function ReviewDetailPage({ params }: ReviewDetailProps) {
  const router = useRouter()
  const [review, setReview] = useState<IPropertyReview | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | undefined>()
  const [isUpdating, setIsUpdating] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<ReviewStatus | null>(null)

  useEffect(() => {
    const fetchReview = async () => {
      try {
        setIsLoading(true)
        setError(undefined)
        const res = await fetch(`/api/reviews/${params.id}`)
        if (res.status === 404) {
          setError('レビューが見つかりません')
          return
        }
        if (res.status === 403) {
          setError('このレビューにアクセスする権限がありません')
          return
        }
        if (!res.ok) throw new Error('Failed to fetch review')
        const data = await res.json()
        setReview(data.review)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error fetching review')
      } finally {
        setIsLoading(false)
      }
    }

    fetchReview()
  }, [params.id])

  const handleStatusChange = async (newStatus: ReviewStatus) => {
    if (!review) return

    const currentStatus = review.status as ReviewStatus
    const validTransitions = VALID_STATUS_TRANSITIONS[currentStatus] || []

    if (!validTransitions.includes(newStatus)) {
      setError(`${STATUS_LABELS[currentStatus]}から${STATUS_LABELS[newStatus]}には変更できません`)
      return
    }

    setPendingStatus(newStatus)
    setShowConfirmDialog(true)
  }

  const confirmStatusChange = async () => {
    if (!review || !pendingStatus) return

    try {
      setIsUpdating(true)
      setError(undefined)

      const reason = pendingStatus === 'rejected' ? rejectionReason : undefined

      const res = await fetch('/api/reviews', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: review._id,
          status: pendingStatus,
          reason,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.message || 'Failed to update review')
      }

      const data = await res.json()
      setReview(data.review)
      setShowConfirmDialog(false)
      setPendingStatus(null)
      setRejectionReason('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error updating review')
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <DashboardNav />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">読み込み中...</div>
        </main>
      </div>
    )
  }

  if (error || !review) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <DashboardNav />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 mb-6">
            <p className="font-medium">{error || 'レビューが見つかりません'}</p>
          </div>
          <Link href="/dashboard/reviews" className="text-blue-600 hover:text-blue-800 font-medium">
            ← レビュー一覧に戻る
          </Link>
        </main>
      </div>
    )
  }

  const currentStatus = review.status as ReviewStatus
  const validNextStatuses = VALID_STATUS_TRANSITIONS[currentStatus] || []

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <DashboardNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href="/dashboard/reviews" className="text-blue-600 hover:text-blue-800 font-medium text-sm mb-4 inline-block">
            ← レビュー一覧に戻る
          </Link>
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-900">レビュー詳細</h2>
            <span className={`px-4 py-2 rounded-lg text-sm font-medium ${STATUS_COLORS[currentStatus]}`}>
              {STATUS_LABELS[currentStatus]}
            </span>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800 mb-6">
            <p className="font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">メール情報</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-600">件名</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.extractedData?.subject?.value || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">送信元</dt>
                  <dd className="mt-1 text-base text-gray-900 break-all">
                    {review.extractedData?.senderEmail?.value || 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">受信日時</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {new Date(review.createdAt).toLocaleString('ja-JP')}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">物件情報</h3>
              <dl className="grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-sm font-medium text-gray-600">物件名</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.extractedData?.propertyName?.value || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">所在地</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.extractedData?.location?.value || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">物件種別</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.extractedData?.propertyType?.value || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">希望価格</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.askingPrice?.value
                      ? `¥${Number(review.extractedData.askingPrice.value).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">土地面積</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.landArea?.value ? `${review.extractedData.landArea.value}㎡` : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">建物面積</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.buildingArea?.value ? `${review.extractedData.buildingArea.value}㎡` : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">築年</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.extractedData?.yearBuilt?.value || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">年間賃料収入</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.annualRent?.value
                      ? `¥${Number(review.extractedData.annualRent.value).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">稼働率</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.occupancyRate?.value ? `${review.extractedData.occupancyRate.value}%` : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">抽出信頼度</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.extractedData?.propertyName?.confidence
                      ? `${Math.round(review.extractedData.propertyName.confidence * 100)}%`
                      : 'N/A'}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">査定結果</h3>
              <dl className="grid grid-cols-2 gap-6">
                <div>
                  <dt className="text-sm font-medium text-gray-600">収益還元法</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.valuationData?.incomeCapitalization
                      ? `¥${Number(review.valuationData.incomeCapitalization).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">取引事例比較法</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.valuationData?.comparableSales
                      ? `¥${Number(review.valuationData.comparableSales).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">原価法</dt>
                  <dd className="mt-1 text-base text-gray-900">
                    {review.valuationData?.costApproach
                      ? `¥${Number(review.valuationData.costApproach).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">最終査定価格</dt>
                  <dd className="mt-1 text-lg font-bold text-green-600">
                    {review.valuationData?.finalValuation
                      ? `¥${Number(review.valuationData.finalValuation).toLocaleString('ja-JP')}`
                      : 'N/A'}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">返信Draft</h3>
              <dl className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-600">件名</dt>
                  <dd className="mt-1 text-base text-gray-900">{review.draftData?.subject || 'N/A'}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-600">本文</dt>
                  <dd className="mt-1 text-base text-gray-900 whitespace-pre-wrap max-h-60 overflow-y-auto bg-gray-50 p-4 rounded">
                    {review.draftData?.body || 'N/A'}
                  </dd>
                </div>
                {review.draftData?.draftId && (
                  <div>
                    <dt className="text-sm font-medium text-gray-600">Draft ID</dt>
                    <dd className="mt-1 text-base text-gray-900 font-mono text-xs">{review.draftData.draftId}</dd>
                  </div>
                )}
              </dl>
            </section>
          </div>

          <div>
            <section className="bg-white rounded-lg shadow p-6 sticky top-20">
              <h3 className="text-lg font-medium text-gray-900 mb-6">操作</h3>

              {validNextStatuses.length > 0 ? (
                <div className="space-y-3">
                  {validNextStatuses.includes('needs_revision') && (
                    <button
                      onClick={() => handleStatusChange('needs_revision')}
                      disabled={isUpdating}
                      className="w-full px-4 py-2 bg-orange-600 hover:bg-orange-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                    >
                      要修正にする
                    </button>
                  )}
                  {validNextStatuses.includes('approved') && (
                    <button
                      onClick={() => handleStatusChange('approved')}
                      disabled={isUpdating}
                      className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                    >
                      送信準備OKにする
                    </button>
                  )}
                  {validNextStatuses.includes('rejected') && (
                    <button
                      onClick={() => handleStatusChange('rejected')}
                      disabled={isUpdating}
                      className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                    >
                      却下する
                    </button>
                  )}
                  {validNextStatuses.includes('sent') && (
                    <button
                      onClick={() => handleStatusChange('sent')}
                      disabled={isUpdating}
                      className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                    >
                      送信済みにする
                    </button>
                  )}
                  {validNextStatuses.includes('pending_review') && (
                    <button
                      onClick={() => handleStatusChange('pending_review')}
                      disabled={isUpdating}
                      className="w-full px-4 py-2 bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                    >
                      レビュー待ちに戻す
                    </button>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-600">このステータスからは遷移できません</p>
              )}
            </section>
          </div>
        </div>

        {showConfirmDialog && pendingStatus && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">ステータス変更確認</h3>
              <p className="text-gray-600 mb-6">
                ステータスを
                <span className="font-medium"> {STATUS_LABELS[pendingStatus]}</span>
                に変更します。よろしいですか？
              </p>

              {pendingStatus === 'rejected' && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">却下理由（オプション）</label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                    placeholder="却下理由を入力してください"
                  />
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmDialog(false)}
                  disabled={isUpdating}
                  className="flex-1 px-4 py-2 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-400 text-gray-900 font-medium rounded-lg transition-colors"
                >
                  キャンセル
                </button>
                <button
                  onClick={confirmStatusChange}
                  disabled={isUpdating}
                  className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
                >
                  {isUpdating ? '処理中...' : '確認'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
