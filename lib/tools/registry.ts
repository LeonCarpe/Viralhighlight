import { z } from 'zod'

export type Platform = 'tiktok' | 'instagram' | 'youtube'

export interface ToolConfig {
    slug: string
    nameKey: string
    descriptionKey: string
    category: Platform | 'general' | 'ideation' | 'writing' | 'analytics'
    isPremium: boolean
    icon: string
    color: string
    // Max tokens for AI generation — default 1000, increase for long-form tools
    maxTokens?: number
    // Optional: only present on SEO tools loaded server-side (not serialized to client components)
    inputSchema?: z.ZodSchema
}

/**
 * CORE TOOLS REGISTRY (Main Tools - Top 20)
 * Hardcoded metadata for stability and speed.
 */
export const coreToolRegistry: Record<string, ToolConfig> = {
    'hook-generator': {
        slug: 'hook-generator',
        nameKey: 'tools.hook_generator.name',
        descriptionKey: 'tools.hook_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'Magnet',
        color: 'from-zinc-900 to-zinc-900'
    },
    'hashtag-generator': {
        slug: 'hashtag-generator',
        nameKey: 'tools.hashtag_generator.name',
        descriptionKey: 'tools.hashtag_generator.description',
        category: 'instagram',
        isPremium: false,
        icon: 'Hash',
        color: 'from-zinc-900 to-zinc-900'
    },
    'video-ideas': {
        slug: 'video-ideas',
        nameKey: 'tools.video_ideas.name',
        descriptionKey: 'tools.video_ideas.description',
        category: 'ideation',
        isPremium: false,
        icon: 'Sparkles',
        color: 'from-zinc-900 to-zinc-900'
    },
    'title-generator': {
        slug: 'title-generator',
        nameKey: 'tools.title_generator.name',
        descriptionKey: 'tools.title_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'Type',
        color: 'from-zinc-900 to-zinc-900'
    },
    'caption-generator': {
        slug: 'caption-generator',
        nameKey: 'tools.caption_generator.name',
        descriptionKey: 'tools.caption_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'MessageSquareText',
        color: 'from-zinc-900 to-zinc-900'
    },
    'profile-analyzer': {
        slug: 'profile-analyzer',
        nameKey: 'tools.profile_analyzer.name',
        descriptionKey: 'tools.profile_analyzer.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Search',
        color: 'from-zinc-900 to-zinc-900'
    },
    'viral-trend-detector': {
        slug: 'viral-trend-detector',
        nameKey: 'tools.viral_trend_detector.name',
        descriptionKey: 'tools.viral_trend_detector.description',
        category: 'ideation',
        isPremium: false,
        icon: 'TrendingUp',
        color: 'from-zinc-900 to-zinc-900'
    },
    'niche-finder': {
        slug: 'niche-finder',
        nameKey: 'tools.niche_finder.name',
        descriptionKey: 'tools.niche_finder.description',
        category: 'ideation',
        isPremium: false,
        icon: 'Target',
        color: 'from-zinc-900 to-zinc-900'
    },
    'best-posting-time': {
        slug: 'best-posting-time',
        nameKey: 'tools.best_posting_time.name',
        descriptionKey: 'tools.best_posting_time.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Clock',
        color: 'from-zinc-900 to-zinc-900'
    },
    'script-generator': {
        slug: 'script-generator',
        nameKey: 'tools.script_generator.name',
        descriptionKey: 'tools.script_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'Play',
        color: 'from-zinc-900 to-zinc-900',
        maxTokens: 2000,
    },
    'engagement-calculator': {
        slug: 'engagement-calculator',
        nameKey: 'tools.engagement_calculator.name',
        descriptionKey: 'tools.engagement_calculator.description',
        category: 'analytics',
        isPremium: false,
        icon: 'PieChart',
        color: 'from-zinc-900 to-zinc-900'
    },
    'bio-generator': {
        slug: 'bio-generator',
        nameKey: 'tools.bio_generator.name',
        descriptionKey: 'tools.bio_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'User',
        color: 'from-zinc-900 to-zinc-900'
    },
    'username-generator': {
        slug: 'username-generator',
        nameKey: 'tools.username_generator.name',
        descriptionKey: 'tools.username_generator.description',
        category: 'ideation',
        isPremium: false,
        icon: 'AtSign',
        color: 'from-zinc-900 to-zinc-900'
    },
    'viral-video-analyzer': {
        slug: 'viral-video-analyzer',
        nameKey: 'tools.viral_video_analyzer.name',
        descriptionKey: 'tools.viral_video_analyzer.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Video',
        color: 'from-zinc-900 to-zinc-900'
    },
    'competitor-analyzer': {
        slug: 'competitor-analyzer',
        nameKey: 'tools.competitor_analyzer.name',
        descriptionKey: 'tools.competitor_analyzer.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Users',
        color: 'from-zinc-900 to-zinc-900'
    },
    'video-predictor': {
        slug: 'video-predictor',
        nameKey: 'tools.video_predictor.name',
        descriptionKey: 'tools.video_predictor.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Zap',
        color: 'from-zinc-900 to-zinc-900'
    },
    'content-gap-analyzer': {
        slug: 'content-gap-analyzer',
        nameKey: 'tools.content_gap_analyzer.name',
        descriptionKey: 'tools.content_gap_analyzer.description',
        category: 'analytics',
        isPremium: false,
        icon: 'Puzzle',
        color: 'from-zinc-900 to-zinc-900'
    },
    'emoji-generator': {
        slug: 'emoji-generator',
        nameKey: 'tools.emoji_generator.name',
        descriptionKey: 'tools.emoji_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'Smile',
        color: 'from-zinc-900 to-zinc-900'
    },
    'character-counter': {
        slug: 'character-counter',
        nameKey: 'tools.character_counter.name',
        descriptionKey: 'tools.character_counter.description',
        category: 'general',
        isPremium: false,
        icon: 'Binary',
        color: 'from-zinc-900 to-zinc-900'
    },
    'cta-generator': {
        slug: 'cta-generator',
        nameKey: 'tools.cta_generator.name',
        descriptionKey: 'tools.cta_generator.description',
        category: 'writing',
        isPremium: false,
        icon: 'MousePointer2',
        color: 'from-zinc-900 to-zinc-900'
    },
}

export const toolList = Object.values(coreToolRegistry)
export const toolRegistry = coreToolRegistry

// Module-level cache — avoids re-importing processors on every generation request
const processorCache = new Map<string, { buildPrompt: (...args: unknown[]) => unknown; parseOutput?: (...args: unknown[]) => unknown } | null>()

/**
 * Gets the actual processing logic for a tool.
 * Cached at module level to avoid repeated dynamic imports.
 */
export async function getToolProcessor(slug: string) {
    if (processorCache.has(slug)) return processorCache.get(slug) ?? null
    try {
        const processorModule = await import(`../../app/[locale]/tools/${slug}/processor.js`);
        const processor = {
            buildPrompt: processorModule.buildPrompt || (processorModule.default && processorModule.default.buildPrompt) || processorModule.default,
            parseOutput: processorModule.parseOutput || (processorModule.default && processorModule.default.parseOutput)
        };
        processorCache.set(slug, processor)
        return processor;
    } catch (e) {
        console.error(`Failed to load processor for ${slug}`, e);
        processorCache.set(slug, null)
        return null;
    }
}

/**
 * Gets a unified registry of all tools (Core + SEO)
 */
export async function getAllTools(): Promise<Record<string, ToolConfig>> {
    try {
        const { seoToolRegistry } = await import('./seo_registry');
        return { ...coreToolRegistry, ...seoToolRegistry };
    } catch (e) {
        console.error('Failed to load SEO registry, falling back to core tools', e);
        return { ...coreToolRegistry };
    }
}
