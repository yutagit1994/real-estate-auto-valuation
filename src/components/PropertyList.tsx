import { PropertyListItem } from './PropertyListItem'
import type { IProperty } from '@/src/types/mongodb-models'

interface PropertyListProps {
  properties: IProperty[]
  isLoading: boolean
  error?: string
}

export function PropertyList({
  properties,
  isLoading,
  error,
}: PropertyListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-gray-200 bg-white p-4 animate-pulse"
          >
            <div className="h-6 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
            <div className="flex gap-2 mt-3">
              <div className="h-6 bg-gray-200 rounded w-20"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
              <div className="h-6 bg-gray-200 rounded w-20"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <p className="text-red-900 font-medium">エラーが発生しました</p>
        <p className="text-red-700 text-sm mt-1">{error}</p>
      </div>
    )
  }

  if (properties.length === 0) {
    return (
      <div className="rounded-lg border border-gray-300 bg-gray-50 p-12 text-center">
        <p className="text-3xl mb-2">📭</p>
        <p className="text-gray-600 font-medium">物件がまだ登録されていません</p>
        <p className="text-gray-500 text-sm mt-2">
          Gmailから物件情報メールを受け取ると、ここに表示されます
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {properties.map((property) => (
        <PropertyListItem key={property._id?.toString()} property={property} />
      ))}
    </div>
  )
}
