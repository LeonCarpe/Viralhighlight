import { useTranslations } from 'next-intl'
import type { TrendStatus } from '@/lib/trend-engine/types'

const CONFIG: Record<TrendStatus, { ring: string; bg: string; text: string; dot: string }> = {
    monitoring: {
        ring: 'ring-slate-300',
        bg: 'bg-slate-50',
        text: 'text-slate-600',
        dot: 'bg-slate-400',
    },
    emerging: {
        ring: 'ring-amber-300',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        dot: 'bg-amber-400',
    },
    strong: {
        ring: 'ring-brand-400',
        bg: 'bg-brand-50',
        text: 'text-brand-700',
        dot: 'bg-brand-500',
    },
}

interface Props {
    score: number
    status: TrendStatus
    size?: 'sm' | 'md'
}

export default function TrendScoreBadge({ score, status, size = 'md' }: Props) {
    const c = CONFIG[status]
    const tx = useTranslations('trend_ui.score_badge')
    const isSmall = size === 'sm'

    return (
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ring-1 ${c.ring} ${c.bg} ${c.text} ${isSmall ? 'text-[10px]' : 'text-xs'} font-bold`}>
            <span className={`relative flex ${isSmall ? 'h-1.5 w-1.5' : 'h-2 w-2'}`}>
                {status !== 'monitoring' && (
                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${c.dot} opacity-60`} />
                )}
                <span className={`relative inline-flex rounded-full h-full w-full ${c.dot}`} />
            </span>
            {score} · {tx(`status.${status}`)}
        </div>
    )
}
