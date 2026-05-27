import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

const EmergencyLocator = () => {
    const [city, setCity] = useState('');
    const [organType, setOrganType] = useState('');
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!city.trim()) {
            return toast.error('Please enter a location/city');
        }
        setLoading(true);
        try {
            const response = await api.get('/donors/emergency', {
                params: {
                    city: city.trim(),
                    organ_type: organType || undefined
                }
            });
            setDonors(response.data);
            setSearched(true);
            toast.success(`Found ${response.data.length} emergency donors!`);
        } catch (err) {
            console.error(err);
            toast.error('Failed to search emergency donors');
        } finally {
            setLoading(false);
        }
    };

    const handleRequestContact = (donor) => {
        toast.success(`Emergency request sent to ${donor.hospital_name || 'Assigned Hospital'} for donor ${donor.donor_name}!`, {
            duration: 5000,
            icon: '🚨'
        });
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-100 flex items-center gap-3">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                        Emergency Donor Locator
                    </h1>
                    <p className="text-sm text-gray-400 mt-1">Locate active organ donors in specific cities for urgent matching.</p>
                </div>
            </div>

            {/* Search Panel */}
            <div className="glass-panel p-6 rounded-xl border border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
                <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Enter City / Location</label>
                        <input
                            required
                            type="text"
                            placeholder="e.g. Bengaluru, Mumbai"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500 transition-colors"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Organ Needed (Optional)</label>
                        <select
                            value={organType}
                            onChange={(e) => setOrganType(e.target.value)}
                            className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-red-500 transition-colors"
                        >
                            <option value="">-- All Organs --</option>
                            <option value="Kidney">Kidney</option>
                            <option value="Liver">Liver</option>
                            <option value="Heart">Heart</option>
                            <option value="Lungs">Lungs</option>
                            <option value="Pancreas">Pancreas</option>
                        </select>
                    </div>
                    <div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-red-500 hover:bg-red-600 disabled:bg-red-800 text-white px-6 py-2.5 rounded-lg font-bold transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:shadow-[0_0_20px_rgba(239,68,68,0.5)]"
                        >
                            {loading ? 'Searching...' : (
                                <>
                                    <span className="text-lg">🚨</span> Search Available Donors
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Results Section */}
            {searched && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-gray-300">
                        Search Results {donors.length > 0 ? `(${donors.length} found)` : '(No matches found)'}
                    </h2>

                    {donors.length === 0 ? (
                        <div className="glass-panel p-8 rounded-xl text-center border border-medical-border">
                            <p className="text-gray-400 text-lg">No available donors found in "{city}"{organType ? ` for ${organType}` : ''}.</p>
                            <p className="text-gray-500 text-sm mt-2">Try expanding your search query or entering a different city.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {donors.map((d) => (
                                <div key={d.donor_id} className="glass-panel p-6 rounded-xl border border-medical-border hover:border-red-500/30 transition-all duration-300 hover-glow flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="bg-red-500/10 border border-red-500/20 text-red-400 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
                                                {d.organ_type}
                                            </span>
                                            <span className="bg-green-500/20 text-green-400 px-2 py-0.5 rounded text-xs font-medium">
                                                {d.availability}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-bold text-white mb-2">{d.donor_name}</h3>
                                        
                                        <div className="space-y-1 text-sm text-gray-400">
                                            <p>Blood Group: <span className="text-red-400 font-bold">{d.blood_group}</span></p>
                                            <p>Age / Gender: {d.age} / {d.gender}</p>
                                            <p>City: {d.city}</p>
                                            <p>Hospital: {d.hospital_name || 'Independent / N/A'}</p>
                                        </div>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-medical-border/60">
                                        <button
                                            onClick={() => handleRequestContact(d)}
                                            className="w-full bg-medical-dark border border-red-500/30 hover:bg-red-500/10 text-red-400 hover:text-red-300 py-2 rounded-lg text-sm font-semibold transition-all duration-200"
                                        >
                                            Request Emergency Action
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default EmergencyLocator;
