'use client'
export default function Complete() {
    return (
        <div className="min-h-screen bg-slate-950 text-white overflow-hidden">
            {/* Background con texture + imagen */}
            <div className="fixed inset-0 -z-10">
                <div
                    className="absolute inset-0 opacity-40"
                    style={{
                        backgroundImage: `
              repeating-linear-gradient(0deg, transparent, transparent 50px, rgba(59,130,246,.1) 50px, rgba(59,130,246,.1) 100px),
              repeating-linear-gradient(90deg, transparent, transparent 50px, rgba(249,115,22,.08) 50px, rgba(249,115,22,.08) 100px)
            `,
                        backgroundColor: 'rgb(15, 23, 42)',
                    }}
                ></div>
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(59,130,246,0.3) 0%, transparent 50%)',
                    }}
                ></div>
            </div>

            {/* Skeleton/Structure */}
            <div className="relative z-10">
                {/* Header */}
                <header className="border-b border-slate-800 backdrop-blur-sm bg-slate-950/60">
                    <div className="max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-black">ViralHighlight</h1>
                            <p className="text-xs text-slate-500 mt-1">Decode. Predict. Dominate.</p>
                        </div>
                        <button className="px-6 py-2 border border-slate-600 hover:border-blue-500 hover:text-blue-400 transition text-sm font-bold">
                            LOGIN
                        </button>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="max-w-7xl mx-auto px-6 py-24">
                    <div className="grid grid-cols-2 gap-12 mb-24">
                        <div className="flex flex-col justify-center">
                            <p className="text-xs uppercase tracking-widest text-blue-400 mb-6 font-bold">Platform</p>
                            <h2 className="text-6xl font-black mb-8 leading-tight">Viral Content Analysis</h2>
                            <p className="text-lg text-slate-300 mb-8 leading-relaxed">
                                Hook detection. Trend prediction. Script generation. All powered by real data from
                                millions of viral moments.
                            </p>
                            <div className="flex gap-4">
                                <button className="px-8 py-3 bg-blue-600 hover:bg-blue-700 font-bold transition">
                                    Start Free
                                </button>
                                <button className="px-8 py-3 border border-slate-600 hover:border-slate-400 transition font-bold">
                                    Watch Demo
                                </button>
                            </div>
                        </div>

                        {/* Stats Card */}
                        <div className="border border-slate-700 p-12 backdrop-blur-sm bg-slate-900/50 rounded-lg">
                            <div className="space-y-8">
                                <div>
                                    <div className="text-5xl font-black text-blue-400 mb-2">94%</div>
                                    <p className="text-sm text-slate-400">Prediction Accuracy</p>
                                </div>
                                <div>
                                    <div className="text-5xl font-black text-orange-400 mb-2">12K+</div>
                                    <p className="text-sm text-slate-400">Content Analyzed</p>
                                </div>
                                <div>
                                    <div className="text-5xl font-black text-purple-400 mb-2">500K</div>
                                    <p className="text-sm text-slate-400">Average Growth (6mo)</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Cards Section */}
                    <div className="mb-24">
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-8 font-bold">Core Features</p>
                        <div className="grid grid-cols-3 gap-6">
                            {/* Card 1 */}
                            <div className="border border-slate-700 p-8 backdrop-blur-sm bg-slate-900/50 hover:border-blue-500 transition rounded-lg group">
                                <div className="w-12 h-12 bg-blue-600/20 rounded-lg flex items-center justify-center mb-6 group-hover:bg-blue-600/40 transition">
                                    <div className="text-2xl font-black text-blue-400">⚡</div>
                                </div>
                                <h3 className="text-xl font-black mb-3">Hook Detection</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    Identifies the psychological triggers that stop scrolls. First 3 seconds matter
                                    most.
                                </p>
                            </div>

                            {/* Card 2 */}
                            <div className="border border-slate-700 p-8 backdrop-blur-sm bg-slate-900/50 hover:border-orange-500 transition rounded-lg group">
                                <div className="w-12 h-12 bg-orange-600/20 rounded-lg flex items-center justify-center mb-6 group-hover:bg-orange-600/40 transition">
                                    <div className="text-2xl font-black text-orange-400">📊</div>
                                </div>
                                <h3 className="text-xl font-black mb-3">Trend Radar</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    See patterns emerge weeks before they peak. Real-time competitive edge.
                                </p>
                            </div>

                            {/* Card 3 */}
                            <div className="border border-slate-700 p-8 backdrop-blur-sm bg-slate-900/50 hover:border-purple-500 transition rounded-lg group">
                                <div className="w-12 h-12 bg-purple-600/20 rounded-lg flex items-center justify-center mb-6 group-hover:bg-purple-600/40 transition">
                                    <div className="text-2xl font-black text-purple-400">✨</div>
                                </div>
                                <h3 className="text-xl font-black mb-3">Script Generation</h3>
                                <p className="text-sm text-slate-400 leading-relaxed">
                                    AI learns what works. Generates scripts informed by millions of data points.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Results Section */}
                    <div className="border border-slate-700 p-12 backdrop-blur-sm bg-slate-900/50 rounded-lg">
                        <p className="text-xs uppercase tracking-widest text-slate-500 mb-8 font-bold">Social Proof</p>
                        <div className="grid grid-cols-2 gap-12">
                            <div>
                                <p className="text-6xl font-black mb-2">50K→500K</p>
                                <p className="text-slate-400">Followers in 6 months</p>
                            </div>
                            <div>
                                <blockquote className="text-lg italic text-slate-300 border-l-4 border-blue-500 pl-6">
                                    "ViralHighlight took us from invisible to viral. Data-driven, not guessing."
                                </blockquote>
                                <p className="text-sm text-slate-500 mt-4">— Alex Chen, Creator</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Footer CTA */}
                <section className="max-w-7xl mx-auto px-6 py-16 mt-12 border-t border-slate-800">
                    <div className="text-center">
                        <p className="text-sm text-slate-500 mb-6 uppercase tracking-widest font-bold">Ready?</p>
                        <h3 className="text-4xl font-black mb-8">Start Your Viral Journey</h3>
                        <button className="px-10 py-4 bg-blue-600 hover:bg-blue-700 font-black text-lg transition">
                            Analyze Free
                        </button>
                    </div>
                </section>
            </div>
        </div>
    )
}
