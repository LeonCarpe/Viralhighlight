import { getToolMetadata } from '@/lib/seo'
import { Metadata } from 'next'
import { EngagementCalculator } from '@/components/tools/EngagementCalculator'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { setRequestLocale } from 'next-intl/server';

export const dynamic = 'force-static'

export async function generateMetadata(props: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const params = await props.params;

    const {
        locale
    } = params;

    return getToolMetadata('engagement-calculator', locale)
}

export default async function EngagementCalculatorPage(props: { params: Promise<{ locale: string }> }) {
    const params = await props.params;

    const {
        locale
    } = params;

    setRequestLocale(locale);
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
