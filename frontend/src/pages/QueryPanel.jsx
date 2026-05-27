import { useState, useEffect, useRef, useCallback } from 'react';
import toast from 'react-hot-toast';
import { Search, Play, Trash2, Database, Table, Eye, Key, Link as LinkIcon, Download, AlertTriangle, FileJson } from 'lucide-react';
import api from '../services/api';

const QueryPanel = () => {
    // Left Panel State
    const [queries, setQueries] = useState([]);
    const [searchQ, setSearchQ] = useState('');
    
    // Center Panel State
    const [sql, setSql] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('Results'); // Results | EXPLAIN | Raw JSON
    const editorRef = useRef(null);

    // Right Panel State
    const [schema, setSchema] = useState([]);
    const [views, setViews] = useState([]);
    const [relationships, setRelationships] = useState([]);
    const [expandedTables, setExpandedTables] = useState({});

    useEffect(() => {
        api.get('/query-panel/predefined').then(res => setQueries(res.data)).catch(console.error);
        
        Promise.all([
            api.get('/query-panel/schema'),
            api.get('/query-panel/views'),
            api.get('/query-panel/relationships')
        ]).then(([schemaRes, viewsRes, relsRes]) => {
            setSchema(schemaRes.data.tables || []);
            setViews(viewsRes.data.views || []);
            setRelationships(relsRes.data.relationships || []);
        }).catch(console.error);
    }, []);

    const runQuery = useCallback(async () => {
        if (!sql.trim()) return;
        setLoading(true);
        setResult(null);
        try {
            const { data } = await api.post('/query-panel/execute', { sql });
            setResult({ ...data, raw: data });
            toast.success(`Executed in ${data.executionTimeMs}ms`);
            if (activeTab === 'Raw JSON') setActiveTab('Results');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Query failed');
        }
        setLoading(false);
    }, [sql, activeTab]);

    // Ctrl+Enter
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                runQuery();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [runQuery]);

    const downloadCSV = () => {
        if (!result || !result.rows || result.rows.length === 0) return;
        const header = result.fields.join(',');
        const body = result.rows.map(r => result.fields.map(f => JSON.stringify(r[f] ?? '')).join(',')).join('\n');
        const blob = new Blob([header + '\n' + body], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'lifelink_query.csv';
        a.click();
    };

    const groupedQueries = queries.reduce((acc, q) => {
        if (!q.label.toLowerCase().includes(searchQ.toLowerCase())) return acc;
        if (!acc[q.category]) acc[q.category] = [];
        acc[q.category].push(q);
        return acc;
    }, {});

    const renderRawJson = (obj) => {
        const jsonString = JSON.stringify(obj, null, 2);
        return jsonString.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g, (match) => {
            let cls = 'text-amber-400';
            if (/^"/.test(match)) {
                if (/:$/.test(match)) {
                    cls = 'text-blue-400';
                } else {
                    cls = 'text-green-400';
                }
            } else if (/true|false/.test(match)) {
                cls = 'text-purple-400';
            } else if (/null/.test(match)) {
                cls = 'text-gray-500';
            }
            return `<span class="${cls}">${match}</span>`;
        });
    };

    return (
        <div className="flex h-[calc(100vh-2rem)] w-full gap-4 bg-[#0a0f1e] text-gray-200 p-2 overflow-hidden">
            
            {/* LEFT PANEL */}
            <div className="w-[280px] shrink-0 flex flex-col bg-medical-card border border-medical-border rounded-xl overflow-hidden">
                <div className="p-4 border-b border-medical-border">
                    <h2 className="font-bold text-gray-100 flex items-center gap-2 mb-3">
                        <Database size={18} className="text-brand-400" /> Query Library
                    </h2>
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Filter queries..." 
                            value={searchQ}
                            onChange={(e) => setSearchQ(e.target.value)}
                            className="w-full bg-medical-dark border border-medical-border rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-brand-500"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    {Object.entries(groupedQueries).map(([category, qs]) => (
                        <div key={category}>
                            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-1">{category}</h3>
                            <div className="space-y-2">
                                {qs.map(q => (
                                    <button 
                                        key={q.id}
                                        onClick={() => setSql(q.sql)}
                                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                                            sql === q.sql ? 'bg-brand-500/10 border-brand-500/50 border-l-4 border-l-brand-400' : 'bg-medical-dark border-transparent hover:border-medical-border'
                                        }`}
                                    >
                                        <div className="font-medium text-sm text-gray-200">{q.label}</div>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{q.description}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* CENTER PANEL */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
                <div className="bg-medical-card border border-medical-border rounded-xl overflow-hidden flex flex-col flex-shrink-0 relative">
                    <div className="p-2 border-b border-medical-border bg-medical-dark flex items-center gap-2">
                        <button 
                            onClick={runQuery}
                            disabled={loading}
                            className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-4 py-1.5 rounded-md text-sm font-bold transition-colors flex items-center gap-1"
                        >
                            <Play size={14} /> Run Query
                        </button>
                        <button 
                            onClick={() => setSql('')}
                            className="bg-medical-card hover:bg-medical-border text-gray-300 border border-medical-border px-3 py-1.5 rounded-md text-sm transition-colors flex items-center gap-1"
                        >
                            <Trash2 size={14} /> Clear
                        </button>
                        <div className="ml-auto flex items-center gap-4 text-xs text-gray-400 font-mono">
                            <span>Shortcut: Ctrl+Enter</span>
                        </div>
                    </div>
                    <div className="flex h-[180px] relative">
                        <div className="w-10 bg-[#0d1117] border-r border-medical-border flex flex-col items-end pt-4 pr-2 text-xs text-gray-500 font-mono select-none overflow-hidden">
                            {sql.split('\n').map((_, i) => <div key={i}>{i + 1}</div>)}
                        </div>
                        <textarea 
                            ref={editorRef}
                            value={sql}
                            onChange={(e) => setSql(e.target.value)}
                            placeholder="-- Write your SELECT query here&#10;-- Press Ctrl+Enter to run"
                            spellCheck="false"
                            className="flex-1 bg-[#0d1117] text-[#4ade80] font-mono p-4 text-sm focus:outline-none resize-y"
                        />
                    </div>
                </div>

                <div className="bg-medical-card border border-medical-border rounded-xl flex flex-col flex-1 min-h-0">
                    <div className="flex items-center justify-between border-b border-medical-border bg-medical-dark p-2">
                        <div className="flex gap-1">
                            {['Results', 'EXPLAIN', 'Raw JSON'].map(tab => (
                                <button 
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                                        activeTab === tab ? 'bg-medical-border text-white' : 'text-gray-400 hover:bg-medical-card'
                                    }`}
                                >
                                    {tab === 'Results' && <Table size={14} className="inline mr-1" />}
                                    {tab === 'EXPLAIN' && <AlertTriangle size={14} className="inline mr-1" />}
                                    {tab === 'Raw JSON' && <FileJson size={14} className="inline mr-1" />}
                                    {tab}
                                </button>
                            ))}
                        </div>
                        {result && (
                            <div className="flex items-center gap-4">
                                <span className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2 py-1 rounded border border-brand-500/20">{result.rowCount} rows</span>
                                <span className="text-xs font-mono text-gray-300 bg-medical-card px-2 py-1 rounded border border-medical-border">{result.executionTimeMs}ms</span>
                                {activeTab === 'Results' && (
                                    <button onClick={downloadCSV} className="text-xs font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1 px-2 py-1 bg-blue-500/10 rounded border border-blue-500/20 transition-colors">
                                        <Download size={12} /> CSV
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="flex-1 overflow-auto bg-[#0a0f1e] relative">
                        {!result && !loading && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-600">
                                <Database size={48} className="mb-4 opacity-50" />
                                <p>Execute a query to see results</p>
                            </div>
                        )}
                        
                        {activeTab === 'Results' && result?.rows && (
                            result.rows.length > 0 ? (
                                <table className="w-full text-sm text-left whitespace-nowrap">
                                    <thead className="sticky top-0 bg-[#0d1117] text-brand-400 shadow-md">
                                        <tr>
                                            {result.fields.map((f, i) => <th key={i} className="px-4 py-3 font-medium border-b border-medical-border">{f}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.rows.map((row, i) => (
                                            <tr key={i} className={i % 2 === 0 ? 'bg-[#111827]' : 'bg-[#1f2937]'}>
                                                {result.fields.map(f => {
                                                    const val = row[f];
                                                    if (val === null) return <td key={f} className="px-4 py-2 italic text-gray-500">NULL</td>;
                                                    if (typeof val === 'number') return <td key={f} className="px-4 py-2 text-right text-amber-300 font-mono">{val}</td>;
                                                    return <td key={f} className="px-4 py-2 text-gray-300">{String(val)}</td>;
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-500">
                                    <AlertTriangle size={32} className="mb-2" />
                                    <p>No results returned</p>
                                </div>
                            )
                        )}

                        {activeTab === 'EXPLAIN' && result && (
                            result.explain ? (
                                <table className="w-full text-sm text-left whitespace-nowrap">
                                    <thead className="sticky top-0 bg-[#0d1117] text-brand-400 shadow-md">
                                        <tr>
                                            {Object.keys(result.explain[0]).map(k => <th key={k} className="px-4 py-3 font-medium border-b border-medical-border">{k}</th>)}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-medical-border bg-[#111827]">
                                        {result.explain.map((row, i) => (
                                            <tr key={i} className="hover:bg-[#1f2937]">
                                                {Object.entries(row).map(([k, v]) => {
                                                    if (k === 'type') {
                                                        if (v === 'ALL') return <td key={k} className="px-4 py-2"><span className="bg-red-500/20 text-red-400 px-2 py-0.5 rounded font-bold flex items-center gap-1 w-max"><AlertTriangle size={12} /> ALL</span></td>;
                                                        if (v === 'ref' || v === 'range' || v === 'eq_ref') return <td key={k} className="px-4 py-2"><span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded font-bold">{v}</span></td>;
                                                    }
                                                    if (k === 'key') {
                                                        if (v === null) return <td key={k} className="px-4 py-2 text-red-400 font-bold italic flex items-center gap-1"><AlertTriangle size={12} /> No index</td>;
                                                    }
                                                    return <td key={k} className="px-4 py-2 text-gray-300 font-mono">{v === null ? <span className="text-gray-500 italic">NULL</span> : String(v)}</td>;
                                                })}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            ) : (
                                <div className="p-6 text-gray-400">EXPLAIN is only available for SELECT statements.</div>
                            )
                        )}

                        {activeTab === 'Raw JSON' && result && (
                            <div className="p-4 h-full">
                                <pre 
                                    className="text-xs font-mono whitespace-pre-wrap overflow-auto h-full"
                                    dangerouslySetInnerHTML={{ __html: renderRawJson(result.raw) }}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* RIGHT PANEL */}
            <div className="w-[260px] shrink-0 flex flex-col gap-4 overflow-y-auto pr-1">
                
                <div className="bg-medical-card border border-medical-border rounded-xl p-3">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Table size={14} /> Tables
                    </h3>
                    <div className="space-y-2">
                        {schema.map(t => (
                            <div key={t.name} className="border border-medical-border rounded-lg overflow-hidden bg-medical-dark">
                                <div 
                                    className="p-2 flex justify-between items-center cursor-pointer hover:bg-[#1f2937] transition-colors"
                                    onClick={() => setExpandedTables(prev => ({...prev, [t.name]: !prev[t.name]}))}
                                >
                                    <span className="font-medium text-sm text-brand-400">{t.name}</span>
                                    <span className="text-[10px] bg-medical-card px-1.5 py-0.5 rounded text-gray-400">{t.rowCount}</span>
                                </div>
                                {expandedTables[t.name] && (
                                    <div className="p-2 bg-[#0d1117] border-t border-medical-border text-xs space-y-1 font-mono">
                                        <button 
                                            className="w-full text-left text-blue-400 hover:text-blue-300 mb-2 font-sans text-xs italic"
                                            onClick={() => setSql(`SELECT * FROM ${t.name} LIMIT 10;`)}
                                        >
                                            Insert SELECT
                                        </button>
                                        {t.columns.map(c => {
                                            const rel = relationships.find(r => r.TABLE_NAME === t.name && r.COLUMN_NAME === c.name);
                                            return (
                                                <div key={c.name} className="flex flex-col text-gray-400">
                                                    <div className="flex gap-1 items-center">
                                                        {c.key === 'PRI' && <Key size={10} className="text-amber-400" />}
                                                        {rel && <LinkIcon size={10} className="text-blue-400" />}
                                                        <span className="text-gray-200">{c.name}</span>
                                                        <span className="text-gray-500 ml-auto">{c.type}</span>
                                                    </div>
                                                    {rel && (
                                                        <div className="pl-4 text-[9px] text-blue-400">
                                                            → {rel.REFERENCED_TABLE_NAME}
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-medical-card border border-medical-border rounded-xl p-3">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Eye size={14} /> Views
                    </h3>
                    <div className="space-y-2">
                        {((views && views.length > 0) ? views : ['vw_active_matches', 'vw_waiting_queue', 'vw_hospital_stats']).map(v => {
                            const viewName = typeof v === 'string' ? v : (v.name || v.TABLE_NAME || '');
                            if (!viewName) return null;
                            return (
                                <div key={viewName} className="flex justify-between items-center bg-medical-dark p-2 rounded border border-medical-border">
                                    <span className="text-xs text-brand-400 font-mono">{viewName}</span>
                                    <button onClick={() => setSql(`SELECT * FROM ${viewName};`)} className="text-gray-400 hover:text-brand-400 transition-colors">
                                        <Play size={12} fill="currentColor" />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="bg-medical-card border border-medical-border rounded-xl p-3">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <LinkIcon size={14} /> Relationships
                    </h3>
                    <div className="space-y-1">
                        {relationships.map((r, i) => (
                            <div key={i} className="text-[10px] font-mono text-gray-400 flex items-center gap-1 bg-medical-dark p-1.5 rounded">
                                <span className="truncate w-20">{r.TABLE_NAME}.{r.COLUMN_NAME}</span>
                                <span className="text-emerald-400 flex-shrink-0">→</span>
                                <span className="truncate">{r.REFERENCED_TABLE_NAME}.{r.REFERENCED_COLUMN_NAME}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-medical-card border border-medical-border rounded-xl p-3">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Search size={14} /> Indexes
                    </h3>
                    <div className="space-y-2">
                        {[
                            { name: 'idx_donors_match', table: 'Donors', purpose: '(organ_type, availability, blood_group)' },
                            { name: 'idx_patients_queue', table: 'Patients', purpose: '(status, required_organ, urgency_level)' },
                            { name: 'idx_audit_recent', table: 'Audit_Logs', purpose: '(changed_at)' }
                        ].map(idx => (
                            <div key={idx.name} className="bg-medical-dark p-2 rounded border border-medical-border text-xs">
                                <div className="font-bold text-blue-400 font-mono">{idx.name}</div>
                                <div className="text-gray-400 text-[10px] mt-1">{idx.table} {idx.purpose}</div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
};

export default QueryPanel;
