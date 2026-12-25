import { useState, useEffect } from 'react';
import { Download, FileText, DollarSign, CreditCard, TrendingUp, Wallet, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import api from '../api/axios';

const Payroll = () => {
    const [payslips, setPayslips] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ net: 0, deductions: 0, bonuses: 0 });

    const fetchPayroll = async () => {
        setLoading(true);
        try {
            // Using a demo endpoint or falling back
            const res = await api.get('/payroll/?employee_id=1');

            if (res.data) {
                setPayslips(res.data);
                const net = res.data.reduce((acc, p) => acc + (p.net_pay || 0), 0);
                setStats({ net, deductions: 500, bonuses: 200 });
            }
        } catch (err) {
            console.error("Failed to fetch payroll", err);
            // Fallback demo data
            setPayslips([
                { id: 101, month: 'October 2025', net_pay: 4200, status: 'Pd' },
                { id: 102, month: 'September 2025', net_pay: 4200, status: 'Pd' },
                { id: 103, month: 'August 2025', net_pay: 4100, status: 'Pd' },
            ]);
            setStats({ net: 12500, deductions: 1500, bonuses: 450 });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayroll();
    }, []);

    const handleDownload = (id) => {
        alert(`Downloading payslip #${id}...`);
        // api.post(`/payroll/generate-report?employee_id=1`);
    }

    const handleSubmitProofs = () => {
        alert("Investment proofs portal opened.");
        // api.post(`/payroll/submit-proofs?employee_id=1`);
    }

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Payroll & Finance</h1>
                    <p className="text-slate-500 mt-1">Manage your salary, tax declarations, and payslips.</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="bg-white/50 backdrop-blur-sm">
                        <FileText size={16} className="mr-2" /> Tax Documents
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Stats Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="md:col-span-2 relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900 via-slate-900 to-black text-white shadow-2xl p-8"
                >
                    <div className="absolute top-0 right-0 p-32 bg-indigo-500/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 p-24 bg-blue-500/10 rounded-full blur-3xl -ml-12 -mb-12 pointer-events-none"></div>

                    <div className="relative z-10 flex flex-col justify-between h-full">
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <p className="text-indigo-200 font-medium mb-1 flex items-center gap-2">
                                    <Wallet size={16} /> Total Net Pay (YTD)
                                </p>
                                <h2 className="text-5xl font-bold tracking-tight text-white">${stats.net.toLocaleString()}</h2>
                            </div>
                            <span className="bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-medium text-emerald-300 border border-white/10 flex items-center">
                                <TrendingUp size={12} className="mr-1" /> +12% vs last year
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                                <p className="text-xs text-indigo-300 uppercase tracking-wider mb-1">Total Deductions</p>
                                <p className="text-2xl font-semibold">${stats.deductions.toLocaleString()}</p>
                            </div>
                            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                                <p className="text-xs text-indigo-300 uppercase tracking-wider mb-1">Bonuses Earned</p>
                                <p className="text-2xl font-semibold text-emerald-300">${stats.bonuses.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Actions Card */}
                <div className="glass-card p-6 rounded-3xl flex flex-col justify-between border border-slate-200/60 shadow-xl shadow-slate-200/20">
                    <div>
                        <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                            <CreditCard size={20} className="text-indigo-500" />
                            Quick Actions
                        </h3>
                        <div className="space-y-3">
                            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between group cursor-pointer hover:bg-white hover:shadow-md transition-all">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-indigo-100/50 rounded-lg text-indigo-600">
                                        <FileText size={18} />
                                    </div>
                                    <div className="text-left">
                                        <p className="text-sm font-semibold text-slate-700">Form 16</p>
                                        <p className="text-xs text-slate-400">FY 2025-26</p>
                                    </div>
                                </div>
                                <ArrowUpRight size={16} className="text-slate-400 group-hover:text-indigo-500" />
                            </div>
                            <Button variant="outline" className="w-full justify-start text-slate-600" onClick={handleSubmitProofs}>
                                <Download size={16} className="mr-2" /> Tax Slip
                            </Button>
                        </div>
                    </div>
                    <Button variant="gradient" className="w-full mt-6 shadow-indigo-500/20" onClick={handleSubmitProofs}>
                        Submit Investment Proofs
                    </Button>
                </div>
            </div>

            {/* Payslip History */}
            <div className="glass-card rounded-3xl overflow-hidden border border-slate-200/60 shadow-lg shadow-slate-200/20 flex flex-col">
                <div className="px-8 py-6 border-b border-slate-100 flex items-center gap-3 bg-slate-50/30">
                    <FileText size={20} className="text-indigo-500" />
                    <h3 className="font-bold text-slate-800">Payslip History</h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/50">
                            <tr>
                                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Month</th>
                                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Pay</th>
                                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-8 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white/40 divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan="4" className="px-8 py-8 text-center text-slate-500">Loading payroll data...</td></tr>
                            ) : payslips.length === 0 ? (
                                <tr><td colSpan="4" className="px-8 py-8 text-center text-slate-500">No payslips found</td></tr>
                            ) : (payslips.map((slip, i) => (
                                <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="px-8 py-5 whitespace-nowrap text-sm font-medium text-slate-700">{slip.month}</td>
                                    <td className="px-8 py-5 whitespace-nowrap text-sm font-mono text-slate-600">${Number(slip.net_pay).toLocaleString()}</td>
                                    <td className="px-8 py-5 whitespace-nowrap">
                                        <Badge variant="success">Paid</Badge>
                                    </td>
                                    <td className="px-8 py-5 whitespace-nowrap text-right">
                                        <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50" onClick={() => handleDownload(slip.id)}>
                                            <Download size={16} className="mr-2" /> Download
                                        </Button>
                                    </td>
                                </tr>
                            )))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Payroll;
