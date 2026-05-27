import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserPlus, Activity, Database, GitMerge, FileText, ListOrdered, LogOut, ShieldAlert } from 'lucide-react';

const Layout = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const role = user.role || 'Admin';

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const links = [
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { path: '/donors', label: 'Donors', icon: UserPlus },
        { path: '/patients', label: 'Patients', icon: Users },
        { path: '/patients/queue/Kidney', label: 'Priority Queue', icon: ListOrdered },
        { path: '/match', label: 'Match Engine', icon: GitMerge },
        { path: '/query-panel', label: 'SQL Query Panel', icon: Database },
        { path: '/analytics', label: 'Analytics', icon: Activity },
        { path: '/logs', label: 'Audit Logs', icon: FileText },
        { path: '/emergency-locator', label: 'Emergency Locator', icon: ShieldAlert }
    ];

    return (
        <div className="flex h-screen bg-medical-dark overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-medical-card border-r border-medical-border flex flex-col">
                <div className="p-6 border-b border-medical-border">
                    <h1 className="text-2xl font-bold text-brand-400">LifeLink</h1>
                    <span className="inline-block mt-2 px-2 py-1 bg-medical-border text-xs rounded-md text-gray-300 font-mono">
                        Role: {role}
                    </span>
                </div>
                
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {links.map((link) => (
                        <NavLink
                            key={link.path}
                            to={link.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                                    isActive ? 'bg-brand-500/10 text-brand-400' : 'text-gray-400 hover:bg-medical-border hover:text-gray-100'
                                }`
                            }
                        >
                            <link.icon size={20} />
                            <span className="font-medium">{link.label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-medical-border">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-3 w-full text-red-400 hover:bg-red-400/10 rounded-lg transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto p-8 relative">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
