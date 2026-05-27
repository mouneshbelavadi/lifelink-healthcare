import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { UserPlus, Users, Activity, AlertCircle, ArrowUp } from 'lucide-react';
import api from '../services/api';

const ORGAN_COLORS = {
    Heart: '#ef4444',
    Kidney: '#3b82f6',
    Liver: '#f59e0b',
    Lungs: '#8b5cf6',
    Pancreas: '#06b6d4',
    Eyes: '#84cc16'
};

const AVAILABILITY_COLORS = {
    Available: '#22c55e',
    Matched: '#f59e0b',
    Procured: '#6b7280'
};

const Analytics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [hospitalFallback, setHospitalFallback] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await api.get('/analytics');
                setData(res.data);
                
                // Fetch fallback donors if leaderboard is empty
                if (!res.data.hospitalLeaderboard || res.data.hospitalLeaderboard.length === 0) {
                    try {
                        const donorsRes = await api.get('/donors');
                        const hCount = {};
                        donorsRes.data.forEach(d => {
                            const name = d.hospital_name || 'Unknown';
                            hCount[name] = (hCount[name] || 0) + 1;
                        });
                        setHospitalFallback(Object.entries(hCount).map(([name, count]) => ({
                            hospital_name: name,
                            donor_count: count,
                            total_matches: 0
                        })));
                    } catch (error) {
                        console.warn("Failed fetching fallback donors:", error);
                    }
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Analytics...</div>;
    if (!data) return <div className="p-8 text-center text-red-500">Failed to load analytics data.</div>;

    // Hospital Data logic
    let leaderboardData = data.hospitalLeaderboard?.length > 0 ? data.hospitalLeaderboard : hospitalFallback;
    if (leaderboardData.length === 0) {
        leaderboardData = [
            { hospital_name: 'No Hospitals', total_matches: 0, donor_count: 0 }
        ];
    }
    const truncatedLeaderboard = leaderboardData.map(d => ({
        ...d,
        display_name: d.hospital_name.length > 10 ? d.hospital_name.substring(0, 10) + '...' : d.hospital_name
    }));

    // Organ Demand logic
    const organDemandData = data.organDemand?.length > 0 ? data.organDemand : (data.organSupplyDemand || []).map(d => ({ organ: d.organ_type, count: d.demand }));

    return (
        <div className="p-6 h-full overflow-y-auto bg-medical-dark text-gray-200">
            <h1 className="text-2xl font-bold text-white mb-6">Advanced Analytics</h1>

            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-medical-border pb-2">Operational Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                    <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-400"><UserPlus size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Total Donors</p>
                        <p className="text-2xl font-bold text-white font-mono flex items-center gap-2">
                            {data.totalDonors}
                            {data.totalDonors > 0 && <ArrowUp size={16} className="text-emerald-500" />}
                        </p>
                    </div>
                </div>
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                    <div className="bg-amber-500/10 p-3 rounded-lg text-amber-400"><Users size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Patients Waiting</p>
                        <p className="text-2xl font-bold text-white font-mono">{data.totalPatients}</p>
                    </div>
                </div>
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl flex items-center gap-4">
                    <div className="bg-emerald-500/10 p-3 rounded-lg text-emerald-400"><Activity size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Matches Confirmed</p>
                        <p className="text-2xl font-bold text-white font-mono">{data.totalMatches}</p>
                    </div>
                </div>
                <div className={`bg-medical-card border p-5 rounded-xl flex items-center gap-4 ${data.criticalPatients > 0 ? 'border-red-500/50' : 'border-medical-border'}`}>
                    <div className={`bg-red-500/10 p-3 rounded-lg text-red-400 ${data.criticalPatients > 0 ? 'animate-pulse' : ''}`}><AlertCircle size={24} /></div>
                    <div>
                        <p className="text-sm text-gray-400 font-medium">Critical Cases</p>
                        <p className="text-2xl font-bold text-red-400 font-mono">{data.criticalPatients}</p>
                    </div>
                </div>
            </div>

            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-medical-border pb-2">Match & Hospital Performance</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Chart 1: Hospital Leaderboard */}
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 mb-6 text-center">
                        {data.hospitalLeaderboard?.length === 0 ? 'No matches confirmed yet — showing registered hospitals' : 'Hospital Leaderboard'}
                    </h3>
                    <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={truncatedLeaderboard} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                <XAxis dataKey="display_name" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} label={{ value: 'Count', angle: -90, position: 'insideLeft', fill: '#6b7280' }} />
                                <Tooltip cursor={{ fill: '#1f2937' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                                <Legend wrapperStyle={{ paddingTop: '10px' }} />
                                <Bar dataKey="total_matches" name="Matches" fill="#22c55e" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="donor_count" name="Donors" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 2: Organ Demand */}
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 mb-6 text-center">Organ Demand Distribution</h3>
                    <div className="h-[320px]">
                        {organDemandData.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={organDemandData}
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        dataKey="count"
                                        nameKey="organ"
                                        stroke="none"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {organDemandData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={ORGAN_COLORS[entry.organ] || '#6b7280'} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(val, name) => [val + ' patients', name]} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500 italic">No patient demand recorded</div>
                        )}
                    </div>
                </div>
            </div>

            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-medical-border pb-2">Donor Pool Breakdown</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Chart 3: Donor Availability Donut */}
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 mb-6 text-center">Donor Availability Status</h3>
                    <div className="h-[320px]">
                        {data.donorAvailability?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={data.donorAvailability}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={100}
                                        paddingAngle={5}
                                        dataKey="count"
                                        nameKey="availability"
                                        stroke="none"
                                    >
                                        {data.donorAvailability.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={AVAILABILITY_COLORS[entry.availability] || '#6b7280'} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(val, name) => [val + ' donors', name]} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500 italic">No donors registered</div>
                        )}
                    </div>
                </div>

                {/* Chart 4: Blood Group Distribution */}
                <div className="bg-medical-card border border-medical-border p-5 rounded-xl">
                    <h3 className="text-sm font-bold text-gray-400 mb-6 text-center">Blood Group Distribution</h3>
                    <div className="h-[320px]">
                        {data.bloodGroupStats?.length > 0 ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.bloodGroupStats} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                                    <XAxis dataKey="blood_group" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                    <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                    <Tooltip cursor={{ fill: '#1f2937' }} contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff' }} />
                                    <Bar dataKey="count" name="Donors" radius={[4, 4, 0, 0]}>
                                        {data.bloodGroupStats.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.blood_group.includes('+') ? '#22c55e' : '#3b82f6'} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <div className="h-full flex items-center justify-center text-gray-500 italic">No donors registered</div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
};

export default Analytics;
