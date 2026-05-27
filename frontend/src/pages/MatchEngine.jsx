import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

const ViabilityTimer = ({ hours, startTime }) => {
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        const interval = setInterval(() => {
            const end = new Date(startTime).getTime() + (hours * 3600000);
            const now = new Date().getTime();
            const diff = end - now;
            
            if (diff <= 0) {
                setTimeLeft('EXPIRED');
                clearInterval(interval);
            } else {
                const h = Math.floor(diff / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft(`${h}h ${m}m ${s}s`);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [hours, startTime]);

    return (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-center">
            <p className="text-sm uppercase tracking-wider font-bold mb-1">Organ Viability Window</p>
            <p className="text-3xl font-mono">{timeLeft}</p>
        </div>
    );
};

const MatchEngine = () => {
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState('');
    const [matches, setMatches] = useState([]);
    const [confirmedMatch, setConfirmedMatch] = useState(null);

    useEffect(() => {
        api.get('/patients').then(res => setPatients(res.data.filter(p => p.status === 'Waiting'))).catch(console.error);
    }, []);

    const findMatches = async () => {
        if (!selectedPatient) return toast.error('Select a patient first');
        try {
            const res = await api.get(`/match/${selectedPatient}`);
            setMatches(res.data);
            if(res.data.length === 0) toast('No available matches found', { icon: 'ℹ️' });
        } catch (err) { 
            console.error('Error finding matches:', err);
            toast.error('Error finding matches'); 
        }
    };

    const confirmMatch = async (donor) => {
        if(!window.confirm(`Confirm match with ${donor.donor_name}?`)) return;
        try {
            await api.post('/match/confirm', {
                patient_id: selectedPatient,
                donor_id: donor.donor_id,
                match_score: donor.compatibility_score,
                viability_hours: donor.viability_hours
            });
            toast.success('Match Confirmed successfully!');
            setConfirmedMatch({ ...donor, startTime: new Date().toISOString() });
            setMatches([]);
        } catch (err) { 
            console.error('Confirmation failed:', err);
            toast.error('Confirmation failed'); 
        }
    };

    const getScoreColor = (score) => {
        if(score >= 90) return '#4ade80';
        if(score >= 75) return '#fbbf24';
        return '#f87171';
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-gray-100">Smart Match Engine</h1>
            
            <div className="glass-panel p-6 rounded-xl flex items-end gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-400 mb-2">Select Waiting Patient</label>
                    <select 
                        value={selectedPatient} 
                        onChange={(e) => setSelectedPatient(e.target.value)}
                        className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500"
                    >
                        <option value="">-- Select Patient --</option>
                        {patients.map(p => (
                            <option key={p.patient_id} value={p.patient_id}>
                                {p.patient_name} (Level {p.urgency_level} - {p.required_organ})
                            </option>
                        ))}
                    </select>
                </div>
                <button 
                    onClick={findMatches}
                    className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-6 py-2 rounded-lg font-bold transition-colors"
                >
                    Find Matches
                </button>
            </div>

            {confirmedMatch && (
                <div className="bg-medical-card p-6 rounded-xl border border-brand-500 shadow-[0_0_15px_rgba(74,222,128,0.2)]">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-brand-400 flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-500"></span>
                            </span>
                            Active Match Confirmed
                        </h2>
                        <ViabilityTimer hours={confirmedMatch.viability_hours} startTime={confirmedMatch.startTime} />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6 bg-medical-dark p-4 rounded-lg border border-medical-border">
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Donor Information</p>
                            <p className="font-bold text-lg">{confirmedMatch.donor_name}</p>
                            <p className="text-sm text-gray-300">Blood: <span className="text-red-400 font-bold">{confirmedMatch.donor_blood}</span> | Organ: {confirmedMatch.organ_type}</p>
                            <p className="text-sm text-gray-300">Hospital: {confirmedMatch.hospital_name}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-400 mb-1">Match Details</p>
                            <p className="font-bold text-lg text-brand-400">{confirmedMatch.compatibility_score}% Compatibility</p>
                            <p className="text-sm text-gray-300">System generated match score</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-4">
                {matches.map(m => (
                    <div key={m.donor_id} className="glass-panel p-6 rounded-xl flex items-center justify-between hover-glow">
                        <div className="flex items-center gap-6">
                            {/* Circular Meter */}
                            <div className="relative w-20 h-20">
                                <svg viewBox="0 0 36 36" className="w-20 h-20 transform -rotate-90">
                                    <path className="text-medical-dark" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    <path 
                                        stroke={getScoreColor(m.compatibility_score)} 
                                        strokeDasharray={`${m.compatibility_score}, 100`} 
                                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                                        fill="none" strokeWidth="3" 
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-sm font-bold">{m.compatibility_score}%</span>
                                </div>
                            </div>
                            
                            <div>
                                <h3 className="text-xl font-bold">{m.donor_name}</h3>
                                <p className="text-gray-400 text-sm mt-1">
                                    Blood: <span className="text-red-400 font-bold">{m.donor_blood}</span> | 
                                    Organ: <span className="text-white">{m.organ_type}</span> | 
                                    Location: {m.donor_city} | 
                                    Hospital: {m.hospital_name}
                                </p>
                            </div>
                        </div>
                        <button 
                            onClick={() => confirmMatch(m)}
                            className="border border-brand-500 text-brand-400 hover:bg-brand-500 hover:text-medical-dark px-4 py-2 rounded-lg font-bold transition-colors"
                        >
                            Confirm Match
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};
export default MatchEngine;
