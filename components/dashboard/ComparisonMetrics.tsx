import { useTranslations } from "next-intl";
import { UserVideoAnalysis } from "@/lib/analytics/user-videos-db";
import { TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";

export default function ComparisonMetrics({ analysis }: { analysis: UserVideoAnalysis }) {
    const t = useTranslations('comparison');

    const hookGap = analysis.baselineHookRetention - analysis.hookRetentionRate;
    const isHookLagging = hookGap > 0;

    return (
        <div className="grid md:grid-cols-2 gap-6">

            {/* Hook Retention Box */}
            <div className="bg-white border rounded-3xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide">{t('hook_retention')}</h4>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className={`text-4xl font-black tracking-tighter ${isHookLagging ? 'text-rose-500' : 'text-emerald-500'}`}>
                                {analysis.hookRetentionRate}%
                            </span>
                            <span className="text-sm font-bold text-slate-400">{t('your_video')}</span>
                        </div>
                    </div>
                </div>

                {/* Progress Bar comparison */}
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                            <span>{t('your_video')}</span>
                            <span>{analysis.hookRetentionRate}%</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${isHookLagging ? 'bg-rose-500' : 'bg-emerald-500'}`} style={{ width: `${analysis.hookRetentionRate}%` }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                            <span>{t('viral_baseline')} ({t('niche_average')})</span>
                            <span className="text-brand-600">{analysis.baselineHookRetention}%</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-brand-500" style={{ width: `${analysis.baselineHookRetention}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className={`mt-6 p-4 rounded-xl flex items-start gap-3 ${isHookLagging ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'}`}>
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold">{t('ai_diagnosis')}</p>
                        <p className="text-sm mt-1">{analysis.hookGap}</p>
                    </div>
                </div>
            </div>

            {/* Video Completion Box */}
            <div className="bg-white border rounded-3xl p-6 shadow-sm">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wide">{t('completion_rate')}</h4>
                        <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-4xl font-black tracking-tighter text-amber-500">
                                {analysis.completionRate}%
                            </span>
                            <span className="text-sm font-bold text-slate-400">{t('your_video')}</span>
                        </div>
                    </div>
                </div>

                {/* Progress Bar comparison */}
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                            <span>{t('your_video')}</span>
                            <span>{analysis.completionRate}%</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-amber-500" style={{ width: `${analysis.completionRate}%` }}></div>
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5">
                            <span>{t('viral_baseline')}</span>
                            <span className="text-brand-600">{analysis.baselineCompletion}%</span>
                        </div>
                        <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-brand-500" style={{ width: `${analysis.baselineCompletion}%` }}></div>
                        </div>
                    </div>
                </div>

                <div className="mt-6 p-4 rounded-xl flex items-start gap-3 bg-amber-50 text-amber-800">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-bold">{t('ai_diagnosis')}</p>
                        <p className="text-sm mt-1">{analysis.pacingGap}</p>
                    </div>
                </div>
            </div>

            {/* Actionable Suggestion */}
            <div className="md:col-span-2 bg-gradient-to-r from-brand-600 to-indigo-600 rounded-3xl p-6 shadow-md text-white flex flex-col md:flex-row items-center gap-6 justify-between">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                        <TrendingUp className="w-8 h-8 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold mb-1">{t('action_plan')}</h3>
                        <p className="text-brand-100 text-sm max-w-2xl">{analysis.suggestedAction}</p>
                    </div>
                </div>
                <button className="flex-shrink-0 bg-white text-brand-700 px-6 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:scale-105 transition-transform">
                    {t('fix_with_ai')}
                    <ArrowRight className="w-4 h-4" />
                </button>
            </div>

        </div>
    )
}
