import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { useLocale } from 'next-intl'
import ToolPageLayout from '@/components/tools/ToolPageLayout'
import HashtagForm from '@/components/tools/forms/HashtagForm'
import { toolRegistry } from '@/lib/tools/registry'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'


export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('trending-hashtag-finder', locale)
}

export default async function GeneratedToolPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
    const tool = toolRegistry['trending-hashtag-finder']

    const examples = [
        '#FitnessMotivation · #HomeWorkout · #GymLife · #FitTips · #WorkoutRoutine — for a fitness account targeting beginners',
        '#SmallBusiness · #EntrepreneurLife · #BusinessTips · #StartupLife · #SideHustle — for a business/money niche',
        '#MealPrep · #HealthyEating · #CleanEating · #NutritionTips · #EasyRecipes — for a food/nutrition niche',
    ]

    const faq = [
        {
            q: "How does the trending hashtag finder work?",
            a: "You enter your niche or topic and our AI suggests the most effective hashtags — a balanced mix of high-volume and niche-specific tags that maximize reach without getting buried in competition.",
        },
        {
            q: "How many hashtags should I use on Instagram vs TikTok?",
            a: "On Instagram, 5–10 targeted hashtags outperform 30 generic ones since the 2022 algorithm update. On TikTok, 3–5 relevant tags are enough — the algorithm relies more on content than tags. Our tool adjusts suggestions per platform.",
        },
        {
            q: "Are the hashtag suggestions niche-specific?",
            a: "Yes. The more specific your niche input (e.g. 'fitness for women over 40' vs just 'fitness'), the better the suggestions. The AI targets tag clusters that real users in your niche are following and searching.",
        },
        {
            q: "Can I use this for any niche?",
            a: "Yes — fitness, beauty, food, business, travel, gaming, education, fashion, and more. It works for any content category on Instagram, TikTok, and YouTube.",
        },
    ]

    const seoText = "Finding the right hashtags is one of the fastest ways to grow your reach on Instagram and TikTok without spending money on ads. The ViralHighlight Hashtag Finder uses AI to analyze which tags are actually driving impressions in your niche — not just the most popular ones, which are too competitive for smaller accounts. Use a mix of 2–3 high-volume hashtags, 3–4 mid-range niche tags, and 1–2 micro-niche tags specific to your content. This increases your chances of ranking in multiple hashtag feeds and getting discovered by the right audience."

    return (
        <ToolPageLayout
            tool={tool}
            FormComponent={HashtagForm}
            examples={examples}
            faq={faq}
            seoText={seoText}
        />
    )
}
