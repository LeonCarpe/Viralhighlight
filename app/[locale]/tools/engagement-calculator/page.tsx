import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { EngagementCalculator } from '@/components/tools/EngagementCalculator'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { unstable_setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
    return getToolMetadata('engagement-calculator', locale)
}

export default function EngagementCalculatorPage({ params: { locale } }: { params: { locale: string } }) {
    unstable_setRequestLocale(locale);
    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />
            <main id="main-content" className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
                <EngagementCalculator />
            </main>
            <Footer />
        </div>
    )
}
