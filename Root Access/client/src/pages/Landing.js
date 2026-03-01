import React, { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const STATS = [
    { value: '98.4%', label: 'AI Accuracy' },
    { value: '2.4M+', label: 'Items Classified' },
    { value: '45T', label: 'CO₂ Reduced' },
    { value: '180k+', label: 'Active Users' },
];

const FEATURES = [
    {
        icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M2.25 15.75l5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909" /><path d="M3.75 20.25h16.5M21 7.5a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0z" /></svg>),
        title: 'AI Vision Analysis',
        desc: 'Snap a photo of any waste item. Our vision model identifies the exact product and waste type in under 3 seconds.',
        accent: 'text-eco-500',
    },
    {
        icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M3.75 3v11.25A2.25 2.25 0 0 0 6 16.5h12M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0 1 18 16.5h-12m0 0v4.5m0-4.5h12m-12 4.5h12" /></svg>),
        title: 'Carbon Footprint Tracker',
        desc: 'Every scan calculates the CO₂ saved and fuel litres — giving you real impact metrics in real time.',
        accent: 'text-blue-500',
    },
    {
        icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.25 9.71 2 12 2c2.291 0 4.545.25 6.75.721v1.515m0 0a48.667 48.667 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0c-1.515 1.238-2.48 3.12-2.48 5.228v.3" /></svg>),
        title: 'Gamified Leaderboard',
        desc: 'Earn eco-points, unlock badges, and climb the city-wide leaderboard. Sustainability has never been this competitive.',
        accent: 'text-amber-500',
    },
    {
        icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6z" /><path d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5z" /></svg>),
        title: 'Smart Analytics',
        desc: 'Visualise your waste patterns, monthly trends, and disposal habits with beautiful charts and actionable insights.',
        accent: 'text-purple-500',
    },
];

const TYPES = [
    { label: 'Biodegradable', icon: '🌿', dark: 'bg-eco-500/20 text-eco-400 border-eco-500/30', light: 'bg-eco-100 text-eco-700 border-eco-300' },
    { label: 'Recyclable', icon: '♻️', dark: 'bg-blue-500/20 text-blue-400 border-blue-500/30', light: 'bg-blue-100 text-blue-700 border-blue-300' },
    { label: 'Hazardous', icon: '⚠️', dark: 'bg-red-500/20 text-red-400 border-red-500/30', light: 'bg-red-100 text-red-700 border-red-300' },
];

function Particle({ x, y, size, delay, duration, isDark }) {
    return (
        <motion.div
            className={`absolute rounded-full blur-sm ${isDark ? 'bg-eco-500/20' : 'bg-eco-400/30'}`}
            style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
            animate={{ y: [-20, 20, -20], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
        />
    );
}

export default function Landing() {
    const navigate = useNavigate();
    const { isDark, toggle } = useTheme();
    const heroRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: heroRef });
    const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);

    const handleEnter = () => navigate('/login');

    // Theme token shorthands
    const bg = isDark ? 'bg-dark-900' : 'bg-gray-50';
    const navBg = isDark ? 'rgba(5,25,15,0.85)' : 'rgba(255,255,255,0.90)';
    const navBdr = isDark ? 'rgba(34,197,94,0.12)' : 'rgba(34,197,94,0.25)';
    const heading = isDark ? 'text-white' : 'text-gray-900';
    const sub = isDark ? 'text-white/60' : 'text-gray-600';
    const card = isDark ? 'bg-white/5 border-white/10' : 'bg-white border-gray-200 shadow-sm';

    return (
        <div className={`min-h-screen ${bg} overflow-x-hidden transition-colors duration-300`}>

            {/* ── Navbar ────────────────────────────────────────────── */}
            <nav className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 py-4"
                style={{ background: navBg, backdropFilter: 'blur(12px)', borderBottom: `1px solid ${navBdr}` }}>
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-eco-500/20 border border-eco-500/40 flex items-center justify-center">
                        <svg className="w-4 h-4 text-eco-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" /><path d="M8 12a4 4 0 0 1 8 0" /><path d="M12 8v1m0 6v1" /></svg>
                    </div>
                    <span className={`font-display font-bold text-lg tracking-tight ${heading}`}>
                        EcoVision<span className="text-eco-500"> AI</span>
                    </span>
                </div>

                <div className={`hidden md:flex items-center gap-8 text-sm ${isDark ? 'text-white/60' : 'text-gray-500'}`}>
                    <a href="#features" className="hover:text-eco-500 transition-colors">Features</a>
                    <a href="#how-it-works" className="hover:text-eco-500 transition-colors">How It Works</a>
                    <a href="#impact" className="hover:text-eco-500 transition-colors">Impact</a>
                </div>

                <div className="flex items-center gap-3">
                    {/* Theme toggle */}
                    <button onClick={toggle}
                        className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all border ${isDark ? 'bg-white/5 border-white/15 text-white/60 hover:bg-white/10' : 'bg-gray-100 border-gray-200 text-gray-500 hover:bg-gray-200'}`}>
                        {isDark
                            ? <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" /><line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" /><line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" /><line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" /></svg>
                            : <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
                        }
                    </button>
                    <button onClick={handleEnter}
                        className="flex items-center gap-2 px-5 py-2 rounded-xl bg-eco-500/15 border border-eco-500/40 text-eco-500 text-sm font-semibold hover:bg-eco-500/25 hover:border-eco-500/60 transition-all">
                        Login
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4 5-5-5-5m5 5H3" /></svg>
                    </button>
                </div>
            </nav>

            {/* ── Hero ──────────────────────────────────────────────── */}
            <section ref={heroRef} className="relative h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden">
                <div className={`absolute inset-0 pointer-events-none ${isDark ? 'bg-gradient-to-b from-eco-950/60 via-dark-900 to-dark-900' : 'bg-gradient-to-b from-eco-50 via-gray-50 to-gray-50'}`} />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-eco-400/10 blur-3xl pointer-events-none" />

                {[
                    { x: 10, y: 20, size: 12, delay: 0, duration: 4 },
                    { x: 85, y: 15, size: 8, delay: 1.5, duration: 5 },
                    { x: 75, y: 65, size: 16, delay: 0.8, duration: 6 },
                    { x: 20, y: 70, size: 10, delay: 2, duration: 4.5 },
                    { x: 50, y: 85, size: 14, delay: 0.3, duration: 5.5 },
                ].map((p, i) => <Particle key={i} {...p} isDark={isDark} />)}

                <motion.div style={{ y }} className="relative z-10 max-w-4xl mx-auto -mt-52">
                    {/* Badge */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                        className={`inline-flex items-center gap-2 px-4 py-1 rounded-full border text-xs font-semibold mb-4 uppercase tracking-widest ${isDark ? 'border-eco-500/30 bg-eco-500/10 text-eco-400' : 'border-eco-400/40 bg-eco-100 text-eco-600'}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-eco-500 animate-pulse" />
                        AI-Powered Waste Management
                    </motion.div>

                    {/* Headline */}
                    <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                        className={`font-display font-black text-6xl md:text-8xl leading-tight mb-5 ${heading}`}>
                        Scan. Classify.{' '}
                        <span className="bg-gradient-to-r from-eco-500 to-emerald-400 bg-clip-text text-transparent">
                            Save the Planet.
                        </span>
                    </motion.h1>

                    {/* Subtext */}
                    <motion.p initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                        className={`text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-5 ${sub}`}>
                        EcoVision uses advanced AI vision to instantly identify waste and classify it —
                        tracking your real environmental impact in real time.
                    </motion.p>

                    {/* Type pills */}
                    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                        className="flex items-center justify-center gap-3 flex-wrap mb-6">
                        {TYPES.map(t => (
                            <span key={t.label} className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-sm font-medium ${isDark ? t.dark : t.light}`}>
                                {t.icon} {t.label}
                            </span>
                        ))}
                    </motion.div>

                    {/* CTAs */}
                    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                        className="flex items-center justify-center gap-3 flex-wrap">
                        <button onClick={handleEnter}
                            className="flex items-center gap-2 px-7 py-3 rounded-xl bg-eco-500 hover:bg-eco-400 text-white font-bold text-sm transition-all hover:scale-105 hover:shadow-lg hover:shadow-eco-500/30">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4 5-5-5-5m5 5H3" /></svg>
                            Login &amp; Enter Dashboard
                        </button>
                        <a href="#how-it-works"
                            className={`flex items-center gap-2 px-7 py-3 rounded-xl border font-semibold text-sm hover:bg-eco-500/10 transition-all ${isDark ? 'bg-white/5 border-white/15 text-white' : 'bg-white border-gray-200 text-gray-700'}`}>
                            See How It Works
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
                        </a>
                    </motion.div>
                </motion.div>

                <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}
                    className={`absolute bottom-10 left-1/2 -translate-x-1/2 ${isDark ? 'text-white/25' : 'text-gray-300'}`}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="m19 9-7 7-7-7" /></svg>
                </motion.div>
            </section>

            {/* ── Stats bar ─────────────────────────────────────────── */}
            <section id="impact" className={`relative py-14 border-y ${isDark ? 'border-white/8' : 'border-gray-200'}`}
                style={{ background: isDark ? 'linear-gradient(90deg,rgba(34,197,94,0.05) 0%,transparent 50%,rgba(34,197,94,0.05) 100%)' : 'linear-gradient(90deg,rgba(34,197,94,0.08) 0%,transparent 50%,rgba(34,197,94,0.08) 100%)' }}>
                <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {STATS.map((s, i) => (
                        <motion.div key={s.label}
                            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                            <p className="font-display font-black text-4xl text-eco-500 mb-1">{s.value}</p>
                            <p className={`text-sm ${isDark ? 'text-white/50' : 'text-gray-500'}`}>{s.label}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── Features ──────────────────────────────────────────── */}
            <section id="features" className="max-w-6xl mx-auto px-6 py-24">
                <div className="text-center mb-16">
                    <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                        className="text-eco-500 text-xs font-bold uppercase tracking-widest mb-3">Features</motion.p>
                    <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                        className={`font-display font-black text-4xl md:text-5xl ${heading}`}>
                        Everything you need to go green
                    </motion.h2>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                    {FEATURES.map((f, i) => (
                        <motion.div key={f.title}
                            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }}
                            className={`rounded-2xl p-6 border transition-transform hover:scale-[1.02] ${card}`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${isDark ? 'bg-white/5 border border-white/10' : 'bg-gray-100 border border-gray-200'} ${f.accent}`}>
                                {f.icon}
                            </div>
                            <h3 className={`font-bold text-lg mb-2 ${heading}`}>{f.title}</h3>
                            <p className={`text-sm leading-relaxed ${sub}`}>{f.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── How it works ──────────────────────────────────────── */}
            <section id="how-it-works" className={`py-24 border-t ${isDark ? 'border-white/8' : 'border-gray-200'}`}
                style={{ background: isDark ? 'linear-gradient(180deg,transparent,rgba(34,197,94,0.04) 50%,transparent)' : 'linear-gradient(180deg,transparent,rgba(34,197,94,0.06) 50%,transparent)' }}>
                <div className="max-w-5xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <motion.p initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
                            className="text-eco-500 text-xs font-bold uppercase tracking-widest mb-3">Simple Process</motion.p>
                        <motion.h2 initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                            className={`font-display font-black text-4xl md:text-5xl ${heading}`}>
                            Three steps to impact
                        </motion.h2>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            { step: '01', icon: '📸', title: 'Snap a Photo', desc: 'Take a picture of any waste item or upload from your gallery.' },
                            { step: '02', icon: '🤖', title: 'AI Identifies It', desc: 'The vision AI reads the image and classifies the waste type with 90%+ accuracy.' },
                            { step: '03', icon: '🌍', title: 'Track Your Impact', desc: 'Earn eco-points, see your CO₂ savings, and compete on the leaderboard.' },
                        ].map((item, i) => (
                            <motion.div key={item.step}
                                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }}
                                className={`text-center rounded-2xl p-8 border ${card}`}>
                                <div className="text-5xl mb-4">{item.icon}</div>
                                <div className="text-eco-500/50 font-black text-xs tracking-widest mb-2">{item.step}</div>
                                <h3 className={`font-bold text-lg mb-3 ${heading}`}>{item.title}</h3>
                                <p className={`text-sm leading-relaxed ${sub}`}>{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CTA Banner ────────────────────────────────────────── */}
            <section className="max-w-4xl mx-auto px-6 py-24">
                <motion.div initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                    className={`rounded-2xl p-12 text-center border relative overflow-hidden ${card}`}>
                    <div className="absolute inset-0 bg-gradient-to-br from-eco-500/10 via-transparent to-blue-500/10 pointer-events-none" />
                    <div className="relative z-10">
                        <div className="text-5xl mb-4">🌿</div>
                        <h2 className={`font-display font-black text-3xl md:text-4xl mb-4 ${heading}`}>
                            Start classifying waste today
                        </h2>
                        <p className={`text-base mb-8 max-w-xl mx-auto ${sub}`}>
                            Join thousands of eco-warriors making a measurable difference. Every scan counts.
                        </p>
                        <button onClick={handleEnter}
                            className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-eco-500 hover:bg-eco-400 text-white font-black text-lg transition-all hover:scale-105 hover:shadow-xl hover:shadow-eco-500/30">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4m-5-4 5-5-5-5m5 5H3" /></svg>
                            Login &amp; Get Started — It's Free
                        </button>
                    </div>
                </motion.div>
            </section>

            {/* ── Footer ────────────────────────────────────────────── */}
            <footer className={`border-t py-8 px-6 text-center text-sm ${isDark ? 'border-white/8 text-white/30' : 'border-gray-200 text-gray-400'}`}>
                <div className="flex items-center justify-center gap-2 mb-2">
                    <div className="w-5 h-5 rounded-lg bg-eco-500/20 border border-eco-500/30 flex items-center justify-center">
                        <svg className="w-3 h-3 text-eco-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z" /></svg>
                    </div>
                    <span className={`font-semibold ${isDark ? 'text-white/50' : 'text-gray-500'}`}>EcoVision AI</span>
                </div>
                <p>Built with ♥ for a greener planet · NMIMS Hackathon 2026</p>
            </footer>
        </div>
    );
}
