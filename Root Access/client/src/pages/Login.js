import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { isDark, toggle } = useTheme();

    const [tab, setTab] = useState('login');   // 'login' | 'register'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [city, setCity] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Theme shorthands
    const pageBg = isDark ? 'bg-dark-900' : 'bg-gray-50';
    const heading = isDark ? 'text-white' : 'text-gray-900';
    const sub = isDark ? 'text-white/45' : 'text-gray-500';
    const card = isDark ? 'bg-dark-800/60 border-white/10 backdrop-blur-xl' : 'bg-white border-gray-200 shadow-lg';
    const input = isDark
        ? 'bg-dark-700/50 border-white/10 text-white placeholder-white/20 focus:border-eco-500/50 focus:ring-eco-500/20'
        : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400 focus:border-eco-400 focus:ring-eco-400/20';
    const iconCol = isDark ? 'text-white/30' : 'text-gray-400';
    const divider = isDark ? 'border-white/8' : 'border-gray-100';
    const backCol = isDark ? 'text-white/30 hover:text-white/70' : 'text-gray-400 hover:text-gray-600';
    const bottomTxt = isDark ? 'text-white/30' : 'text-gray-500';
    const tabBase = `flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all`;
    const tabActive = isDark ? 'bg-eco-500 text-white' : 'bg-eco-500 text-white';
    const tabInact = isDark ? 'text-white/40 hover:text-white/70' : 'text-gray-400 hover:text-gray-600';
    const labelCls = `block text-sm font-medium mb-1.5 ${isDark ? 'text-white/65' : 'text-gray-600'}`;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (tab === 'login') {
                const { data } = await api.post('/auth/login', { email, password });
                login(data.user, data.token);
                navigate(data.user.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
            } else {
                if (!name.trim()) { setError('Name is required'); setLoading(false); return; }
                const { data } = await api.post('/auth/register', { name, email, password, city });
                login(data.user, data.token);
                navigate('/dashboard', { replace: true });
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`min-h-screen ${pageBg} flex items-center justify-center px-4 transition-colors duration-300`}
            style={{
                background: isDark
                    ? 'radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.08) 0%, #050f0a 60%)'
                    : 'radial-gradient(ellipse at 50% 0%, rgba(34,197,94,0.12) 0%, #f9fafb 60%)'
            }}>

            {/* Back to landing */}
            <Link to="/" className={`fixed top-6 left-6 flex items-center gap-2 text-sm transition-colors ${backCol}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 12H5m7-7-7 7 7 7" /></svg>
                Back
            </Link>

            {/* Theme toggle */}
            <button onClick={toggle}
                className={`fixed top-6 right-6 w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${isDark ? 'bg-white/5 border-white/15 text-white/60 hover:bg-white/10' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-100'}`}>
                {isDark
                    ? <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
                    : <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
                }
            </button>

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
                className="w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-eco-500/15 border border-eco-500/30 flex items-center justify-center mx-auto mb-4">
                        <svg className="w-7 h-7 text-eco-500" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                            <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" />
                            <path d="M8 12a4 4 0 0 1 8 0" />
                            <path d="M12 8v1m0 6v1" />
                        </svg>
                    </div>
                    <h1 className={`font-display font-black text-3xl mb-1 ${heading}`}>
                        {tab === 'login' ? 'Welcome back' : 'Create account'}
                    </h1>
                    <p className={`text-sm ${sub}`}>
                        {tab === 'login' ? 'Sign in to your EcoVision account' : 'Start classifying waste and earning eco-points'}
                    </p>
                </div>

                {/* Card */}
                <div className={`rounded-2xl border p-8 space-y-5 ${card}`}>

                    {/* Tab switcher */}
                    <div className={`flex gap-1.5 p-1 rounded-xl ${isDark ? 'bg-white/5' : 'bg-gray-100'}`}>
                        {['login', 'register'].map(t => (
                            <button key={t} onClick={() => { setTab(t); setError(''); }}
                                className={`${tabBase} ${tab === t ? tabActive : tabInact}`}>
                                {t === 'login' ? 'Sign In' : 'Register'}
                            </button>
                        ))}
                    </div>

                    {/* Error */}
                    {error && (
                        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                            className="flex items-center gap-2.5 bg-red-500/10 border border-red-400/30 rounded-xl px-4 py-3 text-red-500 text-sm">
                            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                            {error}
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">

                        {/* Name (register only) */}
                        {tab === 'register' && (
                            <div>
                                <label className={labelCls}>Full Name</label>
                                <div className="relative">
                                    <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconCol}`}>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                                    </span>
                                    <input type="text" required autoComplete="name" placeholder="Your Name"
                                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 ${input}`}
                                        value={name} onChange={e => { setName(e.target.value); setError(''); }} />
                                </div>
                            </div>
                        )}

                        {/* City (register only) */}
                        {tab === 'register' && (
                            <div>
                                <label className={labelCls}>City <span className={isDark ? 'text-white/25' : 'text-gray-400'}>(optional)</span></label>
                                <div className="relative">
                                    <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconCol}`}>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                    </span>
                                    <input type="text" placeholder="Mumbai, Delhi…"
                                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 ${input}`}
                                        value={city} onChange={e => setCity(e.target.value)} />
                                </div>
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label className={labelCls}>Email address</label>
                            <div className="relative">
                                <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconCol}`}>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                                </span>
                                <input type="email" required autoComplete="email" placeholder="your@email.com"
                                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 ${input}`}
                                    value={email} onChange={e => { setEmail(e.target.value); setError(''); }} />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className={labelCls}>Password</label>
                            <div className="relative">
                                <span className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${iconCol}`}>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                </span>
                                <input type={showPass ? 'text' : 'password'} required autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
                                    placeholder="••••••••"
                                    className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm outline-none transition-all focus:ring-2 ${input}`}
                                    value={password} onChange={e => { setPassword(e.target.value); setError(''); }} />
                                <button type="button" onClick={() => setShowPass(s => !s)}
                                    className={`absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors ${isDark ? 'text-white/30 hover:text-white/60' : 'text-gray-400 hover:text-gray-600'}`}>
                                    {showPass
                                        ? <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                                        : <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                    }
                                </button>
                            </div>
                            {tab === 'register' && (
                                <p className={`text-xs mt-1.5 ${isDark ? 'text-white/30' : 'text-gray-400'}`}>Minimum 6 characters</p>
                            )}
                        </div>

                        {/* Submit */}
                        <button type="submit" disabled={loading}
                            className="w-full py-3 mt-2 rounded-xl bg-eco-500 hover:bg-eco-400 text-white font-bold text-base flex items-center justify-center gap-2 transition-all hover:scale-[1.01] disabled:opacity-60">
                            {loading
                                ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> {tab === 'login' ? 'Signing in…' : 'Creating account…'}</>
                                : tab === 'login'
                                    ? <><svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4 5-5-5-5m5 5H3" /></svg> Sign In</>
                                    : <><svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><line x1="19" y1="8" x2="19" y2="14" /><line x1="22" y1="11" x2="16" y2="11" /></svg> Create Account</>
                            }
                        </button>
                    </form>

                    <div className={`border-t ${divider}`} />
                </div>

                <p className={`text-center text-sm mt-6 ${bottomTxt}`}>
                    {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
                    <button onClick={() => { setTab(tab === 'login' ? 'register' : 'login'); setError(''); }}
                        className="text-eco-500 hover:text-eco-400 transition-colors font-medium">
                        {tab === 'login' ? 'Register here' : 'Sign in'}
                    </button>
                </p>
            </motion.div>
        </div>
    );
}
