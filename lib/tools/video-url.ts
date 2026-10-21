// Public oEmbed endpoints confirm a video exists and is public, and return its title and author.
// Instagram has no oEmbed without a Meta token, so its links are rejected rather than guessed.
const OEMBED_TIMEOUT_MS = 5000

const OEMBED_URLS = {
    tiktok: (url: string) => `https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`,
    youtube: (url: string) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`,
} as const

export interface VideoMeta {
    title: string
    author: string
}

function platformOf(url: URL): keyof typeof OEMBED_URLS | null {
    if (/(^|\.)tiktok\.com$/i.test(url.hostname)) return 'tiktok'
    if (/(^|\.)youtube\.com$/i.test(url.hostname) || url.hostname === 'youtu.be') return 'youtube'
    return null
}

export async function readVideoMeta(rawUrl: string): Promise<VideoMeta | null> {
    let url: URL
    try {
        url = new URL(rawUrl)
    } catch {
        return null
    }
    if (url.protocol !== 'https:') return null

    const platform = platformOf(url)
    if (!platform) return null

    try {
        const res = await fetch(OEMBED_URLS[platform](url.toString()), {
            signal: AbortSignal.timeout(OEMBED_TIMEOUT_MS),
        })
        if (!res.ok) return null
        const data = (await res.json()) as { title?: unknown; author_name?: unknown }
        return {
            title: typeof data.title === 'string' ? data.title : '',
            author: typeof data.author_name === 'string' ? data.author_name : '',
        }
    } catch (err) {
        console.error('[video-url] oEmbed lookup failed:', err)
        return null
    }
}
