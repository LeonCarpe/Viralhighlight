export interface BlogPost {
    slug: string
    title: string
    titleEs?: string
    excerpt: string
    excerptEs?: string
    categoryEs?: string
    category: string
    readTime: number
    publishedAt: string
    coverGradient: string
    content: string
}

export function getLocalizedPost(post: BlogPost, locale: string) {
    return {
        ...post,
        title: locale === 'es' && post.titleEs ? post.titleEs : post.title,
        excerpt: locale === 'es' && post.excerptEs ? post.excerptEs : post.excerpt,
        category: locale === 'es' && post.categoryEs ? post.categoryEs : post.category,
    }
}

export const blogPosts: BlogPost[] = [
    {
        slug: 'how-to-write-viral-tiktok-hook',
        title: 'How to Write a Viral TikTok Hook (10 Templates That Work in 2026)',
        titleEs: 'Cómo Escribir un Hook Viral en TikTok (10 plantillas que funcionan en 2026)',
        excerpt: 'The first 1.5 seconds decide everything on TikTok. Learn the 10 hook frameworks used by the top 1% of creators and get plug-and-play templates you can use today.',
        excerptEs: 'Los primeros 1.5 segundos lo deciden todo en TikTok. Aprende los 10 frameworks de hook del top 1% de creadores y obtén plantillas listas para usar hoy.',
        category: 'TikTok Growth',
        categoryEs: 'Crecimiento TikTok',
        readTime: 7,
        publishedAt: '2026-03-10',
        coverGradient: 'from-pink-500 to-rose-600',
        content: `
## Why the First 1.5 Seconds Are Everything

TikTok's algorithm measures one thing above all others: **completion rate**. If viewers watch your video to the end, the algorithm pushes it to a larger audience. If they scroll away in the first two seconds, it dies.

Your hook is not an introduction. It's a scroll-stopper. The moment someone sees your first frame and hears your first words, their brain makes an instant decision: stay or leave.

The good news? Hooks follow patterns. Here are the 10 frameworks that consistently outperform everything else.

---

## The 10 Hook Frameworks

### 1. The Counterintuitive Truth
Tell people something they believe is wrong.

> *"Posting more content is actually killing your TikTok growth."*

Why it works: It creates cognitive dissonance. The brain can't scroll past something that contradicts a deeply held belief.

**Template:** *"[Common belief] is actually [opposite claim]. Here's why."*

---

### 2. The Specific Result + Timeframe
Use exact numbers. "I grew fast" is forgettable. "I gained 23,000 followers in 31 days" is impossible to ignore.

> *"I went from 400 to 47,000 followers in 28 days. This is the only thing that changed."*

**Template:** *"I [specific result] in [timeframe] using [one thing]. Here's how."*

---

### 3. The Pattern Interrupt
Stop the thumb physically. Start with a word that demands attention.

> *"Stop. Before you post another TikTok, watch this."*

**Template:** *"Stop. / Wait. / No. Before you [action], [promise]."*

---

### 4. The Forbidden Reveal
Imply that the information is secret or suppressed.

> *"This is what TikTok doesn't want small creators to know."*

**Template:** *"This is what [authority] doesn't want you to know about [topic]."*

---

### 5. Before/After Transformation
The brain is wired to seek transformation. Show the gap.

> *"3 months ago: 800 followers. Today: 210,000. One strategy change."*

**Template:** *"[Time ago]: [before state]. Now: [after state]. [What changed]."*

---

### 6. The Relatable Silent Struggle
POV hooks work because they make the viewer the protagonist.

> *"POV: You've been posting daily for 6 months and still have under 1,000 followers."*

**Template:** *"POV: You've been [doing thing] and [frustrating result]."*

---

### 7. The Brutal Industry Truth
Position yourself as the honest voice in a sea of noise.

> *"Nobody in the fitness niche will tell you this because it destroys their coaching business."*

**Template:** *"Nobody in [niche] will say this because [reason it's suppressed]."*

---

### 8. Countdown Urgency
Urgency creates action. Time-sensitive information demands attention.

> *"You have 48 hours to use this TikTok trend before it's oversaturated."*

**Template:** *"You have [timeframe] to [action] before [consequence]."*

---

### 9. Authority Data Contrast
Lead with research. Numbers = credibility.

> *"I analyzed 400 TikTok accounts that went viral in 2025. Only 3% did this."*

**Template:** *"I analyzed [number] [subject]. Only [small %] do this one thing."*

---

### 10. The Identity Challenge
Challenge the viewer's self-image as a serious [niche person].

> *"If you're serious about growing on TikTok, you can't keep ignoring this."*

**Template:** *"If you're serious about [goal], you can't afford to skip this."*

---

## The Rules: What to Never Do

- **Never start with "Hey guys"** — it signals that nothing important is happening
- **Never start with "In this video"** — tells the brain to come back later
- **Never use "Are you tired of..."** — overused to the point of invisibility
- **Never start with a question that has an obvious answer** — "Do you want to grow on TikTok?" Yes. So what?

---

## How to Test Your Hooks

Post the same content with 3 different hooks across 3 days. The one with the highest average watch time and completion rate wins. Use TikTok Analytics → Video Performance → Average Watch Time.

Use our [Hook Generator](/en/tools/hook-generator) to generate 10 scroll-stopping hooks for any topic in seconds.
`,
    },
    {
        slug: 'best-posting-times-instagram-tiktok-2026',
        title: 'Best Posting Times for Instagram & TikTok in 2026 (By Niche)',
        titleEs: 'Mejores Horarios para Publicar en Instagram y TikTok en 2026 (por nicho)',
        excerpt: 'Posting at the wrong time can cut your reach in half. Here are the exact posting windows that drive the most engagement — broken down by platform and niche.',
        excerptEs: 'Publicar en el momento equivocado puede reducir tu alcance a la mitad. Descubre las ventanas horarias exactas que generan más engagement, desglosadas por plataforma y nicho.',
        category: 'Strategy',
        categoryEs: 'Estrategia',
        readTime: 6,
        publishedAt: '2026-03-05',
        coverGradient: 'from-blue-500 to-indigo-600',
        content: `
## Why Timing Still Matters in 2026

Both TikTok and Instagram use algorithms that measure early engagement velocity. The faster a post gets likes, comments, and saves in the first 30–60 minutes, the more the algorithm pushes it to new audiences.

If you post when your audience is asleep, you miss the early engagement window — and the algorithm moves on.

---

## Instagram Reels: Best Posting Times

### General Best Windows (EST)
| Day | Best Time |
|-----|-----------|
| Monday | 6–8 AM, 7–9 PM |
| Tuesday | 6–9 AM |
| Wednesday | 11 AM–1 PM |
| Thursday | 12–2 PM |
| Friday | 7–9 AM, 4–6 PM |
| Saturday | 9–11 AM |
| Sunday | 8–10 AM, 7–9 PM |

### By Niche
- **Fitness**: 5:30–7 AM (people check before morning workout)
- **Food**: 11 AM–12:30 PM, 5:30–7 PM (pre-meal scrolling)
- **Business/Finance**: 7–9 AM Tuesday–Thursday
- **Fashion/Beauty**: 7–9 PM Thursday–Saturday
- **Travel**: Saturday–Sunday 9–11 AM

---

## TikTok: Best Posting Times

TikTok's FYP is global and less timezone-dependent than Instagram, but local audience timing still matters.

### General Best Windows (EST)
| Period | Times |
|--------|-------|
| Morning | 6–10 AM |
| Afternoon | 12–3 PM |
| Evening | 7–11 PM |

**Best days overall**: Tuesday, Thursday, Friday

### Key Insight for 2026
TikTok's algorithm has become better at distributing content across time zones. Posting Tuesday–Thursday between 7–9 AM EST tends to hit both US East Coast morning and US West Coast late evening audiences simultaneously.

---

## How to Find YOUR Best Times

These are averages. Your audience is specific. Here's how to find your personal best window:

1. Go to **Instagram Insights** → Audience → Most Active Times
2. Go to **TikTok Analytics** → Followers → Follower Activity
3. Post the same style of content at 3 different times over 2 weeks
4. Compare average watch time and reach for each time slot

Use our [Best Posting Time tool](/en/tools/best-posting-time) to get AI-powered recommendations based on your niche and platform.
`,
    },
    {
        slug: 'instagram-hashtag-strategy-2026',
        title: 'Instagram Hashtag Strategy 2026: The Only Guide You Need',
        titleEs: 'Estrategia de Hashtags en Instagram 2026: La Guía Definitiva',
        excerpt: 'The "30 hashtags" strategy is dead. Here\'s what actually drives reach in 2026, how many hashtags to use, and how to find the ones that work for your niche.',
        excerptEs: 'La estrategia de "30 hashtags" ha muerto. Descubre qué impulsa realmente el alcance en 2026, cuántos hashtags usar y cómo encontrar los que funcionan para tu nicho.',
        category: 'Instagram Growth',
        categoryEs: 'Crecimiento Instagram',
        readTime: 8,
        publishedAt: '2026-02-28',
        coverGradient: 'from-purple-500 to-pink-600',
        content: `
## The Death of "30 Hashtags"

In 2021, Instagram's own team confirmed that using 30 hashtags doesn't improve reach and can actually make content look spammy. In 2022, the algorithm update further reduced the impact of hashtag volume.

In 2026, the rule is simple: **fewer, more targeted hashtags win**.

---

## The Ideal Hashtag Formula

Use **5–10 hashtags per post**, split across three tiers:

### Tier 1: High Volume (1–3 tags)
Posts: 1M–10M
These are competitive but signal relevance to the algorithm.
Example: #FitnessMotivation (8.2M posts)

### Tier 2: Mid-Range (2–4 tags)
Posts: 50K–500K
Your best chance of ranking and being discovered.
Example: #HomeGymWorkout (180K posts)

### Tier 3: Micro-Niche (2–3 tags)
Posts: 1K–50K
High chance of ranking #1, drives highly targeted traffic.
Example: #HomeGymMom (12K posts)

---

## What Hashtags Actually Do in 2026

Instagram uses hashtags as **content classification signals**, not discovery channels. They help the algorithm understand what your content is about and who to show it to — even without hashtag search.

This is why a micro-niche hashtag like #MealPrepForBeginners (8K posts) often drives more qualified engagement than #MealPrep (42M posts).

---

## Hashtag Research Method

1. Search your main keyword on Instagram
2. Look at the "Related" hashtags section
3. Check the post count for each — aim for 10K–500K for mid-tier
4. Look at the top 9 posts — if verified accounts dominate, skip it
5. Check if recent posts (last 24h) are getting engagement

---

## What to Avoid

- **Banned hashtags**: Some hashtags are shadowbanned. Check by searching the tag — if the "Recent" tab is missing, it's restricted.
- **Unrelated hashtags**: #Love on a business post might get impressions but zero relevant followers
- **Using the same 10 hashtags on every post**: Instagram's algorithm may start treating it as spam

Use our [Hashtag Generator](/en/tools/hashtag-generator) to get a tiered mix of hashtags tailored to your niche and platform.
`,
    },
    {
        slug: 'caption-writing-guide-get-more-saves-shares',
        title: 'How to Write Instagram & TikTok Captions That Get Saves and Shares',
        titleEs: 'Cómo Escribir Captions para Instagram y TikTok que Generen Guardados y Compartidos',
        excerpt: 'Saves are the #1 engagement signal on Instagram. Shares are the #1 growth driver on TikTok. Here\'s how to write captions that trigger both — with proven templates.',
        excerptEs: 'Los guardados son la señal de engagement #1 en Instagram. Los compartidos son el motor de crecimiento #1 en TikTok. Aprende a escribir captions que activen ambos, con plantillas probadas.',
        category: 'Content Writing',
        categoryEs: 'Copywriting',
        readTime: 6,
        publishedAt: '2026-02-20',
        coverGradient: 'from-green-500 to-teal-600',
        content: `
## Why Saves Beat Likes (Instagram)

Instagram's algorithm weights engagement signals differently. A like takes 0.1 seconds. A save means the viewer found your content valuable enough to return to it — that's a strong quality signal.

**Saves tell the algorithm**: This content is worth showing to more people.

**Shares tell TikTok**: This content is worth showing to people outside my current audience.

---

## The Caption Framework That Gets Saves

### Structure
1. **Hook line** (first line, visible without "more" tap)
2. **Value delivery** (bullet points or numbered list)
3. **Save trigger** (explicitly ask for the save with a reason)
4. **CTA** (question to drive comments)
5. **Hashtags** (5–10, last line or first comment)

### Example
> *Your TikTok growth is stalling because of this one mistake.*
>
> 3 things killing your reach right now:
> → Posting without a hook in the first 1.5 seconds
> → Using generic hashtags with 10M+ posts
> → Ending videos with "follow for more" (algorithm punishes this)
>
> 💾 Save this for your next upload session.
>
> Which one are you guilty of? Drop it below 👇

---

## The Phrases That Trigger Saves

Instead of "save this post," use context-specific save triggers:
- "Save this for your next content day"
- "Screenshot this checklist"
- "Bookmark this before you post tomorrow"
- "You'll want to come back to this"

The key: give them a **specific reason and moment** to return to it.

---

## TikTok Caption vs. Instagram Caption

| | TikTok | Instagram |
|---|---|---|
| Ideal length | 1–3 lines | 3–8 lines |
| Primary goal | Trigger shares | Trigger saves |
| Best CTA | "Share with someone who needs this" | "Save for later" + question |
| Hashtags | 3–5 in caption | 5–10 at end |

Use our [Caption Generator](/en/tools/caption-generator) to write captions optimized for saves and shares in any niche.
`,
    },
    {
        slug: 'analyze-competitors-tiktok-instagram',
        title: 'How to Analyze Your Competitors on TikTok & Instagram (Free Method)',
        titleEs: 'Cómo Analizar a tu Competencia en TikTok e Instagram (Método Gratuito)',
        excerpt: 'Your competitors are running experiments for you. Here\'s how to reverse-engineer what\'s working in your niche — without spending a cent on tools.',
        excerptEs: 'Tu competencia está haciendo experimentos por ti. Aquí cómo hacer ingeniería inversa de lo que funciona en tu nicho, sin gastar un euro en herramientas.',
        category: 'Strategy',
        categoryEs: 'Estrategia',
        readTime: 7,
        publishedAt: '2026-02-12',
        coverGradient: 'from-amber-500 to-orange-600',
        content: `
## Why Competitor Research is the Fastest Growth Shortcut

Every viral post in your niche is a free case study. Instead of guessing what works, you can analyze what's already proven to perform — then create your own version.

This is not copying. It's understanding the patterns behind viral content and applying them to your original ideas.

---

## Step 1: Find Your Benchmark Accounts

Look for accounts in your niche with:
- 10,000–500,000 followers (small enough that tactics are visible, big enough to have data)
- Consistent posting (at least 3 posts/week)
- Posts with wide variance (some with 10x more views than others — that's signal)

**Don't study accounts with 10M+ followers** — their algorithm advantages are too different from yours.

---

## Step 2: The Viral Post Analysis

For each account, find their top 5 performing posts (sort by views/likes). For each post, answer:

1. **Hook**: What are the first 1–3 words? What's the format (text on screen, face-to-camera, B-roll)?
2. **Format**: Tutorial? Storytime? List? Reaction? POV?
3. **Length**: Under 15s? 15–30s? 30–60s?
4. **CTA**: Does it ask for saves, comments, shares? Or none?
5. **Pattern**: What do the top 5 posts have in common?

---

## Step 3: Look for the Gap

After analyzing 3–5 competitors, ask:
- What format do they ALL use? (Avoid — it's saturated)
- What format do NONE of them use? (Opportunity)
- What topic performs best across all accounts?
- What's the average video length of their top performers?

---

## Step 4: Build Your Content Hypothesis

Write a brief before your next post:
> "Based on analyzing [competitor], [format] + [hook type] + [topic] outperforms everything else. I'll test this with [my own angle]."

Then track your post against their benchmark.

---

## Tools

- **Native**: TikTok Creator Marketplace (free), Instagram Insights (your own), TikTok Analytics
- **ViralHighlight**: [Competitor Analyzer](/en/tools/competitor-analyzer) — deep account analysis with AI pattern detection (Pro feature)

The manual method above is free and teaches you to think like an algorithm. Use it for your first 30 days.
`,
    },
    {
        slug: 'youtube-shorts-algorithm-explained-2026',
        title: 'YouTube Shorts Algorithm Explained: How to Get More Views in 2026',
        titleEs: 'Algoritmo de YouTube Shorts Explicado: Cómo Conseguir Más Vistas en 2026',
        excerpt: 'YouTube Shorts passed 100 billion daily views. Here\'s exactly how the algorithm decides what to push — and the 5 changes you can make today to get more reach.',
        excerptEs: 'YouTube Shorts superó los 100 mil millones de vistas diarias. Así decide el algoritmo qué impulsar, y los 5 cambios que puedes hacer hoy para conseguir más alcance.',
        category: 'YouTube Growth',
        categoryEs: 'Crecimiento YouTube',
        readTime: 8,
        publishedAt: '2026-01-30',
        coverGradient: 'from-red-500 to-rose-600',
        content: `
## How the Shorts Algorithm Actually Works

YouTube Shorts uses a two-stage distribution model:

**Stage 1 — Initial Test**: Your Short is shown to a small sample of users (~100–500 views). The algorithm measures:
- **Click-through rate** from the feed (thumbnail + title)
- **Watch percentage** (did they watch all the way through?)
- **Like/comment/subscribe rate**

**Stage 2 — Scale**: If your metrics beat the average for your niche, the algorithm distributes to larger audiences in waves.

The key insight: **YouTube Shorts is title-driven, not hashtag-driven**. Unlike TikTok, the title and thumbnail are the primary discovery mechanism.

---

## The 5 Metrics That Matter

### 1. Watch Percentage (Most Important)
Target: 70%+ of viewers watching full video
If this is low, your hook failed. Fix: Test a new first 3 seconds.

### 2. Average View Duration
YouTube measures this differently for Shorts — 15s video with 13s average is excellent.

### 3. Audience Retention Graph
Check in YouTube Studio → Analytics. Sharp drop at a specific second = fix that section.

### 4. Click-Through Rate (CTR)
Target: 4–8% for Shorts feed
Low CTR = weak title. Use curiosity gaps, numbers, or controversy.

### 5. Likes-to-Views Ratio
Target: 2%+ for growth phase
Low ratio means content isn't emotionally resonant.

---

## 5 Changes to Make Today

### 1. Fix Your Titles
Bad: *"My morning routine"*
Good: *"I replaced my phone for 7 days. My productivity tripled."*

Use the **Question + Number + Contradiction** formula:
- *"Why do 90% of YouTube Shorts fail in the first 5 seconds?"*

### 2. End With a Question, Not a CTA
Instead of "Subscribe for more," end with a question that demands a response:
- *"Which of these would you try first?"*
- *"Has this ever happened to you?"*

Comments boost distribution significantly more than generic CTAs.

### 3. Keep It Under 45 Seconds
Shorts under 45 seconds have 23% higher completion rates on average. If your content needs more time, split into a series.

### 4. Post in Series, Not One-Offs
A 5-part series on one topic builds subscriber clusters — viewers who found Part 1 watch all 5. This compounds your channel's watch time dramatically.

### 5. Optimize Upload Time
Post 2–3 hours before your audience's peak activity. For US audiences: Tuesday–Thursday, 7–10 AM EST.

Use our [YouTube Shorts Video Ideas generator](/en/tools/youtube-shorts-video-ideas) and [Title Generator](/en/tools/title-generator) to create click-worthy content.
`,
    },
    {
        slug: 'content-calendar-how-to-plan-social-media',
        title: 'How to Build a 30-Day Social Media Content Calendar (Free Template)',
        titleEs: 'Cómo Crear un Calendario de Contenido de 30 Días para Redes Sociales (Plantilla Gratis)',
        excerpt: 'Consistent posting is the single most reliable growth strategy. Here\'s a proven system to plan 30 days of content in under 2 hours — so you never run out of ideas.',
        excerptEs: 'La publicación constante es la estrategia de crecimiento más fiable. Aquí un sistema probado para planificar 30 días de contenido en menos de 2 horas.',
        category: 'Planning',
        categoryEs: 'Planificación',
        readTime: 7,
        publishedAt: '2026-01-20',
        coverGradient: 'from-cyan-500 to-blue-600',
        content: `
## Why Content Calendars Work (When Most Fail)

Most content calendars fail because they're too rigid. A perfectly planned month of content sounds great until life happens and you miss day 4 — then the whole system collapses.

The system below is flexible by design. It gives you structure without requiring perfection.

---

## The 3-Category Content Mix

Every account that consistently grows uses a content mix, not a single content type. Here's the formula:

**40% Educational / Value** — teach something actionable
**40% Entertaining / Relatable** — emotion, humor, POV, storytelling
**20% Promotional / CTA-heavy** — product, offer, subscription push

Why this works: Educational content gets saves. Entertaining content gets shares. Promotional content converts.

---

## The 30-Day Planning System

### Week 1: Foundation
Identify your 3 content pillars — the 3 topics you'll talk about for the next 90 days.

Example for a fitness creator:
- Pillar 1: Home workouts (educational)
- Pillar 2: Nutrition myths (controversial/entertaining)
- Pillar 3: Mental side of fitness (emotional/relatable)

### Week 2: Batch Creation Day
Pick one day per week as "batch day." In 3 hours:
- Record 5–7 videos
- Write captions for all
- Schedule in advance

**Batching is 4x faster** than creating daily.

### Week 3: Repurposing Layer
Every long video → 3 short clips
Every short clip → 1 caption with the hook text
Every educational post → 1 carousel with the key points

One piece of content becomes 5.

### Week 4: Review and Adjust
Look at your analytics:
- Which 2 posts got the most saves? → Create 3 more like them
- Which 2 posts got the most shares? → Create 3 more like them
- Which 2 posts had the lowest watch time? → Stop making that format

---

## The Simple 30-Day Template

| Week | Mon | Wed | Fri |
|------|-----|-----|-----|
| 1 | Educational | Entertainment | CTA |
| 2 | Educational | Entertainment | CTA |
| 3 | Educational | Entertainment | Educational |
| 4 | CTA | Entertainment | Educational |

Post Tuesday/Thursday on weeks you have more content.

---

## Tools to Speed Up Planning

Use our [Video Ideas Generator](/en/tools/video-ideas) to fill your calendar with 10 content ideas per session. For platform-specific planning, try the [TikTok Content Calendar](/en/tools/tiktok-content-calendar) or [Instagram Content Calendar](/en/tools/instagram-content-calendar).
`,
    },
    {
        slug: 'social-media-bio-tips-get-more-followers',
        title: 'How to Write a Social Media Bio That Converts Visitors Into Followers',
        titleEs: 'Cómo Escribir una Bio en Redes Sociales que Convierta Visitas en Seguidores',
        excerpt: 'Your bio has 5 seconds to convert a profile visitor into a follower. Most bios fail this test. Here\'s the formula used by accounts with 100K+ followers.',
        excerptEs: 'Tu bio tiene 5 segundos para convertir una visita en seguidor. La mayoría fallan. Aquí la fórmula usada por cuentas con más de 100K seguidores.',
        category: 'Profile Optimization',
        categoryEs: 'Optimización de perfil',
        readTime: 5,
        publishedAt: '2026-01-10',
        coverGradient: 'from-violet-500 to-purple-600',
        content: `
## The 5-Second Bio Test

When someone lands on your profile, they ask one question: *"What's in this for me?"*

Most bios answer a different question: *"Who am I?"* — which nobody asked.

The highest-converting bios answer: **What do I get if I follow you?**

---

## The Bio Formula

### Line 1: Who you help + The result
*"I help [target audience] achieve [specific result]"*

Example: *"Helping 9-5ers build side businesses without quitting their job"*

### Line 2: Proof or credibility
*"[Specific number] [achievement]"*

Example: *"Helped 4,200+ people launch their first offer"*

### Line 3: Content promise
*"New video every [day] on [topic]"*

Example: *"New business breakdown every Tuesday"*

### Line 4: CTA
*"[Action verb] → [link]"*

Example: *"Start here → [link]"*

---

## Platform-Specific Rules

### Instagram (150 char limit)
Use line breaks. Emojis as bullets. Lead with the value proposition.

### TikTok (80 char limit)
One sentence. Niche + result. No hashtags (they don't work in bio).

### YouTube (1000 char limit)
Use keywords in the first 150 characters (visible without expanding).

---

## What Makes People NOT Follow

- **Listing hobbies**: "Dog mom 🐶 | Coffee addict ☕ | Living life" — tells me nothing about your content
- **Vague niches**: "Entrepreneur | Motivational content" — who is this for?
- **Missing CTA**: A bio without a clear next step loses 40–60% of potential followers
- **Outdated links**: Nothing kills trust like a dead link

Use our [Bio Generator](/en/tools/bio-generator) to create a high-converting bio for TikTok, Instagram, or YouTube in under 30 seconds.
`,
    },
]

export function getBlogPost(slug: string): BlogPost | undefined {
    return blogPosts.find(p => p.slug === slug)
}

export function getBlogPostsByCategory(category: string): BlogPost[] {
    return blogPosts.filter(p => p.category === category)
}
