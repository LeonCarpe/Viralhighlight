'use client'
export default function Swiss() {
    return (
        <div className="bg-white text-slate-900 min-h-screen">
            <div className="fixed inset-0 pointer-events-none opacity-5">
                <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
                    <defs>
                        <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5" />
                        </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill="url(#grid)" />
                </svg>
            </div>

            <nav className="relative max-w-7xl mx-auto px-12 py-12 flex justify-between items-end border-b-2 border-slate-200">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">VH</h1>
                    <p className="text-xs text-slate-500 tracking-widest mt-1">VIRALHIGHLIGHT</p>
                </div>
                <button className="text-sm font-medium border border-slate-900 px-6 py-2 hover:bg-slate-900 hover:text-white transition">
                    SIGN IN
                </button>
            </nav>

            <main className="relative max-w-7xl mx-auto px-12 py-24">
                <div className="grid grid-cols-12 gap-8 mb-32">
                    <div className="col-span-7">
                        <p className="text-xs uppercase tracking-widest text-slate-400 mb-8">01 — Viral Analysis</p>
                        <h1 className="text-6xl font-light mb-8 leading-tight">Measured. Data-driven. Real.</h1>
                        <p className="text-lg text-slate-600 font-light leading-relaxed max-w-md">
                            Understand what makes content stop the scroll. Predict trends before they peak. Generate
                            scripts that convert.
                        </p>
                    </div>
                    <div className="col-span-5 bg-slate-100 p-12 rounded-lg flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-5xl font-bold text-slate-900 mb-2">94%</div>
                            <p className="text-sm text-slate-600">Prediction Accuracy</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-4 gap-6 mb-24">
                    <div className="col-span-1 bg-gradient-to-br from-blue-50 to-blue-100 p-8 rounded-lg border-l-4 border-blue-600">
                        <p className="text-xs uppercase text-blue-600 font-bold mb-4">Hook</p>
                        <p className="text-slate-700">First 3 seconds</p>
                    </div>
                    <div className="col-span-1 bg-gradient-to-br from-orange-50 to-orange-100 p-8 rounded-lg border-l-4 border-orange-600">
                        <p className="text-xs uppercase text-orange-600 font-bold mb-4">Trend</p>
                        <p className="text-slate-700">Peak detection</p>
                    </div>
                    <div className="col-span-1 bg-gradient-to-br from-purple-50 to-purple-100 p-8 rounded-lg border-l-4 border-purple-600">
                        <p className="text-xs uppercase text-purple-600 font-bold mb-4">Script</p>
                        <p className="text-slate-700">AI-generated</p>
                    </div>
                    <div className="col-span-1 bg-gradient-to-br from-slate-100 to-slate-200 p-8 rounded-lg border-l-4 border-slate-600">
                        <p className="text-xs uppercase text-slate-600 font-bold mb-4">Result</p>
                        <p className="text-slate-700">500K reach</p>
                    </div>
                </div>

                <div className="border-t-2 border-slate-200 pt-24 grid grid-cols-3 gap-16">
                    <div>
                        <div className="text-3xl font-bold text-slate-900 mb-2">12K+</div>
                        <p className="text-sm text-slate-600">Content Analyzed</p>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-slate-900 mb-2">50K→500K</div>
                        <p className="text-sm text-slate-600">6-Month Growth</p>
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-slate-900 mb-2">100%</div>
                        <p className="text-sm text-slate-600">Data-Driven</p>
                    </div>
                </div>

                <div className="mt-32 text-center py-12 border-t-2 border-slate-200">
                    <button className="bg-slate-900 text-white px-8 py-3 text-sm font-bold uppercase tracking-wide">
                        Get Started
                    </button>
                </div>
            </main>
        </div>
    )
}
