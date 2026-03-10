'use client'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-slate-50 px-4 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-3xl">
                ⚠️
            </div>
            <div>
                <h2 className="text-xl font-bold text-slate-900">Something went wrong</h2>
                <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
                    {error?.message || 'An unexpected error occurred. Please try again.'}
                </p>
            </div>
            <button
                onClick={reset}
                className="btn-primary"
            >
                Try again
            </button>
        </div>
    )
}
