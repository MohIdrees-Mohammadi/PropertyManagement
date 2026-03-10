import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FileText, Plus, DollarSign, Edit2, Trash2, CheckCircle } from 'lucide-react';

const UtilityBills = () => {
    const [bills, setBills] = useState([]);
    const [tenants, setTenants] = useState([]); // Needed to pick active tenants for billing
    const [loading, setLoading] = useState(true);

    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedBill, setSelectedBill] = useState(null);

    const { user } = useAuth();
    const canManageBills = user?.role === 'Admin' || user?.role === 'Accountant';

    const [formData, setFormData] = useState({
        tenantId: '',
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        electricity: 0,
        water: 0,
        security: 0,
        maintenance: 0
    });

    const [paymentAmount, setPaymentAmount] = useState('');

    const fetchData = async () => {
        try {
            const [billsRes, tenantsRes] = await Promise.all([
                api.get('/bills'),
                api.get('/tenants')
            ]);
            setBills(billsRes.data);
            // Filter active tenants to issue bills to
            setTenants(tenantsRes.data.filter(t => t.active));
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleChange = (e) => {
        const { name, value, type } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'number' ? Number(value) : value
        });
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        try {
            const selectedTenant = tenants.find(t => t._id === formData.tenantId);
            if (!selectedTenant) return alert("Select a tenant");

            await api.post('/bills', {
                ...formData,
                tenant: selectedTenant._id,
                unit: selectedTenant.unit._id,
                property: selectedTenant.unit.property
            });

            setShowAddModal(false);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create bill');
        }
    };

    const handlePaySubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/bills/${selectedBill._id}/pay`, { amountPaid: Number(paymentAmount) });
            setShowPayModal(false);
            setSelectedBill(null);
            setPaymentAmount('');
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to process payment');
        }
    };

    const handleMarkAsPaid = async (bill) => {
        if (!window.confirm("Mark this entire remaining bill as paid?")) return;
        try {
            await api.put(`/bills/${bill._id}/pay`, { amountPaid: bill.remainingAmount });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to process payment');
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/bills/${selectedBill._id}`, formData);
            setShowEditModal(false);
            setSelectedBill(null);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update bill');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this bill?")) return;
        try {
            await api.delete(`/bills/${id}`);
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to delete bill');
        }
    };

    const openEditModal = (bill) => {
        setSelectedBill(bill);
        setFormData({
            electricity: bill.electricity,
            water: bill.water,
            security: bill.security,
            maintenance: bill.maintenance
        });
        setShowEditModal(true);
    };

    const openPayModal = (bill) => {
        setSelectedBill(bill);
        setPaymentAmount(bill.remainingAmount);
        setShowPayModal(true);
    };

    if (loading) return <div className="text-gray-500">Loading bills...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Utility Bills & Rent Ledger</h2>
                {canManageBills && (
                    <button
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Plus className="w-4 h-4 mr-2" /> Generate Bill
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tenant/Unit</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Period</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Bill</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Remaining</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            {canManageBills && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {bills.map(bill => (
                            <tr key={bill._id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 whitespace-nowrap flex items-center">
                                    <FileText className="w-5 h-5 text-gray-400 mr-3" />
                                    <div>
                                        <span className="font-medium text-gray-900 block">{bill.tenant?.fullName || 'Unknown'}</span>
                                        <span className="text-xs text-gray-500">Unit: {bill.unit?.unitNumber || 'Unknown'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                    {bill.month}/{bill.year}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                                    ${bill.total}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-amber-600 font-medium">
                                    ${bill.remainingAmount}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bill.paid ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {bill.paid ? 'Paid' : 'Unpaid'}
                                    </span>
                                </td>
                                {canManageBills && (
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <div className="flex items-center justify-end space-x-3">
                                            {!bill.paid && (
                                                <>
                                                    <button onClick={() => openPayModal(bill)} title="Partial Pay" className="text-indigo-600 hover:text-indigo-900">
                                                        <DollarSign className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => handleMarkAsPaid(bill)} title="Mark Paid" className="text-green-600 hover:text-green-900">
                                                        <CheckCircle className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                            <button onClick={() => openEditModal(bill)} title="Edit Bill" className="text-blue-600 hover:text-blue-900">
                                                <Edit2 className="w-5 h-5" />
                                            </button>
                                            <button onClick={() => handleDelete(bill._id)} title="Delete Bill" className="text-red-600 hover:text-red-900">
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {bills.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                    No utility bills generated yet.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add Bill Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mt-10 mb-10">
                        <h3 className="text-lg font-semibold mb-4">Generate Monthly Bill</h3>
                        <form onSubmit={handleAddSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Select Active Tenant</label>
                                <select required name="tenantId" value={formData.tenantId} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500">
                                    <option value="">-- Choose Tenant --</option>
                                    {tenants.map(t => (
                                        <option key={t._id} value={t._id}>{t.fullName} (Unit {t.unit?.unitNumber})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Month (1-12)</label>
                                    <input required min="1" max="12" type="number" name="month" value={formData.month} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Year</label>
                                    <input required type="number" name="year" value={formData.year} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Electricity ($)</label>
                                    <input type="number" name="electricity" value={formData.electricity} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Water ($)</label>
                                    <input type="number" name="water" value={formData.water} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Security ($)</label>
                                    <input type="number" name="security" value={formData.security} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Maintenance ($)</label>
                                    <input type="number" name="maintenance" value={formData.maintenance} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="bg-blue-50 p-3 rounded text-sm text-blue-800">
                                Note: Standard rent amount will automatically be fetched from the unit and added to this utility bill.
                            </div>

                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg">Generate Bill</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Pay Bill Modal */}
            {showPayModal && selectedBill && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-sm">
                        <h3 className="text-lg font-semibold mb-4">Process Payment</h3>
                        <div className="mb-4">
                            <p className="text-sm text-gray-600">Total Bill: <span className="font-bold text-gray-900">${selectedBill.total}</span></p>
                            <p className="text-sm text-gray-600">Remaining: <span className="font-bold text-red-600">${selectedBill.remainingAmount}</span></p>
                        </div>
                        <form onSubmit={handlePaySubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Amount Paid ($)</label>
                                <input
                                    required
                                    type="number"
                                    step="0.01"
                                    max={selectedBill.remainingAmount}
                                    value={paymentAmount}
                                    onChange={(e) => setPaymentAmount(e.target.value)}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500"
                                />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6">
                                <button type="button" onClick={() => setShowPayModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg">Confirm Payment</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Edit Bill Modal */}
            {showEditModal && selectedBill && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md mt-10 mb-10">
                        <h3 className="text-lg font-semibold mb-4">Edit Utility Bill</h3>
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Electricity ($)</label>
                                    <input type="number" name="electricity" value={formData.electricity} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Water ($)</label>
                                    <input type="number" name="water" value={formData.water} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Security ($)</label>
                                    <input type="number" name="security" value={formData.security} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Maintenance ($)</label>
                                    <input type="number" name="maintenance" value={formData.maintenance} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                            </div>
                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                                <button type="button" onClick={() => setShowEditModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UtilityBills;
