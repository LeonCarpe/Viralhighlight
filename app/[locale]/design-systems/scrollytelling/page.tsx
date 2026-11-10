'use client'
import { useState } from 'react'
export default function Scrollytelling() {
    const [step, setStep] = useState(0)
    const steps = [
        { title: 'Upload', desc: 'Your content. Any platform.', color: 'from-blue-600 to-blue-700' },
        { title: 'Analyze', desc: 'Hooks. Patterns. What works.', color: 'from-purple-600 to-purple-700' },
        { title: 'Predict', desc: 'Will it go viral?', color: 'from-orange-600 to-orange-700' },
        { title: 'Generate', desc: 'Scripts. Better. AI-informed.', color: 'from-pink-600 to-pink-700' },
        { title: 'Dominate', desc: '500K followers. You decide next.', color: 'from-green-600 to-green-700' },
    ]

    return (
        <div className="bg-slate-950 min-h-screen text-white overflow-x-hidden">
            <nav className="fixed top-0 w-full z-50 bg-slate-950/80 backdrop-blur-sm border-b border-slate-800">
                <div className="max-w-6xl mx-auto px-6 py-6 flex justify-between items-center">
                    <h1 className="text-2xl font-black">ViralHighlight</h1>
                    <div className="flex gap-2">
                        {steps.map((_, i) => (
                            <div
                                key={i}
                                className={`h-1 w-8 rounded-full transition-all ${i === step ? 'bg-white' : 'bg-slate-700'}`}
                            ></div>
                        ))}
                    </div>
                </div>
            </nav>

            <div className="pt-24">
                <div className="sticky top-20 h-screen flex items-center justify-center overflow-hidden">
                    <div className="relative w-full h-full flex items-center justify-center">
                        <div
                            className={`absolute inset-0 bg-gradient-to-br ${steps[step]?.color} opacity-20 blur-3xl`}
                        ></div>

                        <svg className="absolute w-64 h-64 opacity-30" viewBox="0 0 200 200">
                            <circle
                                cx="100"
                                cy="100"
                                r="80"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                opacity="0.3"
                            />
                            <circle
                                cx="100"
                                cy="100"
                                r="50"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                opacity="0.5"
                            />
                            <circle cx="100" cy="100" r="20" fill="currentColor" opacity="0.7" />
                        </svg>

                        <div className="relative text-center z-10">
                            <div className="text-7xl font-black mb-6 opacity-50">
                                {String(step + 1).padStart(2, '0')}
                            </div>
                            <h2 className="text-6xl font-black mb-6">{steps[step]?.title}</h2>
                            <p className="text-2xl text-slate-300 font-light">{steps[step]?.desc}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-96 bg-slate-900 relative z-20">
                    {steps.map((s, i) => (
                        <div
                            key={i}
                            className="min-h-screen flex items-center py-32 border-t border-slate-800"
                            onMouseEnter={() => setStep(i)}
                        >
                            <div className="max-w-4xl mx-auto px-6 w-full">
                                <div className={`inline-block px-4 py-2 rounded-lg bg-gradient-to-r ${s.color} mb-8`}>
                                    <p className="text-sm font-bold uppercase tracking-wide">Step {i + 1}</p>
                                </div>

                                <h3 className="text-5xl font-black mb-6">{s.title}</h3>
                                <p className="text-2xl text-slate-300 font-light max-w-2xl mb-12">{s.desc}</p>

                                <div className="grid grid-cols-3 gap-6 mt-12">
                                    {i === 0 && (
                                        <>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">📱</div>
                                                <p className="text-sm text-slate-400">TikTok, Instagram, YouTube</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🎬</div>
                                                <p className="text-sm text-slate-400">Upload or paste links</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">⚡</div>
                                                <p className="text-sm text-slate-400">Instant processing</p>
                                            </div>
                                        </>
                                    )}
                                    {i === 1 && (
                                        <>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🎯</div>
                                                <p className="text-sm text-slate-400">Hook detection</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">📊</div>
                                                <p className="text-sm text-slate-400">Pattern analysis</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">✅</div>
                                                <p className="text-sm text-slate-400">What works here</p>
                                            </div>
                                        </>
                                    )}
                                    {i === 2 && (
                                        <>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🔮</div>
                                                <p className="text-sm text-slate-400">Viral probability</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">📈</div>
                                                <p className="text-sm text-slate-400">Growth forecast</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">💡</div>
                                                <p className="text-sm text-slate-400">Why or why not</p>
                                            </div>
                                        </>
                                    )}
                                    {i === 3 && (
                                        <>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🤖</div>
                                                <p className="text-sm text-slate-400">AI-generated scripts</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🎨</div>
                                                <p className="text-sm text-slate-400">Multiple variations</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">📝</div>
                                                <p className="text-sm text-slate-400">Copy & edit ready</p>
                                            </div>
                                        </>
                                    )}
                                    {i === 4 && (
                                        <>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🚀</div>
                                                <p className="text-sm text-slate-400">Apply & launch</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">📱</div>
                                                <p className="text-sm text-slate-400">Post across platforms</p>
                                            </div>
                                            <div className="bg-slate-800 border border-slate-700 p-8 rounded-lg">
                                                <div className="text-4xl mb-3">🏆</div>
                                                <p className="text-sm text-slate-400">Build your empire</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-slate-900 border-t border-slate-800 py-32 text-center">
                    <button className="bg-white text-black px-12 py-4 font-black text-lg hover:bg-slate-100 transition">
                        Start Your Journey
                    </button>
                </div>
            </div>
        </div>
    )
}
