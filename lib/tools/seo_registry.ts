import { z } from 'zod'
import { ToolConfig } from './registry'

// Helper to get SEO tool config from distributed folder
const getSeoTool = (slug: string, schema: any): ToolConfig => {
    try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports -- dynamic per-tool JSON path
        const config = require(`../../app/[locale]/tools/${slug}/config.json`);
        return {
            ...config,
            slug,
            inputSchema: schema
        };
    } catch (e) {
        // Fallback for tools currently in transition or missing config
        return {
            slug,
            nameKey: `tools.${slug}_name`,
            descriptionKey: `tools.${slug}_desc`,
            category: 'general',
            isPremium: false,
            icon: 'Sparkles',
            color: 'from-indigo-500 to-cyan-500',
            inputSchema: schema
        };
    }
}

const defaultSchema = z.object({ topic: z.string().min(2) });

export const seoToolRegistry: Record<string, ToolConfig> = {
    // TikTok SEO Tools
    'tiktok-hook-generator': getSeoTool('tiktok-hook-generator', defaultSchema),
    'tiktok-caption-generator': getSeoTool('tiktok-caption-generator', defaultSchema),
    'tiktok-title-generator': getSeoTool('tiktok-title-generator', defaultSchema),
    'tiktok-hashtag-generator': getSeoTool('tiktok-hashtag-generator', defaultSchema),
    'tiktok-bio-ideas': getSeoTool('tiktok-bio-ideas', defaultSchema),
    'tiktok-username-generator': getSeoTool('tiktok-username-generator', defaultSchema),
    'tiktok-video-ideas': getSeoTool('tiktok-video-ideas', defaultSchema),
    'tiktok-video-script-template': getSeoTool('tiktok-video-script-template', defaultSchema),
    'tiktok-content-calendar': getSeoTool('tiktok-content-calendar', defaultSchema),
    'tiktok-questions-for-engagement': getSeoTool('tiktok-questions-for-engagement', defaultSchema),

    // Instagram SEO Tools
    'instagram-hook-generator': getSeoTool('instagram-hook-generator', defaultSchema),
    'instagram-caption-generator': getSeoTool('instagram-caption-generator', defaultSchema),
    'instagram-title-generator': getSeoTool('instagram-title-generator', defaultSchema),
    'instagram-hashtag-generator': getSeoTool('instagram-hashtag-generator', defaultSchema),
    'instagram-bio-ideas': getSeoTool('instagram-bio-ideas', defaultSchema),
    'instagram-username-generator': getSeoTool('instagram-username-generator', defaultSchema),
    'instagram-video-ideas': getSeoTool('instagram-video-ideas', defaultSchema),
    'instagram-video-script-template': getSeoTool('instagram-video-script-template', defaultSchema),
    'instagram-content-calendar': getSeoTool('instagram-content-calendar', defaultSchema),
    'instagram-questions-for-engagement': getSeoTool('instagram-questions-for-engagement', defaultSchema),

    // YouTube SEO Tools
    'youtube-shorts-hook-generator': getSeoTool('youtube-shorts-hook-generator', defaultSchema),
    'youtube-shorts-caption-generator': getSeoTool('youtube-shorts-caption-generator', defaultSchema),
    'youtube-shorts-title-generator': getSeoTool('youtube-shorts-title-generator', defaultSchema),
    'youtube-shorts-hashtag-generator': getSeoTool('youtube-shorts-hashtag-generator', defaultSchema),
    'youtube-shorts-bio-ideas': getSeoTool('youtube-shorts-bio-ideas', defaultSchema),
    'youtube-shorts-username-generator': getSeoTool('youtube-shorts-username-generator', defaultSchema),
    'youtube-shorts-video-ideas': getSeoTool('youtube-shorts-video-ideas', defaultSchema),
    'youtube-shorts-video-script-template': getSeoTool('youtube-shorts-video-script-template', defaultSchema),
    'youtube-shorts-content-calendar': getSeoTool('youtube-shorts-content-calendar', defaultSchema),
    'youtube-shorts-questions-for-engagement': getSeoTool('youtube-shorts-questions-for-engagement', defaultSchema),

    // Twitter SEO Tools
    'twitter-hook-generator': getSeoTool('twitter-hook-generator', defaultSchema),
    'twitter-caption-generator': getSeoTool('twitter-caption-generator', defaultSchema),
    'twitter-hashtag-generator': getSeoTool('twitter-hashtag-generator', defaultSchema),
    'twitter-bio-ideas': getSeoTool('twitter-bio-ideas', defaultSchema),
    'twitter-username-generator': getSeoTool('twitter-username-generator', defaultSchema),
    'twitter-video-ideas': getSeoTool('twitter-video-ideas', defaultSchema),
    'twitter-video-script-template': getSeoTool('twitter-video-script-template', defaultSchema),
    'twitter-content-calendar': getSeoTool('twitter-content-calendar', defaultSchema),
    'twitter-questions-for-engagement': getSeoTool('twitter-questions-for-engagement', defaultSchema),

    // Facebook SEO Tools
    'facebook-hook-generator': getSeoTool('facebook-hook-generator', defaultSchema),
    'facebook-caption-generator': getSeoTool('facebook-caption-generator', defaultSchema),
    'facebook-hashtag-generator': getSeoTool('facebook-hashtag-generator', defaultSchema),
    'facebook-bio-ideas': getSeoTool('facebook-bio-ideas', defaultSchema),
    'facebook-username-generator': getSeoTool('facebook-username-generator', defaultSchema),
    'facebook-video-ideas': getSeoTool('facebook-video-ideas', defaultSchema),
    'facebook-video-script-template': getSeoTool('facebook-video-script-template', defaultSchema),
    'facebook-content-calendar': getSeoTool('facebook-content-calendar', defaultSchema),
    'facebook-questions-for-engagement': getSeoTool('facebook-questions-for-engagement', defaultSchema),

    // LinkedIn SEO Tools
    'linkedin-hook-generator': getSeoTool('linkedin-hook-generator', defaultSchema),
    'linkedin-caption-generator': getSeoTool('linkedin-caption-generator', defaultSchema),
    'linkedin-hashtag-generator': getSeoTool('linkedin-hashtag-generator', defaultSchema),
    'linkedin-bio-ideas': getSeoTool('linkedin-bio-ideas', defaultSchema),
    'linkedin-username-generator': getSeoTool('linkedin-username-generator', defaultSchema),
    'linkedin-article-ideas': getSeoTool('linkedin-article-ideas', defaultSchema),
    'linkedin-content-calendar': getSeoTool('linkedin-content-calendar', defaultSchema),
    'linkedin-questions-for-engagement': getSeoTool('linkedin-questions-for-engagement', defaultSchema),

    // Pinterest SEO Tools
    'pinterest-hook-generator': getSeoTool('pinterest-hook-generator', defaultSchema),
    'pinterest-caption-generator': getSeoTool('pinterest-caption-generator', defaultSchema),
    'pinterest-hashtag-generator': getSeoTool('pinterest-hashtag-generator', defaultSchema),
    'pinterest-bio-ideas': getSeoTool('pinterest-bio-ideas', defaultSchema),
    'pinterest-username-generator': getSeoTool('pinterest-username-generator', defaultSchema),
    'pinterest-video-ideas': getSeoTool('pinterest-video-ideas', defaultSchema),
    'pinterest-video-script-template': getSeoTool('pinterest-video-script-template', defaultSchema),
    'pinterest-content-calendar': getSeoTool('pinterest-content-calendar', defaultSchema),
    'pinterest-questions-for-engagement': getSeoTool('pinterest-questions-for-engagement', defaultSchema),

    // Specialist Content Niche Tools
    'tiktok-viral-hooks': getSeoTool('tiktok-viral-hooks', defaultSchema),
    'aesthetic-instagram-captions': getSeoTool('aesthetic-instagram-captions', defaultSchema),
    'youtube-shorts-clickbait-titles': getSeoTool('youtube-shorts-clickbait-titles', defaultSchema),
    'trending-tiktok-hashtags-today': getSeoTool('trending-tiktok-hashtags-today', defaultSchema),
    'instagram-bio-for-business': getSeoTool('instagram-bio-for-business', defaultSchema),
    'youtube-shorts-gaming-ideas': getSeoTool('youtube-shorts-gaming-ideas', defaultSchema),
    'faceless-tiktok-account-ideas': getSeoTool('faceless-tiktok-account-ideas', defaultSchema),
    'instagram-reels-script-template': getSeoTool('instagram-reels-script-template', defaultSchema),
    'tiktok-30-day-challenge-ideas': getSeoTool('tiktok-30-day-challenge-ideas', defaultSchema),
    'instagram-story-poll-ideas': getSeoTool('instagram-story-poll-ideas', defaultSchema),
    'youtube-shorts-motivation-ideas': getSeoTool('youtube-shorts-motivation-ideas', defaultSchema),
    'tiktok-captions-for-couples': getSeoTool('tiktok-captions-for-couples', defaultSchema),
    'instagram-fitness-hashtags': getSeoTool('instagram-fitness-hashtags', defaultSchema),
    'youtube-finance-video-titles': getSeoTool('youtube-finance-video-titles', defaultSchema),
    'tiktok-pov-ideas': getSeoTool('tiktok-pov-ideas', defaultSchema),
    'travel-instagram-captions': getSeoTool('travel-instagram-captions', defaultSchema),
    'tiktok-meme-ideas': getSeoTool('tiktok-meme-ideas', defaultSchema),
    'tech-review-script-template': getSeoTool('tech-review-script-template', defaultSchema),
    'b2b-instagram-content-strategy': getSeoTool('b2b-instagram-content-strategy', defaultSchema),
    'real-estate-tiktok-hooks': getSeoTool('real-estate-tiktok-hooks', defaultSchema),
    'food-blogger-hashtags-instagram': getSeoTool('food-blogger-hashtags-instagram', defaultSchema),
    'youtube-vlog-titles': getSeoTool('youtube-vlog-titles', defaultSchema),
    'anime-edit-tiktok-captions': getSeoTool('anime-edit-tiktok-captions', defaultSchema),
    'wedding-instagram-bio': getSeoTool('wedding-instagram-bio', defaultSchema),
    'youtube-shorts-algorithm-titles': getSeoTool('youtube-shorts-algorithm-titles', defaultSchema),
    'tiktok-ideas-for-small-business': getSeoTool('tiktok-ideas-for-small-business', defaultSchema),
    'aesthetic-modeling-usernames': getSeoTool('aesthetic-modeling-usernames', defaultSchema),
    'tiktok-dance-trends': getSeoTool('tiktok-dance-trends', defaultSchema),
    'true-crime-script-template': getSeoTool('true-crime-script-template', defaultSchema),
    'instagram-q&a-ideas': getSeoTool('instagram-q&a-ideas', defaultSchema),
    'day-in-the-life-tiktok-ideas': getSeoTool('day-in-the-life-tiktok-ideas', defaultSchema),
    'outfit-check-captions': getSeoTool('outfit-check-captions', defaultSchema),
    'unboxing-video-hooks': getSeoTool('unboxing-video-hooks', defaultSchema),
    'beauty-routine-tiktok-ideas': getSeoTool('beauty-routine-tiktok-ideas', defaultSchema),
};
