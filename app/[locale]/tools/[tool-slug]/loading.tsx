export default function ToolLoading() {
    return (
        <div className="min-h-screen bg-slate-50">
            {/* Header skeleton */}
            <div className="border-b border-slate-200 bg-white px-4 py-8 sm:px-6">
                <div className="mx-auto max-w-7xl flex items-center gap-4">
                    <div className="h-12 w-12 animate-pulse rounded-xl bg-slate-200 flex-shrink-0" />
                    <div className="space-y-2">
                        <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
                        <div className="h-4 w-72 animate-pulse rounded bg-slate-100" />
                    </div>
                </div>
            </div>

            {/* Content skeleton */}
            <section className="px-4 py-8 sm:px-6">
                <div className="mx-auto max-w-7xl grid gap-8 lg:grid-cols-12">
                    {/* Form skeleton */}
                    <div className="lg:col-span-4">
                        <div className="animate-pulse rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                            <div className="h-4 w-1/3 rounded bg-slate-200" />
                            <div className="h-10 w-full rounded-xl bg-slate-100" />
                            <div className="h-4 w-1/4 rounded bg-slate-200" />
                            <div className="h-10 w-full rounded-xl bg-slate-100" />
                            <div className="h-12 w-full rounded-xl bg-slate-200 mt-4" />
                        </div>
                    </div>
                    {/* Results skeleton */}
                    <div className="lg:col-span-8">
                        <div className="animate-pulse rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
                            <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-slate-200" />
                            <div className="mx-auto h-5 w-40 rounded bg-slate-200" />
                            <div className="mx-auto mt-2 h-4 w-64 rounded bg-slate-100" />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
