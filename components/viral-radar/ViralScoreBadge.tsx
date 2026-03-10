import type { ViralStatus } from '@/lib/viral-radar/types'

interface Props {
    score: number
    status: ViralStatus
    size?: 'sm' | 'md' | 'lg'
    showLabel?: boolean
}

const statusConfig: Record<ViralStatus, { label: string; ring: string; bg: string; text: string; glow: string }> = {
    normal: {
        label: 'Normal',
        ring: 'ring-slate-200',
        bg: 'bg-slate-50',
        text: 'text-slate-500',
        glow: '',
    },
    rising: {
        label: 'Rising',
        ring: 'ring-amber-300',
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        glow: '',
    },
    viral: {
        label: 'Viral',
        ring: 'ring-orange-400',
        bg: 'bg-gradient-to-br from-orange-500 to-rose-500',
        text: 'text-white',
        glow: 'shadow-orange-200 shadow-lg',
    },
    high_viral: {
        label: 'High Viral 🔥',
        ring: 'ring-rose-500',
        bg: 'bg-gradient-to-br from-rose-500 to-pink-600',
        text: 'text-white',
        glow: 'shadow-rose-300 shadow-xl',
    },
}

const sizeConfig = {
    sm: { outer: 'w-10 h-10', score: 'text-xs font-bold', ring: 'ring-2', label: 'text-xs' },
    md: { outer: 'w-14 h-14', score: 'text-base font-extrabold', ring: 'ring-2', label: 'text-xs' },
    lg: { outer: 'w-20 h-20', score: 'text-2xl font-black', ring: 'ring-[3px]', label: 'text-sm' },
}

export default function ViralScoreBadge({ score, status, size = 'md', showLabel = false }: Props) {
    const cfg = statusConfig[status]
    const sz = sizeConfig[size]

    return (
        <div className="flex flex-col items-center gap-1">
            <div
                className={`${sz.outer} ${cfg.bg} ${cfg.text} ${sz.ring} ${cfg.ring} ${cfg.glow} rounded-full flex items-center justify-center flex-shrink-0 ring-offset-1 transition-all`}
                title={`Viral Score: ${score}/100 — ${cfg.label}`}
                aria-label={`Viral score ${score} out of 100, status ${cfg.label}`}
            >
                <span className={sz.score}>{score}</span>
            </div>
            {showLabel && (
                <span className={`${sz.label} font-bold ${status === 'normal' ? 'text-slate-400' : status === 'rising' ? 'text-amber-600' : 'text-rose-600'}`}>
                    {cfg.label}
                </span>
            )}
        </div>
    )
}
