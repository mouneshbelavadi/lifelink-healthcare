import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        try {
            const { data } = await api.post('/auth/login', { username, password });
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            toast.success('Logged in successfully');
            navigate('/dashboard');
        } catch (error) {
            setErrorMsg(error.response?.data?.message || 'Login failed');
            toast.error(error.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-medical-dark">
            <div className="bg-medical-card p-8 rounded-xl border border-medical-border w-96 shadow-xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-brand-400">LifeLink</h1>
                    <p className="text-gray-400 mt-2">Organ Management System</p>
                </div>
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Username</label>
                        <input 
                            type="text" 
                            className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500 transition-colors"
                            value={username} onChange={e => setUsername(e.target.value)} required 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                        <input 
                            type="password" 
                            className="w-full bg-medical-dark border border-medical-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-brand-500 transition-colors"
                            value={password} onChange={e => setPassword(e.target.value)} required 
                        />
                    </div>
                    <button type="submit" className="w-full bg-brand-500 hover:bg-brand-600 text-medical-dark font-bold py-2 rounded-lg transition-colors">
                        Sign In
                    </button>
                    {errorMsg && <p className="text-red-500 text-sm mt-2 text-center font-bold">{errorMsg}</p>}
                </form>
            </div>
        </div>
    );
};
export default Login;
