import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { coreToolRegistry } from '@/lib/tools/registry'
import { getToolUrl } from '@/lib/utils'
import ToolsCarousel, { type CarouselTool } from '@/components/ToolsCarousel'
import { InstagramLogo, TikTokLogo, YouTubeLogo } from './PlatformLogos'
import './landing.css'

const CHART_HEIGHTS = ['32%', '50%', '42%', '65%', '58%', '82%', '72%', '100%', '86%']
const NICHE_CHIPS = ['a', 'b', 'c', 'd', 'e'] as const
const MANIFESTO_POINTS = ['m1', 'm2', 'm3'] as const

const em = (chunks: ReactNode) => <em>{chunks}</em>

interface LandingProps {
    locale: string
}

export function LandingAnnouncement() {
    const t = useTranslations('landing')
    return (
        <div className="vh-landing">
            <div className="announcement">
                <span className="announcement-dot" />
                {t('announcement')}
                <a href="#tools">
                    {t('announcement_link')} <span>↗</span>
                </a>
            </div>
        </div>
    )
}

export default function Landing({ locale }: LandingProps) {
    const t = useTranslations()
    const tools = Object.values(coreToolRegistry)
    const toolKey = (nameKey: string) => nameKey.split('.')[1]
    const toolName = (slug: string) => t(`tools.${toolKey(coreToolRegistry[slug].nameKey)}.name` as never)
    const toolDescription = (slug: string) => t(`tools.${toolKey(coreToolRegistry[slug].nameKey)}.description` as never)

    const carouselTools: CarouselTool[] = tools.map(tool => ({
        slug: tool.slug,
        name: toolName(tool.slug),
        description: toolDescription(tool.slug),
        icon: tool.icon,
        color: tool.color,
        href: getToolUrl(locale, tool.slug),
        isPremium: tool.isPremium,
    }))

    const trendsHref = `/${locale}/dashboard/trend-discovery`
    const libraryHref = `/${locale}/dashboard/saved-inspiration`

    return (
        <div className="vh-landing">
            {/* HERO */}
            <section className="hero">
                <div className="hero-grain" />
                <div className="hero-inner">
                    <div className="hero-copy">
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> {t('landing.hero_eyebrow')}
                        </div>
                        <h1>
                            {t.rich('landing.hero_title', {
                                hl: chunks => (
                                    <span className="headline-highlight">
                                        {chunks}
                                        <span className="headline-star">✳</span>
                                    </span>
                                ),
                            })}
                        </h1>
                        <p className="hero-lede">{t('landing.hero_lede')}</p>
                        <div className="hero-actions">
                            <Link className="button button-lime" href={`/${locale}/tools`}>
                                {t('landing.hero_cta')} <span>↗</span>
                            </Link>
                            <a className="text-link" href="#discover">
                                {t('landing.hero_secondary')} <span>↓</span>
                            </a>
                        </div>
                        <div className="hero-footnote">
                            <span className="tiny-check">✓</span> {t('landing.hero_footnote')}
                        </div>
                        <div className="hero-side-note pre">
                            {t('landing.deco.side_note')} <span>↘</span>
                        </div>
                    </div>

                    <div className="hero-art" aria-hidden="true">
                        <div className="hero-art-backdrop" />
                        <div className="hero-sunburst">✳</div>
                        <div className="hero-photo hero-photo-main">
                            <Image src="/img/chica3.png" alt="" width={406} height={400} priority />
                            <span className="photo-caption pre">{t('landing.deco.photo_caption')}</span>
                        </div>
                        <div className="hero-photo hero-photo-small">
                            <Image src="/img/chico.png" alt="" width={439} height={353} priority />
                        </div>
                        <div className="floating-ui profile-float">
                            <div className="float-top">
                                <span className="mini-avatar">VH</span>
                                <span>{t('landing.deco.profile_check')}</span>
                                <b>↗</b>
                            </div>
                            <div className="profile-number">
                                84.6<span>/100</span>
                            </div>
                            <div className="profile-meter">
                                <i />
                            </div>
                            <div className="float-muted">{t('landing.float_health')}</div>
                        </div>
                        <div className="floating-ui idea-float">
                            <span className="idea-icon">✦</span>
                            <div>
                                <small>{t('landing.float_idea_label')}</small>
                                <strong>{t('landing.float_idea')}</strong>
                            </div>
                            <span className="idea-arrow">↗</span>
                        </div>
                        <div className="sticker sticker-top pre">
                            {t('landing.deco.sticker_top')} <span>↘</span>
                        </div>
                        <div className="sticker sticker-bottom pre">{t('landing.deco.sticker_bottom')}</div>
                        <div className="hero-cross">＋</div>
                    </div>
                </div>

                <div className="hero-bottom">
                    <div className="hero-bottom-label">{t('landing.deco.bottom_label')}</div>
                    <div className="platform-list">
                        <span>
                            <TikTokLogo className="platform-tiktok" /> TikTok
                        </span>
                        <span>
                            <InstagramLogo className="platform-insta" /> Instagram
                        </span>
                        <span>
                            <YouTubeLogo className="platform-youtube" /> YouTube
                        </span>
                    </div>
                    <div className="hero-bottom-right">
                        {t('landing.deco.bottom_right')} <span>↗</span>
                    </div>
                </div>
            </section>

            {/* TOOL MARQUEE */}
            <section className="tool-strip" id="tools">
                <div className="strip-heading">
                    <span>{t('landing.strip_heading')}</span>
                    <span className="strip-count">01 — {String(tools.length).padStart(2, '0')}</span>
                </div>
                <ToolsCarousel tools={carouselTools} />
            </section>

            {/* DISCOVER */}
            <section className="discover-section" id="discover">
                <div className="discover-topline">
                    <span>{t('landing.deco.discover_top_left')}</span>
                    <span>{t('landing.deco.discover_top_right')} ↗</span>
                </div>
                <div className="discover-layout">
                    <div className="discover-copy">
                        <div className="eyebrow eyebrow-light">
                            <span className="eyebrow-line" /> {t('landing.discover_eyebrow')}
                        </div>
                        <h2>{t.rich('landing.discover_title', { em })}</h2>
                        <p>{t('landing.discover_text')}</p>
                        <Link className="button button-lime" href={trendsHref}>
                            {t('landing.discover_cta')} <span>↗</span>
                        </Link>
                        <div className="discover-index">
                            <strong>01</strong>
                            <span className="pre">{t('landing.deco.discover_index')}</span>
                        </div>
                    </div>
                    <div className="discover-collage" aria-hidden="true">
                        <div className="discover-image discover-image-one">
                            <Image src="/img/chico2.png" alt="" width={267} height={393} />
                            <span className="image-label">{t('landing.deco.image_label')}</span>
                        </div>
                        <div className="discover-image discover-image-two">
                            <Image src="/img/city.png" alt="" width={227} height={389} />
                        </div>
                        <div className="discover-image discover-image-three">
                            <Image src="/img/video.png" alt="" width={269} height={389} />
                        </div>
                        <div className="trend-tag trend-tag-one">
                            ↗ #dayinmylife <b>{t('landing.deco.tag_rising')}</b>
                        </div>
                        <div className="trend-tag trend-tag-two">✳ {t('landing.deco.tag_format')}</div>
                        <div className="discover-scribble pre">{t('landing.deco.scribble')}</div>
                        <div className="discover-stamp pre">
                            {t('landing.deco.stamp')}
                            <b>{t('landing.deco.stamp_live')}</b>
                        </div>
                    </div>
                </div>
            </section>

            {/* TOOLS SHOWCASE */}
            <section className="tools-showcase">
                <div className="section-heading">
                    <div>
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> {t('landing.showcase_eyebrow')}
                        </div>
                        <h2>{t.rich('landing.showcase_title', { em: chunks => <span>{chunks}</span> })}</h2>
                    </div>
                    <div className="section-heading-aside">
                        <p>{t('landing.showcase_text')}</p>
                        <Link className="text-link" href={`/${locale}/tools`}>
                            {t('landing.showcase_link')} <span>↗</span>
                        </Link>
                    </div>
                </div>

                <div className="showcase-grid">
                    <Link className="showcase-card showcase-card-large" href={getToolUrl(locale, 'profile-analyzer')}>
                        <div className="showcase-card-top">
                            <span>{t('landing.deco.card_analyse')}</span>
                            <span className="card-corner">↗</span>
                        </div>
                        <div className="showcase-visual analyzer-visual" aria-hidden="true">
                            <div className="mock-profile">
                                <div className="mock-profile-head">
                                    <span className="mock-avatar" />
                                    <div>
                                        <b>@yourhandle</b>
                                        <small>{t('landing.deco.mock_account')}</small>
                                    </div>
                                    <span className="mock-follow">+ {t('landing.deco.mock_follow')}</span>
                                </div>
                                <div className="mock-stats">
                                    <div>
                                        <b>128K</b>
                                        <small>{t('landing.deco.mock_followers')}</small>
                                    </div>
                                    <div>
                                        <b>8.4%</b>
                                        <small>{t('landing.deco.mock_engagement')}</small>
                                    </div>
                                    <div>
                                        <b>2.1M</b>
                                        <small>{t('landing.deco.mock_views')}</small>
                                    </div>
                                </div>
                                <div className="mock-chart">
                                    {CHART_HEIGHTS.map((height, i) => (
                                        <span key={i} style={{ height }} />
                                    ))}
                                </div>
                                <div className="mock-chart-label">
                                    {t('landing.deco.mock_growth')} <b>+24.8%</b>
                                </div>
                            </div>
                            <div className="score-bubble">
                                <small>{t('landing.deco.mock_score')}</small>
                                <b>92</b>
                                <span>{t('landing.deco.mock_excellent')} ↗</span>
                            </div>
                        </div>
                        <div className="showcase-card-bottom">
                            <div>
                                <h3>{toolName('profile-analyzer')}</h3>
                                <p>{toolDescription('profile-analyzer')}</p>
                            </div>
                            <span className="round-arrow">↗</span>
                        </div>
                    </Link>

                    <Link
                        className="showcase-card showcase-card-orange"
                        href={getToolUrl(locale, 'viral-trend-detector')}
                    >
                        <div className="showcase-card-top">
                            <span>{t('landing.deco.card_research')}</span>
                            <span className="card-corner">↗</span>
                        </div>
                        <div className="trend-visual" aria-hidden="true">
                            <div className="trend-visual-title">
                                {t('landing.deco.trend_title')} <span>● {t('landing.deco.stamp_live')}</span>
                            </div>
                            {(['01', '02', '03'] as const).map((rank, i) => (
                                <div className="trend-row" key={rank}>
                                    <span className="trend-rank">{rank}</span>
                                    <div>
                                        <b>{t(`landing.deco.trend_${i + 1}` as never)}</b>
                                        <small>{t(`landing.deco.trend_${i + 1}_sub` as never)}</small>
                                    </div>
                                    <strong>↗ {[84, 67, 52][i]}%</strong>
                                </div>
                            ))}
                            <div className="trend-orbit">✳</div>
                        </div>
                        <div className="showcase-card-bottom">
                            <div>
                                <h3>{toolName('viral-trend-detector')}</h3>
                                <p>{toolDescription('viral-trend-detector')}</p>
                            </div>
                            <span className="round-arrow">↗</span>
                        </div>
                    </Link>

                    <Link className="showcase-card showcase-card-lime" href={getToolUrl(locale, 'niche-finder')}>
                        <div className="showcase-card-top">
                            <span>{t('landing.deco.card_explore')}</span>
                            <span className="card-corner">↗</span>
                        </div>
                        <div className="niche-visual" aria-hidden="true">
                            <div className="niche-center pre">
                                {t('landing.deco.niche_center')}
                                <span>✳</span>
                            </div>
                            {NICHE_CHIPS.map(chip => (
                                <div className={`niche-chip niche-chip-${chip}`} key={chip}>
                                    {t(`landing.deco.niche_${chip}` as never)}
                                </div>
                            ))}
                            <div className="niche-dash dash-a" />
                            <div className="niche-dash dash-b" />
                            <div className="niche-dash dash-c" />
                        </div>
                        <div className="showcase-card-bottom">
                            <div>
                                <h3>{toolName('niche-finder')}</h3>
                                <p>{toolDescription('niche-finder')}</p>
                            </div>
                            <span className="round-arrow">↗</span>
                        </div>
                    </Link>
                </div>
            </section>

            {/* VIRAL LIBRARY */}
            <section className="library-section" id="library">
                <div className="library-header">
                    <div>
                        <div className="eyebrow">
                            <span className="eyebrow-line" /> {t('landing.library_eyebrow')}
                        </div>
                        <h2>{t.rich('landing.library_title', { em })}</h2>
                    </div>
                    <div className="library-header-right">
                        <p>{t('landing.library_text')}</p>
                        <Link className="button button-dark" href={libraryHref}>
                            {t('landing.library_cta')} <span>↗</span>
                        </Link>
                    </div>
                </div>
                <div className="library-board">
                    <div className="library-board-top">
                        <span>{t('landing.deco.board_left')}</span>
                        <span>
                            {t('landing.deco.board_center')} <b>✳</b>
                        </span>
                        <span>{t('landing.deco.board_right')} ↗</span>
                    </div>
                    <div className="library-masonry">
                        <article className="library-tile tile-tall">
                            <Image src="/img/chica_chat.png" alt="" width={356} height={312} />
                            <span className="tile-type">{t('landing.deco.tag_story')}</span>
                            <b>{t('landing.tile_story')}</b>
                            <span className="tile-open">↗</span>
                        </article>
                        <article className="library-tile tile-wide">
                            <Image src="/img/podcast.png" alt="" width={439} height={242} />
                            <span className="tile-type">{t('landing.deco.tag_video')}</span>
                            <b>{t('landing.tile_video')}</b>
                            <span className="tile-open">↗</span>
                        </article>
                        <article className="library-tile tile-note">
                            <span className="note-star">✳</span>
                            <small>{t('landing.tile_hook_label')}</small>
                            <b>{t('landing.tile_hook')}</b>
                            <span className="note-bottom">{t('landing.deco.note_bottom')} ↗</span>
                        </article>
                        <article className="library-tile tile-square">
                            <Image src="/img/ordenador.png" alt="" width={441} height={313} />
                            <span className="tile-type">{t('landing.deco.tag_desk')}</span>
                            <b>{t('landing.tile_desk')}</b>
                            <span className="tile-open">↗</span>
                        </article>
                        <article className="library-tile tile-orange">
                            <span className="orange-scribble">↗</span>
                            <small className="pre">{t('landing.deco.orange_small')}</small>
                            <b className="pre">{t('landing.deco.orange_big')}</b>
                        </article>
                    </div>
                </div>
            </section>

            {/* MANIFESTO */}
            <section className="manifesto-section">
                <div className="manifesto-left">
                    <div className="eyebrow eyebrow-light">
                        <span className="eyebrow-line" /> {t('landing.manifesto_eyebrow')}
                    </div>
                    <h2>{t.rich('landing.manifesto_title', { em })}</h2>
                    <div className="manifesto-photo" aria-hidden="true">
                        <Image src="/img/notas.png" alt="" width={374} height={359} />
                    </div>
                    <div className="manifesto-mark">
                        VH<span>®</span>
                    </div>
                </div>
                <div className="manifesto-right">
                    <p className="manifesto-statement">{t('landing.manifesto_statement')}</p>
                    {MANIFESTO_POINTS.map((point, i) => (
                        <div className="manifesto-detail" key={point}>
                            <span>0{i + 1}</span>
                            <p>
                                <b>{t(`landing.${point}_title` as never)}</b>
                                <br />
                                {t(`landing.${point}_text` as never)}
                            </p>
                        </div>
                    ))}
                    <Link className="button button-lime" href={`/${locale}/tools`}>
                        {t('landing.manifesto_cta')} <span>↗</span>
                    </Link>
                </div>
            </section>

            {/* PRICING */}
            <section className="pricing-section" id="pricing">
                <div className="pricing-intro">
                    <div className="eyebrow">
                        <span className="eyebrow-line" /> {t('landing.pricing_eyebrow')}
                    </div>
                    <h2>{t.rich('landing.pricing_title', { em })}</h2>
                    <p>{t('landing.pricing_text')}</p>
                    <div className="pricing-doodle">✳</div>
                </div>
                <div className="pricing-options">
                    <article className="price-card">
                        <div className="price-card-top">
                            <span>{t('landing.deco.price_free_label')}</span>
                            <span className="price-symbol">↗</span>
                        </div>
                        <h3>{t('pricing.free_name')}</h3>
                        <div className="price-amount">
                            {t('pricing.free_price')}
                            <span> / {t('pricing_home.forever')}</span>
                        </div>
                        <p>{t('landing.pricing_free_text')}</p>
                        <ul>
                            {(t.raw('pricing_home.features_free') as string[]).map(feature => (
                                <li key={feature}>{feature}</li>
                            ))}
                        </ul>
                        <Link className="button button-dark button-full" href={`/${locale}/signup`}>
                            {t('pricing.cta_free')} <span>↗</span>
                        </Link>
                    </article>
                    <article className="price-card price-card-dark">
                        <div className="price-card-top">
                            <span>{t('landing.deco.price_pack_label')}</span>
                            <span className="price-symbol">✳</span>
                        </div>
                        <span className="price-label">{t('pricing_home.most_popular')}</span>
                        <h3>{t('pricing_home.credits_label')}</h3>
                        <div className="price-amount">
                            {t('pricing_home.credits_price')}
                            <span> / {t('pricing_home.credits_per_pack')}</span>
                        </div>
                        <p>{t('landing.pricing_pack_text')}</p>
                        <ul>
                            {(t.raw('pricing_home.features_credits') as string[]).map(feature => (
                                <li key={feature}>{feature}</li>
                            ))}
                        </ul>
                        <Link className="button button-lime button-full" href={`/${locale}/pricing`}>
                            {t('pricing_home.cta_credits')} <span>↗</span>
                        </Link>
                    </article>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="final-cta">
                <div className="cta-pattern" aria-hidden="true">
                    ✳　↗　✳　↗　✳
                </div>
                <div className="cta-content">
                    <div className="eyebrow">
                        <span className="eyebrow-line" /> {t('landing.cta_eyebrow')}
                    </div>
                    <h2>{t.rich('landing.cta_title', { em })}</h2>
                    <p>{t('landing.cta_text')}</p>
                    <Link className="button button-dark" href={`/${locale}/signup`}>
                        {t('landing.cta_button')} <span>↗</span>
                    </Link>
                </div>
                <div className="cta-photo" aria-hidden="true">
                    <Image src="/img/go_viral.png" alt="" width={368} height={300} />
                </div>
            </section>
        </div>
    )
}
