import { NextRequest, NextResponse } from 'next/server'
import { sql } from '@/lib/db'

export async function GET() {
    try {
        const reviews = await sql`
      SELECT id, rating, comment, created_at
      FROM reviews
      ORDER BY created_at DESC
      LIMIT 50
    `
        return NextResponse.json(reviews)
    } catch (err) {
        console.error('Reviews fetch error:', err)
        return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
    }
}

export async function POST(req: NextRequest) {
    try {
        const { rating, comment } = await req.json()

        if (!rating || rating < 1 || rating > 5) {
            return NextResponse.json({ error: 'Invalid rating' }, { status: 400 })
        }

        if (!comment || comment.trim().length === 0) {
            return NextResponse.json({ error: 'Comment required' }, { status: 400 })
        }

        // Insert review
        await sql`
      INSERT INTO reviews (rating, comment)
      VALUES (${rating}, ${comment})
    `

        // Send to Telegram
        const telegramUrl = `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`
        const message = `🎬 ViralHighlight - Nueva Reseña\n\n⭐ ${rating}/5\n\n${comment}`

        await fetch(telegramUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: process.env.TELEGRAM_CHAT_ID,
                text: message,
            }),
        }).catch(err => console.error('Telegram error:', err))

        return NextResponse.json({ success: true })
    } catch (err) {
        console.error('Review submission error:', err)
        return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
    }
}
