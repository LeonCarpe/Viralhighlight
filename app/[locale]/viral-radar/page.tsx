import { Metadata } from 'next'
import { getLocale, getTranslations } from 'next-intl/server'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ViralRadarFeed from '@/components/viral-radar/ViralRadarFeed'
import { Flame, Zap, TrendingUp, Sparkles } from 'lucide-react'

const BASE_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params
    const es = locale === 'es'

    return {
        title: es
            ? 'Viral Radar — Descubre los Vídeos Virales que Están Arrasando Ahora | ViralHighlight'
            : 'Viral Radar — Discover What\'s Going Viral Right Now | ViralHighlight',
        description: es
            ? 'Analiza los vídeos virales más potentes de TikTok, Instagram y YouTube. Entiende por qué se viralizaron y adapta sus estrategias a tu contenido.'
            : 'Browse the most powerful viral videos on TikTok, Instagram, and YouTube. Understand why they went viral and adapt their strategies to your content.',
        alternates: {
            canonical: `${BASE_URL}/${locale}/viral-radar`,
            languages: {
                en: `${BASE_URL}/en/viral-radar`,
                es: `${BASE_URL}/es/viral-radar`,
                'x-default': `${BASE_URL}/en/viral-radar`,
            },
        },
    }
}

export default async function ViralRadarPage() {
    const locale = await getLocale()
    const es = locale === 'es'

    const features = [
        {
            icon: <Flame className="w-5 h-5 text-red-500" />,
            bg: 'bg-red-50',
            title: es ? 'Vídeos virales reales' : 'Real viral videos',
            desc: es
                ? 'Colección curada de los vídeos con mayor rendimiento en cada nicho'
                : 'Curated collection of top-performing videos across every niche',
        },
        {
            icon: <Sparkles className="w-5 h-5 text-violet-500" />,
            bg: 'bg-violet-50',
            title: es ? 'Análisis IA del hook' : 'AI hook analysis',
            desc: es
                ? 'Cada vídeo incluye un desglose del hook, la estructura y por qué funcionó'
                : 'Every video includes a breakdown of its hook, structure, and why it worked',
        },
        {
            icon: <TrendingUp className="w-5 h-5 text-green-500" />,
            bg: 'bg-green-50',
            title: es ? 'Filtros por nicho' : 'Niche filters',
            desc: es
                ? 'Filtra por plataforma, nicho y tipo de hook para encontrar exactamente lo que necesitas'
                : 'Filter by platform, niche, and hook type to find exactly what you need',
        },
        {
            icon: <Zap className="w-5 h-5 text-amber-500" />,
            bg: 'bg-amber-50',
            title: es ? 'Copia el hook al instante' : 'Copy the hook instantly',
            desc: es
                ? 'Un clic para copiar cualquier hook viral y adaptarlo a tu contenido'
                : 'One click to copy any viral hook and adapt it to your content',
        },
    ]

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* ── Hero ─────────────────────────────────────── */}
            <section className="bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white pt-16 pb-14 px-4 sm:px-6">
                <div className="mx-auto max-w-4xl text-center">
                    {/* Live badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/20 text-red-300 text-xs font-bold uppercase tracking-wider border border-red-500/30 mb-5">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-400" />
                        </span>
                        {es ? 'Base de datos actualizada' : 'Curated database'}
                    </div>

                    <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                        {es ? (
                            <>Descubre qué <span className="text-red-400">se está viralizando</span> ahora</>
                        ) : (
                            <>Discover what&apos;s <span className="text-red-400">going viral</span> right now</>
                        )}
                    </h1>

                    <p className="mt-4 text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        {es
                            ? 'Los vídeos virales más potentes de TikTok, Instagram y YouTube con análisis IA de por qué funcionaron. Aprende de los mejores.'
                            : 'The most powerful viral videos from TikTok, Instagram, and YouTube with AI analysis of why they worked. Learn from the best.'}
                    </p>

                    {/* Feature pills */}
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        {features.map(f => (
                            <div key={f.title} className="flex items-center gap-2 bg-white/10 rounded-full px-4 py-2 text-sm text-white/90">
                                {f.icon}
                                <span className="font-medium">{f.title}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Feed ─────────────────────────────────────── */}
            <section className="py-10 px-4 sm:px-6">
                <div className="mx-auto max-w-7xl">
                    <ViralRadarFeed locale={locale} />
                </div>
            </section>

            {/* ── CTA ──────────────────────────────────────── */}
            <section className="bg-brand-900 py-14 px-4 sm:px-6 text-white">
                <div className="mx-auto max-w-3xl text-center">
                    <h2 className="text-2xl font-extrabold">
                        {es
                            ? '¿Quieres crear contenido como estos vídeos?'
                            : 'Want to create content like these videos?'}
                    </h2>
                    <p className="mt-3 text-brand-200 text-sm leading-relaxed max-w-xl mx-auto">
                        {es
                            ? 'Usa nuestras herramientas de IA para generar hooks, captions e ideas de vídeo basadas en los patrones que hacen viral el contenido.'
                            : 'Use our AI tools to generate hooks, captions, and video ideas based on the patterns that make content go viral.'}
                    </p>
                    <a
                        href={`/${locale}/tools`}
                        className="mt-8 inline-flex items-center gap-2 px-8 py-3.5 bg-white text-brand-900 font-bold rounded-xl hover:bg-brand-50 transition-colors shadow-lg"
                    >
                        <Zap className="w-4 h-4" />
                        {es ? 'Explorar herramientas de IA' : 'Explore AI tools'}
                    </a>
                </div>
            </section>

            <Footer />
        </div>
    )
}
