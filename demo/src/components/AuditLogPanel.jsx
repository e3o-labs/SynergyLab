import { useMemo, useState } from 'react';
import { ClipboardList, RefreshCcw } from 'lucide-react';

import { ADMIN_SEARCH_FIELDS, filterRowsByQuery } from '../lib/adminConsoleModel.js';

// Admin console: audit log table with free-text search.
export default function AuditLogPanel({ logs, loading, error, onReload }) {
    const [query, setQuery] = useState('');
    const filteredLogs = useMemo(
        () => filterRowsByQuery(logs, query, ADMIN_SEARCH_FIELDS.auditLogs),
        [logs, query]
    );

    return (
        <section className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-indigo-300" /> 감사 로그
                </h2>
                <button
                    onClick={onReload}
                    disabled={loading}
                    className="px-3 py-1.5 text-xs rounded bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
                >
                    <RefreshCcw size={14} /> 새로고침
                </button>
            </div>
            {error && (
                <p className="text-xs text-rose-300 mb-3">감사 로그 조회 실패: {error}</p>
            )}
            <label className="block mb-3">
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs"
                    placeholder="감사 로그 검색 (action/target/reason/actor)"
                />
            </label>
            <div className="overflow-x-auto border border-slate-700 rounded-lg">
                <table className="w-full text-xs">
                    <thead className="bg-slate-900 text-slate-300">
                        <tr>
                            <th className="text-left px-3 py-2">시각</th>
                            <th className="text-left px-3 py-2">액션</th>
                            <th className="text-left px-3 py-2">대상</th>
                            <th className="text-left px-3 py-2">사유</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="4" className="px-3 py-3 text-slate-400">불러오는 중...</td>
                            </tr>
                        ) : logs.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-3 py-3 text-slate-400">로그가 없습니다.</td>
                            </tr>
                        ) : filteredLogs.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="px-3 py-3 text-slate-400">검색 결과가 없습니다.</td>
                            </tr>
                        ) : (
                            filteredLogs.map((log) => (
                                <tr key={log.id} className="border-t border-slate-700">
                                    <td className="px-3 py-2 text-slate-300">
                                        {new Date(log.created_at).toLocaleString('ko-KR')}
                                    </td>
                                    <td className="px-3 py-2">
                                        <span className="px-2 py-0.5 rounded bg-slate-700 text-slate-100">{log.action}</span>
                                    </td>
                                    <td className="px-3 py-2 text-slate-300">
                                        {log.target_type}:{' '}
                                        <span className="text-slate-400">{log.target_id}</span>
                                    </td>
                                    <td className="px-3 py-2 text-slate-300">{log.reason || '-'}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
