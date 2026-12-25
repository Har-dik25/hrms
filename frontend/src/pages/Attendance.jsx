import { useEffect, useState } from 'react';
import { Clock, LogIn, LogOut, CheckCircle, Calendar, AlertCircle, User } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const Attendance = () => {
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState('Not Checked In');

    // Employee Selection State
    const [employees, setEmployees] = useState([]);
    const [selectedEmpId, setSelectedEmpId] = useState('');

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const res = await api.get('/employees/');
                setEmployees(res.data);
                if (res.data.length > 0) {
                    setSelectedEmpId(res.data[0].id || res.data[0].employee_id);
                }
            } catch (error) {
                console.error("Error fetching employees", error);
            }
        };
        fetchEmployees();
    }, []);

    const fetchAttendance = async (id) => {
        if (!id) return;
        setLoading(true);
        try {
            const res = await api.get(`/attendance/${id}`);
            setAttendance(res.data);

            const today = new Date().toISOString().split('T')[0];
            const todayRecord = res.data.find(r => r.attendance_date === today);

            if (todayRecord) {
                if (todayRecord.check_out) setStatus('Checked Out');
                else setStatus('Checked In');
            } else {
                setStatus('Not Checked In');
            }
        } catch (error) {
            console.error("Error fetching attendance", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (selectedEmpId) {
            fetchAttendance(selectedEmpId);
        }
    }, [selectedEmpId]);

    const handleCheckIn = async () => {
        if (!selectedEmpId) return;
        try {
            await api.post('/attendance/check-in', {
                emp_id: selectedEmpId,
                attendance_date: new Date().toISOString().split('T')[0],
                check_in: new Date().toISOString()
            });
            setStatus('Checked In');
            fetchAttendance(selectedEmpId);
        } catch (error) {
            console.error("Check-in error:", error);
            const errorMsg = error.response?.data?.detail
                ? (typeof error.response.data.detail === 'object' ? JSON.stringify(error.response.data.detail) : error.response.data.detail)
                : error.message || "Check-in failed";
            alert("Failed to check in: " + errorMsg);
        }
    };

    const handleCheckOut = async () => {
        if (!selectedEmpId) return;
        try {
            await api.post(`/attendance/check-out?emp_id=${selectedEmpId}`, {
                check_out: new Date().toISOString()
            });
            setStatus('Checked Out');
            fetchAttendance(selectedEmpId);
        } catch (error) {
            console.error("Check-out error:", error);
            const errorMsg = error.response?.data?.detail
                ? (typeof error.response.data.detail === 'object' ? JSON.stringify(error.response.data.detail) : error.response.data.detail)
                : error.message || "Check-out failed";
            alert("Failed to check out: " + errorMsg);
        }
    };

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Attendance</h1>
                    <p className="text-slate-500 mt-1">Manage attendance for your team members.</p>
                </div>

                <div className="flex items-center gap-4">
                    {/* Employee Selector */}
                    <div className="relative">
                        <select
                            value={selectedEmpId}
                            onChange={(e) => setSelectedEmpId(e.target.value)}
                            className="appearance-none bg-white border border-slate-200 text-slate-700 py-2 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 font-medium shadow-sm transition-all cursor-pointer"
                        >
                            {employees.map(emp => (
                                <option key={emp.id || emp.employee_id} value={emp.id || emp.employee_id}>
                                    {emp.first_name} {emp.last_name}
                                </option>
                            ))}
                        </select>
                        <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>

                    <div className="flex items-center gap-2 px-4 py-2 bg-white/50 rounded-xl border border-slate-200/50 backdrop-blur-sm text-sm text-slate-600 font-medium font-mono hidden md:flex">
                        <Clock size={16} className="text-indigo-500" />
                        {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Status Card */}
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="md:col-span-1 glass-card p-8 rounded-3xl border border-white/60 shadow-xl shadow-indigo-500/5 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 p-12 opacity-[0.03] transform translate-x-1/4 -translate-y-1/4">
                        <Clock size={150} />
                    </div>

                    <div className="relative z-10 flex flex-col h-full justify-between">
                        <div>
                            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-2">Current Status</p>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-3 h-3 rounded-full ${status === 'Checked In' ? 'bg-emerald-500 animate-pulse' : status === 'Checked Out' ? 'bg-rose-500' : 'bg-slate-400'}`}></div>
                                <h2 className={`text-2xl font-bold ${status === 'Checked In' ? 'text-emerald-600' : status === 'Checked Out' ? 'text-rose-600' : 'text-slate-700'}`}>
                                    {status}
                                </h2>
                            </div>
                        </div>

                        <div>
                            {status === 'Checked In' ? (
                                <Button onClick={handleCheckOut} variant="destruct" className="w-full justify-center py-4 shadow-rose-500/20" icon={LogOut}>
                                    Check Out
                                </Button>
                            ) : status === 'Checked Out' ? (
                                <Button disabled className="w-full justify-center py-4 opacity-50 cursor-not-allowed bg-slate-100 text-slate-400 border-none shadow-none">
                                    Completed for Today
                                </Button>
                            ) : (
                                <Button onClick={handleCheckIn} variant="gradient" className="w-full justify-center py-4 shadow-indigo-500/30 text-lg" icon={LogIn}>
                                    Check In Now
                                </Button>
                            )}
                            <p className="text-xs text-center text-slate-400 mt-4">
                                Action for: <strong>{employees.find(e => (e.id || e.employee_id) == selectedEmpId)?.first_name}</strong>
                            </p>
                        </div>
                    </div>
                </motion.div>

                {/* History Table */}
                <div className="md:col-span-2 glass-card rounded-3xl overflow-hidden border border-slate-200/60 shadow-lg shadow-slate-200/20 flex flex-col">
                    <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
                        <h3 className="font-bold text-slate-800 flex items-center gap-2">
                            <Calendar size={18} className="text-indigo-500" />
                            Recent Logs
                        </h3>
                    </div>

                    <div className="overflow-x-auto flex-1">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Check In</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Check Out</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Duration</th>
                                    <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white/40 divide-y divide-slate-100">
                                {loading ? (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">Loading records...</td></tr>
                                ) : attendance.length === 0 ? (
                                    <tr><td colSpan="5" className="px-6 py-8 text-center text-slate-500">No attendance records found for this user</td></tr>
                                ) : (
                                    attendance.map((rec) => {
                                        const duration = rec.check_in && rec.check_out
                                            ? ((new Date(rec.check_out) - new Date(rec.check_in)) / 3600000).toFixed(2)
                                            : null;

                                        return (
                                            <tr key={rec.attendance_id} className="hover:bg-slate-50/80 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-700">
                                                    {rec.attendance_date}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono">
                                                    {rec.check_in ? new Date(rec.check_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono">
                                                    {rec.check_out ? new Date(rec.check_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                                    {duration ? (
                                                        <span className="font-semibold text-slate-800">{duration} hrs</span>
                                                    ) : '-'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge variant={rec.check_out ? 'success' : 'warning'}>
                                                        {rec.check_out ? 'Completed' : 'Active'}
                                                    </Badge>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Attendance;
