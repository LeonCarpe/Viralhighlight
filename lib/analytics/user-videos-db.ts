export interface UserVideoAnalysis {
    id: string
    userId: string
    videoUrl: string
    platform: 'tiktok' | 'instagram' | 'youtube'
    niche: string

    // User's own metrics
    currentViews: number
    hookRetentionRate: number // % of people watching past 3 seconds
    completionRate: number // % of people finishing the video

    // Comparison vs Niche Baseline (Derived from viralLibraryDB)
    baselineHookRetention: number
    baselineCompletion: number

    // AI Suggestions
    hookGap: string
    pacingGap: string
    suggestedAction: string

    analyzedAt: string
}

export const userVideoAnalysisDB: UserVideoAnalysis[] = [
    {
        id: "comp_001",
        userId: "user_test",
        videoUrl: "https://tiktok.com/@myaccount/video/999",
        platform: "tiktok",
        niche: "business",
        currentViews: 450,
        hookRetentionRate: 25, // Only 25% stayed past 3 seconds
        completionRate: 12,
        baselineHookRetention: 65, // Viral average is 65%
        baselineCompletion: 30,
        hookGap: "Your hook 'Here are 3 tips for SaaS' is too generic. Viral business videos use specific pain points and numbers (e.g., 'Why your SaaS is stuck at $10k').",
        pacingGap: "You took 8 seconds to get to the first point. Viral videos shift visually every 2-3 seconds.",
        suggestedAction: "Re-record the first 5 seconds using a negative hook framework and cut out all pauses before the first tip.",
        analyzedAt: "2026-03-07T10:00:00Z"
    }
]
