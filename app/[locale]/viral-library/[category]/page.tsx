import { getTranslations } from 'next-intl/server'
import Link from 'next/link'
import { ChevronRight, ArrowLeft } from 'lucide-react'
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
        <div className="min-h-screen bg-[#FDFCFB] pt-32 pb-20 px-4 md:px-8">
            <div className="max-w-6xl mx-auto">
                <Link
                    href={`/${locale}/viral-library`}
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-black mb-12 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    {navT('viral_library')}
                </Link>

                <div className="mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold text-black mb-6 tracking-tight">{categoryTitle}</h1>
                    <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">{categoryDescription}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {groups.map(group => (
                        <Link
                            key={group}
                            href={`/${locale}/viral-library/${category}/${group.toLowerCase().replace(/\s+/g, '-')}`}
                            className="bg-white border border-gray-200 rounded-3xl p-8 hover:border-black transition-all hover:shadow-xl group"
                        >
                            <div className="flex justify-between items-center">
                                <span className="text-xl font-bold text-black">{group}</span>
                                <ChevronRight className="w-6 h-6 text-gray-300 group-hover:text-black transition-colors" />
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="mt-24 p-12 bg-black rounded-[2.5rem] text-center text-white relative overflow-hidden">
                    <div className="relative z-10">
                        <h2 className="text-3xl font-bold mb-6 italic tracking-tight">
                            {tx('need_custom', { category: categoryTitle.toLowerCase() })}
                        </h2>
                        <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
                            {tx('our_ai_tools_can_generate_thousands')}
                        </p>
                        <Link
                            href={`/${locale}/tools`}
                            className="inline-block bg-white text-black px-10 py-5 rounded-full font-bold hover:bg-gray-100 transition-all hover:scale-105"
                        >
                            {tx('explore_ai_tools')}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
