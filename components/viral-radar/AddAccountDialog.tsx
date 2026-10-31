'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { X, Plus, Loader2, CheckCircle } from 'lucide-react'
import type { Platform, TrackedAccount } from '@/lib/viral-radar/types'

interface Props {
    isOpen: boolean
    onClose: () => void
    onAdd: (account: TrackedAccount) => void
}

const platforms: { value: Platform; label: string; icon: string; placeholder: string }[] = [
    { value: 'tiktok', label: 'TikTok', icon: '🎵', placeholder: '@username' },
    { value: 'instagram', label: 'Instagram', icon: '📸', placeholder: '@username' },
    { value: 'youtube', label: 'YouTube', icon: '▶️', placeholder: '@channelname' },
    { value: 'twitter', label: 'Twitter/X', icon: '🐦', placeholder: '@handle' },
]

const profileUrlBase: Record<Platform, string> = {
    tiktok: 'https://www.tiktok.com/',
    instagram: 'https://www.instagram.com/',
    youtube: 'https://www.youtube.com/',
    twitter: 'https://twitter.com/',
}

export default function AddAccountDialog({ isOpen, onClose, onAdd }: Props) {
    const tx = useTranslations('viral_radar_ui.add_account')
    const [platform, setPlatform] = useState<Platform>('tiktok')
    const [handle, setHandle] = useState('')
    const [displayName, setDisplayName] = useState('')
    const [followerCount, setFollowerCount] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    if (!isOpen) return null

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        const cleanHandle = handle.startsWith('@') ? handle : `@${handle}`
        const profileUrl = `${profileUrlBase[platform]}${handle.replace('@', '')}`

        setLoading(true)
        try {
            const res = await fetch('/api/viral-radar/accounts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    platform,
                    handle: cleanHandle,
                    displayName: displayName || cleanHandle,
                    profileUrl,
                    followerCount: followerCount ? parseInt(followerCount.replace(/[^0-9]/g, '')) : undefined,
                }),
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error?.formErrors?.[0] ?? 'Failed to add account')
            }

            const data = await res.json()
            onAdd(data.account)
            handleClose()
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : tx('something_went_wrong'))
        } finally {
            setLoading(false)
        }
    }

    const handleClose = () => {
        setHandle('')
        setDisplayName('')
        setFollowerCount('')
        setError('')
        setPlatform('tiktok')
        onClose()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-account-title"
            onClick={e => { if (e.target === e.currentTarget) handleClose() }}
        >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-brand-600 to-accent-600 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 id="add-account-title" className="text-xl font-extrabold text-white">{tx('track_a_creator')}</h2>
                            <p className="text-brand-100/80 text-sm mt-1">{tx('add_a_social_media_account_to')}</p>
                        </div>
                        <button
                            onClick={handleClose}
                            className="p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                            aria-label={tx('close_dialog')}
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {/* Platform Selector */}
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">{tx('platform')}</label>
                        <div className="grid grid-cols-4 gap-2">
                            {platforms.map(p => (
                                <button
                                    key={p.value}
                                    type="button"
                                    onClick={() => setPlatform(p.value)}
                                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center ${
                                        platform === p.value
                                            ? 'border-brand-500 bg-brand-50 shadow-sm'
                                            : 'border-slate-100 hover:border-slate-200 hover:bg-slate-50'
                                    }`}
                                >
                                    <span className="text-xl">{p.icon}</span>
                                    <span className="text-[10px] font-bold text-slate-600">{p.label}</span>
                                    {platform === p.value && (
                                        <CheckCircle className="w-3.5 h-3.5 text-brand-500" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Handle */}
                    <div>
                        <label htmlFor="handle" className="block text-sm font-bold text-slate-700 mb-2">
                            {tx('username_handle')} <span className="text-rose-500">*</span>
                        </label>
                        <input
                            id="handle"
                            type="text"
                            value={handle}
                            onChange={e => setHandle(e.target.value)}
                            placeholder={platforms.find(p => p.value === platform)?.placeholder ?? '@username'}
                            required
                            maxLength={100}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                        />
                    </div>

                    {/* Display Name */}
                    <div>
                        <label htmlFor="displayName" className="block text-sm font-bold text-slate-700 mb-2">
                            {tx('display_name')}
                        </label>
                        <input
                            id="displayName"
                            type="text"
                            value={displayName}
                            onChange={e => setDisplayName(e.target.value)}
                            placeholder={tx('e_g_gary_vaynerchuk')}
                            maxLength={150}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                        />
                    </div>

                    {/* Followers (optional) */}
                    <div>
                        <label htmlFor="followers" className="block text-sm font-bold text-slate-700 mb-2">
                            {tx('followers')} <span className="text-slate-400 font-normal">{tx('optional')}</span>
                        </label>
                        <input
                            id="followers"
                            type="text"
                            value={followerCount}
                            onChange={e => setFollowerCount(e.target.value)}
                            placeholder="e.g. 1200000"
                            maxLength={15}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="text-sm text-rose-600 bg-rose-50 rounded-xl px-4 py-3 border border-rose-100">
                            {error}
                        </p>
                    )}

                    {/* Submit */}
                    <div className="flex gap-3 pt-1">
                        <button
                            type="button"
                            onClick={handleClose}
                            className="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                            {tx('cancel')}
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !handle.trim()}
                            className="flex-1 px-4 py-3 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    {tx('adding')}
                                </>
                            ) : (
                                <>
                                    <Plus className="w-4 h-4" />
                                    {tx('start_tracking')}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
