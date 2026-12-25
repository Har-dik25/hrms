import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Users, Clock, Calendar, AlertCircle, TrendingUp,
    ArrowUpRight, ArrowDownRight, MoreHorizontal, UserPlus,
    FileText, CheckCircle, Zap, TrendingDown
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../api/axios';
import { Card, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';

// --- Local Components ---

const StatCard = ({ title, value, icon: Icon, trend, trendDown, color, className }) => {
    const colorMap = {
        emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-500/10',
        amber: 'bg-amber-50 text-amber-600 ring-amber-500/10',
        blue: 'bg-blue-50 text-blue-600 ring-blue-500/10',
        indigo: 'bg-indigo-50 text-indigo-600 ring-indigo-500/10',
        rose: 'bg-rose-50 text-rose-600 ring-rose-500/10',
    };

    const bgColor = colorMap[color] || colorMap.indigo;

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className={`glass-card p-6 rounded-3xl relative overflow-hidden group ${className}`}
        >
            <div className={`absolute top-0 right-0 p-8 opacity-5 transform translate-x-1/4 -translate-y-1/4 transition-transform group-hover:scale-110 duration-500 pointer-events-none`}>
                <Icon size={120} />
            </div>

            <div className="relative z-10 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start mb-4">
                    <div className={`p-3 rounded-2xl ${bgColor} ring-1 ring-inset`}>
                        <Icon size={24} />
                    </div>
                    {trend && (
                        <div className={`flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${trendDown ? 'bg-rose-50 text-rose-600 ring-1 ring-rose-500/10' : 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/10'}`}>
                            {trendDown ? <TrendingDown size={14} className="mr-1" /> : <TrendingUp size={14} className="mr-1" />}
                            {trend}
                        </div>
                    )}
                </div>

                <div>
                    <p className="text-slate-500 text-xs font-bold tracking-wider uppercase mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
                </div>
            </div>
        </motion.div>
    );
};

const ActivityItem = ({ icon: Icon, color, title, time, index }) => (
    <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.1 }}
        className="flex gap-4 items-start relative pb-6 last:pb-0"
    >
        <div className="absolute left-[19px] top-8 bottom-0 w-px bg-slate-200 last:hidden" />
        <div className={`relative z-10 w-10 h-10 rounded-full ${color} flex items-center justify-center shrink-0 shadow-sm ring-4 ring-white`}>
            <Icon size={18} className="text-white" />
        </div>
        <div className="pt-1">
            <p className="text-sm font-semibold text-slate-800">{title}</p>
            <p className="text-xs text-slate-500 mt-0.5">{time}</p>
        </div>
    </motion.div>
);

// --- Main Dashboard Component ---

const Dashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        total_employees: 0,
        active_employees: 0,
        present_today: 0,
        on_leave_today: 0
    });
    const [timeRange, setTimeRange] = useState('Week');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await api.get('/dashboard/stats');
                if (response.data) {
                    setStats(response.data);
                }
            } catch (error) {
                console.error("Dashboard fetch error", error);
                // Fallback for demo if API fails
                setStats({
                    total_employees: 142,
                    active_employees: 138,
                    present_today: 112,
                    on_leave_today: 8
                });
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    const attendanceData = [
        { name: 'Mon', present: 120 }, { name: 'Tue', present: 132 },
        { name: 'Wed', present: 101 }, { name: 'Thu', present: 134 },
        { name: 'Fri', present: 90 },
    ];

    if (loading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                <p className="text-slate-500 animate-pulse">Loading Experience...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-8 pb-10">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 animate-fade-in-up">
                <div>
                    <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-slate-700 to-slate-800 tracking-tight mb-2">
                        {greeting}, Alex.
                    </h1>
                    <p className="text-slate-500 text-lg">Here's what's happening in your organization today.</p>
                </div>

                <div className="flex gap-3">
                    <Button variant="outline" icon={FileText} onClick={() => navigate('/reports')}>Reports</Button>
                    <Button variant="gradient" icon={UserPlus} onClick={() => navigate('/employees')}>Add Employee</Button>
                </div>
            </div>

            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fade-in-up animation-delay-200">

                {/* Main Stats - Spans 2 cols */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="md:col-span-2 glass-card p-8 rounded-3xl relative overflow-hidden group border-white/60 shadow-xl shadow-indigo-100/50"
                >
                    <div className="absolute top-0 right-0 p-8 opacity-[0.08] group-hover:opacity-10 transition-opacity duration-500">
                        <Users size={180} className="text-indigo-600 transform rotate-12 translate-x-10 -translate-y-10" />
                    </div>

                    <div className="relative z-10 flex flex-col justify-between h-full">
                        <div className="flex items-center gap-4 mb-4">
                            <div className="p-3.5 bg-indigo-50 rounded-2xl ring-1 ring-indigo-500/10">
                                <Users className="text-indigo-600" size={28} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-700">Total Workforce</h3>
                                <p className="text-slate-500 text-sm">Active employees</p>
                            </div>
                        </div>

                        <div className="flex items-end gap-4 mt-4">
                            <h2 className="text-6xl font-bold text-slate-800 tracking-tighter leading-none">{stats.total_employees}</h2>
                            <div className="flex items-center text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl text-sm font-bold mb-1.5 ring-1 ring-emerald-500/10">
                                <TrendingUp size={16} className="mr-1.5" />
                                +12%
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Secondary Stat */}
                <StatCard
                    title="Present Today"
                    value={stats.present_today}
                    icon={CheckCircle}
                    trend="+5%"
                    color="emerald"
                    className="md:col-span-1"
                />

                {/* Secondary Stat */}
                <StatCard
                    title="On Leave"
                    value={stats.on_leave_today}
                    icon={Calendar}
                    trend="-2%"
                    trendDown
                    color="amber"
                    className="md:col-span-1"
                />

                {/* Chart Section - Spans 3 cols */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="md:col-span-3 glass-card p-8 rounded-3xl min-h-[400px]"
                >
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-slate-800">Attendance Overview</h3>
                            <p className="text-slate-500 text-sm mt-1">Weekly attendance patterns</p>
                        </div>
                        <div className="flex bg-slate-100 p-1 rounded-xl">
                            {['Week', 'Month', 'Year'].map(t => (
                                <button
                                    key={t}
                                    onClick={() => setTimeRange(t)}
                                    className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${timeRange === t ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={attendanceData}>
                                <defs>
                                    <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 500 }} dx={-10} />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)', padding: '12px 16px', backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
                                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="present"
                                    stroke="#6366f1"
                                    strokeWidth={4}
                                    fillOpacity={1}
                                    fill="url(#colorPresent)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Activity Feed - Spans 1 col */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="md:col-span-1 glass-card p-6 rounded-3xl flex flex-col h-full bg-white/70"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-slate-800">Activity</h3>
                        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center hover:bg-slate-100 cursor-pointer transition-colors">
                            <MoreHorizontal size={18} className="text-slate-400" />
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar max-h-[300px] md:max-h-none">
                        <div className="space-y-2">
                            <ActivityItem
                                index={0}
                                icon={UserPlus}
                                color="bg-blue-500"
                                title="New Hire Onboarded"
                                time="2 hours ago"
                            />
                            <ActivityItem
                                index={1}
                                icon={FileText}
                                color="bg-indigo-500"
                                title="Payroll processed"
                                time="4 hours ago"
                            />
                            <ActivityItem
                                index={2}
                                icon={AlertCircle}
                                color="bg-amber-500"
                                title="Leave request pending"
                                time="5 hours ago"
                            />
                            <ActivityItem
                                index={3}
                                icon={CheckCircle}
                                color="bg-emerald-500"
                                title="Team meeting finished"
                                time="Yesterday"
                            />
                        </div>
                    </div>

                    <button className="w-full mt-6 py-2.5 text-sm text-indigo-600 font-semibold hover:bg-indigo-50 rounded-xl transition-colors flex items-center justify-center gap-2 group">
                        View All Activity
                        <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </motion.div>
            </div>

            {/* Quick Actions Dock */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-4"
            >
                <div className="flex items-center gap-3 mb-4 pl-1">
                    <div className="p-1.5 bg-slate-100 rounded-lg">
                        <Zap size={16} className="text-slate-500" />
                    </div>
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest">Quick Actions</h3>
                </div>

                <div className="flex flex-wrap gap-4">
                    {[
                        { label: 'Create Invoice', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', hover: 'hover:bg-blue-100', border: 'hover:border-blue-200', path: '/finance' },
                        { label: 'Add Candidate', icon: UserPlus, color: 'text-purple-600', bg: 'bg-purple-50', hover: 'hover:bg-purple-100', border: 'hover:border-purple-200', path: '/recruitment' },
                        { label: 'Team Meeting', icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50', hover: 'hover:bg-indigo-100', border: 'hover:border-indigo-200' },
                        { label: 'System Check', icon: Zap, color: 'text-amber-600', bg: 'bg-amber-50', hover: 'hover:bg-amber-100', border: 'hover:border-amber-200' },
                        { label: 'Log Issue', icon: AlertCircle, color: 'text-rose-600', bg: 'bg-rose-50', hover: 'hover:bg-rose-100', border: 'hover:border-rose-200' },
                    ].map((action, i) => (
                        <motion.button
                            key={i}
                            whileHover={{ scale: 1.02, y: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => action.path && navigate(action.path)}
                            className={`flex items-center gap-3 px-6 py-4 bg-white/80 backdrop-blur-sm rounded-2xl shadow-sm border border-slate-200/60 transition-all ${action.hover} ${action.border} group`}
                        >
                            <div className={`p-2.5 rounded-xl ${action.bg} transition-transform group-hover:scale-110`}>
                                <action.icon size={20} className={action.color} />
                            </div>
                            <span className="font-semibold text-slate-700 text-sm">{action.label}</span>
                        </motion.button>
                    ))}
                </div>
            </motion.div>
        </div>
    );
};

export default Dashboard;
