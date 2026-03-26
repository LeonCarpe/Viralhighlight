import { NextRequest } from 'next/server'

const ALLOWED_HOSTS = [
    /\.cdninstagram\.com$/,
    /\.fbcdn\.net$/,
    /\.ytimg\.com$/,
    /\.tiktokcdn\.com$/,
    /\.tiktokv\.com$/,
    /\.ggpht\.com$/,
]

function isAllowed(url: string): boolean {
    try {
        const { hostname } = new URL(url)
        return ALLOWED_HOSTS.some(re => re.test(hostname))
    } catch {
        return false
    }
}

export async function GET(req: NextRequest) {
    const raw = req.nextUrl.searchParams.get('url')
    if (!raw) return new Response('', { status: 400 })

    const url = decodeURIComponent(raw)
    if (!isAllowed(url)) return new Response('', { status: 403 })

    try {
        const res = await fetch(url, {
            headers: {
                'Referer': 'https://www.instagram.com/',
                'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15',
            },
            signal: AbortSignal.timeout(6000),
        })
        if (!res.ok) return new Response('', { status: res.status })

        const buf = await res.arrayBuffer()
        return new Response(buf, {
            headers: {
                'Content-Type': res.headers.get('content-type') || 'image/jpeg',
                'Cache-Control': 'public, max-age=86400, stale-while-revalidate=3600',
            },
        })
    } catch {
        return new Response('', { status: 502 })
    }
}
