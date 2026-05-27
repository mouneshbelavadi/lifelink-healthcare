import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import Modal from '../components/UI/Modal';

const Donors = () => {
    const [donors, setDonors] = useState([]);
    const [hospitals, setHospitals] = useState([]);
    
    const fetchDonors = () => {
        api.get('/donors').then(res => setDonors(res.data)).catch(console.error);
    }

    useEffect(() => {
        fetchDonors();
        api.get('/hospitals').then(res => setHospitals(res.data)).catch(console.error);
    }, []);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newDonor, setNewDonor] = useState({ donor_name: '', age: '', gender: 'M', blood_group: 'O+', organ_type: 'Kidney', city: '', hospital_id: '' });

    const handleAddDonor = async (e) => {
        e.preventDefault();
        try {
            const res = await api.post('/donors', newDonor);
            setDonors([res.data.donor || res.data, ...donors]);
            setIsAddModalOpen(false);
            toast.success('Donor added successfully');
            fetchDonors();
        } catch (error) { 
            console.error('Error adding donor:', error);
            toast.error('Error adding donor'); 
        }
    };

    const deleteDonor = async (id) => {
        if(!window.confirm('Are you sure you want to delete this donor?')) return;
        try {
            await api.delete(`/donors/${id}`);
            setDonors(donors.filter(d => d.donor_id !== id));
            toast.success('Donor deleted successfully');
        } catch (error) { 
            console.error('Error deleting donor:', error);
            toast.error('Error deleting donor'); 
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-100">Donors Directory</h1>
                <button 
                    className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-4 py-2 rounded-lg font-medium transition-colors" 
                    onClick={() => setIsAddModalOpen(true)}
                >
                    Add Donor
                </button>
            </div>
            
            <div className="glass-panel rounded-xl overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-medical-dark text-gray-400 text-sm">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Age</th>
                            <th className="px-6 py-4">Blood</th>
                            <th className="px-6 py-4">Organ</th>
                            <th className="px-6 py-4">City</th>
                            <th className="px-6 py-4">Hospital</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-medical-border">
                        {donors.map(d => (
                            <tr key={d.donor_id} className="hover:bg-medical-dark/80 transition-colors border-b border-medical-border/50 last:border-0 hover-glow">
                                <td className="px-6 py-4 font-medium">{d.donor_name}</td>
                                <td className="px-6 py-4 text-gray-300">{d.age}</td>
                                <td className="px-6 py-4"><span className="bg-red-500/20 text-red-400 px-2 py-1 rounded text-xs font-bold">{d.blood_group}</span></td>
                                <td className="px-6 py-4 text-gray-300">{d.organ_type}</td>
                                <td className="px-6 py-4 text-gray-300">{d.city}</td>
                                <td className="px-6 py-4 text-gray-300">{d.hospital_name || 'N/A'}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                                        d.availability === 'Available' ? 'bg-green-500/20 text-green-400' : 
                                        d.availability === 'Matched' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-500/20 text-gray-400'
                                    }`}>{d.availability}</span>
                                </td>
                                <td className="px-6 py-4 space-x-3 text-sm">
                                    <button className="text-blue-400 hover:text-blue-300">Edit</button>
                                    <button onClick={() => deleteDonor(d.donor_id)} className="text-red-400 hover:text-red-300">Delete</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Add New Donor">
                <form onSubmit={handleAddDonor} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
                        <input required type="text" value={newDonor.donor_name} onChange={e => setNewDonor({...newDonor, donor_name: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Age</label>
                            <input required type="number" value={newDonor.age} onChange={e => setNewDonor({...newDonor, age: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Gender</label>
                            <select value={newDonor.gender} onChange={e => setNewDonor({...newDonor, gender: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500">
                                <option value="M">Male</option>
                                <option value="F">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Blood Group</label>
                            <select value={newDonor.blood_group} onChange={e => setNewDonor({...newDonor, blood_group: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500">
                                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Organ</label>
                            <input required type="text" value={newDonor.organ_type} onChange={e => setNewDonor({...newDonor, organ_type: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">City</label>
                        <input required type="text" value={newDonor.city} onChange={e => setNewDonor({...newDonor, city: e.target.value})} className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Assigned Hospital</label>
                        <select 
                            value={newDonor.hospital_id} 
                            onChange={e => setNewDonor({...newDonor, hospital_id: e.target.value})} 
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
                        <button type="submit" className="bg-brand-500 hover:bg-brand-600 text-medical-dark px-6 py-2 rounded-lg font-bold transition-colors">Save Donor</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};
export default Donors;
