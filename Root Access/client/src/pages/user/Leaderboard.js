import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const tabs = ['All-Time', 'Monthly', 'City'];

export default function Leaderboard() {
    const { user } = useAuth();
    const [tab, setTab] = useState('All-Time');
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const ep = tab === 'All-Time' ? '/leaderboard' : tab === 'Monthly' ? '/leaderboard/monthly' : '/leaderboard/city';
        api.get(ep)
            .then(r => setData(r.data))
            .catch(() => setData([]))
            .finally(() => setLoading(false));
    }, [tab]);

    const medal = (i) => ['🥇', '🥈', '🥉'][i] || `#${i + 1}`;

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Leaderboard</h1>
                <p className="text-white/50 text-sm mt-1">Top sustainability champions</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                {tabs.map(t => (
                    <button key={t} onClick={() => setTab(t)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all border ${tab === t ? 'bg-eco-500/20 border-eco-500/40 text-eco-300' : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                            }`}>{t}</button>
                ))}
            </div>

            {/* Top 3 podium */}
            {!loading && data.length >= 3 && (
                <div className="grid grid-cols-3 gap-4 mb-2">
                    {[1, 0, 2].map((pos) => {
                        const entry = data[pos];
                        if (!entry) return null;
                        const heights = { 0: 'h-28', 1: 'h-36', 2: 'h-20' };
                        return (
                            <motion.div key={pos} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: pos * 0.1 }}
                                className="flex flex-col items-center">
                                <div className="text-3xl mb-2">{medal(pos)}</div>
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-eco-500 to-eco-700 flex items-center justify-center text-white font-bold text-lg mb-2">
                                    {entry.name?.[0]?.toUpperCase()}
                                </div>
                                <p className="text-white text-sm font-semibold text-center truncate max-w-full">{entry.name}</p>
                                <p className="text-eco-400 text-xs">{parseFloat(entry.total_carbon || 0).toFixed(1)} kg CO₂</p>
                                <div className={`w-full mt-2 rounded-t-lg bg-eco-500/20 border border-eco-500/20 ${heights[pos]}`} />
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* Table */}
            <div className="glass-card overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <table className="eco-table">
                        <thead>
                            <tr>
                                <th>Rank</th>
                                <th>{tab === 'City' ? 'City' : 'User'}</th>
                                {tab !== 'City' && <><th>City</th><th>Points</th></>}
                                <th>CO₂ Saved</th>
                                {tab !== 'City' && <th>Uploads</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((entry, i) => (
                                <tr key={i} className={entry.id === user?.id ? 'bg-eco-500/8 border border-eco-500/20' : ''}>
                                    <td className="font-bold text-base">{medal(i)}</td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            {tab !== 'City' && (
                                                <div className="w-7 h-7 rounded-full bg-eco-500/20 flex items-center justify-center text-eco-400 font-bold text-xs">
                                                    {entry.name?.[0]?.toUpperCase()}
                                                </div>
                                            )}
                                            <span className={entry.id === user?.id ? 'text-eco-400 font-semibold' : ''}>
                                                {tab === 'City' ? entry.city : entry.name} {entry.id === user?.id && '(You)'}
                                            </span>
                                        </div>
                                    </td>
                                    {tab !== 'City' && <><td className="text-white/50">{entry.city || '—'}</td><td className="text-amber-400 font-medium">{entry.points}</td></>}
                                    <td className="text-eco-400 font-semibold">{parseFloat(entry.total_carbon || 0).toFixed(2)} kg</td>
                                    {tab !== 'City' && <td className="text-white/60">{entry.uploads}</td>}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
