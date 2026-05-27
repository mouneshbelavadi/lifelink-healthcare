import { useState, useEffect, useCallback } from 'react';
import { Users, UserPlus, Activity, AlertCircle, RefreshCw, AlertTriangle, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import api from '../services/api';

const PIE_COLORS = {
    Waiting: '#f59e0b', // amber-500
    Matched: '#10b981', // emerald-500
    Transplanted: '#3b82f6' // blue-500
};

const formatTimeAgo = (dateString) => {
    const diffMs = new Date() - new Date(dateString);
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} mins ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs} hrs ago`;
    return `${Math.floor(diffHrs / 24)} days ago`;
};

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [data, setData] = useState({
        totalDonors: 0,
        totalPatients: 0,
        totalMatches: 0,
        criticalPatients: 0,
        organSupplyDemand: [],
        patientStatusBreakdown: { Waiting: 0, Matched: 0, Transplanted: 0 }
    });
    const [logs, setLogs] = useState([]);
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchData = useCallback(async () => {
        await Promise.resolve();
        setLoading(true);
        setError(false);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        try {
            const { data: analytics } = await api.get('/analytics', { signal: controller.signal });
            clearTimeout(timeoutId);
            setData(analytics);
            setLastUpdated(new Date().toLocaleTimeString());
        } catch (error) {
            console.error("Dashboard analytics fetch error, trying fallback:", error);
            clearTimeout(timeoutId);
            
            // Fallback Logic
            try {
                const [donorsRes, patientsRes] = await Promise.allSettled([
                    api.get('/donors'),
                    api.get('/patients')
                ]);
                
                const fallbackData = {
                    totalDonors: 0,
                    totalPatients: 0,
                    totalMatches: 0,
                    criticalPatients: 0,
                    organSupplyDemand: [],
                    patientStatusBreakdown: { Waiting: 0, Matched: 0, Transplanted: 0 }
                };

                if (donorsRes.status === 'fulfilled') {
                    fallbackData.totalDonors = donorsRes.value.data.length || 0;
                }
                
                if (patientsRes.status === 'fulfilled') {
                    const patients = patientsRes.value.data || [];
                    fallbackData.totalPatients = patients.length;
                    fallbackData.criticalPatients = patients.filter(p => p.urgency_level === 5 && p.status === 'Waiting').length;
                    
                    patients.forEach(p => {
                        if (fallbackData.patientStatusBreakdown[p.status] !== undefined) {
                            fallbackData.patientStatusBreakdown[p.status]++;
                        }
                    });
                }
                
                setData(fallbackData);
                setLastUpdated(new Date().toLocaleTimeString());
            } catch (fallbackErr) {
                console.error("Dashboard fallback fetch failed:", fallbackErr);
                setError(true);
            }
        } finally {
            setLoading(false);
            
            // Independent Log Fetching
            try {
                const { data: logData } = await api.get('/logs?page=1&limit=5');
                setLogs(logData);
            } catch (e) {
                console.error("Failed to fetch logs", e);
            }
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        fetchData();
    }, [fetchData]);

    const pieData = Object.entries(data.patientStatusBreakdown).map(([name, value]) => ({
        name,
        value
    }));

    if (error) {
        return (
            <div className="flex h-full items-center justify-center p-6">
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-xl text-center max-w-md">
                    <AlertTriangle size={48} className="mx-auto mb-4 opacity-80" />
                    <h2 className="text-xl font-bold mb-2">⚠ Backend not responding</h2>
                    <p className="text-sm opacity-80 mb-6">Check that your Express server is running on port 5000.</p>
                    <button 
                        onClick={fetchData}
                        className="bg-red-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-600 transition flex items-center justify-center gap-2 mx-auto"
                    >
                        <RefreshCw size={16} /> Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 h-full overflow-y-auto bg-medical-dark text-gray-200">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-white">Platform Overview</h1>
                <div className="flex items-center gap-3 text-sm text-gray-400">
                    <span className="flex items-center gap-1"><Clock size={14} /> Last updated: {lastUpdated || '...'}</span>
                    <button onClick={fetchData} className="p-1.5 hover:bg-medical-card hover:text-white rounded-md transition" title="Refresh">
                        <RefreshCw size={16} className={loading ? 'animate-spin text-brand-400' : ''} />
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {loading ? (
                    Array(4).fill(0).map((_, i) => <div key={i} className="h-28 animate-pulse bg-gray-800 rounded-xl" />)
                ) : (
                    <>
                        <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                            <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-400"><UserPlus size={24} /></div>
                            <div>
                                <p className="text-sm text-gray-400 font-medium">Total Donors</p>
                                <p className="text-2xl font-bold text-white font-mono">{data.totalDonors}</p>
                            </div>
                        </div>
                        <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                            <div className="bg-blue-500/10 p-3 rounded-lg text-blue-400"><Users size={24} /></div>
                            <div>
                                <p className="text-sm text-gray-400 font-medium">Total Patients</p>
                                <p className="text-2xl font-bold text-white font-mono">{data.totalPatients}</p>
                            </div>
                        </div>
                        <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                            <div className="bg-amber-500/10 p-3 rounded-lg text-amber-400"><Activity size={24} /></div>
                            <div>
                                <p className="text-sm text-gray-400 font-medium">Active Matches</p>
                                <p className="text-2xl font-bold text-white font-mono">{data.totalMatches}</p>
                            </div>
                        </div>
                        <div className={`bg-medical-card border p-5 rounded-xl flex items-center gap-4 ${data.criticalPatients > 0 ? 'border-red-500/50' : 'border-medical-border'}`}>
                            <div className={`bg-red-500/10 p-3 rounded-lg text-red-400 ${data.criticalPatients > 0 ? 'animate-pulse' : ''}`}><AlertCircle size={24} /></div>
                            <div>
                                <p className="text-sm text-gray-400 font-medium">Critical Patients</p>
                                <p className="text-2xl font-bold text-red-400 font-mono">{data.criticalPatients}</p>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6">Organ Supply vs Demand</h3>
                    {loading ? (
                        <div className="h-[250px] animate-pulse bg-gray-800 rounded-lg" />
                    ) : (
                        <div className="h-[250px]">
                            {data.organSupplyDemand.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.organSupplyDemand} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                        <XAxis dataKey="organ_type" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                        <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                        <Tooltip cursor={{ fill: '#1f2937' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                                        <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                        <Bar dataKey="supply" name="Available Supply" fill="#10b981" radius={[4, 4, 0, 0]} />
                                        <Bar dataKey="demand" name="Patient Demand" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <div className="h-full flex items-center justify-center text-gray-500 italic text-sm">No supply/demand data available</div>
                            )}
                        </div>
                    )}
                </div>

                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6">Patient Status Breakdown</h3>
                    {loading ? (
                        <div className="h-[250px] animate-pulse bg-gray-800 rounded-lg" />
                    ) : (
                        <div className="h-[250px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={pieData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {pieData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={PIE_COLORS[entry.name] || '#6b7280'} />
                                        ))}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: '8px' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>
            </div>

            {/* Audit Logs Row */}
            <div className="bg-medical-card border border-medical-border rounded-xl overflow-hidden">
                <div className="p-5 border-b border-medical-border bg-medical-dark/50">
                    <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Recent System Activity</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-[#0d1117] text-gray-400 font-medium">
                            <tr>
                                <th className="px-6 py-3 border-b border-medical-border">Action</th>
                                <th className="px-6 py-3 border-b border-medical-border">Entity Table</th>
                                <th className="px-6 py-3 border-b border-medical-border">Record ID</th>
                                <th className="px-6 py-3 border-b border-medical-border">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-medical-border">
                            {logs.map(log => (
                                <tr key={log.log_id} className="hover:bg-[#1f2937]/50 transition-colors">
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                                            log.action === 'INSERT' ? 'bg-emerald-500/10 text-emerald-400' :
                                            log.action === 'UPDATE' ? 'bg-blue-500/10 text-blue-400' :
                                            'bg-red-500/10 text-red-400'
                                        }`}>
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium text-gray-300">{log.table_name}</td>
                                    <td className="px-6 py-4 text-gray-400 font-mono">#{log.record_id}</td>
                                    <td className="px-6 py-4 text-gray-500">{formatTimeAgo(log.changed_at)}</td>
                                </tr>
                            ))}
                            {logs.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="4" className="px-6 py-8 text-center text-gray-500 italic">No recent activity found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default Dashboard;
