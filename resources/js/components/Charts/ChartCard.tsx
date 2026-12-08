import type { ReactNode } from 'react';

interface ChartCardProps {
    number: number;
    title: string;
    subtitle: string;
    chartType: string;
    fullWidth?: boolean;
    children: ReactNode;
}

export default function ChartCard({
    number,
    title,
    subtitle,
    chartType,
    fullWidth = false,
    children,
}: ChartCardProps) {
    return (
        <div
            className={`rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm ${
                fullWidth ? 'lg:col-span-2' : ''
            }`}
        >
            <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-[#0F766E]">
                            Chart #{number}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {chartType}
                        </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">{title}</h3>
                    <p className="text-xs text-[#64748B]">{subtitle}</p>
                </div>
            </div>
            <div className="h-72 w-full">{children}</div>
        </div>
    );
}
