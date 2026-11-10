import Link from 'next/link'
import { getLocale, getTranslations } from 'next-intl/server'

export const metadata = {
    title: '404',
}

export default async function NotFound() {
    const locale = await getLocale()
    const tx = await getTranslations({ locale, namespace: 'not_found' })

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#f1eee7] px-4 text-center">
            <p className="ed-eyebrow text-zinc-900">ViralHighlight</p>
            <h1 className="font-display text-[9rem] font-bold leading-[0.8] tracking-[-0.09em] text-zinc-900">
                4<span className="text-accent-500">0</span>4
            </h1>
            <p className="text-sm text-zinc-600">{tx('this_page_does_not_exist')}</p>
            <Link href={`/${locale}`} className="ed-btn-lime">
                {tx('back_to_home')} <span aria-hidden="true">↗</span>
            </Link>
        </main>
    )
}
