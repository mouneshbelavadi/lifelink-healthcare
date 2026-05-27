import { useEffect, useState } from 'react';
import api from '../services/api';

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [page, setPage] = useState(1);

    useEffect(() => {
        api.get(`/logs?page=${page}&limit=20`).then(res => setLogs(res.data)).catch(console.error);
    }, [page]);

    const getActionBadge = (action) => {
        const colors = {
            INSERT: 'bg-green-500/20 text-green-400',
            UPDATE: 'bg-amber-500/20 text-amber-400',
            DELETE: 'bg-red-500/20 text-red-400'
        };
        return <span className={`px-2 py-1 text-xs rounded-md font-bold ${colors[action] || 'bg-gray-500/20'}`}>{action}</span>;
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-100">Security Audit Logs</h1>
            
            <div className="bg-medical-card rounded-xl border border-medical-border overflow-hidden flex flex-col" style={{height: 'calc(100vh - 150px)'}}>
                <div className="flex-1 overflow-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-medical-dark text-gray-400 sticky top-0">
                            <tr>
                                <th className="px-6 py-3">ID</th>
                                <th className="px-6 py-3">Table</th>
                                <th className="px-6 py-3">Record ID</th>
                                <th className="px-6 py-3">Action</th>
                                <th className="px-6 py-3">Timestamp</th>
                                <th className="px-6 py-3 w-1/3">Changes</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-medical-border">
                            {logs.map(log => (
                                <tr key={log.log_id} className="hover:bg-medical-dark/50 align-top">
                                    <td className="px-6 py-4 text-gray-500 font-mono">{log.log_id}</td>
                                    <td className="px-6 py-4 font-bold text-gray-200">{log.table_name}</td>
                                    <td className="px-6 py-4 text-brand-400 font-mono">{log.record_id}</td>
                                    <td className="px-6 py-4">{getActionBadge(log.action)}</td>
                                    <td className="px-6 py-4 text-gray-400">{new Date(log.changed_at).toLocaleString()}</td>
                                    <td className="px-6 py-4">
                                        {log.old_values && (
                                            <div className="mb-2">
                                                <span className="text-xs text-red-400 block mb-1">Old:</span>
                                                <pre className="text-xs bg-[#0d1322] p-2 rounded text-gray-300 overflow-x-auto">
                                                    {JSON.stringify(log.old_values, null, 2)}
                                                </pre>
                                            </div>
                                        )}
                                        {log.new_values && (
                                            <div>
                                                <span className="text-xs text-green-400 block mb-1">New:</span>
                                                <pre className="text-xs bg-[#0d1322] p-2 rounded text-gray-300 overflow-x-auto">
                                                    {JSON.stringify(log.new_values, null, 2)}
                                                </pre>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-medical-border bg-medical-dark flex justify-between items-center">
                    <button 
                        disabled={page === 1} 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className="px-4 py-2 border border-medical-border rounded text-gray-300 hover:bg-medical-border disabled:opacity-50 transition-colors"
                    >
                        Previous
                    </button>
                    <span className="text-gray-400">Page {page}</span>
                    <button 
                        onClick={() => setPage(p => p + 1)}
                        className="px-4 py-2 border border-medical-border rounded text-gray-300 hover:bg-medical-border transition-colors"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};
export default AuditLogs;
