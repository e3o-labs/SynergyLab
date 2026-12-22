// Hover card for a person on the synergy matrix (recharts Tooltip content).
export default function MatrixTooltip({ active, payload }) {
    if (active && payload && payload.length) {
        const data = payload[0].payload;
        return (
            <div className="bg-slate-800 border border-slate-600 p-3 rounded shadow-xl text-white">
                <p className="font-bold flex items-center gap-2 text-lg">{data.avatar} {data.name}</p>
                <p className="text-sm text-slate-300">{data.role}</p>
                <div className="mt-2 text-xs grid grid-cols-2 gap-x-4">
                    <span className="text-indigo-400">직무 역량(X): {data.x}</span>
                    <span className="text-emerald-400">성향 지수(Y): {data.y}</span>
                </div>
            </div>
        );
    }
    return null;
}
