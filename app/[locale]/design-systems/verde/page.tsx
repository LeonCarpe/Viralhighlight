'use client'
export default function Verde() {
    return (
        <div className="min-h-screen" style={{ backgroundColor: '#f5f0ea' }}>
            <style>{`
                @keyframes bambooFloat {
                    0% { background-position: 0 0, 0 0, 0% 0%; }
                    100% { background-position: 0 0, 0 0, 2% 2%; }
                }
                .bamboo-bg {
                    animation: bambooFloat 20s ease-in-out infinite;
                }
            `}</style>
            {/* Texture - bamboo image + grain + animation */}
            <div
                className="fixed inset-0 -z-10 bamboo-bg"
                style={{
                    backgroundImage: `
                        url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" /></filter><rect width="100" height="100" fill="%23708238" filter="url(%23noise)" opacity="0.03"/></svg>'),
                        repeating-linear-gradient(45deg, transparent, transparent 40px, rgba(112,130,56,.06) 40px, rgba(112,130,56,.06) 80px),
                        url('/img/bambu.jpg')
                    `,
                    backgroundSize: '100px 100px, auto, cover',
                    backgroundPosition: '0 0, 0 0, center',
                    backgroundAttachment: 'scroll, scroll, fixed',
                    filter: 'blur(10px) brightness(0.85)',
                    opacity: 0.55,
                }}
            ></div>

            {/* Content */}
            <div className="relative z-10">
                {/* Header - deep green */}
                <header style={{ backgroundColor: '#708238', borderBottomColor: '#d4cfc4' }} className="border-b">
                    <div className="max-w-7xl mx-auto px-6 py-10 flex justify-between items-center">
                        <div>
                            <h1 style={{ color: '#f5f0ea' }} className="text-3xl font-black tracking-tight">
                                ViralHighlight
                            </h1>
                            <p style={{ color: '#a39a8d' }} className="text-xs mt-1 uppercase tracking-wide">
                                Content Analysis
                            </p>
                        </div>
                        <button
                            style={{ color: '#708238', backgroundColor: '#f5f0ea' }}
                            className="px-6 py-2 font-black text-sm hover:opacity-90 transition"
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
                                style={{ color: '#708238' }}
                                className="text-xs uppercase tracking-widest font-bold mb-6"
                            >
                                Platform
                            </p>
                            <h2
                                style={{ color: '#708238' }}
                                className="text-6xl font-black mb-8 leading-tight tracking-tight"
                            >
                                Analyze What Works
                            </h2>
                            <p style={{ color: '#5a534b' }} className="text-lg mb-8 leading-relaxed max-w-md">
                                Hook detection. Trend prediction. Script generation. Data-driven insights from millions
                                of viral moments.
                            </p>
                            <div className="flex gap-4">
                                <button
                                    style={{ backgroundColor: '#708238', color: '#f5f0ea' }}
                                    className="px-8 py-3 font-black transition text-sm uppercase tracking-wide hover:shadow-lg"
                                    onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#c4a747')}
                                    onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#708238')}
                                >
                                    Start Free
                                </button>
                                <button
                                    style={{ color: '#708238', borderColor: '#708238', backgroundColor: 'transparent' }}
                                    className="px-8 py-3 border-2 font-black transition text-sm uppercase tracking-wide"
                                    onMouseEnter={e => {
                                        e.currentTarget.style.color = '#c4a747'
                                        e.currentTarget.style.borderColor = '#c4a747'
                                    }}
                                    onMouseLeave={e => {
                                        e.currentTarget.style.color = '#708238'
                                        e.currentTarget.style.borderColor = '#708238'
                                    }}
                                >
                                    Learn More
                                </button>
                            </div>
                        </div>

                        {/* Stats Card */}
                        <div
                            style={{ backgroundColor: '#ffffff', borderColor: '#d4cfc4' }}
                            className="border p-12 rounded-lg"
                        >
                            <div className="space-y-12">
                                <div className="border-l-4" style={{ borderColor: '#708238' }}>
                                    <div
                                        style={{ color: '#708238' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        94%
                                    </div>
                                    <p
                                        style={{ color: '#a39a8d' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Accuracy
                                    </p>
                                </div>
                                <div className="border-l-4" style={{ borderColor: '#708238' }}>
                                    <div
                                        style={{ color: '#708238' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        12K+
                                    </div>
                                    <p
                                        style={{ color: '#a39a8d' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Analyzed
                                    </p>
                                </div>
                                <div className="border-l-4" style={{ borderColor: '#708238' }}>
                                    <div
                                        style={{ color: '#708238' }}
                                        className="text-5xl font-black tracking-tight mb-2"
                                    >
                                        500K
                                    </div>
                                    <p
                                        style={{ color: '#a39a8d' }}
                                        className="text-sm uppercase tracking-wide font-bold"
                                    >
                                        Growth
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Features */}
                    <div className="mb-24">
                        <p style={{ color: '#a39a8d' }} className="text-xs uppercase tracking-widest mb-12 font-bold">
                            Core Features
                        </p>
                        <div className="grid grid-cols-3 gap-6">
                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#d4cfc4' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#708238' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#708238' }} className="text-xl font-black">
                                        →
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#708238' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide transition cursor-pointer"
                                    onMouseEnter={e => (e.currentTarget.style.color = '#9aad84')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#708238')}
                                >
                                    Hook Detection
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    What stops scrolls. First 3 seconds analyzed and measured.
                                </p>
                            </div>

                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#d4cfc4' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#708238' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#708238' }} className="text-xl font-black">
                                        ⬆
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#708238' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide transition cursor-pointer"
                                    onMouseEnter={e => (e.currentTarget.style.color = '#9aad84')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#708238')}
                                >
                                    Trend Radar
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    Patterns emerge before peak. Real-time competitive edge.
                                </p>
                            </div>

                            <div
                                style={{ backgroundColor: '#ffffff', borderColor: '#d4cfc4' }}
                                className="border p-10 rounded-lg hover:shadow-lg transition"
                            >
                                <div
                                    style={{ backgroundColor: '#f5f0ea', borderColor: '#708238' }}
                                    className="w-12 h-12 border-2 rounded-lg mb-6 flex items-center justify-center"
                                >
                                    <div style={{ color: '#708238' }} className="text-xl font-black">
                                        ◇
                                    </div>
                                </div>
                                <h3
                                    style={{ color: '#708238' }}
                                    className="text-xl font-black mb-4 uppercase tracking-wide transition cursor-pointer"
                                    onMouseEnter={e => (e.currentTarget.style.color = '#9aad84')}
                                    onMouseLeave={e => (e.currentTarget.style.color = '#708238')}
                                >
                                    Script Generation
                                </h3>
                                <p style={{ color: '#6b6360' }} className="text-sm leading-relaxed">
                                    AI learns viral data. Scripts informed and tested.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* CTA */}
                    <div
                        style={{ backgroundColor: '#ffffff', borderColor: '#d4cfc4' }}
                        className="border p-16 rounded-lg text-center"
                    >
                        <p style={{ color: '#a39a8d' }} className="text-xs uppercase tracking-widest mb-6 font-bold">
                            Results
                        </p>
                        <h3 style={{ color: '#708238' }} className="text-5xl font-black mb-4">
                            50K → 500K
                        </h3>
                        <p style={{ color: '#6b6360' }} className="mb-8">
                            Followers in 6 months with data-driven approach
                        </p>

                        <blockquote style={{ color: '#708238' }} className="text-lg italic mb-8 max-w-2xl mx-auto">
                            "Went from guessing to measuring. That changed everything."
                        </blockquote>
                        <p style={{ color: '#a39a8d' }} className="text-sm mb-12">
                            — Alex Chen, Creator
                        </p>

                        <button
                            style={{ backgroundColor: '#708238', color: '#f5f0ea' }}
                            className="px-10 py-4 font-black text-lg uppercase tracking-wide transition hover:shadow-lg"
                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#c4a747')}
                            onMouseLeave={e => (e.currentTarget.style.backgroundColor = '#708238')}
                        >
                            Start Analyzing
                        </button>
                    </div>
                </section>

                {/* Footer */}
                <footer
                    style={{ backgroundColor: '#708238', borderTopColor: '#d4cfc4', color: '#a39a8d' }}
                    className="border-t mt-24 py-12 text-center text-sm"
                >
                    <p>© 2026 ViralHighlight. All rights reserved.</p>
                </footer>
            </div>
        </div>
    )
}
