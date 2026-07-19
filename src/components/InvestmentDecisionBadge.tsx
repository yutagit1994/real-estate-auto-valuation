import { getInvestmentDecisionLabel, getInvestmentDecisionColor } from '@/src/lib/format'

interface InvestmentDecisionBadgeProps {
  decision: string
  size?: 'sm' | 'md' | 'lg'
}

export function InvestmentDecisionBadge({
  decision,
  size = 'md',
}: InvestmentDecisionBadgeProps) {
  const label = getInvestmentDecisionLabel(decision)
  const colorClass = getInvestmentDecisionColor(decision)

  const sizeClass = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
    lg: 'px-4 py-2 text-base',
  }[size]

  const getEmoji = (decision: string) => {
    const emojis: Record<string, string> = {
      strong_buy: '🟢',
      buy: '✅',
      negotiate: '⚠️',
      pass: '❌',
      insufficient_data: '❓',
    }
    return emojis[decision] || '•'
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${sizeClass} ${colorClass}`}
    >
      <span>{getEmoji(decision)}</span>
      <span>{label}</span>
    </span>
  )
}
