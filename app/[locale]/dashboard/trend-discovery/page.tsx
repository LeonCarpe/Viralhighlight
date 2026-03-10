import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import TrendDiscoveryClient from '@/components/trend-engine/TrendDiscoveryClient'
import { getTrendReport } from '@/lib/trend-engine/demo-data'
import { TrendingUp } from 'lucide-react'

export const metadata: Metadata = {
    title: 'Trend Discovery Engine — ViralHighlight',
    description: 'Detect emerging social media trends before they go viral. Analyze hook patterns, content formats, and trending topics across platforms.',
}

export default function TrendDiscoveryPage() {
    const report = getTrendReport()

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Page Header */}
            <section className="bg-gradient-to-b from-slate-900 to-slate-800 text-white pt-16 pb-12 px-4 sm:px-6">
                <div className="mx-auto max-w-4xl text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider border border-emerald-500/30 mb-4">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                        </span>
                        Early Signal Detection
                    </div>
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-brand-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <TrendingUp className="w-6 h-6 text-white" />
                        </div>
                        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                            Trend Discovery
                        </h1>
                    </div>
                    <p className="text-lg text-slate-300 max-w-2xl mx-auto">
                        Detect emerging hook patterns, formats, and topics before they go viral.
                        Act while creators are still early.
                    </p>
                    <p className="mt-3 text-xs text-slate-400">
                        Last analyzed: {new Date(report.analyzedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                </div>
            </section>

            {/* Main Client Component */}
            <TrendDiscoveryClient report={report} />

            <Footer />
        </div>
    )
}
