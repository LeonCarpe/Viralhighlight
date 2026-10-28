// Served as a route handler because robots.ts cannot emit Content-Signal directives.
export function GET() {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.viralhighlight.com').replace(/\/$/, '')
    const body = [
        'User-Agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /dashboard/',
        'Content-Signal: ai-train=no, search=yes, ai-input=no',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
        '',
    ].join('\n')
    return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
