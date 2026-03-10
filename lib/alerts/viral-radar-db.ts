export interface ViralRadarAlert {
    id: string
    userId: string
    targetType: 'account' | 'keyword' | 'niche'
    targetValue: string // e.g., "@competitor" or "AI SaaS"
    platform: 'tiktok' | 'instagram' | 'youtube' | 'all'
    isActive: boolean
    notifyVia: ('email' | 'dashboard')[]
    lastTriggered?: string
}

export interface ViralRadarNotification {
    id: string
    alertId: string
    title: string
    message: string
    videoUrl: string
    timestamp: string
    isRead: boolean
}

// Temporary mocks for DB access
export const viralRadarAlertsDB: ViralRadarAlert[] = [
    {
        id: "alert_001",
        userId: "user_test",
        targetType: "account",
        targetValue: "@mrbeast",
        platform: "youtube",
        isActive: true,
        notifyVia: ["dashboard"],
    },
    {
        id: "alert_002",
        userId: "user_test",
        targetType: "niche",
        targetValue: "real estate tips",
        platform: "instagram",
        isActive: true,
        notifyVia: ["email", "dashboard"],
    }
]

export const notificationsDB: ViralRadarNotification[] = [
    {
        id: "notif_001",
        alertId: "alert_002",
        title: "Trending in Real Estate",
        message: "A new reel leveraging a '3 Mistakes' hook just hit 500k views in your niche.",
        videoUrl: "https://instagram.com/reel/example",
        timestamp: new Date().toISOString(),
        isRead: false
    }
]
