import { useState, useEffect } from 'react';
import { ShieldAlert, Eye, EyeOff } from 'lucide-react';
import api from '../services/api';

const timeAgo = (ts) => { 
    const diff = Date.now() - new Date(ts); 
    const h = Math.floor(diff/3600000); 
    if (h < 1) {
        const m = Math.floor(diff/60000);
        return m < 1 ? 'Just now' : m + 'm ago';
    }
    return h < 24 ? h + 'h ago' : Math.floor(h/24) + 'd ago'; 
};

const JsonViewer = ({ data }) => {
    const [expanded, setExpanded] = useState(false);
    
    if (!data) return <span className="text-gray-600 font-mono italic">—</span>;
    
    let parsed = data;
    if (typeof data === 'string') {
        try {
            parsed = JSON.parse(data);
        } catch (err) {
            console.error("Failed to parse log JSON:", err);
        }
    }

    return (
        <div>
            <button 
                onClick={() => setExpanded(!expanded)} 
                className="text-xs flex items-center gap-1 text-blue-400 hover:text-blue-300 transition"
            >
                {expanded ? <EyeOff size={12} /> : <Eye size={12} />}
                {expanded ? 'Hide' : 'View'}
            </button>
            {expanded && (
                <pre className="mt-2 p-2 bg-[#0d1117] border border-medical-border rounded text-[10px] text-emerald-400 font-mono whitespace-pre-wrap max-w-xs overflow-x-auto">
                    {JSON.stringify(parsed, null, 2)}
                </pre>
            )}
        </div>
    );
};

const Logs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState('ALL');

    useEffect(() => {
        const fetchLogs = async () => {
            setLoading(true);
            try {
                const { data } = await api.get(`/logs?page=${page}&limit=20`);
                console.log('[Logs] API response:', data);
                
                const logArray = Array.isArray(data) ? data : (data.logs || []);
                setLogs(logArray);
            } catch (err) {
                console.error('Failed to fetch logs:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, [page]);

    const stats = {
        total: logs.length,
        inserts: logs.filter(l => l.action === 'INSERT').length,
        updates: logs.filter(l => l.action === 'UPDATE').length,
        deletes: logs.filter(l => l.action === 'DELETE').length,
    };

    const filteredLogs = logs.filter(l => filter === 'ALL' || l.action === filter);

    const getBadgeStyle = (action) => {
        if (action === 'INSERT') return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
        if (action === 'UPDATE') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
        if (action === 'DELETE') return 'bg-red-500/20 text-red-400 border-red-500/30';
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    };

    return (
        <div className="p-6 h-full overflow-y-auto bg-medical-dark text-gray-200">
            <div className="flex items-center gap-3 mb-6">
                <ShieldAlert size={28} className="text-red-400" />
                <h1 className="text-2xl font-bold text-white">System Audit Logs</h1>
            </div>

            <div className="bg-medical-card border border-medical-border rounded-xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex gap-4 text-sm font-mono">
                    <span className="text-gray-400">Total: <span className="text-white font-bold">{stats.total}</span></span>
                    <span className="text-emerald-400">INSERTs: <span className="font-bold">{stats.inserts}</span></span>
                    <span className="text-amber-400">UPDATEs: <span className="font-bold">{stats.updates}</span></span>
                    <span className="text-red-400">DELETEs: <span className="font-bold">{stats.deletes}</span></span>
                </div>
                <div className="flex gap-2">
                    {['ALL', 'INSERT', 'UPDATE', 'DELETE'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-3 py-1 rounded text-xs font-bold border transition ${
                                filter === f 
                                    ? 'bg-brand-500/20 text-brand-400 border-brand-500/50' 
                                    : 'bg-medical-dark text-gray-400 border-medical-border hover:border-gray-500'
                            }`}
                        >
                            {f}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-medical-card border border-medical-border rounded-xl overflow-hidden min-h-[400px]">
                {loading ? (
                    <div className="p-8 text-center text-gray-500 animate-pulse">Loading secure logs...</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-[#0d1117] text-gray-400 font-medium">
                                <tr>
                                    <th className="px-4 py-3 border-b border-medical-border w-24">Log ID</th>
                                    <th className="px-4 py-3 border-b border-medical-border">Action</th>
                                    <th className="px-4 py-3 border-b border-medical-border">Entity Table</th>
                                    <th className="px-4 py-3 border-b border-medical-border">Record ID</th>
                                    <th className="px-4 py-3 border-b border-medical-border w-64">Old Values</th>
                                    <th className="px-4 py-3 border-b border-medical-border w-64">New Values</th>
                                    <th className="px-4 py-3 border-b border-medical-border">Time</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-medical-border">
                                {filteredLogs.map(log => (
                                    <tr key={log.log_id} className="hover:bg-[#1f2937]/50 transition-colors">
                                        <td className="px-4 py-4 text-gray-500 font-mono text-xs">#{log.log_id}</td>
                                        <td className="px-4 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold border ${getBadgeStyle(log.action)}`}>
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 font-medium text-gray-300">{log.table_name}</td>
                                        <td className="px-4 py-4 text-gray-400 font-mono">#{log.record_id}</td>
                                        <td className="px-4 py-4 align-top">
                                            <JsonViewer data={log.old_values} />
                                        </td>
                                        <td className="px-4 py-4 align-top">
                                            <JsonViewer data={log.new_values} />
                                        </td>
                                        <td className="px-4 py-4 text-gray-500 text-xs font-mono">{timeAgo(log.changed_at)}</td>
                                    </tr>
                                ))}
                                {filteredLogs.length === 0 && (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-8 text-center text-gray-500 italic">
                                            No logs found matching filter criteria.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            
            <div className="flex justify-between items-center mt-4 text-sm text-gray-400">
                <span>Showing {filteredLogs.length} entries</span>
                <div className="flex gap-2">
                    <button 
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="px-3 py-1 bg-medical-card border border-medical-border rounded disabled:opacity-50 hover:bg-medical-border transition"
                    >
                        Previous
                    </button>
                    <button 
                        onClick={() => setPage(p => p + 1)}
                        disabled={logs.length < 20}
                        className="px-3 py-1 bg-medical-card border border-medical-border rounded disabled:opacity-50 hover:bg-medical-border transition"
                    >
                        Next
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Logs;
