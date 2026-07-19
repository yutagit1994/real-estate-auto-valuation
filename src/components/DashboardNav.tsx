'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function DashboardNav() {
  const pathname = usePathname()

  const navItems = [
    { label: '物件一覧', href: '/dashboard' },
    { label: 'バッチ処理状況', href: '/dashboard/batch-monitor' },
    { label: 'レビュー一覧', href: '/dashboard/reviews' },
  ]

  return (
    <nav className="border-b border-gray-200 bg-white sticky top-16 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === '/dashboard' && pathname.startsWith('/dashboard/properties'))
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-1 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
