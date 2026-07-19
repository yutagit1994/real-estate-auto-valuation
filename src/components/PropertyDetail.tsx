import { formatJPY, formatNumber, formatPercentage } from '@/src/lib/format'
import type { IProperty } from '@/src/types/mongodb-models'
import type { ExtractedPropertyData } from '@/src/types/property-extraction'

interface PropertyDetailProps {
  property: IProperty
}

function ExtractedFieldDisplay({
  label,
  value,
  unit,
}: {
  label: string
  value: any
  unit?: string
}) {
  if (!value) return null

  const getValue = (val: any) => {
    if (typeof val === 'object' && val !== null && 'value' in val) {
      return val.value
    }
    return val
  }

  const getConfidence = (val: any) => {
    if (typeof val === 'object' && val !== null && 'confidence' in val) {
      return val.confidence
    }
    return null
  }

  const actualValue = getValue(value)
  const confidence = getConfidence(value)

  if (actualValue === null || actualValue === undefined) {
    return null
  }

  let displayValue = actualValue

  if (typeof actualValue === 'number' && label.includes('金額')) {
    displayValue = formatJPY(actualValue)
  } else if (typeof actualValue === 'number' && label.includes('面積')) {
    displayValue = `${formatNumber(actualValue)} ${unit || ''}`
  } else if (typeof actualValue === 'boolean') {
    displayValue = actualValue ? 'はい' : 'いいえ'
  } else {
    displayValue = String(actualValue)
  }

  return (
    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-2 border-b border-gray-100 last:border-b-0">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <div className="mt-1 sm:mt-0 flex items-center gap-2">
        <span className="text-sm text-gray-900 font-semibold">{displayValue}</span>
        {unit && <span className="text-xs text-gray-500">{unit}</span>}
        {confidence !== null && (
          <span className="text-xs text-gray-500 ml-2">
            確信度: {formatPercentage(confidence)}
          </span>
        )}
      </div>
    </div>
  )
}

export function PropertyDetail({ property }: PropertyDetailProps) {
  const extracted = property.extractedFields as ExtractedPropertyData

  return (
    <div className="space-y-6">
      {/* 基本情報 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 基本情報</h3>
        <div>
          <ExtractedFieldDisplay label="住所" value={extracted.location} />
          <ExtractedFieldDisplay label="物件種別" value={extracted.propertyType} />
          <ExtractedFieldDisplay label="提示価格" value={extracted.listPrice} />
          <ExtractedFieldDisplay label="築年数" value={extracted.yearBuilt} unit="年" />
          <ExtractedFieldDisplay label="改築履歴" value={extracted.renovationHistory} />
          <ExtractedFieldDisplay label="総階数" value={extracted.floors} />
          <ExtractedFieldDisplay label="部屋配置" value={extracted.roomLayout} />
        </div>
      </div>

      {/* 建物情報 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">🏢 建物情報</h3>
        <div>
          <ExtractedFieldDisplay label="建物面積" value={extracted.buildingArea} unit="㎡" />
          <ExtractedFieldDisplay label="土地面積" value={extracted.landArea} unit="㎡" />
          <ExtractedFieldDisplay label="ユニット数" value={extracted.units} unit="戸" />
          <ExtractedFieldDisplay label="構造" value={extracted.structure} />
          <ExtractedFieldDisplay label="容積率" value={extracted.floorAreaRatio} />
          <ExtractedFieldDisplay label="建ぺい率" value={extracted.buildingCoverageRatio} />
        </div>
      </div>

      {/* 収益情報（投資用物件の場合）*/}
      {(extracted.annualRent ||
        extracted.managementFee ||
        extracted.occupancyRate) && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            💰 収益情報
          </h3>
          <div>
            <ExtractedFieldDisplay
              label="年間賃料"
              value={extracted.annualRent}
            />
            <ExtractedFieldDisplay
              label="管理費"
              value={extracted.managementFee}
            />
            <ExtractedFieldDisplay
              label="修繕費"
              value={extracted.repairFee}
            />
            <ExtractedFieldDisplay
              label="固定資産税"
              value={extracted.propertyTax}
            />
            <ExtractedFieldDisplay
              label="その他費用"
              value={extracted.otherExpenses}
            />
            <ExtractedFieldDisplay
              label="稼働率"
              value={extracted.occupancyRate}
            />
            <ExtractedFieldDisplay
              label="空室率"
              value={extracted.vacancyRate}
            />
            <ExtractedFieldDisplay
              label="ユニット数"
              value={extracted.units}
              unit="戸"
            />
          </div>
        </div>
      )}

      {/* 立地情報 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">📍 立地情報</h3>
        <div>
          <ExtractedFieldDisplay label="駅名" value={extracted.nearestStation} />
          <ExtractedFieldDisplay
            label="駅距離"
            value={extracted.stationWalkingMinutes}
            unit="分"
          />
          <ExtractedFieldDisplay label="都道府県" value={extracted.prefecture} />
          <ExtractedFieldDisplay label="市区町村" value={extracted.municipality} />
          <ExtractedFieldDisplay label="用途地域" value={extracted.zoneType} />
          <ExtractedFieldDisplay label="道路面" value={extracted.roadFacade} />
        </div>
      </div>

      {/* その他情報 */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">ℹ️ その他</h3>
        <div>
          <ExtractedFieldDisplay label="駐車場" value={extracted.parking} />
          <ExtractedFieldDisplay label="改築履歴" value={extracted.repairHistory} />
          <ExtractedFieldDisplay label="現在賃料" value={extracted.currentRent} />
          <ExtractedFieldDisplay label="満額賃料" value={extracted.assumedFullRent} />
        </div>
      </div>

      {/* 抽出メタデータ */}
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">
          🔧 抽出メタデータ
        </h3>
        <div className="space-y-2 text-gray-700">
          <p>
            <span className="font-medium">抽出モデル:</span> {property.extractionMetadata.model}
          </p>
          <p>
            <span className="font-medium">プロンプトトークン:</span>{' '}
            {property.extractionMetadata.promptTokens}
          </p>
          <p>
            <span className="font-medium">生成トークン:</span>{' '}
            {property.extractionMetadata.completionTokens}
          </p>
          <p>
            <span className="font-medium">抽出日時:</span>{' '}
            {new Date(property.extractionMetadata.extractedAt).toLocaleString('ja-JP')}
          </p>
        </div>
      </div>
    </div>
  )
}
