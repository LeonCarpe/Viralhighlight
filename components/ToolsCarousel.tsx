'use client'

import Link from 'next/link'
import { useRef, useState, useCallback } from 'react'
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

export default function ToolsCarousel({ tools, dark = false }: ToolsCarouselProps) {
    const [paused, setPaused] = useState(false)
    const trackRef = useRef<HTMLDivElement>(null)

    // Drag state
    const isDragging = useRef(false)
    const dragStartX = useRef(0)
    const scrollStartLeft = useRef(0)
    const containerRef = useRef<HTMLDivElement>(null)
    const didDrag = useRef(false)

    // Duplicate for seamless infinite loop
    const doubled = [...tools, ...tools]

    const fadeMaskFrom = dark ? 'from-zinc-950' : 'from-white'

    const onPointerDown = useCallback((e: React.PointerEvent) => {
        isDragging.current = true
        didDrag.current = false
        dragStartX.current = e.clientX
        scrollStartLeft.current = containerRef.current?.scrollLeft ?? 0
        containerRef.current?.setPointerCapture(e.pointerId)
        setPaused(true)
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
        // Keep paused only while hovering, otherwise resume
        if (!containerRef.current?.matches(':hover')) setPaused(false)
    }, [])

    return (
        <div
            ref={containerRef}
            className="relative overflow-x-auto overflow-y-hidden scrollbar-none"
            style={{ cursor: isDragging.current ? 'grabbing' : 'grab' }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => { if (!isDragging.current) setPaused(false) }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
        >
            {/* Left fade mask */}
            <div className={`pointer-events-none absolute left-0 top-0 z-10 h-full w-24 bg-gradient-to-r ${fadeMaskFrom} to-transparent`} />
            {/* Right fade mask */}
            <div className={`pointer-events-none absolute right-0 top-0 z-10 h-full w-24 bg-gradient-to-l ${fadeMaskFrom} to-transparent`} />

            <div
                ref={trackRef}
                className="flex gap-4 px-2 py-2"
                style={{
                    width: 'max-content',
                    animation: paused
                        ? 'carousel-scroll 140s linear infinite paused'
                        : 'carousel-scroll 140s linear infinite',
                    userSelect: 'none',
                }}
            >
                {doubled.map((tool, i) => (
                    <Link
                        key={`${tool.slug}-${i}`}
                        href={tool.href}
                        tabIndex={i >= tools.length ? -1 : 0}
                        aria-hidden={i >= tools.length}
                        draggable={false}
                        onClick={e => { if (didDrag.current) e.preventDefault() }}
                        className={`group flex w-52 shrink-0 flex-col gap-3 rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                            dark
                                ? 'border-white/10 bg-white/5 hover:border-brand-500/50 hover:bg-white/[0.08]'
                                : 'border-zinc-200 bg-white shadow-card hover:border-brand-300 hover:shadow-card-hover'
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${tool.color} shadow-sm`}>
                                <ToolIcon iconRef={tool.icon} size={16} className="text-white" />
                            </div>
                            <div className="flex flex-col gap-0.5">
                                <span className={`text-sm font-semibold leading-tight transition-colors ${dark ? 'text-white/90 group-hover:text-brand-400' : 'text-zinc-900 group-hover:text-brand-600'}`}>
                                    {tool.name}
                                </span>
                                {tool.isPremium && (
                                    <span className="badge-premium text-[10px] px-1.5 py-0">PRO</span>
                                )}
                            </div>
                        </div>
                        <p className={`text-xs leading-relaxed line-clamp-2 ${dark ? 'text-white/40' : 'text-zinc-400'}`}>
                            {tool.description}
                        </p>
                    </Link>
                ))}
            </div>

            <style>{`
                @keyframes carousel-scroll {
                    from { transform: translateX(0); }
                    to   { transform: translateX(-50%); }
                }
                .scrollbar-none {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .scrollbar-none::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </div>
    )
}
