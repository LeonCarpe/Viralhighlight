'use client'

import { Trash2, RefreshCw, ExternalLink, CheckCircle, PauseCircle } from 'lucide-react'
import type { TrackedAccount } from '@/lib/viral-radar/types'

interface Props {
    account: TrackedAccount
    onRemove?: (id: string) => void
    onRefresh?: (id: string) => void
}

const platformIcon: Record<string, string> = {
    tiktok: '🎵',
    instagram: '📸',
    youtube: '▶️',
    twitter: '🐦',
}

function formatFollowers(n?: number): string {
    if (!n) return '—'
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return n.toString()
}

function timeAgo(iso?: string): string {
    if (!iso) return 'Never'
    const diff = (Date.now() - new Date(iso).getTime()) / 1000
    if (diff < 120) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
    return `${Math.floor(diff / 86400)}d ago`
}

export default function TrackedAccountCard({ account, onRemove, onRefresh }: Props) {
    return (
        <div className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${account.isActive ? 'border-slate-200 bg-white hover:border-brand-200 hover:shadow-sm' : 'border-slate-100 bg-slate-50 opacity-60'}`}>
            {/* Avatar */}
            <div className="relative flex-shrink-0">
                {account.avatarUrl ? (
                    <img
                        src={account.avatarUrl}
                        alt={account.displayName}
                        className="w-10 h-10 rounded-full object-cover"
                    />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                        {account.displayName.charAt(0).toUpperCase()}
                    </div>
                )}
                <span className="absolute -bottom-1 -right-1 text-sm leading-none">
                    {platformIcon[account.platform] ?? '🌐'}
                </span>
            </div>

            {/* Account Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                    <p className="text-sm font-bold text-slate-900 truncate">{account.displayName}</p>
                    {account.isActive ? (
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" aria-label="Active" />
                    ) : (
                        <PauseCircle className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" aria-label="Paused" />
                    )}
                </div>
                <p className="text-xs text-slate-500 truncate">{account.handle}</p>
                <div className="flex items-center gap-3 mt-1">
                    <span className="text-[10px] text-slate-400">
                        {formatFollowers(account.followerCount)} followers
                    </span>
                    <span className="text-[10px] text-slate-300">·</span>
                    <span className="text-[10px] text-slate-400">
                        Scanned {timeAgo(account.lastScannedAt)}
                    </span>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 flex-shrink-0">
                <a
                    href={account.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-slate-400 hover:text-brand-600 transition-colors rounded-lg hover:bg-brand-50"
                    aria-label={`Open ${account.handle} profile`}
                >
                    <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {onRefresh && account.isActive && (
                    <button
                        onClick={() => onRefresh(account.id)}
                        className="p-1.5 text-slate-400 hover:text-brand-600 transition-colors rounded-lg hover:bg-brand-50"
                        aria-label={`Refresh ${account.handle}`}
                    >
                        <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                )}
                {onRemove && (
                    <button
                        onClick={() => onRemove(account.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors rounded-lg hover:bg-rose-50"
                        aria-label={`Remove ${account.handle}`}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                )}
            </div>
        </div>
    )
}
