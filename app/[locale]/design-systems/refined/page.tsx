'use client'
export default function Refined() {
    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
            {/* Background: texture + radial gradient */}
            <div className="fixed inset-0 -z-10">
                <div
                    className="absolute inset-0 opacity-35"
                    style={{
                        backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 60px, rgba(59,130,246,.08) 60px, rgba(59,130,246,.08) 120px),
              repeating-linear-gradient(90deg, transparent, transparent 60px, rgba(59,130,246,.05) 60px, rgba(59,130,246,.05) 120px)
            `,
                        backgroundColor: 'rgb(15, 23, 42)',
                    }}
                ></div>
                <div
                    className="absolute inset-0 opacity-15"
                    style={{
                        backgroundImage:
                            'radial-gradient(ellipse at 30% 40%, rgba(59,130,246,0.4) 0%, transparent 50%)',
                    }}
                ></div>
            </div>

            {/* Content */}
            <div className="relative z-10">
                {/* Header */}
                <header className="border-b border-slate-800/50 backdrop-blur-sm bg-slate-950/40">
                    <div className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-black tracking-tight">ViralHighlight</h1>
                            <p className="text-xs text-slate-500 mt-1">Content Analysis Platform</p>
                        </div>
                        <button className="px-6 py-2 border border-slate-700 hover:border-slate-500 hover:bg-slate-900/50 transition text-sm font-bold">
                            Sign In
                        </button>
                    </div>
                </header>

                {/* Hero */}
                <section className="max-w-7xl mx-auto px-6 py-24">
                    <div className="grid grid-cols-2 gap-16 mb-24 items-center">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-slate-500 mb-6 font-bold">
                                Viral Analysis
                            </p>
                            <h2 className="text-6xl font-black mb-8 leading-tight tracking-tight">
                                Analyze What Works
                            </h2>
                            <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-md">
                                Hook detection. Trend prediction. Script generation. Data-driven insights from millions
                                of viral moments.
                            </p>
                            <div className="flex gap-4">
                                <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 font-black transition text-sm uppercase tracking-wide">
                                    Start Free
                                </button>
                                <button className="px-8 py-3 border border-slate-700 hover:border-slate-500 hover:bg-slate-900/50 transition font-black text-sm uppercase tracking-wide">
                                    Learn More
                                </button>
                            </div>
                        </div>

                        {/* Stats Card - minimal, no emojis */}
                        <div className="border border-slate-800 p-12 backdrop-blur-sm bg-slate-900/30 rounded-lg">
                            <div className="space-y-10">
                                <div className="border-l-2 border-blue-600 pl-6">
                                    <div className="text-5xl font-black tracking-tight mb-2">94%</div>
                                    <p className="text-sm text-slate-400 uppercase tracking-wide">Accuracy Rate</p>
                                </div>
                                <div className="border-l-2 border-blue-600 pl-6">
                                    <div className="text-5xl font-black tracking-tight mb-2">12K+</div>
                                    <p className="text-sm text-slate-400 uppercase tracking-wide">Content Analyzed</p>
                                </div>
                                <div className="border-l-2 border-blue-600 pl-6">
                                    <div className="text-5xl font-black tracking-tight mb-2">500K</div>
                                    <p className="text-sm text-slate-400 uppercase tracking-wide">Avg Growth</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Features - minimal cards, no emojis */}
                    <div className="mb-24">
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-12 font-bold">Capabilities</p>
                        <div className="grid grid-cols-3 gap-6">
                            <div className="border border-slate-800 p-10 backdrop-blur-sm bg-slate-900/30 hover:bg-slate-900/50 hover:border-slate-700 transition rounded-lg group">
                                <div className="w-10 h-10 bg-slate-800 rounded-lg mb-6 group-hover:bg-blue-600/20 transition flex items-center justify-center">
                                    <div className="w-6 h-6 border-2 border-slate-600 rounded group-hover:border-blue-500 transition"></div>
                                </div>
                                <h3 className="text-xl font-black mb-4 uppercase tracking-wide">Hook Detection</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    Identifies what stops scrolls. Measures engagement triggers across platforms.
                                </p>
                            </div>

                            <div className="border border-slate-800 p-10 backdrop-blur-sm bg-slate-900/30 hover:bg-slate-900/50 hover:border-slate-700 transition rounded-lg group">
                                <div className="w-10 h-10 bg-slate-800 rounded-lg mb-6 group-hover:bg-blue-600/20 transition flex items-center justify-center">
                                    <div className="w-6 h-6 border-t-2 border-r-2 border-slate-600 rounded group-hover:border-blue-500 transition"></div>
                                </div>
                                <h3 className="text-xl font-black mb-4 uppercase tracking-wide">Trend Radar</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    See patterns before they peak. Real-time trend forecasting and analysis.
                                </p>
                            </div>

                            <div className="border border-slate-800 p-10 backdrop-blur-sm bg-slate-900/30 hover:bg-slate-900/50 hover:border-slate-700 transition rounded-lg group">
                                <div className="w-10 h-10 bg-slate-800 rounded-lg mb-6 group-hover:bg-blue-600/20 transition flex items-center justify-center">
                                    <div className="w-6 h-6 border-b-2 border-l-2 border-slate-600 rounded group-hover:border-blue-500 transition"></div>
                                </div>
                                <h3 className="text-xl font-black mb-4 uppercase tracking-wide">Script Generation</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    AI generates scripts informed by viral data. Ready to publish and test.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* CTA Section */}
                    <div className="border border-slate-800 p-16 backdrop-blur-sm bg-slate-900/30 rounded-lg text-center">
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-6 font-bold">Results</p>
                        <h3 className="text-5xl font-black mb-4 tracking-tight">50K → 500K</h3>
                        <p className="text-slate-400 mb-8">Followers gained in 6 months using data-driven insights</p>

                        <blockquote className="text-lg text-slate-300 italic mb-8 max-w-2xl mx-auto">
                            "Went from guessing to measuring. That changed everything."
                        </blockquote>
                        <p className="text-sm text-slate-500 mb-12">— Alex Chen, Content Creator</p>

                        <button className="px-10 py-4 bg-blue-600 hover:bg-blue-700 font-black text-lg uppercase tracking-wide transition">
                            Start Analyzing
                        </button>
                    </div>
                </section>

                {/* Footer */}
                <footer className="border-t border-slate-800/50 mt-24 py-12 text-center text-sm text-slate-500">
                    <p>© 2026 ViralHighlight. All rights reserved.</p>
                </footer>
            </div>
        </div>
    )
}
