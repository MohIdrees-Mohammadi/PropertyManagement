import { useState, useEffect } from 'react';
import api from '../api/axios';
import { DollarSign, Wallet, TrendingUp, Calendar, ArrowRight, Loader2 } from 'lucide-react';

const FinanceReport = () => {
    const [data, setData] = useState({
        overall: { totalIncome: 0, totalUnpaid: 0, totalBills: 0 },
        monthly: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReport = async () => {
            try {
                const response = await api.get('/bills/report/finance');
                setData(response.data);
            } catch (error) {
                console.error("Failed to fetch finance report", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReport();
    }, []);

    const StatCard = ({ title, value, icon: Icon, colorClass, subtitle }) => (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 transition-all hover:shadow-md">
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${colorClass}`}>
                    <Icon className="w-6 h-6" />
                </div>
                {subtitle && <span className="text-xs font-medium text-gray-400 bg-gray-50 px-2.5 py-1 rounded-full">{subtitle}</span>}
            </div>
            <div>
                <h3 className="text-sm font-semibold text-gray-500 mb-1">{title}</h3>
                <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-gray-900">
                        {loading ? <Loader2 className="w-5 h-5 animate-spin text-gray-300" /> : `$${value.toLocaleString()}`}
                    </span>
                </div>
            </div>
        </div>
    );

    const getMonthName = (monthNum) => {
        return new Date(2000, monthNum - 1).toLocaleString('default', { month: 'long' });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Finance Report</h1>
                <p className="text-gray-500">Overview of your properties income and outstanding balances.</p>
            </div>

            {/* Overall Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                    title="Total Income"
                    value={data.overall.totalIncome}
                    icon={TrendingUp}
                    colorClass="bg-emerald-50 text-emerald-600"
                    subtitle="All Time"
                />
                <StatCard
                    title="Outstanding Amount"
                    value={data.overall.totalUnpaid}
                    icon={Wallet}
                    colorClass="bg-rose-50 text-rose-600"
                    subtitle="Pending Collection"
                />
                <StatCard
                    title="Total Bills Issued"
                    value={data.overall.totalBills}
                    icon={DollarSign}
                    colorClass="bg-blue-50 text-blue-600"
                    subtitle={`${data.overall.totalBills} Bills`}
                />
            </div>

            {/* Monthly Breakdown Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-gray-400" />
                        <h2 className="text-lg font-bold text-gray-800">Monthly Breakdown</h2>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50/50">
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Month / Year</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Income</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Unpaid</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {data.monthly.length > 0 ? (
                                data.monthly.map((row, index) => (
                                    <tr key={`${row._id.year}-${row._id.month}`} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="font-semibold text-gray-900">
                                                {getMonthName(row._id.month)} {row._id.year}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="font-bold text-emerald-600">${row.income.toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className="font-bold text-rose-600">${row.unpaid.toLocaleString()}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {row.unpaid === 0 ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                                                    Fully Collected
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                                                    Partial
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-10 text-center text-gray-400">
                                        No billing data available yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default FinanceReport;
