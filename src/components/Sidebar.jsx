import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    LayoutDashboard, Users, CalendarCheck, FileText,
    LogOut, Settings, Briefcase, DollarSign, ChevronLeft, ChevronRight,
    PieChart, CreditCard, GraduationCap, Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../utils/cn';

const SidebarItem = ({ icon: Icon, label, to, collapsed }) => {
    const location = useLocation();
    const isActive = location.pathname === to;

    return (
        <Link
            to={to}
            className={cn(
                "relative flex items-center px-4 py-3.5 my-1 mx-2 rounded-xl transition-all duration-300 group z-10",
                isActive ? "text-white bg-white/10" : "text-slate-400 hover:text-slate-100 hover:bg-white/5"
            )}
        >
            {isActive && (
                <motion.div
                    layoutId="active-nav-indicator"
                    className="absolute left-0 w-1 h-8 bg-indigo-500 rounded-r-full shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
            )}

            <div className={`relative z-10 flex items-center w-full ${collapsed ? 'justify-center' : ''}`}>
                <Icon size={22} className={cn("transition-all duration-300",
                    isActive ? "text-indigo-400 drop-shadow-md" : "text-slate-400 group-hover:text-slate-200"
                )} />

                <AnimatePresence mode='wait'>
                    {!collapsed && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className={cn("ml-3 font-medium text-[15px] tracking-wide", isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200")}
                        >
                            {label}
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            {collapsed && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl shadow-indigo-900/20 translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                    {label}
                    <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-indigo-600 rotate-45"></div>
                </div>
            )}
        </Link>
    );
};

const Sidebar = ({ collapsed, setCollapsed }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/login');
    };

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/dashboard' },
        { icon: Users, label: 'Employees', to: '/employees' },
        { icon: CalendarCheck, label: 'Attendance', to: '/attendance' },
        { icon: FileText, label: 'Leave', to: '/leave' },
        { icon: DollarSign, label: 'Payroll', to: '/payroll' },
        { icon: CreditCard, label: 'Finance', to: '/finance' },
        { icon: PieChart, label: 'Performance', to: '/performance' },
        { icon: Briefcase, label: 'Recruitment', to: '/recruitment' },
        { icon: GraduationCap, label: 'Training', to: '/training' },
        { icon: Gift, label: 'Assets', to: '/assets' },
    ];

    return (
        <motion.aside
            animate={{ width: collapsed ? 84 : 280 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="h-screen flex flex-col border-r border-slate-800 bg-[#0B1120] relative z-20 shrink-0 select-none pb-4"
        >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent pointer-events-none" />

            {/* Header */}
            <div className="h-24 flex items-center justify-between px-6 relative z-10">
                <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20 ring-1 ring-white/10 group cursor-pointer hover:scale-105 transition-transform">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white">
                            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="flex flex-col justify-center"
                            >
                                <span className="font-bold text-xl text-white tracking-tight font-display">Nexus<span className="text-indigo-400">HR</span></span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center hover:bg-indigo-600 transition-all z-50 ring-4 ring-slate-50 shadow-lg"
                >
                    {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 scrollbar-hide py-2">
                <nav className="space-y-1 relative">
                    {menuItems.map((item) => (
                        <SidebarItem
                            key={item.to}
                            icon={item.icon}
                            label={item.label}
                            to={item.to}
                            collapsed={collapsed}
                        />
                    ))}

                    <div className="my-6 border-t border-slate-800/60 mx-4" />

                    <SidebarItem
                        icon={Settings}
                        label="Settings"
                        to="/settings"
                        collapsed={collapsed}
                    />
                </nav>
            </div>

            {/* Footer */}
            <div className="p-4 mx-2 mt-2">
                <button
                    onClick={handleLogout}
                    className={cn(
                        "flex items-center w-full px-3 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200 group border border-transparent hover:border-white/5",
                        collapsed ? "justify-center" : ""
                    )}
                >
                    <LogOut size={20} className={cn("transition-transform group-hover:-translate-x-1", collapsed ? "" : "mr-3 text-rose-500")} />
                    {!collapsed && <span className="font-medium text-[15px]">Sign Out</span>}
                </button>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
