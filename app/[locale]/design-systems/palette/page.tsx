'use client'
export default function Palette() {
    return (
        <div className="min-h-screen" style={{ backgroundColor: '#f5f0ea' }}>
            {/* Texture background effect */}
            <div
                className="fixed inset-0 -z-10 opacity-40"
                style={{
                    backgroundImage: `
          repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(59,130,246,.04) 35px, rgba(59,130,246,.04) 70px),
          repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(249,115,22,.04) 35px, rgba(249,115,22,.04) 70px)
        `,
                }}
            ></div>

            {/* Content */}
            <div className="relative z-10">
                {/* Header - dark contrast */}
                <header style={{ backgroundColor: '#1a1410', borderBottomColor: '#e8dfd5' }} className="border-b">
                    <div className="max-w-7xl mx-auto px-6 py-10 flex justify-between items-center">
                        <div>
                            <h1 style={{ color: '#f5f0ea' }} className="text-3xl font-black tracking-tight">
                                ViralHighlight
                            </h1>
                            <p style={{ color: '#a89f95' }} className="text-xs mt-1 uppercase tracking-wide">
                                Content Analysis
                            </p>
                        </div>
                        <button
                            style={{ color: '#1a1410', backgroundColor: '#f5f0ea', borderColor: '#1a1410' }}
                            className="px-6 py-2 border-2 font-black text-sm hover:opacity-80 transition"
                        >
                            Sign In
                        </button>
                    </div>
                </header>

                {/* Hero Section */}
                <section className="max-w-7xl mx-auto px-6 py-32">
                    <div className="grid grid-cols-2 gap-20 items-center mb-24">
                        <div>
                            <p
                                style={{ color: '#2563eb' }}
                                className="text-xs uppercase tracking-widest font-bold mb-6"
                            >
                                Platform
                            </p>
                            <h2
                                style={{ color: '#1a1410' }}
                                className="text-6xl font-black mb-8 leading-tight tracking-tight"
                            >
                                Analyze What Works
                            </h2>
                            <p style={{ color: '#4a4340' }} className="text-lg mb-8 leading-relaxed max-w-md">
                                Hook detection. Trend prediction. Script generation. Data-driven insights from millions
                                of viral moments across platforms.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    style={{ backgroundColor: '#2563eb', color: '#f5f0ea' }}
                                    className="px-8 py-3 font-black transition hover:opacity-90 text-sm uppercase tracking-wide"
                                >
                                    Start Free
                                </button>
                                <button
                                    style={{ color: '#1a1410', borderColor: '#1a1410', backgroundColor: 'transparent' }}
                                    className="px-8 py-3 border-2 font-black transition hover:bg-white/30 text-sm uppercase tracking-wide"
                                >
                                    Learn More
                                </button>
                            </div>
                        </div>

                        {/* Stats Card */}
                        <div
                            style={{ backgroundColor: '#ffffff', borderColor: '#e8ddf5' }}
                            className="border p-12 rounded-lg"
                        >
                            <div className="space-y-12">
                                <div className="border-l-4" style={{ borderColor: '#2563eb' }}>
                                    <div
                                        style={{ color: '#2563eb' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        94%
                                    </div>
                                    <p
                                        style={{ color: '#a89f95' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Accuracy
                                    </p>
                                </div>
                                <div className="border-l-4" style={{ borderColor: '#f97316' }}>
                                    <div
                                        style={{ color: '#f97316' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        12K+
                                    </div>
                                    <p
                                        style={{ color: '#a89f95' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Analyzed
                                    </p>
                                </div>
                                <div className="border-l-4" style={{ borderColor: '#2563eb' }}>
                                    <div
                                        style={{ color: '#1a1410' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        500K
                                    </div>
                                    <p
                                        style={{ color: '#a89f95' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Growth
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Features - Clean cards */}
                    <div className="mb-24">
                        <p style={{ color: '#a89f95' }} className="text-xs uppercase tracking-widest mb-12 font-bold">
                            Core Features
                        </p>
                        <div className="grid grid-cols-3 gap-6">
                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#e8ddf5' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#2563eb' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#2563eb' }} className="text-xl font-black">
                                        →
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#1a1410' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide"
                                >
                                    Hook Detection
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    What stops the scroll. First 3 seconds. Measured and analyzed.
                                </p>
                            </div>

                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#e8ddf5' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#f97316' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#f97316' }} className="text-xl font-black">
                                        ⬆
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#1a1410' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide"
                                >
                                    Trend Radar
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    Patterns before they peak. Real-time competitive insight.
                                </p>
                            </div>

                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#e8ddf5' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#2563eb' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#2563eb' }} className="text-xl font-black">
                                        ◇
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#1a1410' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide"
                                >
                                    Script Generation
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    AI informed by viral data. Scripts that convert and engage.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Results */}
                    <div
                        style={{ backgroundColor: '#ffffff', borderColor: '#e8ddf5' }}
                        className="border p-16 rounded-lg text-center"
                    >
                        <p style={{ color: '#a89f95' }} className="text-xs uppercase tracking-widest mb-6 font-bold">
                            Social Proof
                        </p>
                        <h3 style={{ color: '#1a1410' }} className="text-5xl font-black mb-4">
                            50K → 500K
                        </h3>
                        <p style={{ color: '#6b6360' }} className="mb-8">
                            Followers in 6 months using data-driven approach
                        </p>

                        <blockquote style={{ color: '#1a1410' }} className="text-lg italic mb-8 max-w-2xl mx-auto">
                            "Went from guessing to measuring. That's what changed everything."
                        </blockquote>
                        <p style={{ color: '#a89f95' }} className="text-sm mb-12">
                            — Alex Chen, Creator
                        </p>

                        <button
                            style={{ backgroundColor: '#2563eb', color: '#f5f0ea' }}
                            className="px-10 py-4 font-black text-lg uppercase tracking-wide transition hover:opacity-90"
                        >
                            Start Analyzing
                        </button>
                    </div>
                </section>

                {/* Footer */}
                <footer
                    style={{ backgroundColor: '#1a1410', borderTopColor: '#e8dfd5', color: '#a89f95' }}
                    className="border-t mt-24 py-12 text-center text-sm"
                >
                    <p>© 2026 ViralHighlight. All rights reserved.</p>
                </footer>
            </div>
        </div>
    )
}
