import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MoreHorizontal, Calendar, Briefcase, CheckCircle, UserPlus, Search, Filter, X, Plus, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/axios';

import { Card, CardContent } from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

const Columns = {
    Applied: { title: 'Applied', color: 'bg-blue-500', bg: 'bg-blue-50/50', border: 'border-blue-200' },
    Interview: { title: 'Interview', color: 'bg-amber-500', bg: 'bg-amber-50/50', border: 'border-amber-200' },
    Offer: { title: 'Offer Set', color: 'bg-purple-500', bg: 'bg-purple-50/50', border: 'border-purple-200' },
    Hired: { title: 'Hired', color: 'bg-emerald-500', bg: 'bg-emerald-50/50', border: 'border-emerald-200' },
};

const Recruitment = () => {
    const navigate = useNavigate();
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [draggedCandidate, setDraggedCandidate] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        full_name: '',
        role: '',
        status: 'Applied',
        rating: 3,
        email: ''
    });

    useEffect(() => {
        fetchCandidates();
    }, []);

    const fetchCandidates = async () => {
        try {
            setLoading(true);
            const response = await api.get('/recruitment/candidates');
            if (response.data) {
                setCandidates(response.data);
            }
        } catch (err) {
            console.error("Error fetching candidates:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleDragStart = (e, candidate) => {
        setDraggedCandidate(candidate);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = async (e, status) => {
        e.preventDefault();
        if (!draggedCandidate || draggedCandidate.status === status) return;

        // Optimistic UI Update
        const updatedCandidates = candidates.map(c =>
            c.id === draggedCandidate.id ? { ...c, status } : c
        );
        setCandidates(updatedCandidates);

        try {
            await api.put(`/recruitment/candidates/${draggedCandidate.id}`, { status });
        } catch (err) {
            console.error("Failed to update status", err);
            // Revert on error
            fetchCandidates();
        } finally {
            setDraggedCandidate(null);
        }
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation(); // Prevent drag/click conflicts
        if (window.confirm("Delete this candidate?")) {
            try {
                await api.delete(`/recruitment/candidates/${id}`);
                setCandidates(prev => prev.filter(c => c.id !== id));
            } catch (err) {
                console.error("Error deleting candidate", err);
                const errorMsg = err.response?.data?.detail
                    ? (typeof err.response.data.detail === 'object' ? JSON.stringify(err.response.data.detail) : err.response.data.detail)
                    : err.message || "Failed to delete candidate";
                alert("Failed to delete: " + errorMsg);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Need to mock email if missing as it's required by backend schema? 
            // The formData has email, so we are good.
            const payload = {
                ...formData,
                // Ensure email is present or generate a dummy one if user empty (though form has input now)
                email: formData.email || `candidate_${Date.now()}@example.com`
            };

            const response = await api.post('/recruitment/candidates', payload);

            if (response.data) {
                setCandidates(prev => [response.data, ...prev]);
                setShowForm(false);
                setFormData({
                    full_name: '',
                    role: '',
                    status: 'Applied',
                    rating: 3,
                    email: ''
                });
            }
        } catch (err) {
            console.error("Error adding candidate", err);
            const errorMsg = err.response?.data?.detail
                ? (typeof err.response.data.detail === 'object' ? JSON.stringify(err.response.data.detail) : err.response.data.detail)
                : err.message || "Failed to add candidate";
            alert("Failed to add candidate: " + errorMsg);
        }
    };

    return (
        <div className="h-[calc(100vh-140px)] flex flex-col space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-4 md:px-0">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Recruitment Pipeline</h1>
                    <p className="text-slate-500 mt-1">Manage candidates and interview processes.</p>
                </div>
                <div className="flex items-center gap-3">
                    <Button variant="gradient" icon={UserPlus} onClick={() => setShowForm(true)}>Add Candidate</Button>
                </div>
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                        animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                        className="overflow-hidden px-1"
                    >
                        <div className="glass-card p-6 rounded-2xl relative border border-indigo-100 shadow-xl shadow-indigo-500/10">
                            <button
                                onClick={() => setShowForm(false)}
                                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X size={20} />
                            </button>
                            <h2 className="text-lg font-bold mb-6 text-slate-800">Add New Candidate</h2>
                            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        value={formData.full_name}
                                        onChange={e => setFormData({ ...formData, full_name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Email</label>
                                    <input
                                        type="email"
                                        required
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        value={formData.email}
                                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Role Applied For</label>
                                    <input
                                        type="text"
                                        required
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Initial Status</label>
                                    <select
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        value={formData.status}
                                        onChange={e => setFormData({ ...formData, status: e.target.value })}
                                    >
                                        {Object.keys(Columns).map(status => (
                                            <option key={status} value={status}>{Columns[status].title}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 ml-1">Rating (1-5)</label>
                                    <input
                                        type="number"
                                        min="1"
                                        max="5"
                                        className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                        value={formData.rating}
                                        onChange={e => setFormData({ ...formData, rating: parseInt(e.target.value) })}
                                    />
                                </div>
                                <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-2">
                                    <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                                    <Button type="submit" variant="gradient">Add Candidate</Button>
                                </div>
                            </form>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {loading ? (
                <div className="flex h-64 items-center justify-center">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                </div>
            ) : (
                <div className="flex-1 overflow-x-auto pb-6 -mx-4 px-4 md:mx-0 md:px-0">
                    <div className="flex gap-6 min-w-[1200px] h-full">
                        {Object.entries(Columns).map(([key, col]) => (
                            <div
                                key={key}
                                className={`flex-1 flex flex-col ${col.bg} rounded-3xl border ${col.border} p-4 glass-card min-w-[280px] transition-colors ${draggedCandidate ? 'hover:bg-slate-50' : ''}`}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, key)}
                            >
                                <div className="flex items-center justify-between mb-4 px-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2.5 h-2.5 rounded-full ${col.color}`}></span>
                                        <h3 className="font-bold text-slate-700">{col.title}</h3>
                                    </div>
                                    <span className="bg-white/60 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-bold text-slate-600 border border-slate-200/50">
                                        {candidates.filter(c => c.status === key).length}
                                    </span>
                                </div>

                                <div className="flex-1 space-y-3 overflow-y-auto pr-2 custom-scrollbar">
                                    <AnimatePresence>
                                        {candidates.filter(c => c.status === key).map((candidate, index) => (
                                            <motion.div
                                                key={candidate.id}
                                                layoutId={candidate.id}
                                                initial={{ opacity: 0, scale: 0.9 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.9 }}
                                                transition={{ duration: 0.2 }}
                                                draggable
                                                onDragStart={(e) => handleDragStart(e, candidate)}
                                                className="cursor-move"
                                            >
                                                <Card
                                                    onClick={() => navigate(`/recruitment/${candidate.id}`)}
                                                    className="hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group border-slate-200/60 bg-white/80 backdrop-blur-sm relative overflow-hidden cursor-pointer"
                                                >
                                                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-slate-200 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                                                    <CardContent className="p-4">
                                                        <div className="flex justify-between items-start mb-2">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-xs font-bold text-indigo-600 border border-indigo-200">
                                                                    {(candidate.full_name || candidate.name || 'U').charAt(0)}
                                                                </div>
                                                                <h4 className="font-semibold text-slate-800 text-sm line-clamp-1">{candidate.full_name || candidate.name}</h4>
                                                            </div>
                                                            <button
                                                                onClick={(e) => handleDelete(candidate.id, e)}
                                                                className="text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all p-1 hover:bg-rose-50 rounded"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                        <p className="text-xs text-slate-500 mb-3 flex items-center pl-11">
                                                            <Briefcase size={12} className="mr-1.5" />
                                                            {candidate.role}
                                                        </p>
                                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50 pl-1">
                                                            <p className="text-[10px] text-slate-400 font-medium">
                                                                {new Date(candidate.created_at || Date.now()).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                                            </p>
                                                            <div className="flex space-x-0.5">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <div key={i} className={`w-1.5 h-1.5 rounded-full ${i < (candidate.rating || 0) ? 'bg-amber-400' : 'bg-slate-200'}`} />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>

                                    {/* Empty Drag Target */}
                                    {candidates.filter(c => c.status === key).length === 0 && (
                                        <div className={`h-24 border-2 border-dashed border-slate-300/30 rounded-xl flex items-center justify-center transition-colors ${draggedCandidate ? 'bg-indigo-50/30 border-indigo-300/50' : 'bg-slate-50/30'}`}>
                                            <p className="text-xs text-slate-400 font-medium pointer-events-none">Drop here</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Recruitment;
