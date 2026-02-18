import { useState, useEffect } from 'react';
import { Bell, Lock, User, Moon, Save, Shield, Mail, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../api/supabase';

// Custom Toggle Component
const Toggle = ({ checked, onChange, id }) => (
    <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${checked ? 'bg-indigo-600' : 'bg-slate-200'
            }`}
    >
        <span
            aria-hidden="true"
            className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${checked ? 'translate-x-5' : 'translate-x-0'
                }`}
        />
    </button>
);

// Custom Input Component
const InputGroup = ({ label, icon: Icon, ...props }) => (
    <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider ml-1">{label}</label>
        <div className="relative group">
            {Icon && (
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors">
                    <Icon size={18} />
                </div>
            )}
            <input
                className={`w-full ${Icon ? 'pl-11' : 'px-4'} pr-4 py-3 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium text-slate-700 placeholder:text-slate-400 disabled:opacity-70 disabled:cursor-not-allowed`}
                {...props}
            />
        </div>
    </div>
);

const Settings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Form States
    const [profileData, setProfileData] = useState({
        firstName: '',
        lastName: '',
        email: '',
    });

    const [notificationSettings, setNotificationSettings] = useState({
        emailAlerts: true,
        smsAlerts: false,
    });

    const [isSaving, setIsSaving] = useState(false);

    // Populate email from AuthContext when user loads
    useEffect(() => {
        if (user) {
            setProfileData(prev => ({
                ...prev,
                email: user.email || '',
            }));

            // Optionally fetch existing name if available in employees table
            const fetchEmployeeDetails = async () => {
                const { data } = await supabase
                    .from('employees')
                    .select('first_name, last_name')
                    .eq('email', user.email)
                    .single();

                if (data) {
                    setProfileData(prev => ({
                        ...prev,
                        firstName: data.first_name || '',
                        lastName: data.last_name || ''
                    }));
                }
            };
            fetchEmployeeDetails();
        }
    }, [user]);

    const handleSave = async () => {
        if (!user?.email) return;

        setIsSaving(true);
        try {
            const { error } = await supabase
                .from('employees')
                .update({
                    first_name: profileData.firstName,
                    last_name: profileData.lastName
                })
                .eq('email', user.email);

            if (error) throw error;

            alert('Settings saved successfully!');
        } catch (error) {
            console.error("Error saving settings:", error);
            alert("Failed to save settings. Please try again.");
        } finally {
            setIsSaving(false);
        }
    };

    const tabs = [
        { id: 'profile', icon: User, label: 'Profile' },
        { id: 'account', icon: Lock, label: 'Security' },
        { id: 'notifications', icon: Bell, label: 'Notifications' },
        { id: 'appearance', icon: Moon, label: 'Appearance' },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'profile':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-8 max-w-2xl"
                    >
                        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
                            <div className="relative">
                                <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-lg overflow-hidden">
                                    <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="Profile" className="w-full h-full object-cover" />
                                </div>
                                <button className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full shadow-md hover:bg-indigo-700 transition-colors">
                                    <User size={14} />
                                </button>
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Alex Morgan</h3>
                                <p className="text-slate-500">Administrator</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <InputGroup
                                label="First Name"
                                value={profileData.firstName}
                                onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                                placeholder="Alex"
                            />
                            <InputGroup
                                label="Last Name"
                                value={profileData.lastName}
                                onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                                placeholder="Morgan"
                            />
                        </div>

                        <InputGroup
                            label="Email Address"
                            icon={Mail}
                            value={profileData.email}
                            disabled
                            type="email"
                        />
                        <div className="flex items-start gap-2 text-xs text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                            <AlertCircle size={14} className="mt-0.5 shrink-0" />
                            Contact your system administrator to update your email address.
                        </div>

                        <div className="pt-4 flex justify-end">
                            <Button onClick={handleSave} variant="gradient" icon={Save}>
                                Save Changes
                            </Button>
                        </div>
                    </motion.div>
                );
            case 'account':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-8 max-w-2xl"
                    >
                        <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100">
                            <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                                <Shield size={18} className="text-indigo-600" />
                                Password & Security
                            </h3>
                            <p className="text-sm text-slate-600 mb-6">Manage your password to keep your account safe.</p>

                            <div className="space-y-5">
                                <InputGroup label="Current Password" type="password" placeholder="••••••••" icon={Lock} />
                                <InputGroup label="New Password" type="password" placeholder="••••••••" icon={Lock} />
                                <InputGroup label="Confirm Password" type="password" placeholder="••••••••" icon={Lock} />
                            </div>
                        </div>

                        <div className="pt-2 flex justify-end">
                            <Button onClick={handleSave} variant="gradient" icon={Save}>
                                Update Password
                            </Button>
                        </div>
                    </motion.div>
                );
            case 'notifications':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6 max-w-2xl"
                    >
                        {[
                            {
                                id: 'email',
                                title: 'Email Alerts',
                                desc: 'Receive daily summaries and important updates via email.',
                                checked: notificationSettings.emailAlerts,
                                setter: (v) => setNotificationSettings(p => ({ ...p, emailAlerts: v }))
                            },
                            {
                                id: 'sms',
                                title: 'SMS Notifications',
                                desc: 'Get urgent alerts and OTPs on your registered phone number.',
                                checked: notificationSettings.smsAlerts,
                                setter: (v) => setNotificationSettings(p => ({ ...p, smsAlerts: v }))
                            }
                        ].map((item) => (
                            <div key={item.id} className="flex items-center justify-between p-6 bg-white/60 rounded-2xl border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
                                <div className="pr-8">
                                    <h4 className="font-bold text-slate-800">{item.title}</h4>
                                    <p className="text-sm text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                                </div>
                                <Toggle
                                    id={`toggle-${item.id}`}
                                    checked={item.checked}
                                    onChange={() => item.setter(!item.checked)}
                                />
                            </div>
                        ))}
                    </motion.div>
                );
            case 'appearance':
                return (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="space-y-6 max-w-xl"
                    >
                        <div className="p-8 bg-slate-100 rounded-3xl border border-slate-200 text-center">
                            <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Moon size={24} className="text-slate-400" />
                            </div>
                            <h3 className="font-bold text-slate-800 mb-2">Dark Mode</h3>
                            <p className="text-slate-500 mb-6">Dark mode support is currently in development and will be available soon.</p>
                            <Button variant="outline" disabled>Coming Soon</Button>
                        </div>
                    </motion.div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="space-y-8 pb-12">
            <div>
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700 tracking-tight mb-2">Settings</h1>
                <p className="text-slate-500 text-lg">Manage your account preferences and system settings.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 items-start">
                {/* Sidebar Nav */}
                <div className="w-full lg:w-72 shrink-0 glass-card p-3 rounded-2xl sticky top-24">
                    <nav className="space-y-1">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`relative w-full flex items-center gap-3 px-4 py-3.5 text-sm font-medium rounded-xl transition-all outline-none ${activeTab === tab.id ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50/50'
                                    }`}
                            >
                                {activeTab === tab.id && (
                                    <motion.div
                                        layoutId="active-setting-tab"
                                        className="absolute inset-0 bg-indigo-50 rounded-xl"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <span className="relative z-10 flex items-center gap-3">
                                    <tab.icon size={18} className={activeTab === tab.id ? "text-indigo-600" : "text-slate-400"} />
                                    {tab.label}
                                </span>
                                {activeTab === tab.id && (
                                    <motion.div
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        className="relative z-10 ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600"
                                    />
                                )}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Main Content Area */}
                <div className="flex-1 w-full min-w-0">
                    <div className="glass-card p-8 md:p-10 rounded-3xl min-h-[600px] border border-white/60 shadow-xl shadow-slate-200/40 relative overflow-hidden">
                        {/* Decorative background blob */}
                        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>

                        <div className="relative z-10">
                            <h2 className="text-2xl font-bold text-slate-800 mb-8 capitalize flex items-center gap-3">
                                {tabs.find(t => t.id === activeTab)?.icon && (
                                    <div className="p-2 bg-indigo-50 rounded-xl">
                                        {(() => {
                                            const Icon = tabs.find(t => t.id === activeTab)?.icon;
                                            return <Icon size={24} className="text-indigo-600" />;
                                        })()}
                                    </div>
                                )}
                                {activeTab === 'account' ? 'Security' : activeTab} Settings
                            </h2>
                            <AnimatePresence mode="wait">
                                <div key={activeTab}>
                                    {renderContent()}
                                </div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
