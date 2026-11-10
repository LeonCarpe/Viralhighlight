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
}

const SPEED = 0.6 // px per frame at 60 fps
const ACCENT_CYCLE = 6
const ACCENTS: Record<number, string> = { 0: 'strip-tool-lime', 2: 'strip-tool-orange' }

export default function ToolsCarousel({ tools }: ToolsCarouselProps) {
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
        if (!containerRef.current?.matches(':hover')) pausedRef.current = false
    }, [])

    return (
        <div className="tool-marquee">
            <div
                ref={containerRef}
                className="tool-marquee-track"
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
                <div className="tool-marquee-row">
                    {list.map((tool, i) => {
                        // Only the middle third is accessible to keyboard/screen readers
                        const isMiddle = !expanded || (i >= tools.length && i < tools.length * 2)
                        // Accent by position within one set, so colours do not jump when the loop wraps
                        const accent = ACCENTS[(i % tools.length) % ACCENT_CYCLE] ?? ''
                        return (
                            <a
                                key={`${tool.slug}-${i}`}
                                href={tool.href}
                                onClick={e => {
                                    if (didDrag.current) e.preventDefault()
                                }}
                                tabIndex={isMiddle ? 0 : -1}
                                aria-hidden={!isMiddle}
                                draggable={false}
                                title={tool.description}
                                className={`strip-tool ${accent}`}
                            >
                                <span className="strip-icon">
                                    <ToolIcon iconRef={tool.icon} size={24} />
                                </span>
                                <span className="strip-tool-name">
                                    {tool.name}
                                    {tool.isPremium && (
                                        <>
                                            <br />
                                            <span className="strip-pro">{tx('pro')}</span>
                                        </>
                                    )}
                                </span>
                                <span className="strip-arrow">↗</span>
                            </a>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}
