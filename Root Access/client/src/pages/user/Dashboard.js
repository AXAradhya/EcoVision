import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../../components/StatCard';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import WasteHeatmap from '../../components/WasteHeatmap';

const COLORS = ['#22c55e', '#3b82f6', '#ef4444'];
const PIE_LABELS = ['Biodegradable', 'Recyclable', 'Hazardous'];

const levelInfo = (pts) => {
    if (pts >= 1000) return { label: 'Sustainability Hero', icon: '🏆', color: 'text-amber-400' };
    if (pts >= 500) return { label: 'Climate Champion', icon: '🌍', color: 'text-purple-400' };
    if (pts >= 100) return { label: 'Green Warrior', icon: '♻️', color: 'text-blue-400' };
    return { label: 'Eco Starter', icon: '🌱', color: 'text-eco-400' };
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) return (
        <div className="glass-card px-3 py-2 text-xs">
            <p className="text-white/60 mb-1">{label}</p>
            {payload.map(p => <p key={p.name} style={{ color: p.color }}>{p.name}: {parseFloat(p.value).toFixed(2)}</p>)}
        </div>
    );
    return null;
};

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [monthly, setMonthly] = useState([]);
    const [weekly, setWeekly] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            api.get('/dashboard/stats'),
            api.get('/dashboard/monthly'),
            api.get('/dashboard/weekly'),
        ]).then(([s, m, w]) => {
            setStats(s.data);
            setMonthly(m.data.map(r => ({ month: r.month, carbon: parseFloat(r.total_carbon).toFixed(2), uploads: r.uploads })));
            setWeekly(w.data.map(r => ({ day: r.day?.slice(5), uploads: r.uploads, carbon: parseFloat(r.carbon).toFixed(2) })));
        }).catch(() => { }).finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const pieData = stats ? [
        { name: 'Biodegradable', value: stats.bio_count },
        { name: 'Recyclable', value: stats.rec_count },
        { name: 'Hazardous', value: stats.haz_count },
    ] : [];

    const level = levelInfo(stats?.points || 0);

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-display font-bold text-2xl text-white">Dashboard</h1>
                    <p className="text-white/50 text-sm mt-0.5">Welcome back, {user?.name} 👋</p>
                </div>
                <Link to="/dashboard/upload" className="btn-primary text-sm flex items-center gap-2">
                    Upload Waste
                </Link>
            </div>

            {/* Eco Level */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="text-4xl">{level.icon}</div>
                    <div>
                        <p className="text-white/50 text-xs uppercase tracking-wider">Your Eco Level</p>
                        <p className={`font-display font-bold text-xl ${level.color}`}>{level.label}</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-white/50 text-xs">Green Points</p>
                    <p className="font-display font-bold text-2xl text-eco-400">{(stats?.points || 0).toLocaleString()}</p>
                </div>
            </motion.div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon="🗑️" label="Total Uploads" value={stats?.total_uploads || 0} unit="records" color="eco" delay={0.0} />
                <StatCard icon="📉" label="CO₂ Saved" value={stats?.total_carbon || 0} unit="kg" color="blue" delay={0.1} />
                <StatCard icon="⚖️" label="Waste Processed" value={stats?.total_weight || 0} unit="kg" color="amber" delay={0.2} />
                <StatCard icon="📅" label="This Month" value={stats?.month_carbon || 0} unit="kg CO₂" color="purple" delay={0.3} />
            </div>

            {/* Charts row */}
            <div className="grid lg:grid-cols-3 gap-5">
                {/* Pie */}
                <div className="chart-container">
                    <h3 className="text-white font-semibold mb-4">Waste Categories</h3>
                    {pieData.every(d => d.value === 0) ? (
                        <p className="text-white/30 text-sm text-center py-8">No records yet</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value">
                                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                                </Pie>
                                <Tooltip formatter={(v) => [v, '']} contentStyle={{ background: '#0d1a14', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                    <div className="flex flex-wrap justify-center gap-3 mt-2">
                        {PIE_LABELS.map((l, i) => (
                            <div key={l} className="flex items-center gap-1.5 text-xs text-white/60">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} />
                                {l}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Line */}
                <div className="chart-container lg:col-span-2">
                    <h3 className="text-white font-semibold mb-4">Monthly Carbon Saved (kg CO₂)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={monthly}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                            <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Line type="monotone" dataKey="carbon" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: '#22c55e', r: 4 }} name="CO₂ Saved" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bar */}
            <div className="chart-container">
                <h3 className="text-white font-semibold mb-4">Weekly Activity (last 7 days)</h3>
                <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={weekly}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 11 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="uploads" fill="#22c55e" radius={[4, 4, 0, 0]} name="Uploads" />
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Heatmaps */}
            <div>
                <h3 className="text-white font-semibold mb-1">Geographic Waste Heatmaps</h3>
                <p className="text-white/40 text-xs mb-4">See where waste is being scanned and the category distribution across areas</p>
                <WasteHeatmap />
            </div>
        </div>
    );
}
