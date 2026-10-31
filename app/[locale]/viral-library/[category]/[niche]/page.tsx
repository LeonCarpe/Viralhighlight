import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Copy } from 'lucide-react';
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
        <div className="min-h-screen bg-[#FDFCFB] pt-32 pb-20 px-4 md:px-8">
            <div className="max-w-6xl mx-auto">
                <Link
                    href={`/${locale}/viral-library/${category}`}
                    className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-black mb-12 transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
                    {categoryTitle}
                </Link>

                <div className="mb-16">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="px-4 py-1 bg-black text-white text-xs font-bold rounded-full uppercase tracking-widest">
                            {categoryTitle}
                        </span>
                        <span className="text-gray-400">•</span>
                        <span className="text-gray-500 font-medium">{nicheName}</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold text-black mb-6 tracking-tight">
                        Viral {nicheName} {categoryTitle}
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">
                        {tx('intro', { category: categoryTitle.toLowerCase(), niche: nicheName })}
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-6">
                    {items.map((item, idx) => (
                        <div
                            key={idx}
                            className="bg-white border border-gray-200 rounded-[2rem] p-8 hover:border-black transition-all group"
                        >
                            {category === 'hooks' && (
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex-1">
                                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 block">{tx('topic', { topic: item.topic })}</span>
                                        <p className="text-2xl font-bold text-black leading-tight">"{item.hook}"</p>
                                    </div>
                                    <button className="flex items-center gap-2 px-6 py-3 bg-gray-50 hover:bg-black hover:text-white rounded-full transition-all text-sm font-bold self-start md:self-center">
                                        <Copy className="w-4 h-4" />
                                        {tx('copy_hook')}
                                    </button>
                                </div>
                            )}

                            {category === 'video-ideas' && (
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-2">
                                        <span className="px-3 py-1 bg-purple-50 text-purple-600 text-[10px] font-bold rounded-full uppercase tracking-wider">{item.format}</span>
                                    </div>
                                    <h3 className="text-2xl font-bold text-black leading-tight">"{item.hook}"</h3>
                                    <p className="text-gray-600 text-lg leading-relaxed">{item.videoIdea}</p>
                                </div>
                            )}

                            {category === 'hashtags' && (
                                <div className="flex items-center justify-between">
                                    <span className="text-2xl font-bold text-black tracking-tight">{item.hashtag}</span>
                                    <span className={`px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest ${item.competition === 'popular' ? 'bg-red-50 text-red-600' :
                                            item.competition === 'medium' ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'
                                        }`}>
                                        {item.competition}
                                    </span>
                                </div>
                            )}

                            {category === 'script-frameworks' && (
                                <div className="flex flex-col gap-6">
                                    <h3 className="text-2xl font-bold text-black">{item.structureName}</h3>
                                    <div className="bg-gray-50 rounded-2xl p-6">
                                        <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">{tx('content_flow')}</p>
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
                                    <div className="w-16 h-16 bg-black text-white rounded-2xl flex items-center justify-center flex-shrink-0">
                                        <span className="text-2xl font-bold">D{item.day}</span>
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <span className="px-3 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-full uppercase tracking-wider">{item.format}</span>
                                        </div>
                                        <h3 className="text-xl font-bold text-black mb-2">{item.hook}</h3>
                                        <p className="text-gray-600 leading-relaxed">{item.idea}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-24 p-12 bg-white border border-gray-100 rounded-[2.5rem] text-center relative overflow-hidden shadow-sm">
                    <h2 className="text-3xl font-bold mb-6 tracking-tight text-black">
                        {tx('automate', { niche: nicheName })}
                    </h2>
                    <p className="text-gray-600 text-lg mb-10 max-w-xl mx-auto leading-relaxed">
                        {tx('stop_guessing_use_our_ai_tools')}
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            href={`/${locale}/tools`}
                            className="inline-flex items-center justify-center bg-black text-white px-10 py-5 rounded-full font-bold hover:bg-gray-800 transition-all"
                        >
                            {tx('all_ai_tools')}
                        </Link>
                        <Link
                            href={`/${locale}/tools/hook-generator`}
                            className="inline-flex items-center justify-center bg-white border border-gray-200 text-black px-10 py-5 rounded-full font-bold hover:border-black transition-all"
                        >
                            {tx('generate_custom_hooks')}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
