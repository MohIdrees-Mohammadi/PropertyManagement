import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, UserMinus, Users } from 'lucide-react';

const Tenants = () => {
    const [tenants, setTenants] = useState([]);
    const [properties, setProperties] = useState([]);
    const [availableUnits, setAvailableUnits] = useState([]);

    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        nationalId: '',
        propertyId: '', // not sent to backend, used merely to fetch units
        unit: '',
        contractStart: '',
        contractEnd: '',
        depositAmount: ''
    });

    const fetchData = async () => {
        try {
            const [tenantsRes, propsRes] = await Promise.all([
                api.get('/tenants'),
                api.get('/properties')
            ]);
            setTenants(tenantsRes.data);
            setProperties(propsRes.data);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Fetch vacant units when property is selected inside the modal
    useEffect(() => {
        const fetchVacantUnits = async () => {
            if (!formData.propertyId) {
                setAvailableUnits([]);
                return;
            }
            try {
                const res = await api.get(`/units/property/${formData.propertyId}`);
                // Filter purely Vacant units
                const vacant = res.data.filter(u => u.status === 'Vacant');
                setAvailableUnits(vacant);
            } catch (error) {
                console.error('Failed to fetch vacant units', error);
            }
        };
        fetchVacantUnits();
    }, [formData.propertyId]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Omit propertyId since our backend model only needs 'unit' ID
            const { propertyId, ...payload } = formData;
            await api.post('/tenants', payload);
            setShowModal(false);
            setFormData({
                fullName: '', phone: '', nationalId: '', propertyId: '',
                unit: '', contractStart: '', contractEnd: '', depositAmount: ''
            });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to create tenant');
        }
    };

    const handleEndContract = async (id) => {
        if (!window.confirm('Are you sure you want to end this contract? This will free up the unit.')) return;
        try {
            await api.put(`/tenants/end-contract/${id}`);
            fetchData();
        } catch (error) {
            alert('Failed to end contract');
        }
    };

    if (loading) return <div className="text-gray-500">Loading tenants...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-800">Manage Tenants</h2>
                {isAdmin && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition"
                    >
                        <Plus className="w-4 h-4 mr-2" /> Assign Tenant
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tenant Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contract End</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {tenants.map(tenant => (
                            <tr key={tenant._id} className={`hover:bg-gray-50 transition ${!tenant.active && 'opacity-60 bg-gray-50'}`}>
                                <td className="px-6 py-4 whitespace-nowrap flex items-center">
                                    <Users className="w-5 h-5 text-gray-400 mr-3" />
                                    <div>
                                        <span className="font-medium text-gray-900 block">{tenant.fullName}</span>
                                        <span className="text-xs text-gray-500">{tenant.phone || 'No phone'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                    {tenant.unit ? `Unit ${tenant.unit.unitNumber}` : 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${tenant.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {tenant.active ? 'Active' : 'Ended'}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">
                                    {tenant.contractEnd ? new Date(tenant.contractEnd).toLocaleDateString() : 'N/A'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    {isAdmin && tenant.active && (
                                        <button
                                            onClick={() => handleEndContract(tenant._id)}
                                            className="text-amber-600 hover:text-amber-900 border border-amber-200 bg-amber-50 px-3 py-1 rounded"
                                        >
                                            End Contract
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {tenants.length === 0 && (
                            <tr>
                                <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                    No tenants found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-xl mt-10 mb-10">
                        <h3 className="text-lg font-semibold mb-4">Assign Tenant to Unit</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">

                            <div className="bg-gray-50 p-4 rounded border border-gray-200 grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Select Property</label>
                                    <select name="propertyId" value={formData.propertyId} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500">
                                        <option value="">-- Choose Property --</option>
                                        {properties.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Select Vacant Unit</label>
                                    <select required name="unit" value={formData.unit} onChange={handleChange} disabled={!formData.propertyId || availableUnits.length === 0} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500">
                                        <option value="">-- Choose Unit --</option>
                                        {availableUnits.map(u => <option key={u._id} value={u._id}>Unit {u.unitNumber} (${u.rentAmount})</option>)}
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                    <input required name="fullName" value={formData.fullName} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Phone</label>
                                    <input name="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">National ID</label>
                                    <input name="nationalId" value={formData.nationalId} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Deposit Amount ($)</label>
                                    <input type="number" name="depositAmount" value={formData.depositAmount} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Contract Start</label>
                                    <input type="date" name="contractStart" value={formData.contractStart} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Contract End</label>
                                    <input type="date" name="contractEnd" value={formData.contractEnd} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button
                                    type="submit"
                                    disabled={!formData.unit}
                                    className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg disabled:opacity-50 w-full md:w-auto"
                                >
                                    Assign Tenant
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Tenants;
