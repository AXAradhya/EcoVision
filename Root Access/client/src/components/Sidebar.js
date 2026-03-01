import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

// SVG icon components — no emojis
const Icons = {
    Dashboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4.5 h-4.5 w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
    Upload: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></svg>,
    Records: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>,
    Analytics: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
    Leaderboard: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M8 21H5a2 2 0 0 1-2-2v-1a4 4 0 0 1 4-4h2" /><path d="M16 21h3a2 2 0 0 0 2-2v-1a4 4 0 0 0-4-4h-2" /><circle cx="12" cy="8" r="4" /><path d="M12 2v2" /><path d="M12 12v2" /></svg>,
    Profile: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>,
    Overview: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>,
    Users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>,
    WasteRecords: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
    AIMonitor: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M12 2a10 10 0 1 0 10 10" /><path d="M12 6v6l4 2" /><circle cx="18" cy="6" r="3" /></svg>,
    Sustain: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M2 22s4-2 10-2 10 2 10 2" /><path d="M12 2C8 6 4 8 4 14c0 4 3.6 6.5 8 6.5S20 18 20 14c0-6-4-8-8-12z" /></svg>,
    Logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
    GreenPoints: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-5 h-5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
};

const userLinks = [
    { to: '/dashboard', icon: Icons.Dashboard, label: 'Dashboard' },
    { to: '/dashboard/upload', icon: Icons.Upload, label: 'Upload Waste' },
    { to: '/dashboard/records', icon: Icons.Records, label: 'My Records' },
    { to: '/dashboard/analytics', icon: Icons.Analytics, label: 'Analytics' },
    { to: '/dashboard/green-points', icon: Icons.GreenPoints, label: 'Green Points' },
    { to: '/dashboard/leaderboard', icon: Icons.Leaderboard, label: 'Leaderboard' },
    { to: '/dashboard/profile', icon: Icons.Profile, label: 'Profile' },
];

const adminLinks = [
    { to: '/admin', icon: Icons.Overview, label: 'Overview' },
    { to: '/admin/users', icon: Icons.Users, label: 'Users' },
    { to: '/admin/waste-records', icon: Icons.WasteRecords, label: 'Waste Records' },
    { to: '/admin/ai-monitor', icon: Icons.AIMonitor, label: 'AI Monitor' },
    { to: '/admin/sustainability', icon: Icons.Sustain, label: 'Sustainability' },
];

export default function Sidebar({ role, open, onToggle }) {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const links = role === 'admin' ? adminLinks : userLinks;

    const handleLogout = () => {
        localStorage.removeItem('eco_token');
        if (typeof logout === 'function') logout();
        navigate('/');
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.aside
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 240, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeInOut' }}
                    className="flex-shrink-0 h-full overflow-hidden bg-dark-800/80 backdrop-blur-xl border-r border-white/10 flex flex-col z-20"
                >
                    {/* Logo */}
                    <div className="px-5 py-6 border-b border-white/10">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-eco-500 to-eco-700 flex items-center justify-center shadow-lg shadow-eco-900/50">
                                <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5">
                                    <path d="M7 19C5.3 19 4 17.7 4 16c0-1.3.8-2.4 2-2.8V13c0-3.3 2.7-6 6-6 2.2 0 4.1 1.2 5.2 3H18c1.7 0 3 1.3 3 3s-1.3 3-3 3h-1" />
                                    <polyline points="9 17 12 20 15 17" />
                                    <line x1="12" y1="20" x2="12" y2="12" />
                                </svg>
                            </div>
                            <div>
                                <p className="font-display font-bold text-white text-sm leading-tight">EcoVision</p>
                                <p className="text-eco-400 text-xs font-medium">{role === 'admin' ? 'Admin Panel' : 'Dashboard'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Nav Links */}
                    <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                        {links.map(({ to, icon, label }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === '/dashboard' || to === '/admin'}
                                className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
                            >
                                <span className="flex-shrink-0">{icon}</span>
                                <span className="text-sm font-medium whitespace-nowrap">{label}</span>
                            </NavLink>
                        ))}
                    </nav>

                    {/* Logout */}
                    <div className="px-3 py-4 border-t border-white/10">
                        <button
                            onClick={handleLogout}
                            className="sidebar-item w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"
                        >
                            <span className="flex-shrink-0">{Icons.Logout}</span>
                            <span className="text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
}
