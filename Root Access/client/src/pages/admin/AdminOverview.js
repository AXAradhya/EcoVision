import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../services/api';

const COLORS = ['#22c55e', '#3b82f6', '#ef4444'];

export default function AdminOverview() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/overview').then(r => setData(r.data)).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" /></div>;

    const pieData = (data?.type_breakdown || []).map(t => ({
        name: t.waste_type, value: parseInt(t.count)
    }));

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Admin Overview</h1>
                <p className="text-white/50 text-sm">System-wide analytics and monitoring</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { icon: '👥', label: 'Total Users', val: data?.total_users || 0, color: 'eco' },
                    { icon: '🗑️', label: 'Waste Records', val: data?.total_records || 0, color: 'blue' },
                    { icon: '💨', label: 'Total CO₂ Saved', val: `${parseFloat(data?.total_carbon || 0).toFixed(1)} kg`, color: 'amber' },
                    { icon: '🤖', label: 'AI Accuracy', val: `${parseFloat(data?.avg_accuracy || 0).toFixed(1)}%`, color: 'purple' },
                ].map(({ icon, label, val, color }, i) => {
                    const c = { eco: 'from-eco-500/20 to-eco-700/10 border-eco-500/20 text-eco-400', blue: 'from-blue-500/20 to-blue-700/10 border-blue-500/20 text-blue-400', amber: 'from-amber-500/20 to-amber-700/10 border-amber-500/20 text-amber-400', purple: 'from-purple-500/20 to-purple-700/10 border-purple-500/20 text-purple-400' };
                    return (
                        <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                            className={`glass-card p-5 bg-gradient-to-br border ${c[color]}`}>
                            <div className="text-2xl mb-3">{icon}</div>
                            <p className="text-white/50 text-xs uppercase tracking-wider">{label}</p>
                            <p className={`font-display font-bold text-2xl mt-1 ${c[color].split(' ').pop()}`}>{val}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-5">
                <div className="chart-container">
                    <h3 className="text-white font-semibold mb-4">Daily Uploads (Last 30 days)</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={data?.daily_uploads || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10 }} tickFormatter={d => d?.slice(5)} />
                            <YAxis stroke="rgba(255,255,255,0.3)" tick={{ fontSize: 10 }} />
                            <Tooltip contentStyle={{ background: '#0d1a14', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8 }} />
                            <Line type="monotone" dataKey="count" stroke="#22c55e" strokeWidth={2} dot={false} name="Uploads" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="chart-container">
                    <h3 className="text-white font-semibold mb-4">Waste Distribution</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                            </Pie>
                            <Tooltip contentStyle={{ background: '#0d1a14', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8 }} />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-4 mt-2">
                        {pieData.map((d, i) => (
                            <div key={d.name} className="flex items-center gap-1.5 text-xs text-white/60">
                                <span className="w-2.5 h-2.5 rounded-full" style={{ background: COLORS[i] }} /> {d.name}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
