import { useEffect, useState } from 'react';
import { Plus, Search, Edit, Trash2, X, Filter, User, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    // Form States
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState(null);

    // Initial State
    const initialFormState = {
        joining_date: new Date().toISOString().split('T')[0],
        status: 'Active',
        first_name: '',
        last_name: '',
        email: '',
        designation: '',
        department: ''
    };

    const [formData, setFormData] = useState(initialFormState);

    // Fetch employees
    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const response = await api.get('/employees/');
            setEmployees(response.data);
        } catch (error) {
            console.error("Error fetching employees", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        // Clear error when user types
        if (saveError) setSaveError(null);
    };

    const handleAdd = () => {
        setFormData(initialFormState);
        setSaveError(null);
        setIsEditing(false);
        setShowForm(true);
    };

    const handleEdit = (emp) => {
        setFormData({
            ...initialFormState, // Ensure all fields exist
            ...emp,
            // Ensure date format is YYYY-MM-DD
            joining_date: emp.joining_date ? emp.joining_date.split('T')[0] : new Date().toISOString().split('T')[0],
            // Map strings if relation objects exist, or stick to string fields
            designation: emp.designation || emp.designations?.title || '',
            department: emp.department || emp.departments?.name || ''
        });
        setSaveError(null);
        setIsEditing(true);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!id) {
            console.error("Attempted to delete with invalid ID:", id);
            alert("Error: Employee ID is missing. Cannot delete.");
            return;
        }
        if (window.confirm("Are you sure you want to delete this employee? This action cannot be undone.")) {
            try {
                await api.delete(`/employees/${id}`);
                setEmployees(prev => prev.filter(emp => (emp.employee_id || emp.id) !== id));
            } catch (error) {
                console.error("Error deleting employee", error);
                const errorMsg = error.response?.data?.detail
                    ? (typeof error.response.data.detail === 'object' ? JSON.stringify(error.response.data.detail) : error.response.data.detail)
                    : error.message || "Unknown error";
                alert("Failed to delete employee: " + errorMsg);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setSaveError(null);

        // Construct payload explicitly to ensure we only send expected fields
        const payload = {
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            designation: formData.designation,
            department: formData.department,
            joining_date: formData.joining_date,
            status: formData.status
        };

        try {
            if (isEditing) {
                const idToUpdate = formData.id || formData.employee_id;
                await api.put(`/employees/${idToUpdate}`, payload);
            } else {
                await api.post('/employees/', payload);
            }
            setShowForm(false);
            fetchEmployees(); // Refresh list to get generated IDs and full data
        } catch (error) {
            console.error("Error saving employee", error);
            const errorMsg = error.response?.data?.detail
                ? (typeof error.response.data.detail === 'object' ? JSON.stringify(error.response.data.detail) : error.response.data.detail)
                : "Failed to save employee. Please check your connection and permissions.";
            setSaveError(errorMsg);
        } finally {
            setSaving(false);
        }
    };

    const filteredEmployees = employees.filter(emp =>
        emp.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.designation || emp.designations?.title || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Employees</h1>
                    <p className="text-slate-500 mt-1">Manage your team members and their details.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="hidden md:flex">
                        <Filter size={16} /> Filter
                    </Button>
                    <Button variant="gradient" icon={Plus} onClick={handleAdd}>
                        Add Employee
                    </Button>
                </div>
            </div>

            {/* Search and Filters Bar */}
            <div className="flex items-center gap-4 bg-white/50 p-2 rounded-2xl border border-slate-200/50 backdrop-blur-sm shadow-sm md:w-fit">
                <Search className="text-slate-400 ml-2" size={20} />
                <input
                    type="text"
                    placeholder="Search employees..."
                    className="bg-transparent border-none focus:ring-0 text-sm w-full md:w-64 placeholder:text-slate-400"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="glass-card p-6 rounded-2xl relative">
                            <button
                                onClick={() => setShowForm(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>

                            <h2 className="text-lg font-bold mb-6 text-slate-800 flex items-center gap-2">
                                <span className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">
                                    {isEditing ? <Edit size={18} /> : <Plus size={18} />}
                                </span>
                                {isEditing ? 'Edit Employee' : 'New Employee'}
                            </h2>

                            {saveError && (
                                <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3 text-rose-600 text-sm">
                                    <AlertCircle className="shrink-0 mt-0.5" size={18} />
                                    <div>
                                        <p className="font-semibold">Unable to save changes</p>
                                        <p>{saveError}</p>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">First Name</label>
                                    <input
                                        type="text"
                                        name="first_name"
                                        value={formData.first_name || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Last Name</label>
                                    <input
                                        type="text"
                                        name="last_name"
                                        value={formData.last_name || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Designation</label>
                                    <input
                                        type="text"
                                        name="designation"
                                        value={formData.designation || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        placeholder="e.g. Software Engineer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Department</label>
                                    <input
                                        type="text"
                                        name="department"
                                        value={formData.department || ''}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        placeholder="e.g. Engineering"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Join Date</label>
                                    <input
                                        type="date"
                                        name="joining_date"
                                        value={formData.joining_date}
                                        onChange={handleInputChange}
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Status</label>
                                    <div className="relative">
                                        <select
                                            name="status"
                                            value={formData.status}
                                            onChange={handleInputChange}
                                            className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all appearance-none"
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                            <option value="On Leave">On Leave</option>
                                        </select>
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                            <Filter size={14} />
                                        </div>
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2">
                                    <div className="bg-amber-50 text-amber-800 text-sm p-4 rounded-xl border border-amber-100 flex items-start gap-3">
                                        <div className="mt-0.5">⚠️</div>
                                        <p>
                                            <strong>Note:</strong> Creating a raw employee record. User account linkage happens separately.
                                            Once created, the system will generate an ID.
                                        </p>
                                    </div>
                                </div>

                                <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-2">
                                    <Button type="button" variant="ghost" onClick={() => setShowForm(false)} disabled={saving}>Cancel</Button>
                                    <Button type="submit" variant="gradient" disabled={saving}>
                                        {saving ? (
                                            <>
                                                <Loader2 className="animate-spin" size={18} />
                                                Saving...
                                            </>
                                        ) : (
                                            isEditing ? 'Update Employee' : 'Create Employee'
                                        )}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="glass-card rounded-2xl overflow-hidden border border-slate-200/60 shadow-xl shadow-slate-200/20">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200/60">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Employee</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Department</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white/40 divide-y divide-slate-200/60">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                            Loading employee data...
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredEmployees.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                                        <div className="flex flex-col items-center justify-center gap-2">
                                            <User size={48} className="text-slate-300 mb-2" />
                                            <p className="font-medium text-slate-900">No employees found</p>
                                            <p className="text-sm">Try adjusting your filters or add a new employee.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((emp) => (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={emp.id || emp.employee_id}
                                        className="hover:bg-indigo-50/30 transition-colors group"
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center text-white font-bold text-sm shadow-md ring-2 ring-white">
                                                    {(emp.first_name && emp.first_name[0]) || "E"}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                                        {emp.first_name} {emp.last_name}
                                                    </div>
                                                    <div className="text-xs text-slate-500">
                                                        ID: #{emp.employee_id} • {emp.email || 'No Email'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {emp.designation || emp.designations?.title || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                            {emp.department || emp.departments?.name || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">
                                            {emp.joining_date || emp.join_date || "-"}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <Badge variant={emp.status === 'Active' ? 'success' : emp.status === 'On Leave' ? 'warning' : 'error'}>
                                                {emp.status}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => handleEdit(emp)}
                                                    className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(emp.id || emp.employee_id)}
                                                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Employees;
