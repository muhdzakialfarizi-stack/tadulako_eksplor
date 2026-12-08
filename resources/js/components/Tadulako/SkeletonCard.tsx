export function DestinationSkeletonGrid({ count = 6 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={i}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm animate-pulse"
                >
                    <div className="h-48 w-full bg-slate-200" />
                    <div className="p-5 space-y-3">
                        <div className="flex gap-2">
                            <div className="h-5 w-24 rounded-full bg-slate-200" />
                            <div className="h-5 w-20 rounded-full bg-slate-200" />
                        </div>
                        <div className="h-6 w-3/4 rounded bg-slate-200" />
                        <div className="h-4 w-full rounded bg-slate-100" />
                        <div className="pt-2 flex justify-between items-center">
                            <div className="h-5 w-24 rounded bg-slate-200" />
                            <div className="h-9 w-28 rounded-lg bg-slate-200" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ChartSkeletonGrid({ count = 5 }: { count?: number }) {
    return (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {Array.from({ length: count }).map((_, i) => (
                <div
                    key={i}
                    className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm animate-pulse ${
                        i === 0 ? 'lg:col-span-2' : ''
                    }`}
                >
                    <div className="h-5 w-1/3 rounded bg-slate-200 mb-2" />
                    <div className="h-3.5 w-1/2 rounded bg-slate-100 mb-6" />
                    <div className="h-64 w-full rounded-xl bg-slate-100" />
                </div>
            ))}
        </div>
    );
}
