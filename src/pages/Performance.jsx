import { useState, useEffect } from 'react';
import { Target, Award, TrendingUp, Plus, Calendar, CheckCircle, BarChart2, X, Loader2, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import api from '../api/axios';

const TabButton = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-6 py-3 text-sm font-medium transition-all relative ${active ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50/50 rounded-t-xl'
            }`}
    >
        {children}
        {active && (
            <motion.div
                layoutId="activeTabPerformance"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full"
            />
        )}
    </button>
);

const GoalsList = ({ goals }) => (
    <div className="space-y-4">
        {goals.length === 0 ? (
            <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="text-slate-300" size={32} />
                </div>
                <p className="text-slate-500 font-medium">No goals found</p>
                <p className="text-slate-400 text-sm mt-1">Add a new goal to get started</p>
            </div>
        ) : (
            goals.map((goal, i) => (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={goal.id || i}
                    className="p-6 rounded-2xl bg-white/40 border border-slate-200/60 hover:border-indigo-200 hover:bg-white/60 transition-all group"
                >
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <div className="flex items-center gap-3 mb-1">
                                <h4 className="font-semibold text-slate-800 text-lg">{goal.title}</h4>
                                <Badge variant={goal.status === 'Completed' ? 'success' : 'warning'}>
                                    {goal.status}
                                </Badge>
                            </div>
                            <p className="text-sm text-slate-500 flex items-center gap-2">
                                <Calendar size={14} /> Due: {goal.due_date}
                            </p>
                        </div>
                        <span className="text-2xl font-bold text-slate-700">{goal.progress_percent || 0}%</span>
                    </div>

                    <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${goal.progress_percent || 0}%` }}
                            transition={{ duration: 1, ease: "easeOut" }}
                            className={`h-full rounded-full ${goal.progress_percent >= 100 ? 'bg-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-violet-500'
                                }`}
                        />
                    </div>
                </motion.div>
            ))
        )}
    </div>
);

const Performance = () => {
    const [activeTab, setActiveTab] = useState('goals');
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [employees, setEmployees] = useState([]);
    const [selectedEmpId, setSelectedEmpId] = useState('');

    // Form State
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        due_date: '',
        status: 'In Progress',
        progress_percent: 0
    });

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees/');
            setEmployees(res.data);
            if (res.data.length > 0) {
                // Try to keep selection or select first
                if (!selectedEmpId) setSelectedEmpId(res.data[0].id || res.data[0].employee_id);
            }
        } catch (err) {
            console.error("Failed to fetch employees", err);
        }
    };

    const fetchGoals = async () => {
        if (!selectedEmpId) return;
        setLoading(true);
        try {
            const res = await api.get(`/performance/goals?employee_id=${selectedEmpId}`);
            setGoals(res.data);
        } catch (err) {
            console.error("Failed to fetch goals", err);
            setGoals([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    useEffect(() => {
        if (selectedEmpId) fetchGoals();
    }, [selectedEmpId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post('/performance/goals', {
                ...formData,
                employee_id: selectedEmpId
            });
            setShowForm(false);
            setFormData({ title: '', description: '', due_date: '', status: 'In Progress', progress_percent: 0 });
            fetchGoals();
            alert("Goal created successfully!");
        } catch (err) {
            console.error("Error creating goal", err);
            alert("Error creating goal: " + (err.response?.data?.detail || err.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Performance</h1>
                    <p className="text-slate-500 mt-1">Track your professional growth and reviews.</p>
                </div>

                <div className="flex gap-4">
                    {/* Employee Selector */}
                    <div className="relative">
                        <select
                            value={selectedEmpId}
                            onChange={(e) => setSelectedEmpId(e.target.value)}
                            className="appearance-none bg-white border border-slate-200 text-slate-700 py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium shadow-sm transition-all cursor-pointer min-w-[200px]"
                        >
                            {employees.map(emp => (
                                <option key={emp.id || emp.employee_id} value={emp.id || emp.employee_id}>
                                    {emp.first_name} {emp.last_name}
                                </option>
                            ))}
                        </select>
                        <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>

                    <Button variant="gradient" icon={Plus} onClick={() => setShowForm(true)}>
                        New Goal
                    </Button>
                </div>
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="glass-card p-6 rounded-2xl relative border border-indigo-100 shadow-lg">
                            <button
                                onClick={() => setShowForm(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
                            >
                                <X size={20} />
                            </button>
                            <h2 className="text-lg font-bold mb-6 text-slate-800">Add Goal for {employees.find(e => (e.id || e.employee_id) == selectedEmpId)?.first_name}</h2>
                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Goal Title</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5"
                                        value={formData.title}
                                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                                        placeholder="e.g. Master React Hooks"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Due Date</label>
                                    <input
                                        type="date"
                                        required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5"
                                        value={formData.due_date}
                                        onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase mb-1.5">Status</label>
                                    <select
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5"
                                        value={formData.status}
                                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        <option>In Progress</option>
                                        <option>Completed</option>
                                        <option>Pending</option>
                                    </select>
                                </div>
                                <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-2">
                                    <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                                    <Button type="submit" disabled={saving}>
                                        {saving ? <Loader2 className="animate-spin" size={18} /> : 'Save Goal'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-xl shadow-indigo-500/20 p-6 border border-white/10"
                >
                    <div className="absolute right-0 top-0 p-16 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-indigo-100 text-sm font-medium mb-1">Active Goals</p>
                            <p className="text-4xl font-bold tracking-tight">{goals.length}</p>
                        </div>
                        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                            <Target size={28} className="text-white" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-xl shadow-emerald-500/20 p-6 border border-white/10"
                >
                    <div className="absolute right-0 top-0 p-16 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-emerald-100 text-sm font-medium mb-1">Performance Rating</p>
                            <p className="text-4xl font-bold tracking-tight">4.8<span className="text-2xl opacity-60">/5</span></p>
                        </div>
                        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                            <Award size={28} className="text-white" />
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-fuchsia-500 to-pink-600 text-white shadow-xl shadow-pink-500/20 p-6 border border-white/10"
                >
                    <div className="absolute right-0 top-0 p-16 bg-white/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <p className="text-pink-100 text-sm font-medium mb-1">Reviews Completed</p>
                            <p className="text-4xl font-bold tracking-tight">4</p>
                        </div>
                        <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                            <TrendingUp size={28} className="text-white" />
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/60 shadow-lg shadow-slate-200/20 min-h-[400px]">
                <div className="px-6 pt-4 border-b border-slate-100 bg-slate-50/30 flex gap-2">
                    {['goals', 'appraisals', '360'].map(tab => (
                        <TabButton
                            key={tab}
                            active={activeTab === tab}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab === 'goals' ? 'My Goals' : tab === 'appraisals' ? 'Appraisals' : '360° Feedback'}
                        </TabButton>
                    ))}
                </div>
                <div className="p-8">
                    {loading ? (
                        <div className="flex justify-center py-10">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                        </div>
                    ) : (
                        <>
                            {activeTab === 'goals' && <GoalsList goals={goals} />}
                            {activeTab === 'appraisals' && (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <BarChart2 className="text-slate-300" size={40} />
                                    </div>
                                    <h3 className="text-slate-800 font-semibold text-lg">No Active Appraisals</h3>
                                    <p className="text-slate-500 max-w-sm mx-auto mt-2">There are currently no performance appraisal cycles open for your review.</p>
                                </div>
                            )}
                            {activeTab === '360' && (
                                <div className="text-center py-16">
                                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="text-slate-300" size={40} />
                                    </div>
                                    <h3 className="text-slate-800 font-semibold text-lg">All Caught Up!</h3>
                                    <p className="text-slate-500 max-w-sm mx-auto mt-2">You have completed all pending 360° feedback requests.</p>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Performance;
