import { formatJPY, formatPercentage } from '@/src/lib/format'
import type { IValuation } from '@/src/types/mongodb-models'

interface ValuationResultCardProps {
  valuation: IValuation
}

export function ValuationResultCard({ valuation }: ValuationResultCardProps) {
  const hasAnyValue =
    valuation.incomeApproach.value ||
    valuation.comparableApproach.value ||
    valuation.costApproach.value ||
    valuation.aggregatedValue

  if (!hasAnyValue) {
    return (
      <div className="rounded-lg border border-gray-300 bg-gray-50 p-6">
        <p className="text-center text-gray-600">査定データがありません</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">💰 総合査定価格</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-4xl font-bold text-blue-600">
            {valuation.aggregatedValue ? formatJPY(valuation.aggregatedValue) : '計算中'}
          </span>
        </div>
        {valuation.assumptions && Object.keys(valuation.assumptions).length > 0 && (
          <div className="mt-4 text-sm text-blue-800">
            <p className="font-medium mb-2">前提条件:</p>
            <ul className="list-inside list-disc space-y-1">
              {Object.entries(valuation.assumptions).map(([key, val]) => (
                <li key={key}>
                  {key}: {String(val)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            📊 収益還元法
          </h4>
          <div className="space-y-2 text-sm">
            {valuation.incomeApproach.noi !== null && (
              <div>
                <span className="text-gray-600">純営業利益:</span>
                <div className="font-bold text-gray-900">
                  {formatJPY(valuation.incomeApproach.noi)}
                </div>
              </div>
            )}
            {valuation.incomeApproach.capitalizationRate !== null && (
              <div>
                <span className="text-gray-600">還元利回り:</span>
                <div className="font-bold text-gray-900">
                  {formatPercentage(valuation.incomeApproach.capitalizationRate)}
                </div>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <span className="text-gray-600">査定価格:</span>
              <div className="text-lg font-bold text-green-600">
                {valuation.incomeApproach.value
                  ? formatJPY(valuation.incomeApproach.value)
                  : 'データ不足'}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            🔍 取引事例比較法
          </h4>
          <div className="space-y-2 text-sm">
            {valuation.comparableApproach.comparableCount > 0 && (
              <div>
                <span className="text-gray-600">参考事例数:</span>
                <div className="font-bold text-gray-900">
                  {valuation.comparableApproach.comparableCount}件
                </div>
              </div>
            )}
            {valuation.comparableApproach.adjustedAveragePrice !== null && (
              <div>
                <span className="text-gray-600">調整平均額:</span>
                <div className="font-bold text-gray-900">
                  {formatJPY(valuation.comparableApproach.adjustedAveragePrice)}
                </div>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <span className="text-gray-600">査定価格:</span>
              <div className="text-lg font-bold text-green-600">
                {valuation.comparableApproach.value
                  ? formatJPY(valuation.comparableApproach.value)
                  : 'データ不足'}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-3">
            🏗️ 原価法
          </h4>
          <div className="space-y-2 text-sm">
            {valuation.costApproach.landValue !== null && (
              <div>
                <span className="text-gray-600">土地価格:</span>
                <div className="font-bold text-gray-900">
                  {formatJPY(valuation.costApproach.landValue)}
                </div>
              </div>
            )}
            {valuation.costApproach.depreciation !== null && (
              <div>
                <span className="text-gray-600">減価率:</span>
                <div className="font-bold text-gray-900">
                  {formatPercentage(valuation.costApproach.depreciation)}
                </div>
              </div>
            )}
            <div className="border-t border-gray-200 pt-2 mt-2">
              <span className="text-gray-600">査定価格:</span>
              <div className="text-lg font-bold text-green-600">
                {valuation.costApproach.value
                  ? formatJPY(valuation.costApproach.value)
                  : 'データ不足'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-green-200 bg-green-50 p-4">
          <h4 className="text-sm font-semibold text-green-900 mb-2">
            ✅ 推奨買付価格
          </h4>
          <p className="text-2xl font-bold text-green-700">
            {valuation.recommendedOfferPrice
              ? formatJPY(valuation.recommendedOfferPrice)
              : 'データ不足'}
          </p>
          <p className="text-xs text-green-700 mt-2">
            総合査定価格から割引した推奨価格
          </p>
        </div>

        <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
          <h4 className="text-sm font-semibold text-orange-900 mb-2">
            📈 買付上限価格
          </h4>
          <p className="text-2xl font-bold text-orange-700">
            {valuation.maximumOfferPrice
              ? formatJPY(valuation.maximumOfferPrice)
              : 'データ不足'}
          </p>
          <p className="text-xs text-orange-700 mt-2">
            これ以上の価格は非推奨
          </p>
        </div>
      </div>

      {valuation.dataSources && valuation.dataSources.length > 0 && (
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <h4 className="text-sm font-semibold text-gray-900 mb-2">
            📚 データソース
          </h4>
          <ul className="list-inside list-disc space-y-1 text-sm text-gray-700">
            {valuation.dataSources.map((source, i) => (
              <li key={i}>{source}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
