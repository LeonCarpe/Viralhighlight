import Link from 'next/link'
import { getLocale } from 'next-intl/server'

export const metadata = {
    title: '404',
}

export default async function NotFound() {
    const locale = await getLocale()
    const isEs = locale === 'es'

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-brand-600">ViralHighlight</p>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950">404</h1>
            <p className="text-zinc-600">{isEs ? 'Esta página no existe.' : 'This page does not exist.'}</p>
            <Link href={`/${locale}`} className="btn-primary">
                {isEs ? 'Volver al inicio' : 'Back to home'}
            </Link>
        </main>
    )
}
