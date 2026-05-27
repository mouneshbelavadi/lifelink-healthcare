import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Modal from '../components/UI/Modal';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    
    const fetchPatients = () => {
        api.get('/patients').then(res => setPatients(res.data)).catch(console.error);
    }

    useEffect(() => {
        fetchPatients();
        api.get('/hospitals').then(res => setHospitals(res.data)).catch(console.error);
    }, []);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newPatient, setNewPatient] = useState({ patient_name: '', age: '', blood_group: 'O+', required_organ: 'Kidney', urgency_level: 1, city: '', hospital_id: '' });

    const handleAddPatient = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/patients', newPatient);
            setPatients([res.data.patient || res.data, ...patients]);
            setIsAddModalOpen(false);
            toast.success('Patient added successfully');
            fetchPatients();
        } catch (err) { 
            console.error('Error adding patient:', err);
            toast.error('Error adding patient'); 
        }
    };

    const deletePatient = async (id) => {
        if(!window.confirm('Are you sure you want to delete this patient?')) return;
        try {
            await api.delete(`/patients/${id}`);
            setPatients(patients.filter(p => p.patient_id !== id));
            toast.success('Patient deleted successfully');
        } catch (err) { 
            console.error('Error deleting patient:', err);
            toast.error('Error deleting patient'); 
        }
    };

    const urgencyColors = {
        1: 'bg-gray-500/20 text-gray-400',
        2: 'bg-blue-500/20 text-blue-400',
        3: 'bg-amber-500/20 text-amber-400',
        4: 'bg-orange-500/20 text-orange-400',
        5: 'bg-red-500/20 text-red-500 animate-pulse'
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-100">Patients Directory</h1>
                <button 
                    className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-4 py-2 rounded-lg font-medium transition-colors" 
                    onClick={() => setIsAddModalOpen(true)}
                >
                    Add Patient
                </button>
            </div>
            
            <div className="glass-panel rounded-xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-medical-dark text-gray-400 text-sm">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Age</th>
                            <th className="px-6 py-4">Blood</th>
                            <th className="px-6 py-4">Required Organ</th>
                            <th className="px-6 py-4">Urgency</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-medical-border">
                        {patients.map(p => (
                            <tr key={p.patient_id} className="hover:bg-medical-dark/80 transition-colors border-b border-medical-border/50 last:border-0 hover-glow">
                                <td className="px-6 py-4 font-medium">{p.patient_name}</td>
                                <td className="px-6 py-4 text-gray-300">{p.age}</td>
                                <td className="px-6 py-4"><span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">{p.blood_group}</span></td>
                                <td className="px-6 py-4 text-gray-300">{p.required_organ}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${urgencyColors[p.urgency_level]}`}>
                                        Level {p.urgency_level}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-gray-300">{p.status}</span>
                                </td>
                                <td className="px-6 py-4 space-x-3 text-sm">
                                    <button className="text-blue-400 hover:text-blue-300">Edit</button>
                                    <button onClick={() => deletePatient(p.patient_id)} className="text-red-400 hover:text-red-300">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Patient">
                <form onSubmit={handleAddPatient} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                        <input required type="text" value={newPatient.patient_name} onChange={e => setNewPatient({...newPatient, patient_name: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Age</label>
                            <input required type="number" value={newPatient.age} onChange={e => setNewPatient({...newPatient, age: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Urgency Level (1-5)</label>
                            <input required type="number" min="1" max="5" value={newPatient.urgency_level} onChange={e => setNewPatient({...newPatient, urgency_level: parseInt(e.target.value)})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Blood Group</label>
                            <select value={newPatient.blood_group} onChange={e => setNewPatient({...newPatient, blood_group: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500">
                                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Required Organ</label>
                            <input required type="text" value={newPatient.required_organ} onChange={e => setNewPatient({...newPatient, required_organ: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">City</label>
                        <input required type="text" value={newPatient.city} onChange={e => setNewPatient({...newPatient, city: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Assigned Hospital</label>
                        <select 
                            value={newPatient.hospital_id} 
                            onChange={e => setNewPatient({...newPatient, hospital_id: e.target.value})} 
                            className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500"
                        >
                            <option value="">-- None / Independent --</option>
                            {hospitals.map(h => (
                                <option key={h.hospital_id} value={h.hospital_id}>
                                    {h.hospital_name} ({h.city})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="pt-4 flex justify-end gap-3">
                        <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 text-gray-400 hover:text-white transition-colors">Cancel</button>
                        <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-6 py-2 rounded-lg font-bold transition-colors">Save Patient</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
export default Patients;
