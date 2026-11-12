import { createHash, timingSafeEqual } from 'crypto'

const digest = (value: string) => createHash('sha256').update(value).digest()

// Fails closed: an unset secret rejects every request instead of matching "Bearer undefined".
// Comparing digests keeps timingSafeEqual's equal-length requirement without leaking the length.
export function isValidSecret(provided: string | null | undefined, expected: string | undefined): boolean {
    if (!expected || !provided) return false
    return timingSafeEqual(digest(provided), digest(expected))
}

// Strict RFC 7235 parsing: only "Bearer <token>" counts, so a bare secret or another scheme is never taken as a token
export function bearerToken(request: Request): string | null {
    const match = /^Bearer\s+(\S+)\s*$/i.exec(request.headers.get('authorization') ?? '')
    return match ? match[1] : null
}
