import Link from 'next/link'
import { formatJPY } from '@/src/lib/format'
import type { IProperty } from '@/src/types/mongodb-models'

interface PropertyListItemProps {
  property: IProperty
}

export function PropertyListItem({ property }: PropertyListItemProps) {
  const propertyId = property._id?.toString() || ''

  return (
    <Link href={`/dashboard/properties/${propertyId}`}>
      <div className="block rounded-lg border border-gray-200 bg-white p-4 hover:shadow-md hover:border-blue-300 transition-all cursor-pointer">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">
              {property.address || '住所未取得'}
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              物件種別: {property.propertyType || '未定義'}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {new Date(property.createdAt).toLocaleDateString('ja-JP')}
            </p>
          </div>

          <div className="flex-shrink-0 text-right">
            {property.price ? (
              <div>
                <p className="text-2xl font-bold text-blue-600">
                  {formatJPY(property.price)}
                </p>
                <p className="text-xs text-gray-600 mt-1">提示価格</p>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-600 font-medium">価格情報なし</p>
              </div>
            )}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {property.extractedFields.units?.value && (
            <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              🏠 {property.extractedFields.units.value}戸
            </span>
          )}
          {property.extractedFields.floors?.value && (
            <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              🏢 {property.extractedFields.floors.value}階
            </span>
          )}
          {property.extractedFields.buildingArea?.value && (
            <span className="inline-flex items-center gap-1 text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              📐 {property.extractedFields.buildingArea.value}㎡
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
