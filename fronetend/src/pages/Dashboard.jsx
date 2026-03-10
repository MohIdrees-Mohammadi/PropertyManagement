import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Building2, Home, Users, DollarSign } from 'lucide-react';

const Dashboard = () => {
    const [stats, setStats] = useState({
        properties: 0,
        units: 0,
        tenants: 0,
        bills: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Since we don't have a dedicated stats endpoint yet, we'll fetch basic list lengths
                const [propRes, unitRes, tenantRes, billRes] = await Promise.all([
                    api.get('/properties').catch(() => ({ data: [] })),
                    // api.get('/units') -> we don't have get all units across props endpoint, skipping exact count for simplicity or using properties response
                    api.get('/tenants').catch(() => ({ data: [] })),
                    api.get('/bills').catch(() => ({ data: [] }))
                ]);

                let totalUnits = 0;
                if (propRes.data) {
                    propRes.data.forEach(p => {
                        totalUnits += p.totalUnits || p.units?.length || 0;
                    });
                }

                setStats({
                    properties: propRes.data?.length || 0,
                    units: totalUnits,
                    tenants: tenantRes.data?.length || 0,
                    bills: billRes.data?.length || 0
                });
            } catch (error) {
                console.error("Failed to fetch stats");
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const StatCard = ({ title, value, icon: Icon, colorClass }) => (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center">
            <div className={`p-4 rounded-full mr-4 ${colorClass}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">{title}</h3>
                <p className="text-2xl font-bold text-gray-900">{loading ? '...' : value}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Properties"
                    value={stats.properties}
                    icon={Building2}
                    colorClass="bg-blue-50 text-blue-600"
                />
                <StatCard
                    title="Total Units"
                    value={stats.units}
                    icon={Home}
                    colorClass="bg-indigo-50 text-indigo-600"
                />
                <StatCard
                    title="Active Tenants"
                    value={stats.tenants}
                    icon={Users}
                    colorClass="bg-emerald-50 text-emerald-600"
                />
                <StatCard
                    title="Issued Bills"
                    value={stats.bills}
                    icon={DollarSign}
                    colorClass="bg-amber-50 text-amber-600"
                />
            </div>

            {/* Placeholder for future charts or recent activity tables */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Welcome back!</h2>
                <p className="text-gray-600">
                    This is your central overview. Navigate using the sidebar to manage Properties, Units, Tenants, and Utility Bills interactively.
                </p>
            </div>
        </div>
    );
};

export default Dashboard;
