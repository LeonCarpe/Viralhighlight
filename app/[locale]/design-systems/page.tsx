'use client'

export default function Hub() {
    const styles = [
        {
            name: 'Editorial/Magazine',
            desc: 'Strong typography, generous spacing, narrative',
            href: '/en/design-systems/editorial',
        },
        { name: 'Brutalism', desc: 'Raw, unpolished, high contrast, bold', href: '/en/design-systems/brutalism' },
        { name: 'Swiss/Minimal', desc: 'Clean hierarchy, white space, restrained', href: '/en/design-systems/swiss' },
        { name: 'Bento/Grid', desc: 'Asymmetric, broken grid, editorial', href: '/en/design-systems/bento' },
        {
            name: 'Scrollytelling',
            desc: 'Content-first, scroll narrative, reveal',
            href: '/en/design-systems/scrollytelling',
        },
    ]

    return (
        <div className="min-h-screen bg-white">
            <div className="max-w-4xl mx-auto px-6 py-24">
                <h1 className="text-6xl font-black mb-12">ViralHighlight v2.0 — Design Directions</h1>
                <div className="space-y-4">
                    {styles.map((s, i) => (
                        <a
                            key={i}
                            href={s.href}
                            className="block p-6 border-2 border-slate-300 hover:bg-slate-50 transition"
                        >
                            <h2 className="text-2xl font-bold">{s.name}</h2>
                            <p className="text-slate-600">{s.desc}</p>
                        </a>
                    ))}
                </div>
            </div>
        </div>
    )
}
