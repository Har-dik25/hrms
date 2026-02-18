import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, Activity, Users, FileText, CheckCircle2, DollarSign, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../api/supabase';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    // Live Activity Simulation
    const [activities, setActivities] = useState([
        { id: 1, icon: Users, text: "New candidate application received", time: "Just now", color: "text-blue-400", bg: "bg-blue-500/10" },
        { id: 2, icon: DollarSign, text: "Payroll for March processed", time: "2 mins ago", color: "text-emerald-400", bg: "bg-emerald-500/10" },
        { id: 3, icon: FileText, text: "Quarterly performance report ready", time: "15 mins ago", color: "text-purple-400", bg: "bg-purple-500/10" },
    ]);

    useEffect(() => {
        const interval = setInterval(() => {
            setActivities(prev => {
                const newActivity = {
                    id: Date.now(),
                    icon: [Activity, Bell, CheckCircle2][Math.floor(Math.random() * 3)],
                    text: ["System optimal", "New team member joined", "Meeting scheduled"][Math.floor(Math.random() * 3)],
                    time: "Just now",
                    color: "text-indigo-400",
                    bg: "bg-indigo-500/10"
                };
                return [newActivity, ...prev.slice(0, 2)];
            });
        }, 4000);
        return () => clearInterval(interval);
    }, []);

    const handleAuth = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (isLogin) {
                const { error } = await supabase.auth.signInWithPassword({ email, password });
                if (error) throw error;
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    localStorage.setItem('user', JSON.stringify(user));
                    navigate('/dashboard');
                }
            } else {
                const { error } = await supabase.auth.signUp({ email, password });
                if (error) throw error;
                alert("Sign up successful! Please check your email.");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#050B14] font-sans selection:bg-indigo-500/30 overflow-hidden relative">

            {/* Ambient Background Animation */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-10%] left-[-10%] w-[800px] h-[800px] bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[120px] animate-pulse-slow"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] bg-violet-600/10 rounded-full mix-blend-screen filter blur-[120px] animate-pulse-slow delay-2000"></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100"></div>
            </div>

            {/* Main Floating Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative z-10 w-full max-w-5xl bg-white/5 backdrop-blur-xl rounded-[2.5rem] border border-white/10 shadow-2xl flex overflow-hidden lg:flex-row flex-col m-4 min-h-[600px]"
            >
                {/* Left Panel - The Hub */}
                <div className="w-full lg:w-5/12 bg-black/40 backdrop-blur-lg border-r border-white/5 p-10 flex flex-col justify-between relative overflow-hidden text-white">
                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-10">
                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                <span className="font-bold text-lg font-outfit text-white">N</span>
                            </div>
                            <span className="text-xl font-bold tracking-tight font-outfit">NexusHR</span>
                        </div>

                        <h2 className="text-3xl font-bold font-outfit mb-2 leading-tight">
                            Manage your workforce <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">
                                efficiently.
                            </span>
                        </h2>
                        <p className="text-slate-400 text-sm mt-4 leading-relaxed">
                            Experience the next generation of HR management. Real-time updates, automated workflows, and comprehensive analytics.
                        </p>
                    </div>

                    {/* Activity Feed */}
                    <div className="relative z-10 space-y-4">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Live System Activity</h3>
                        <div className="space-y-3">
                            <AnimatePresence mode='popLayout'>
                                {activities.map((item) => (
                                    <motion.div
                                        key={item.id}
                                        layout
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, y: 20, scale: 0.9 }}
                                        transition={{ duration: 0.3 }}
                                        className="flex items-center gap-4 p-3 rounded-xl bg-white/5 border border-white/5"
                                    >
                                        <div className={`w-8 h-8 rounded-lg ${item.bg} flex items-center justify-center ${item.color} shrink-0`}>
                                            <item.icon size={14} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-slate-200 truncate">{item.text}</p>
                                            <p className="text-xs text-slate-500">{item.time}</p>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </div>

                    {/* Decorative Grid */}
                    <div className="absolute inset-0 bg-grid-white/[0.02] -z-0"></div>
                </div>

                {/* Right Panel - The Form */}
                <div className="w-full lg:w-7/12 bg-white flex items-center justify-center p-8 lg:p-12 relative">
                    <div className="w-full max-w-md space-y-8">
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900 font-outfit mb-2">
                                {isLogin ? 'Welcome Back' : 'Get Started'}
                            </h1>
                            <p className="text-slate-500">
                                {isLogin ? 'Please enter your credentials to login.' : 'Create your account to join the platform.'}
                            </p>
                        </div>

                        <form onSubmit={handleAuth} className="space-y-5">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-slate-700 ml-1 uppercase">Email Address</label>
                                    <div className="relative group">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                                            placeholder="name@company.com"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center ml-1">
                                        <label className="text-xs font-bold text-slate-700 uppercase">Password</label>
                                        {isLogin && <a href="#" className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold">Forgot?</a>}
                                    </div>
                                    <div className="relative group">
                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={18} />
                                        <input
                                            type={showPassword ? "text" : "password"}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full pl-11 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder:text-slate-400"
                                            placeholder="••••••••"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <AnimatePresence>
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        animate={{ opacity: 1, height: 'auto', marginBottom: 16 }}
                                        exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                                        className="bg-rose-50 border border-rose-100 text-rose-600 text-xs font-medium p-3 rounded-lg"
                                    >
                                        {error}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold py-3.5 rounded-xl transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 active:scale-[0.98]"
                            >
                                {loading ? (
                                    <Loader2 className="animate-spin" size={20} />
                                ) : (
                                    <>
                                        {isLogin ? 'Sign In' : 'Create Account'}
                                        <ArrowRight size={18} className="opacity-80" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="text-center">
                            <p className="text-sm text-slate-500">
                                {isLogin ? "Don't have an account? " : "Already have an account? "}
                                <button
                                    onClick={() => setIsLogin(!isLogin)}
                                    className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors"
                                >
                                    {isLogin ? 'Sign up' : 'Log in'}
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Login;
