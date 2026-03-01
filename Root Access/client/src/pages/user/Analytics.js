import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';
import WasteHeatmap from '../../components/WasteHeatmap';

const badges = [
    { icon: '🌱', name: 'Eco Starter', desc: 'First upload', pts: 10, color: 'text-eco-400 bg-eco-500/10 border-eco-500/20' },
    { icon: '♻️', name: 'Green Warrior', desc: 'Save 10kg CO₂', pts: 100, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { icon: '🌍', name: 'Climate Champion', desc: 'Save 50kg CO₂', pts: 500, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { icon: '🏆', name: 'Sustainability Hero', desc: 'Save 100kg CO₂', pts: 1000, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
];

export default function Analytics() {
    const [stats, setStats] = useState(null);
    const [monthly, setMonthly] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([api.get('/dashboard/stats'), api.get('/dashboard/monthly')])
            .then(([s, m]) => {
                setStats(s.data);
                setMonthly(m.data.map(r => ({ month: r.month, carbon: parseFloat(r.total_carbon).toFixed(2), uploads: r.uploads })));
            })
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" /></div>;

    const eq = stats?.equivalents || {};
    const pts = stats?.points || 0;
    const nextBadge = badges.find(b => b.pts > pts);
    const progress = nextBadge ? Math.min((pts / nextBadge.pts) * 100, 100) : 100;

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Analytics</h1>
                <p className="text-white/50 text-sm mt-1">Your personal sustainability impact report</p>
            </div>

            {/* Equivalents */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { icon: '🌳', label: 'Trees Saved', val: `${eq.treesSaved || 0}`, unit: 'trees', color: 'eco' },
                    { icon: '⛽', label: 'Fuel Saved', val: `${eq.fuelLitersSaved || 0}`, unit: 'liters', color: 'amber' },
                    { icon: '🚗', label: 'km Not Driven', val: `${eq.kmNotDriven || 0}`, unit: 'km', color: 'blue' },
                    { icon: '💧', label: 'Water Footprint', val: `${eq.waterLitersSaved || 0}`, unit: 'liters', color: 'purple' },
                ].map(({ icon, label, val, unit, color }, i) => (
                    <motion.div key={label}
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                        className="glass-card-hover p-5 text-center"
                    >
                        <div className="text-3xl mb-2 animate-float">{icon}</div>
                        <p className="font-display font-bold text-2xl text-white">{parseFloat(val).toLocaleString()}</p>
                        <p className="text-white/40 text-xs mt-0.5">{label} ({unit})</p>
                    </motion.div>
                ))}
            </div>

            {/* Progress to next badge */}
            <div className="glass-card p-5">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-white font-semibold">Achievement Progress</h3>
                    <span className="text-eco-400 font-bold">{pts.toLocaleString()} pts</span>
                </div>
                {nextBadge ? (
                    <>
                        <div className="flex items-center justify-between text-xs text-white/50 mb-2">
                            <span>Progress to <span className="text-white">{nextBadge.name}</span></span>
                            <span>{Math.round(progress)}%</span>
                        </div>
                        <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1 }}
                                className="h-full bg-gradient-to-r from-eco-500 to-lime rounded-full" />
                        </div>
                        <p className="text-white/40 text-xs mt-2">{nextBadge.pts - pts} more pts needed for {nextBadge.icon} {nextBadge.name}</p>
                    </>
                ) : <p className="text-eco-400">🏆 You've unlocked all badges!</p>}
            </div>

            {/* Badges grid */}
            <div>
                <h3 className="text-white font-semibold mb-3">Badges</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {badges.map(({ icon, name, desc, pts: needed, color }) => {
                        const unlocked = pts >= needed;
                        return (
                            <div key={name} className={`glass-card p-4 text-center border ${unlocked ? color : 'opacity-40'}`}>
                                <div className={`text-3xl mb-2 ${unlocked ? '' : 'grayscale'}`}>{icon}</div>
                                <p className="text-white text-sm font-semibold">{name}</p>
                                <p className="text-white/40 text-xs mt-0.5">{desc}</p>
                                {unlocked && <div className="mt-2 text-xs text-eco-400 font-medium">✅ Unlocked</div>}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Area chart */}
            <div className="chart-container">
                <h3 className="text-white font-semibold mb-4">Monthly Carbon Trend</h3>
                <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={monthly}>
                        <defs>
                            <linearGradient id="carbonGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: '#0d1a14', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8, fontSize: 12 }} />
                        <Area type="monotone" dataKey="carbon" stroke="#22c55e" strokeWidth={2} fill="url(#carbonGrad)" name="CO₂ Saved (kg)" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* Heatmaps */}
            <div>
                <h3 className="text-white font-semibold mb-1">Geographic Waste Heatmaps</h3>
                <p className="text-white/40 text-xs mb-4">Visualise waste activity and category distribution across different areas</p>
                <WasteHeatmap />
            </div>
        </div>
    );
}
