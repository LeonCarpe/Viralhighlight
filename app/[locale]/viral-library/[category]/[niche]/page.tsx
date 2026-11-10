import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Copy } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PageHero from '@/components/editorial/PageHero';
import { notFound } from 'next/navigation';
import fs from 'fs';
import path from 'path';

interface CategoryConfig {
    id: string;
    datasetFile: string;
    groupKey: 'category' | 'niche' | 'flat';
    itemKey: string;
}

const CATEGORIES: Record<string, CategoryConfig> = {
    'hooks': {
        id: 'hooks',
        datasetFile: 'viral_hooks_dataset.json',
        groupKey: 'category',
        itemKey: 'hooks'
    },
    'video-ideas': {
        id: 'video-ideas',
        datasetFile: 'viral_video_ideas_dataset.json',
        groupKey: 'niche',
        itemKey: 'ideas'
    },
    'hashtags': {
        id: 'hashtags',
        datasetFile: 'viral_hashtags_dataset.json',
        groupKey: 'niche',
        itemKey: 'hashtags'
    },
    'script-frameworks': {
        id: 'script-frameworks',
        datasetFile: 'viral_video_structures_dataset.json',
        groupKey: 'flat',
        itemKey: ''
    },
    'content-plans': {
        id: 'content-plans',
        datasetFile: 'viral_content_plans_dataset.json',
        groupKey: 'niche',
        itemKey: 'days'
    }
};

export default async function NichePage(
    props: {
        params: Promise<{ locale: string, category: string, niche: string }>
    }
) {
    const params = await props.params;

    const {
        locale,
        category,
        niche
    } = params;

    const config = CATEGORIES[category];
    if (!config) notFound();

    const t = await getTranslations('library_categories');
    const navT = await getTranslations('nav');
    const tx = await getTranslations('viral_library.niche_page');

    // Load data
    const dataPath = path.join(process.cwd(), 'lib/data', config.datasetFile);
    let nicheData: any = null;
    let items: any[] = [];
    let nicheName = '';

    try {
        const fileContent = fs.readFileSync(dataPath, 'utf8');
        const data = JSON.parse(fileContent);

        if (config.groupKey === 'flat') {
            items = data;
            nicheName = tx('frameworks');
        } else {
            // Find the niche by slug
            nicheData = data.find((item: any) =>
                item[config.groupKey].toLowerCase().replace(/\s+/g, '-') === niche
            );
            if (!nicheData) notFound();
            items = nicheData[config.itemKey];
            nicheName = nicheData[config.groupKey];
        }
    } catch (error) {
        console.error(`Error loading library data for ${category}/${niche}:`, error);
        notFound();
    }

    const categoryTitle = t(`${config.id.replace(/-/g, '_')}.title` as any);

    return (
        <div className="min-h-screen bg-[#f1eee7]">
            <Navbar />
            <main id="main-content">
                <PageHero
                    size="md"
                    eyebrow={`${categoryTitle} / ${nicheName}`}
                    title={`Viral ${nicheName} ${categoryTitle}`}
                    lede={tx('intro', { category: categoryTitle.toLowerCase(), niche: nicheName })}
                    stripLeft={<Link href={`/${locale}/viral-library/${category}`}>← {categoryTitle}</Link>}
                    stripRight={`01 — ${String(items.length).padStart(2, '0')}`}
                />

                <section className="ed-wrap py-14">
                <div className="border-t border-zinc-900/20">
                    {items.map((item, idx) => (
                        <div
                            key={idx}
                            className="group border-b border-zinc-900/20 px-2 py-8 transition-colors hover:bg-white sm:px-6"
                        >
                            {category === 'hooks' && (
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex-1">
                                        <span className="ed-meta mb-3 block">{tx('topic', { topic: item.topic })}</span>
                                        <p className="font-display text-2xl font-bold leading-tight tracking-[-0.04em] text-zinc-900 sm:text-3xl">"{item.hook}"</p>
                                    </div>
                                    <button className="flex items-center gap-2 self-start border border-zinc-900 px-5 py-2.5 text-xs font-extrabold text-zinc-900 transition-colors hover:bg-zinc-900 hover:text-white md:self-center">
                                        <Copy className="w-4 h-4" />
                                        {tx('copy_hook')}
                                    </button>
                                </div>
                            )}

                            {category === 'video-ideas' && (
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className="ed-tag">{item.format}</span>
                                    </div>
                                    <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.04em] text-zinc-900 sm:text-3xl">"{item.hook}"</h3>
                                    <p className="text-gray-600 text-lg leading-relaxed">{item.videoIdea}</p>
                                </div>
                            )}

                            {category === 'hashtags' && (
                                <div className="flex items-center justify-between">
                                    <span className="font-display text-2xl font-bold tracking-[-0.04em] text-zinc-900">{item.hashtag}</span>
                                    <span className={`px-2 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.08em] ${item.competition === 'popular' ? 'bg-zinc-900 text-brand-300' :
                                            item.competition === 'medium' ? 'bg-accent-500 text-zinc-900' : 'bg-brand-300 text-zinc-900'
                                        }`}>
                                        {item.competition}
                                    </span>
                                </div>
                            )}

                            {category === 'script-frameworks' && (
                                <div className="flex flex-col gap-6">
                                    <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-zinc-900">{item.structureName}</h3>
                                    <div className="bg-zinc-100 p-6">
                                        <p className="ed-meta mb-4">{tx('content_flow')}</p>
                                        <ul className="space-y-3">
                                            {item.contentFlow.map((step: string, sIdx: number) => (
                                                <li key={sIdx} className="flex gap-3 text-gray-700">
                                                    <span className="font-bold text-black">{sIdx + 1}.</span>
                                                    {step}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <p className="text-gray-500 italic"><span className="font-bold not-italic text-black mr-2">{tx('cta_label')}</span>{item.ctaExample}</p>
                                </div>
                            )}

                            {category === 'content-plans' && (
                                <div className="flex flex-col md:flex-row gap-6">
                                    <div className="flex h-16 w-16 flex-shrink-0 -rotate-3 items-center justify-center bg-brand-300 font-display text-zinc-900">
                                        <span className="text-2xl font-bold">D{item.day}</span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="ed-tag">{item.format}</span>
                                        </div>
                                        <h3 className="mb-2 font-display text-xl font-bold tracking-[-0.04em] text-zinc-900">{item.hook}</h3>
                                        <p className="text-gray-600 leading-relaxed">{item.idea}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                </section>

                <section className="bg-accent-500 py-20 text-zinc-900">
                    <div className="ed-wrap">
                        <h2 className="ed-h2 max-w-3xl">{tx('automate', { niche: nicheName })}</h2>
                        <p className="mt-5 max-w-xl text-sm leading-relaxed">{tx('stop_guessing_use_our_ai_tools')}</p>
                        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                            <Link href={`/${locale}/tools`} className="ed-btn-dark">
                                {tx('all_ai_tools')} <span aria-hidden="true">↗</span>
                            </Link>
                            <Link href={`/${locale}/tools/hook-generator`} className="ed-btn-line">
                                {tx('generate_custom_hooks')} <span aria-hidden="true">↗</span>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    );
}
