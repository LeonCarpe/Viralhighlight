import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { checkAndDeductCredits } from '@/lib/credits/service'
import { InferenceClient } from '@huggingface/inference'
import { getModelForPlan } from '@/lib/ai/generate'
import { LOCALE_ENGLISH_NAMES, toLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/messages'

const hf = new InferenceClient(process.env.HUGGINGFACE_API_KEY)

export async function POST(req: NextRequest) {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await req.json().catch(() => null)
    const {
        hookText = '',
        fullContent = '',
        contentStructure = '',
        whyItWorked = '',
        callToAction = '',
        retentionDrivers = '',
        userNiche = '',
        userContext = '',
        locale = 'en',
    } = body ?? {}

    // Use full content as primary reference; fall back to hook if unavailable
    const videoScript = fullContent?.trim() ? fullContent.slice(0, 700) : hookText

    if (!hookText || !userNiche) {
        return NextResponse.json({ error: 'hookText and userNiche are required' }, { status: 400 })
    }

    const credit = await checkAndDeductCredits(session.user.id, 20, 'generate-script', '')
    if (!credit.ok) {
        return NextResponse.json({ error: 'Insufficient credits', creditsRemaining: credit.remaining }, { status: 402 })
    }

    const plan = (session.user as { plan?: string }).plan ?? 'free'
    const model = getModelForPlan(plan)
    const lang = toLocale(locale)

    const prompt = `Write every text value in ${LOCALE_ENGLISH_NAMES[lang]}. You are a viral content creation expert. Analyze this viral video and create a brand new script adapted to the "${userNiche}" niche.

FULL VIDEO SCRIPT / CONTENT:
"${videoScript}"

Detected structure: ${contentStructure || 'not specified'}
Why it worked: ${whyItWorked || 'strong hook and value delivery'}
${callToAction ? `Original call to action: ${callToAction}` : ''}
${userContext ? `Creator context: ${userContext}` : ''}

Based on the FULL video script (not just the hook), create a new script adapted to the "${userNiche}" niche that replicates the same structure and engagement mechanics:
{
  "hook": "Impactful opening (0-3s) adapted to ${userNiche}, inspired by the original video's opening",
  "setup": "Setup and context (3-15s) adapted to the niche",
  "development": "Main content development (15-45s) — adapt the key points of the original video to ${userNiche}",
  "conclusion": "Impactful closing (45-55s) that mirrors the original's tone",
  "cta": "Final call to action",
  "adaptationTips": ["concrete tip 1 based on the original video", "tip 2", "tip 3"]
}
Respond ONLY with JSON.`

    try {
        const completion = await hf.chatCompletion({
            model,
            messages: [
                { role: 'system', content: 'You are a viral content scriptwriter. Return only valid JSON.' },
                { role: 'user', content: prompt },
            ],
            temperature: 0.75,
            max_tokens: 800,
        })

        const raw = completion.choices[0]?.message?.content ?? ''
        const jsonMatch = raw.match(/\{[\s\S]*\}/)
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null

        if (!parsed) throw new Error('Invalid JSON from model')

        return NextResponse.json({ script: parsed, modelUsed: model })
    } catch (err) {
        console.error('[generate-script]', err)
        // Fallback script
        const t = await getServerTranslator(lang, 'viral_radar.script_fallback')
        const values = { niche: userNiche, excerpt: videoScript.slice(0, 80) }
        return NextResponse.json({
            script: {
                hook: t('hook', values),
                setup: t('setup', values),
                development: t('development', values),
                conclusion: t('conclusion', values),
                cta: callToAction || t('cta'),
                adaptationTips: [t('tip_1', values), t('tip_2'), t('tip_3')],
            },
            modelUsed: model,
        })
    }
}
