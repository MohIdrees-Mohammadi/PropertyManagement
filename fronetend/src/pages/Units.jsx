import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Trash2, Home } from 'lucide-react';

const Units = () => {
    const [properties, setProperties] = useState([]);
    const [selectedProperty, setSelectedProperty] = useState('');
    const [units, setUnits] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const { user } = useAuth();
    const isAdmin = user?.role === 'Admin';

    const [formData, setFormData] = useState({
        unitNumber: '',
        category: 'Residential',
        rentAmount: '',
        Rooms: '',
        Kitchen: '',
        Washrooms: '',
        Area: '',
        ElectricityMeterId: ''
    });

    const fetchProperties = async () => {
        try {
            const res = await api.get('/properties');
            setProperties(res.data);
            if (res.data.length > 0) {
                setSelectedProperty(res.data[0]._id);
            }
        } catch (error) {
            console.error('Failed to fetch properties', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnits = async () => {
        if (!selectedProperty) return;
        try {
            const res = await api.get(`/units/property/${selectedProperty}`);
            setUnits(res.data);
        } catch (error) {
            console.error('Failed to fetch units', error);
        }
    };

    useEffect(() => {
        fetchProperties();
    }, []);

    useEffect(() => {
        fetchUnits();
    }, [selectedProperty]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedProperty) {
            alert("Please select a property first.");
            return;
        }
        try {
            await api.post(`/units/property/${selectedProperty}`, formData);
            setShowModal(false);
            setFormData({
                unitNumber: '', category: 'Residential', rentAmount: '',
                Rooms: '', Kitchen: '', Washrooms: '', Area: '', ElectricityMeterId: ''
            });
            fetchUnits();
        } catch (error) {
            console.error('Failed to create unit', error);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this unit?')) return;
        try {
            await api.delete(`/units/${id}`);
            fetchUnits();
        } catch (error) {
            console.error('Failed to delete unit', error);
        }
    };

    if (loading) return <div className="text-gray-500">Loading units...</div>;

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h2 className="text-xl font-semibold text-gray-800">Manage Units</h2>

                <div className="flex items-center space-x-4">
                    <select
                        value={selectedProperty}
                        onChange={(e) => setSelectedProperty(e.target.value)}
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                    >
                        <option value="" disabled>Select a Property...</option>
                        {properties.map(p => (
                            <option key={p._id} value={p._id}>{p.name}</option>
                        ))}
                    </select>
                    {isAdmin && (
                        <button
                            onClick={() => setShowModal(true)}
                            disabled={!selectedProperty}
                            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 whitespace-nowrap"
                        >
                            <Plus className="w-4 h-4 mr-2" /> Add Unit
                        </button>
                    )}
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Unit No.</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rent</th>
                            {isAdmin && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {units.map(unit => (
                            <tr key={unit._id} className="hover:bg-gray-50 transition">
                                <td className="px-6 py-4 whitespace-nowrap flex items-center">
                                    <Home className="w-5 h-5 text-gray-400 mr-3" />
                                    <span className="font-medium text-gray-900">{unit.unitNumber}</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-600">{unit.category}</td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${unit.status === 'Occupied' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {unit.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">${unit.rentAmount}</td>
                                {isAdmin && (
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => handleDelete(unit._id)} className="text-red-500 hover:text-red-700">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {units.length === 0 && (
                            <tr>
                                <td colSpan={isAdmin ? 5 : 4} className="px-6 py-8 text-center text-gray-500">
                                    {selectedProperty ? 'No units found for this property.' : 'Select a property to view units.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-lg mt-10 mb-10">
                        <h3 className="text-lg font-semibold mb-4">Add New Unit</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Unit Number</label>
                                    <input required name="unitNumber" value={formData.unitNumber} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Rent Amount ($)</label>
                                    <input required type="number" name="rentAmount" value={formData.rentAmount} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Category</label>
                                    <select name="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500">
                                        <option value="Residential">Residential</option>
                                        <option value="Commercial">Commercial</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Area</label>
                                    <input name="Area" value={formData.Area} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Rooms</label>
                                    <input name="Rooms" value={formData.Rooms} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Washrooms</label>
                                    <input name="Washrooms" value={formData.Washrooms} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Kitchen</label>
                                <input name="Kitchen" value={formData.Kitchen} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500" />
                            </div>
                            <div className="flex justify-end space-x-3 mt-6 pt-4 border-t border-gray-200">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-lg">Save Unit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Units;
