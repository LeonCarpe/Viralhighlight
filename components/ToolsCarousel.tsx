'use client'

import Link from 'next/link'
import { useRef, useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useLocale, useTranslations } from 'next-intl'
import { ToolIcon } from '@/components/tools/ToolIcon'

export interface CarouselTool {
    slug: string
    name: string
    description: string
    icon: string
    color: string
    href: string
    isPremium: boolean
}

interface ToolsCarouselProps {
    tools: CarouselTool[]
    dark?: boolean
}

const SPEED = 0.6 // px per frame at 60 fps

export default function ToolsCarousel({ tools, dark = false }: ToolsCarouselProps) {
    const tx = useTranslations('tools_carousel')
    const containerRef = useRef<HTMLDivElement>(null)
    const pausedRef = useRef(false)
    const isDragging = useRef(false)
    const dragStartX = useRef(0)
    const scrollStartLeft = useRef(0)
    const didDrag = useRef(false)
    const router = useRouter()
    const { status } = useSession()
    const locale = useLocale()

    // Triple content: gives a full set-width of room to drag right before hitting scrollLeft=0.
    // Only after mount, so the server HTML lists each tool once (SEO, no hidden duplicate links).
    const [expanded, setExpanded] = useState(false)
    useEffect(() => setExpanded(true), [])
    const tripled = [...tools, ...tools, ...tools]
    const list = expanded ? tripled : tools

    const fadeMaskFrom = dark ? 'from-zinc-950' : 'from-white'

    useEffect(() => {
        const container = containerRef.current
        if (!expanded || !container) return

        let rafId: number
        let lastTime: number | null = null

        const tick = (time: number) => {
            if (!isDragging.current && !pausedRef.current) {
                if (lastTime !== null) {
                    const dt = Math.min(time - lastTime, 50) // cap to avoid jumps on tab re-focus
                    container.scrollLeft += SPEED * (dt / 16.67)
                }

                const third = container.scrollWidth / 3

                // Seamless forward wrap: jumped past 2/3 → snap back to 1/3
                if (container.scrollLeft >= third * 2) {
                    container.scrollLeft -= third
                    lastTime = null // reset dt after snap
                }
                // Seamless backward wrap: user dragged deep into first third → snap forward
                if (container.scrollLeft < third * 0.05) {
                    container.scrollLeft += third
                    lastTime = null
                }
            }

            lastTime = time
            rafId = requestAnimationFrame(tick)
        }

        // Wait one frame for layout so scrollWidth is correct, then init to middle third
        rafId = requestAnimationFrame(() => {
            container.scrollLeft = container.scrollWidth / 3
            lastTime = null
            rafId = requestAnimationFrame(tick)
        })

        return () => cancelAnimationFrame(rafId)
    }, [expanded])

    const onPointerDown = useCallback((e: React.PointerEvent) => {
        isDragging.current = true
        didDrag.current = false
        dragStartX.current = e.clientX
        scrollStartLeft.current = containerRef.current?.scrollLeft ?? 0
        containerRef.current?.setPointerCapture(e.pointerId)
        if (containerRef.current) containerRef.current.style.cursor = 'grabbing'
    }, [])

    const onPointerMove = useCallback((e: React.PointerEvent) => {
        if (!isDragging.current || !containerRef.current) return
        const dx = e.clientX - dragStartX.current
        if (Math.abs(dx) > 4) didDrag.current = true
        containerRef.current.scrollLeft = scrollStartLeft.current - dx
    }, [])

    const onPointerUp = useCallback((e: React.PointerEvent) => {
        isDragging.current = false
        containerRef.current?.releasePointerCapture(e.pointerId)
        if (containerRef.current) containerRef.current.style.cursor = 'grab'
        if (!containerRef.current?.matches(':hover')) pausedRef.current = false
    }, [])

    return (
        <div className="relative">
            {/* Masks outside the scrollable container — stay fixed at edges */}
            <div
                className={`pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r ${fadeMaskFrom} to-transparent`}
            />
            <div
                className={`pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l ${fadeMaskFrom} to-transparent`}
            />

            <div
                ref={containerRef}
                className="overflow-x-auto scrollbar-none"
                style={{ cursor: 'grab' }}
                onMouseEnter={() => {
                    pausedRef.current = true
                }}
                onMouseLeave={() => {
                    if (!isDragging.current) pausedRef.current = false
                }}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
            >
                <div className="flex gap-4 px-2 py-4" style={{ width: 'max-content', userSelect: 'none' }}>
                    {list.map((tool, i) => {
                        // Only the middle third is accessible to keyboard/screen readers
                        const isMiddle = !expanded || (i >= tools.length && i < tools.length * 2)
                        return (
                            <Link
                                key={`${tool.slug}-${i}`}
                                href={tool.href}
                                tabIndex={isMiddle ? 0 : -1}
                                aria-hidden={!isMiddle}
                                draggable={false}
                                onClick={e => {
                                    if (didDrag.current) {
                                        e.preventDefault()
                                        return
                                    }
                                    if (status !== 'authenticated') {
                                        e.preventDefault()
                                        router.push(`/${locale}/login?callbackUrl=${encodeURIComponent(tool.href)}`)
                                    }
                                }}
                                className={`group flex w-52 shrink-0 flex-col gap-3 rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                                    dark
                                        ? 'border-white/10 bg-white/5 hover:border-brand-500/50 hover:bg-white/[0.08]'
                                        : 'border-zinc-200 bg-white shadow-card hover:border-brand-300 hover:shadow-card-hover'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${tool.color} shadow-sm`}
                                    >
                                        <ToolIcon iconRef={tool.icon} size={16} className="text-white" />
                                    </div>
                                    <div className="flex flex-col gap-0.5">
                                        <span
                                            className={`text-sm font-semibold leading-tight transition-colors ${dark ? 'text-white/90 group-hover:text-brand-400' : 'text-zinc-900 group-hover:text-brand-600'}`}
                                        >
                                            {tool.name}
                                        </span>
                                        {tool.isPremium && (
                                            <span className="badge-premium text-[10px] px-1.5 py-0">{tx('pro')}</span>
                                        )}
                                    </div>
                                </div>
                                <p
                                    className={`text-xs leading-relaxed line-clamp-2 ${dark ? 'text-white/40' : 'text-zinc-600'}`}
                                >
                                    {tool.description}
                                </p>
                            </Link>
                        )
                    })}
                </div>

                <style>{`
                    .scrollbar-none {
                        scrollbar-width: none;
                        -ms-overflow-style: none;
                    }
                    .scrollbar-none::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>
            </div>
        </div>
    )
}
