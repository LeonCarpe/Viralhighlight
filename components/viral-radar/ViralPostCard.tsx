'use client'

import { formatTimeAgo } from '@/lib/i18n/relative-time'

import { useTranslations, useLocale } from 'next-intl'
import { useState } from 'react'
import { ExternalLink, ChevronDown, ChevronUp, Eye, Heart, MessageCircle, Share2, Bookmark, Zap, TrendingUp } from 'lucide-react'
import type { ViralPost } from '@/lib/viral-radar/types'
import ViralScoreBadge from './ViralScoreBadge'

interface Props {
    viralPost: ViralPost
    onAnalyzeClick?: (id: string) => void
}

const platformColors: Record<string, string> = {
    tiktok: 'bg-black text-white',
    instagram: 'bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 text-white',
    youtube: 'bg-red-600 text-white',
    twitter: 'bg-sky-500 text-white',
}

const platformLabels: Record<string, string> = {
    tiktok: 'TikTok',
    instagram: 'Instagram',
    youtube: 'YouTube',
    twitter: 'Twitter/X',
}

const velocityConfig = {
    slow: { labelKey: 'growth_slow', color: 'text-slate-400', icon: '📉' },
    normal: { labelKey: 'growth_normal', color: 'text-blue-500', icon: '📊' },
    fast: { labelKey: 'growth_fast', color: 'text-amber-500', icon: '⚡' },
    explosive: { labelKey: 'growth_explosive', color: 'text-rose-500', icon: '🚀' },
}

function formatNumber(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`
    return n.toString()
}


export default function ViralPostCard({ viralPost, onAnalyzeClick }: Props) {
    const locale = useLocale()
    const tx = useTranslations('viral_radar_ui.post_card')
    const [showInsight, setShowInsight] = useState(false)
    const { post, account, viralScore, viralStatus, viewsMultiplier, engagementMultiplier, growthVelocity, aiInsight, detectedAt } = viralPost
    const velocity = velocityConfig[growthVelocity]
    const platformBadge = platformColors[post.platform] ?? 'bg-slate-700 text-white'

    return (
        <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow">
            {/* Card Header */}
            <div className="flex items-start gap-4 p-5">
                {/* Thumbnail */}
                <div className="w-24 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-slate-100">
                    {post.thumbnailUrl ? (
                        <img
                            src={post.thumbnailUrl}
                            alt={tx('post_thumbnail')}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 text-xl">📹</div>
                    )}
                </div>

                {/* Score + Main Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                            <ViralScoreBadge score={viralScore} status={viralStatus} size="sm" />
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${platformBadge}`}>
                                        {platformLabels[post.platform]}
                                    </span>
                                    <span className="text-xs text-slate-500 font-medium">{account.handle}</span>
                                </div>
                                <p className="text-xs text-slate-400 mt-0.5">{tx('detected')} {formatTimeAgo(detectedAt, locale, tx('just_now'), 2 * 60_000)}</p>
                            </div>
                        </div>
                        <a
                            href={post.postUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 p-1.5 text-slate-400 hover:text-brand-600 transition-colors"
                            aria-label={tx('open_post')}
                        >
                            <ExternalLink className="w-4 h-4" />
                        </a>
                    </div>

                    {/* Caption */}
                    <p className="text-sm text-slate-700 line-clamp-2 leading-snug">{post.caption}</p>
                </div>
            </div>

            {/* Metrics Row */}
            <div className="px-5 pb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <MetricPill icon={<Eye className="w-3.5 h-3.5" />} value={formatNumber(post.views)} label="views" highlight={viewsMultiplier >= 3} />
                <MetricPill icon={<Heart className="w-3.5 h-3.5" />} value={formatNumber(post.likes)} label="likes" />
                <MetricPill icon={<MessageCircle className="w-3.5 h-3.5" />} value={formatNumber(post.comments)} label="comments" />
                <MetricPill icon={<Share2 className="w-3.5 h-3.5" />} value={formatNumber(post.shares)} label="shares" />
                {post.saves !== undefined && (
                    <MetricPill icon={<Bookmark className="w-3.5 h-3.5" />} value={formatNumber(post.saves)} label="saves" />
                )}
            </div>

            {/* Signals Row */}
            <div className="px-5 pb-4 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-brand-50 text-brand-700 px-2.5 py-1 rounded-full border border-brand-100">
                    <TrendingUp className="w-3.5 h-3.5" />
                    {tx('views_multiplier', { value: viewsMultiplier.toFixed(1) })}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full border border-emerald-100">
                    <Zap className="w-3.5 h-3.5" />
                    {tx('engagement_multiplier', { value: engagementMultiplier.toFixed(1) })}
                </span>
                <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-50 border border-slate-100 ${velocity.color}`}>
                    {velocity.icon} {tx(velocity.labelKey)}
                </span>
            </div>

            {/* Hashtags */}
            {post.hashtags.length > 0 && (
                <div className="px-5 pb-4 flex flex-wrap gap-1">
                    {post.hashtags.slice(0, 6).map(tag => (
                        <span key={tag} className="text-[10px] bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full border border-slate-100">
                            #{tag}
                        </span>
                    ))}
                    {post.hashtags.length > 6 && (
                        <span className="text-[10px] text-slate-400 px-1">+{post.hashtags.length - 6} more</span>
                    )}
                </div>
            )}

            {/* AI Insight Section */}
            {aiInsight ? (
                <div className="border-t border-slate-100">
                    <button
                        onClick={() => setShowInsight(v => !v)}
                        className="w-full flex items-center justify-between px-5 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50/50 transition-colors"
                    >
                        <span className="flex items-center gap-2">
                            <span className="text-base">✨</span> {tx('ai_insight')}
                        </span>
                        {showInsight ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {showInsight && (
                        <div className="px-5 pb-5 space-y-3">
                            <InsightBlock title={tx('hook_analysis')} content={aiInsight.hookBreakdown} emoji="🪝" />
                            <InsightBlock title={tx('content_structure')} content={aiInsight.contentStructure} emoji="📐" />
                            <InsightBlock title={tx('storytelling_pattern')} content={aiInsight.storytellingPattern} emoji="📖" />
                            <InsightBlock title={tx('why_it_went_viral')} content={aiInsight.whyViral} emoji="🔥" />
                        </div>
                    )}
                </div>
            ) : onAnalyzeClick ? (
                <div className="border-t border-slate-100 px-5 py-3">
                    <button
                        onClick={() => onAnalyzeClick(viralPost.id)}
                        className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1.5"
                    >
                        <span>✨</span> {tx('generate_ai_insight')}
                    </button>
                </div>
            ) : null}
        </article>
    )
}

function MetricPill({ icon, value, label, highlight }: { icon: React.ReactNode; value: string; label: string; highlight?: boolean }) {
    return (
        <span className={`flex items-center gap-1 text-xs ${highlight ? 'font-bold text-brand-700' : 'text-slate-500'}`}>
            <span className={highlight ? 'text-brand-500' : 'text-slate-400'}>{icon}</span>
            <span className="font-semibold">{value}</span>
            <span className="text-slate-400">{label}</span>
        </span>
    )
}

function InsightBlock({ title, content, emoji }: { title: string; content: string; emoji: string }) {
    return (
        <div className="bg-slate-50 rounded-xl p-3">
            <p className="text-xs font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <span>{emoji}</span> {title}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{content}</p>
        </div>
    )
}
