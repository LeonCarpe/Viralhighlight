export default function ToolsLoading() {
    return (
        <div className="min-h-screen bg-white">
            {/* Header skeleton */}
            <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-4 py-12 text-center sm:px-6">
                <div className="mx-auto h-9 w-48 animate-pulse rounded-lg bg-slate-200" />
                <div className="mx-auto mt-3 h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
            </div>

            {/* Grid skeleton */}
            <section className="px-4 py-16 sm:px-6">
                <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                            <div className="mb-4 h-12 w-12 rounded-xl bg-slate-200" />
                            <div className="h-5 w-3/4 rounded bg-slate-200" />
                            <div className="mt-2 h-4 w-full rounded bg-slate-100" />
                            <div className="mt-1 h-4 w-2/3 rounded bg-slate-100" />
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
