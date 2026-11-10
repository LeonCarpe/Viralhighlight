'use client'
export default function Textured() {
    return (
        <div
            className="min-h-screen bg-slate-950 text-white"
            style={{
                backgroundImage: `
        repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(255,255,255,.03) 2px, rgba(255,255,255,.03) 4px),
        repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,.02) 2px, rgba(255,255,255,.02) 4px)
      `,
            }}
        >
            <style>{`
        @keyframes scanlines {
          0% { transform: translateY(0); }
          100% { transform: translateY(10px); }
        }
        .scanline {
          animation: scanlines 8s linear infinite;
          background: repeating-linear-gradient(
            0deg,
            rgba(255,255,255,.03) 0px,
            rgba(255,255,255,.03) 1px,
            transparent 1px,
            transparent 2px
          );
          pointer-events: none;
        }
      `}</style>

            <div className="scanline fixed inset-0 z-40"></div>

            <nav className="relative z-10 max-w-6xl mx-auto px-6 py-8 border-b border-slate-700 flex justify-between items-center">
                <h1 className="text-2xl font-black" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                    VH
                </h1>
                <button
                    className="border border-slate-600 px-6 py-2 text-sm font-bold hover:border-white transition"
                    style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                >
                    ENTER
                </button>
            </nav>

            <main className="relative z-10 max-w-6xl mx-auto px-6 py-32">
                <div className="mb-32">
                    <h2
                        className="text-7xl font-black mb-8 leading-tight"
                        style={{ textShadow: '3px 3px 6px rgba(0,0,0,0.7)' }}
                    >
                        Viral Content
                        <br />
                        Unfiltered
                    </h2>
                    <p
                        className="text-lg text-slate-300 max-w-2xl mb-8"
                        style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                    >
                        Raw. Gritty. Real data from millions of hooks, trends, scripts. No smoothing. No AI veneer.
                        Texture. Noise. Truth.
                    </p>
                    <button
                        className="border-2 border-white px-8 py-3 font-black text-sm uppercase tracking-wide hover:bg-white hover:text-slate-950 transition"
                        style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                    >
                        Analyze Raw
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-6 mb-32">
                    <div
                        className="border border-slate-600 p-8"
                        style={{
                            backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(59,130,246,.05) 10px, rgba(59,130,246,.05) 20px)`,
                        }}
                    >
                        <h3 className="text-2xl font-black mb-4">HOOKS</h3>
                        <p className="text-sm text-slate-400">Grainy. Real. First 3 seconds.</p>
                    </div>

                    <div
                        className="border border-slate-600 p-8"
                        style={{
                            backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 10px, rgba(249,115,22,.05) 10px, rgba(249,115,22,.05) 20px)`,
                        }}
                    >
                        <h3 className="text-2xl font-black mb-4">TRENDS</h3>
                        <p className="text-sm text-slate-400">Emerging. Unfiltered. Real-time.</p>
                    </div>

                    <div
                        className="border border-slate-600 p-8"
                        style={{
                            backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 10px, rgba(168,85,247,.05) 10px, rgba(168,85,247,.05) 20px)`,
                        }}
                    >
                        <h3 className="text-2xl font-black mb-4">SCRIPTS</h3>
                        <p className="text-sm text-slate-400">Raw AI. No smoothing. Works.</p>
                    </div>
                </div>

                <div className="border-t border-slate-700 pt-24">
                    <p className="text-xs uppercase tracking-widest text-slate-500 mb-12">Featured Stat</p>
                    <div className="grid grid-cols-3 gap-12">
                        <div>
                            <div
                                className="text-6xl font-black mb-2"
                                style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.7)' }}
                            >
                                94%
                            </div>
                            <p className="text-slate-400 text-sm">Accuracy (no filters)</p>
                        </div>
                        <div>
                            <div
                                className="text-6xl font-black mb-2"
                                style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.7)' }}
                            >
                                12K+
                            </div>
                            <p className="text-slate-400 text-sm">Content Analyzed (raw)</p>
                        </div>
                        <div>
                            <div
                                className="text-6xl font-black mb-2"
                                style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.7)' }}
                            >
                                500K
                            </div>
                            <p className="text-slate-400 text-sm">Real Growth (6 months)</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
