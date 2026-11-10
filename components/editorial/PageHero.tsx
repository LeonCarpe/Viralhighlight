import type { ReactNode } from 'react'
import Image from 'next/image'
import '@/components/landing/landing.css'

interface PageHeroProps {
    eyebrow: string
    title: ReactNode
    lede?: ReactNode
    image?: { src: string; width: number; height: number }
    art?: ReactNode
    stripLeft?: ReactNode
    stripRight?: ReactNode
    size?: 'lg' | 'md'
    dark?: boolean
    children?: ReactNode
}

export default function PageHero({
    eyebrow,
    title,
    lede,
    image,
    art,
    stripLeft,
    stripRight,
    size = 'lg',
    dark = false,
    children,
}: PageHeroProps) {
    const hasArt = Boolean(image || art)
    const classes = ['hero', 'page-hero', size === 'md' && 'page-hero-md', !hasArt && 'page-hero-plain', dark && 'page-hero-dark']
        .filter(Boolean)
        .join(' ')

    return (
        <div className="vh-landing">
            <section className={classes}>
                <div className="hero-grain" />
                <div className="hero-inner">
                    <div className="hero-copy">
                        <div className={dark ? 'eyebrow eyebrow-light' : 'eyebrow'}>
                            <span className="eyebrow-line" /> {eyebrow}
                        </div>
                        <h1>{title}</h1>
                        {lede && <p className="hero-lede">{lede}</p>}
                        {children && <div className="hero-actions">{children}</div>}
                    </div>
                    {hasArt && (
                        <div className="page-hero-art" aria-hidden="true">
                            <div className="hero-art-backdrop" />
                            <div className="hero-sunburst">✳</div>
                            {image ? (
                                <div className="page-hero-photo">
                                    <Image src={image.src} alt="" width={image.width} height={image.height} priority />
                                </div>
                            ) : (
                                art
                            )}
                        </div>
                    )}
                </div>
                {(stripLeft || stripRight) && (
                    <div className="hero-bottom">
                        <div className="hero-bottom-label">{stripLeft}</div>
                        <div className="hero-bottom-right">{stripRight}</div>
                    </div>
                )}
            </section>
        </div>
    )
}
