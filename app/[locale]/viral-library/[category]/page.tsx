import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageHero from '@/components/editorial/PageHero'
import { notFound, redirect } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import fs from 'fs'
import path from 'path'

interface CategoryConfig {
    id: string
    datasetFile: string
    groupKey: 'category' | 'niche' | 'flat'
}

const CATEGORIES: Record<string, CategoryConfig> = {
    hooks: {
        id: 'hooks',
        datasetFile: 'viral_hooks_dataset.json',
        groupKey: 'category',
    },
    'video-ideas': {
        id: 'video-ideas',
        datasetFile: 'viral_video_ideas_dataset.json',
        groupKey: 'niche',
    },
    hashtags: {
        id: 'hashtags',
        datasetFile: 'viral_hashtags_dataset.json',
        groupKey: 'niche',
    },
    'script-frameworks': {
        id: 'script-frameworks',
        datasetFile: 'viral_video_structures_dataset.json',
        groupKey: 'flat',
    },
    'content-plans': {
        id: 'content-plans',
        datasetFile: 'viral_content_plans_dataset.json',
        groupKey: 'niche',
    },
}

export default async function CategoryPage(props: { params: Promise<{ locale: string; category: string }> }) {
    const params = await props.params

    const { locale, category } = params
    const tx = await getTranslations({ locale, namespace: 'viral_library.category_page' })

    const config = CATEGORIES[category]
    if (!config) notFound()

    // Same Pro gate as the library hub, which shows the upgrade screen
    const session = await getServerSession(authOptions)
    if (session?.user?.plan !== 'pro') redirect(`/${locale}/viral-library`)

    const t = await getTranslations('library_categories')
    const navT = await getTranslations('nav')

    // Load data to get niches/categories
    const dataPath = path.join(process.cwd(), 'lib/data', config.datasetFile)
    let groups: string[] = []

    try {
        const fileContent = fs.readFileSync(dataPath, 'utf8')
        const data = JSON.parse(fileContent)

        if (config.groupKey === 'flat') {
            // Flat data doesn't have niches, we might want to redirect to a list view or show all
            // For now let's handle it as a single "General" group or custom handling
            groups = ['General']
        } else {
            groups = data.map((item: any) => item[config.groupKey])
        }
    } catch (error) {
        console.error(`Error loading library data for ${category}:`, error)
        groups = []
    }

    const categoryTitle = t(`${config.id.replace(/-/g, '_')}.title` as any)
    const categoryDescription = t(`${config.id.replace(/-/g, '_')}.description` as any)

    return (
        <div className="min-h-screen bg-[#f1eee7]">
            <Navbar />
            <main id="main-content">
                <PageHero
                    size="md"
                    eyebrow={navT('viral_library')}
                    title={categoryTitle}
                    lede={categoryDescription}
                    stripLeft={
                        <Link href={`/${locale}/viral-library`}>
                            ← {navT('viral_library')}
                        </Link>
                    }
                    stripRight={`01 — ${String(groups.length).padStart(2, '0')}`}
                />

                <section className="ed-wrap py-14">
                    <div className="ed-grid md:grid-cols-2 lg:grid-cols-3">
                        {groups.map((group, i) => (
                            <Link
                                key={group}
                                href={`/${locale}/viral-library/${category}/${group.toLowerCase().replace(/\s+/g, '-')}`}
                                className="ed-cell min-h-[130px] justify-between text-zinc-900"
                            >
                                <span className="ed-meta">{String(i + 1).padStart(2, '0')}</span>
                                <span className="flex items-end justify-between gap-4">
                                    <span className="font-display text-2xl font-bold leading-none tracking-[-0.05em]">{group}</span>
                                    <span aria-hidden="true">↗</span>
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>

                <section className="bg-zinc-900 py-20 text-zinc-50">
                    <div className="ed-wrap">
                        <h2 className="ed-h2 max-w-3xl">{tx('need_custom', { category: categoryTitle.toLowerCase() })}</h2>
                        <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400">
                            {tx('our_ai_tools_can_generate_thousands')}
                        </p>
                        <Link href={`/${locale}/tools`} className="ed-btn-lime mt-8">
                            {tx('explore_ai_tools')} <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
