'use client'
export default function Bento() {
    return (
        <div className="bg-black min-h-screen text-white overflow-hidden">
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
                <div className="absolute top-1/2 right-0 w-96 h-96 bg-orange-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
            </div>

            <nav className="relative max-w-7xl mx-auto px-6 py-8 flex justify-between items-center border-b border-slate-800">
                <h1 className="text-3xl font-black">VH</h1>
                <button className="border border-white px-6 py-2 text-sm font-bold hover:bg-white hover:text-black transition">
                    MENU
                </button>
            </nav>

            <div className="relative max-w-7xl mx-auto px-6 py-16">
                <div className="grid grid-cols-6 gap-4 mb-4">
                    <div className="col-span-4 row-span-2 bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-12 rounded-xl flex flex-col justify-between">
                        <div>
                            <p className="text-xs uppercase tracking-widest text-blue-400 mb-4">Viral Analysis</p>
                            <h2 className="text-5xl font-black mb-6">What Makes Content Stick</h2>
                            <p className="text-lg text-slate-300 max-w-xl">
                                Hook detection. Trend prediction. Script generation powered by real data.
                            </p>
                        </div>
                        <button className="bg-white text-black px-8 py-3 font-bold w-fit hover:bg-slate-100 transition">
                            Analyze
                        </button>
                    </div>

                    <div className="col-span-2 row-span-1 bg-gradient-to-br from-blue-600 to-blue-700 border border-blue-500 p-8 rounded-xl flex flex-col justify-center">
                        <div className="text-5xl font-black mb-2">94%</div>
                        <p className="text-sm text-blue-100">Prediction Accuracy</p>
                    </div>

                    <div className="col-span-2 row-span-1 bg-gradient-to-br from-orange-600 to-orange-700 border border-orange-500 p-8 rounded-xl flex flex-col justify-center">
                        <div className="text-4xl font-black mb-2">12K+</div>
                        <p className="text-sm text-orange-100">Content Analyzed</p>
                    </div>
                </div>

                <div className="grid grid-cols-6 gap-4 mb-4">
                    <div className="col-span-2 bg-gradient-to-br from-purple-900 to-purple-800 border border-purple-700 p-8 rounded-xl">
                        <h3 className="text-2xl font-black mb-4">Hooks</h3>
                        <p className="text-slate-300">First 3 seconds that stop the scroll</p>
                    </div>

                    <div className="col-span-2 bg-gradient-to-br from-slate-800 to-slate-700 border border-slate-600 p-8 rounded-xl">
                        <h3 className="text-2xl font-black mb-4">Trends</h3>
                        <p className="text-slate-300">Emerging before they peak</p>
                    </div>

                    <div className="col-span-2 bg-gradient-to-br from-slate-700 to-slate-600 border border-slate-500 p-8 rounded-xl border-l-4 border-l-blue-400">
                        <p className="text-xs uppercase font-bold text-blue-400 mb-4">⭐ Featured</p>
                        <h3 className="text-2xl font-black mb-4">Scripts</h3>
                        <p className="text-slate-300">AI that understands your niche</p>
                    </div>
                </div>

                <div className="grid grid-cols-6 gap-4">
                    <div className="col-span-3 bg-gradient-to-br from-green-600 to-emerald-600 border border-green-500 p-12 rounded-xl">
                        <div className="text-4xl font-black mb-2">500K</div>
                        <p className="text-green-100">Followers in 6 months</p>
                    </div>

                    <div className="col-span-3 bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 p-12 rounded-xl flex flex-col justify-center">
                        <p className="text-sm text-slate-400 mb-4">Ready to go viral?</p>
                        <button className="bg-white text-black px-8 py-3 font-bold w-fit hover:bg-slate-100 transition">
                            Start Now
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
