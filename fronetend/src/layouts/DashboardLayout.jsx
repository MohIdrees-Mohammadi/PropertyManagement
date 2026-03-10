import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    Building2,
    Home,
    Users,
    FileText,
    Settings,
    LogOut,
    LayoutDashboard,
    TrendingUp
} from 'lucide-react';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navItems = [
        { name: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Admin', 'Accountant', 'Tenant'] },
        { name: 'Properties', path: '/properties', icon: Building2, roles: ['Admin'] },
        { name: 'Units', path: '/units', icon: Home, roles: ['Admin'] },
        { name: 'Tenants', path: '/tenants', icon: Users, roles: ['Admin'] },
        { name: 'Utility Bills', path: '/bills', icon: FileText, roles: ['Admin', 'Accountant', 'Tenant'] },
        { name: 'Finance Report', path: '/finance-report', icon: TrendingUp, roles: ['Admin', 'Accountant'] },
    ];

    const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role || 'Tenant'));

    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <div className="w-64 bg-white border-r border-gray-200">
                <div className="h-full flex flex-col">
                    <div className="flex items-center justify-center h-16 border-b border-gray-200">
                        <Building2 className="w-8 h-8 text-indigo-600 mr-2" />
                        <span className="text-xl font-bold text-gray-800">Property UI</span>
                    </div>

                    <nav className="flex-1 px-4 py-6 space-y-1">
                        {filteredNavItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive
                                        ? 'bg-indigo-50 text-indigo-700'
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-indigo-700' : 'text-gray-400'}`} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-gray-200">
                        <div className="flex items-center mb-4 px-2">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold mr-3">
                                {user?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                                <p className="text-xs text-gray-500">{user?.role}</p>
                            </div>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                        >
                            <LogOut className="w-5 h-5 mr-3" />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8">
                    <h1 className="text-2xl font-semibold text-gray-800 tracking-tight">
                        {filteredNavItems.find(i => i.path === location.pathname)?.name || 'Dashboard'}
                    </h1>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
