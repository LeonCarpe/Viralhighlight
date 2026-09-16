import { NextRequest, NextResponse } from 'next/server'

const INDEXNOW_KEY = '8f9a2b3c4d5e6f7a8b9c0d1e2f3a4b5c'
const HOST = 'www.viralhighlight.com'

export async function POST(req: NextRequest) {
    try {
        const body = await req.json()
        const urlList: string[] = body.urlList || [
            `https://${HOST}/en`,
            `https://${HOST}/es`,
            `https://${HOST}/en/viral-radar`,
            `https://${HOST}/es/viral-radar`,
            `https://${HOST}/en/tools`,
            `https://${HOST}/es/tools`,
        ]

        const payload = {
            host: HOST,
            key: INDEXNOW_KEY,
            keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
            urlList,
        }

        const res = await fetch('https://api.indexnow.org/indexnow', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify(payload),
        })

        return NextResponse.json({
            success: res.ok,
            status: res.status,
            message: res.ok ? 'IndexNow submit successful' : 'IndexNow submit failed',
            urlsSubmitted: urlList.length,
        })
    } catch (err) {
        console.error('IndexNow error:', err)
        return NextResponse.json({ error: 'IndexNow submit exception' }, { status: 500 })
    }
}

export async function GET() {
    return NextResponse.json({
        host: HOST,
        key: INDEXNOW_KEY,
        keyLocation: `https://${HOST}/${INDEXNOW_KEY}.txt`,
        endpoint: 'https://api.indexnow.org/indexnow',
    })
}
