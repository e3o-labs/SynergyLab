import { formatMetricValue } from '../lib/dashboardModel.js';

// One survey item as a left/right bar around a neutral midpoint.
export default function ButterflyTraitRow({ item }) {
    const leftValue = Math.max(0, Math.min(100, Number(item?.leftValue ?? 0)));
    const rightValue = Math.max(0, Math.min(100, Number(item?.rightValue ?? 0)));

    return (
        <div className="rounded-xl border border-slate-700 bg-slate-900/80 p-3">
            {item.title && (
                <p className="mb-3 text-sm font-semibold text-slate-100">{item.title}</p>
            )}
            <div className="flex items-center justify-between gap-3 text-xs">
                <div>
                    <p className="text-sky-200">{item.leftLabel}</p>
                    <p className="mt-1 text-lg font-semibold text-white">{formatMetricValue(leftValue)}</p>
                </div>
                <div className="text-right">
                    <p className="text-amber-200">{item.rightLabel}</p>
                    <p className="mt-1 text-lg font-semibold text-white">{formatMetricValue(rightValue)}</p>
                </div>
            </div>

            <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="h-3 rounded-full bg-slate-950 overflow-hidden flex justify-end">
                    <div
                        className={`h-full rounded-full ${item.leftTone}`}
                        style={{ width: `${leftValue}%` }}
                    />
                </div>
                <div className="flex flex-col items-center gap-1">
                    <div className="h-3 w-px bg-slate-500" />
                    <div className="rounded-full border border-slate-600 bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-[0.22em] text-slate-400">
                        Neutral
                    </div>
                    <div className="h-3 w-px bg-slate-500" />
                </div>
                <div className="h-3 rounded-full bg-slate-950 overflow-hidden">
                    <div
                        className={`h-full rounded-full ${item.rightTone}`}
                        style={{ width: `${rightValue}%` }}
                    />
                </div>
            </div>

            <p className="mt-3 text-[11px] leading-5 text-slate-500">{item.helper}</p>
        </div>
    );
}
