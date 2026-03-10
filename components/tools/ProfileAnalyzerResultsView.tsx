'use client'

import { useMemo } from 'react'
import { CheckCircle2, XCircle, Lightbulb, Download } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ReportData {
    strengths: { title: string; text: string }[]
    weaknesses: { title: string; text: string }[]
    tips: { title: string; text: string }[]
    score: number
    verdict: string
}

function parseReport(raw: string): ReportData {
    const extractAll = (tag: string) => {
        const regex = new RegExp(`\\[${tag}\\]([\\s\\S]*?)\\[\\/${tag}\\]`, 'g')
        return Array.from(raw.matchAll(regex)).map(m => {
            const parts = m[1].split('|')
            return { title: (parts[0] || '').trim(), text: (parts[1] || parts[0] || '').trim() }
        })
    }
    const scoreMatch = raw.match(/\[SCORE\](\d+)\[\/SCORE\]/)
    const verdictMatch = raw.match(/\[VERDICT\]([\s\S]*?)\[\/VERDICT\]/)
    return {
        strengths: extractAll('STRENGTH'),
        weaknesses: extractAll('WEAKNESS'),
        tips: extractAll('TIP'),
        score: scoreMatch ? Math.min(100, parseInt(scoreMatch[1], 10)) : 50,
        verdict: verdictMatch ? verdictMatch[1].trim() : '',
    }
}

function ScoreRing({ score }: { score: number }) {
    const color = score >= 70 ? '#22c55e' : score >= 45 ? '#f59e0b' : '#ef4444'
    const label = score >= 70 ? 'Growing' : score >= 45 ? 'Stagnant' : 'Struggling'
    const labelEs = score >= 70 ? 'Creciendo' : score >= 45 ? 'Estancado' : 'En dificultades'
    const circumference = 2 * Math.PI * 40
    const offset = circumference - (score / 100) * circumference

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative h-28 w-28">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="10" />
                    <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="10"
                        strokeDasharray={circumference} strokeDashoffset={offset}
                        strokeLinecap="round" className="transition-all duration-1000" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-slate-900">{score}</span>
                    <span className="text-xs font-semibold text-slate-400">/100</span>
                </div>
            </div>
            <span className="text-sm font-bold" style={{ color }}>{label}</span>
        </div>
    )
}

export function ProfileAnalyzerResultsView({ results, locale }: { results: string[], locale: string }) {
    const report = useMemo(() => parseReport(results[0] || ''), [results])

    const handleDownload = () => {
        const lines = [
            `PROFILE GROWTH REPORT — ViralHighlight`,
            `Score: ${report.score}/100`,
            `Verdict: ${report.verdict}`,
            `\n--- STRENGTHS ---`,
            ...report.strengths.map(s => `✓ ${s.title}: ${s.text}`),
            `\n--- WEAKNESSES ---`,
            ...report.weaknesses.map(w => `✗ ${w.title}: ${w.text}`),
            `\n--- GROWTH TIPS ---`,
            ...report.tips.map((t, i) => `${i + 1}. ${t.title}: ${t.text}`),
        ]
        const blob = new Blob([lines.join('\n')], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'viralhighlight-profile-report.txt'
        a.click()
        URL.revokeObjectURL(url)
    }

    return (
        <div className="space-y-6">
            {/* Score header */}
            <div className="flex flex-col sm:flex-row items-center gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <ScoreRing score={report.score} />
                <div className="flex-1 text-center sm:text-left">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">
                        {locale === 'es' ? 'Veredicto del Consultor' : 'Consultant Verdict'}
                    </p>
                    <p className="text-lg font-bold text-slate-900 leading-snug">{report.verdict}</p>
                    <button
                        onClick={handleDownload}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition-all"
                    >
                        <Download className="h-3.5 w-3.5" />
                        {locale === 'es' ? 'Descargar informe .txt' : 'Download report .txt'}
                    </button>
                </div>
            </div>

            {/* Strengths & Weaknesses side by side */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Strengths */}
                <div className="rounded-xl border border-green-200 bg-green-50 p-5 space-y-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-green-800 uppercase tracking-wider">
                        <CheckCircle2 className="h-4 w-4" />
                        {locale === 'es' ? 'Fortalezas' : 'Strengths'}
                    </h3>
                    {report.strengths.map((s, i) => (
                        <div key={i} className="rounded-lg bg-white border border-green-100 p-3 shadow-sm">
                            <p className="text-sm font-bold text-green-700">{s.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{s.text}</p>
                        </div>
                    ))}
                </div>

                {/* Weaknesses */}
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 space-y-3">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-red-800 uppercase tracking-wider">
                        <XCircle className="h-4 w-4" />
                        {locale === 'es' ? 'Debilidades' : 'Weaknesses'}
                    </h3>
                    {report.weaknesses.map((w, i) => (
                        <div key={i} className="rounded-lg bg-white border border-red-100 p-3 shadow-sm">
                            <p className="text-sm font-bold text-red-700">{w.title}</p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{w.text}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Growth Tips */}
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-bold text-amber-800 uppercase tracking-wider">
                    <Lightbulb className="h-4 w-4" />
                    {locale === 'es' ? 'Acciones de Crecimiento' : 'Growth Actions'}
                </h3>
                <div className="space-y-2">
                    {report.tips.map((tip, i) => (
                        <div key={i} className="flex gap-3 rounded-lg bg-white border border-amber-100 p-3 shadow-sm">
                            <div className="flex-shrink-0 flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-xs font-black text-white">
                                {i + 1}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-amber-800">{tip.title}</p>
                                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{tip.text}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
