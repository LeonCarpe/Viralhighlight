import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getCredits } from '@/lib/credits/service'

export async function GET() {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    try {
        const credits = await getCredits(session.user.id)
        return NextResponse.json(credits)
    } catch {
        return NextResponse.json({ error: 'Failed to load credits' }, { status: 500 })
    }
}
