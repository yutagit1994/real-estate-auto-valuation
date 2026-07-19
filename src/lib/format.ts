export function formatJPY(value: number | null | undefined): string {
  if (value === null || value === undefined) {
    return '未定'
  }
  return new Intl.NumberFormat('ja-JP', {
    style: 'currency',
    currency: 'JPY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatNumber(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined) {
    return '未定'
  }
  return new Intl.NumberFormat('ja-JP', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPercentage(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined) {
    return '未定'
  }
  return `${(value * 100).toFixed(decimals)}%`
}

export function getInvestmentDecisionLabel(decision: string): string {
  const labels: Record<string, string> = {
    strong_buy: '強く買い推奨',
    buy: '買い推奨',
    negotiate: '要相談',
    pass: '購入見送り',
    insufficient_data: 'データ不足',
  }
  return labels[decision] || decision
}

export function getInvestmentDecisionColor(decision: string): string {
  const colors: Record<string, string> = {
    strong_buy: 'bg-green-100 text-green-900 border-green-300',
    buy: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    negotiate: 'bg-yellow-100 text-yellow-900 border-yellow-300',
    pass: 'bg-red-100 text-red-900 border-red-300',
    insufficient_data: 'bg-gray-100 text-gray-900 border-gray-300',
  }
  return colors[decision] || 'bg-gray-100 text-gray-900 border-gray-300'
}
