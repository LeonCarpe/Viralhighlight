'use client'
export default function Editorial() {
    return (
        <div className="bg-amber-50 min-h-screen text-slate-900">
            <nav className="max-w-5xl mx-auto px-6 py-12 text-center border-b-2 border-slate-300">
                <h1 className="text-4xl font-serif italic mb-2">ViralHighlight</h1>
                <p className="text-sm text-slate-600">A Journal of Viral Patterns</p>
            </nav>
            <article className="max-w-2xl mx-auto px-6">
                <section className="py-32 text-center">
                    <p className="text-xs uppercase tracking-widest text-slate-500 mb-8">Issue #1 · 2026</p>
                    <h1 className="text-6xl md:text-7xl font-serif leading-tight mb-12">The Science of Going Viral</h1>
                    <p className="text-xl text-slate-700 font-light leading-relaxed mb-8">
                        Why some content stops the scroll. Why some spreads like wildfire. Why most doesn't.
                    </p>
                    <p className="text-sm text-slate-600">By ViralHighlight Research · 12 min read</p>
                </section>

                <blockquote className="text-3xl md:text-4xl font-serif italic py-16 border-l-8 border-slate-400 pl-12 text-slate-800 my-16">
                    The first three seconds determine everything. Measure them. Master them.
                </blockquote>

                <section className="py-16 space-y-8">
                    <div>
                        <h2 className="text-2xl font-serif mb-4">Hook Detection</h2>
                        <p className="text-slate-700 leading-relaxed">
                            What stops people mid-scroll? It's not luck. It's psychology. We measure the exact
                            moments—the pause, the rewind, the share—that make content stick.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif mb-4">Trend Radar</h2>
                        <p className="text-slate-700 leading-relaxed">
                            Trends emerge weeks before they peak. We see them first. Watch patterns form in real-time
                            across platforms. Move before the crowd.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-2xl font-serif mb-4">Script Generation</h2>
                        <p className="text-slate-700 leading-relaxed">
                            Data becomes narrative. Our AI learns from millions of successful hooks, trends, and
                            conversions. Your scripts are informed by what actually works.
                        </p>
                    </div>
                </section>

                <blockquote className="text-2xl font-serif italic py-16 text-center text-slate-800 my-16 bg-white border-y-2 border-slate-300 px-8">
                    "50K to 500K in six months. No guessing. Just data."
                    <footer className="text-sm font-normal not-italic text-slate-600 mt-4">— Alex Chen, Creator</footer>
                </blockquote>

                <div className="py-24 text-center">
                    <button className="bg-slate-900 text-white px-12 py-4 font-semibold text-lg hover:bg-slate-800">
                        Start Reading
                    </button>
                </div>

                <footer className="py-16 border-t-2 border-slate-300 text-center text-sm text-slate-600">
                    <p>© 2026 ViralHighlight. Research & Analysis.</p>
                </footer>
            </article>
        </div>
    )
}
