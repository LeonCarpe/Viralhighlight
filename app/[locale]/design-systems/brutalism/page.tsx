'use client'
export default function Brutalism() {
    return (
        <div className="bg-black text-white min-h-screen border-4 border-white">
            <header className="max-w-6xl mx-auto px-8 py-16 border-b-4 border-white">
                <h1 className="text-8xl font-black mb-4">VIRALHIGHLIGHT</h1>
                <p className="text-3xl font-black">ANALYZE. PREDICT. DOMINATE.</p>
            </header>
            <main className="max-w-6xl mx-auto px-8 py-24">
                <section className="mb-32 border-b-4 border-white pb-24">
                    <h2 className="text-6xl font-black mb-12">NO BULLSHIT.</h2>
                    <p className="text-2xl font-bold max-w-2xl mb-8 leading-tight">
                        Your content is either viral or it isn't. We tell you why. Raw data. No filters. No
                        glassmorphism garbage.
                    </p>
                    <button className="bg-white text-black px-12 py-6 text-2xl font-black border-4 border-white hover:bg-black hover:text-white">
                        ANALYZE
                    </button>
                </section>
                <section className="grid grid-cols-3 gap-8 mb-32 border-b-4 border-white pb-24">
                    <div className="border-4 border-white p-8">
                        <h3 className="text-3xl font-black mb-4">HOOKS</h3>
                        <p className="text-lg">What makes people stop scrolling. Measured. Exact.</p>
                    </div>
                    <div className="border-4 border-white p-8">
                        <h3 className="text-3xl font-black mb-4">TRENDS</h3>
                        <p className="text-lg">What's next. Not what was. Prediction, not history.</p>
                    </div>
                    <div className="border-4 border-white p-8">
                        <h3 className="text-3xl font-black mb-4">SCRIPTS</h3>
                        <p className="text-lg">Data becomes words. Words become views.</p>
                    </div>
                </section>
                <div className="text-center">
                    <p className="text-xl font-bold mb-8">"BRUTAL BUT TRUE"</p>
                    <button className="bg-white text-black px-12 py-6 text-2xl font-black border-4 border-white">
                        START NOW
                    </button>
                </div>
            </main>
        </div>
    )
}
