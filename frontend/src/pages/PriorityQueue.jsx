import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const PriorityQueue = () => {
    const { organ } = useParams();
    const navigate = useNavigate();
    const [queue, setQueue] = useState([]);
    
    useEffect(() => {
        const fetchQueue = async (selectedOrgan) => {
            try {
                const res = await api.get(`/patients/queue/${selectedOrgan}`);
                setQueue(res.data);
            } catch (error) {
                console.error(error);
            }
        };

        if (organ) fetchQueue(organ);
    }, [organ]);

    const handleOrganChange = (e) => {
        const selected = e.target.value;
        if (selected) navigate(`/patients/queue/${selected}`);
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-medical-card p-6 rounded-xl border border-medical-border">
                <div>
                    <h1 className="text-2xl font-bold text-gray-100">Live Priority Queue</h1>
                    <p className="text-gray-400 text-sm mt-1">MELD-inspired dynamic ranking engine</p>
                </div>
                <div>
                    <select 
                        value={organ || ''} 
                        onChange={handleOrganChange}
                        className="bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500"
                    >
                        <option value="" disabled>Select Organ</option>
                        <option value="Kidney">Kidney</option>
                        <option value="Liver">Liver</option>
                        <option value="Heart">Heart</option>
                        <option value="Lungs">Lungs</option>
                        <option value="Cornea">Cornea</option>
                    </select>
                </div>
            </div>
            
            <div className="bg-medical-card rounded-xl border border-medical-border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-medical-dark text-gray-400 text-sm">
                        <tr>
                            <th className="px-6 py-4">Rank</th>
                            <th className="px-6 py-4">Patient Name</th>
                            <th className="px-6 py-4">Blood</th>
                            <th className="px-6 py-4">Urgency</th>
                            <th className="px-6 py-4">Days Waiting</th>
                            <th className="px-6 py-4 text-right">Priority Score</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-medical-border">
                        {queue.map((p, index) => (
                            <tr key={p.patient_id} className="hover:bg-medical-dark/50 transition-colors">
                                <td className="px-6 py-4 text-gray-400 font-mono text-lg">#{index + 1}</td>
                                <td className="px-6 py-4 font-bold text-white">{p.patient_name}</td>
                                <td className="px-6 py-4"><span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">{p.blood_group}</span></td>
                                <td className="px-6 py-4">Level {p.urgency_level}</td>
                                <td className="px-6 py-4 text-gray-300">{p.days_waiting} days</td>
                                <td className="px-6 py-4 text-right">
                                    <span className="text-xl font-bold text-brand-400 font-mono">{p.priority_score}</span>
                                </td>
                            </tr>
                        ))}
                        {queue.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-400">Select an organ to view the queue or no patients waiting.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
export default PriorityQueue;
