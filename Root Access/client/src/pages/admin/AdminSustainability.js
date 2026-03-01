import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../../services/api';

export default function AdminSustainability() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/sustainability').then(r => setData(r.data)).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" /></div>;

    const equivalents = [
        { icon: '🌳', label: 'Trees Planted Equivalent', val: data?.trees_planted, unit: 'trees', desc: 'Based on 21kg CO₂ absorbed per tree per year' },
        { icon: '🚗', label: 'Cars Removed from Road', val: data?.cars_removed, unit: 'car-years', desc: 'Based on avg. 2,100kg CO₂ per car per year' },
        { icon: '⚡', label: 'Electricity Saved', val: data?.electricity_saved_kwh, unit: 'kWh', desc: 'Based on 0.233 kg CO₂ per kWh (avg grid)' },
        { icon: '⛽', label: 'Fuel Liters Saved', val: data?.fuel_liters_saved, unit: 'liters', desc: 'Based on 2.31kg CO₂ per liter of petrol' },
    ];

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Sustainability Analytics</h1>
                <p className="text-white/50 text-sm">Global impact metrics from all user contributions</p>
            </div>

            {/* Hero carbon counter */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-8 text-center bg-gradient-to-br from-eco-900/50 to-dark-800">
                <div className="text-5xl mb-4 animate-float">🌍</div>
                <p className="text-white/60 text-sm uppercase tracking-widest mb-2">Total CO₂ Reduction Achieved</p>
                <p className="font-display font-bold text-6xl gradient-text text-shadow-eco">
                    {parseFloat(data?.total_carbon || 0).toLocaleString()} <span className="text-3xl">kg</span>
                </p>
                <p className="text-white/40 text-sm mt-2">CO₂ kept out of the atmosphere through EcoVision</p>
            </motion.div>

            {/* Equivalents */}
            <div className="grid sm:grid-cols-2 gap-5">
                {equivalents.map(({ icon, label, val, unit, desc }, i) => (
                    <motion.div key={label} initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                        className="glass-card-hover p-6">
                        <div className="flex items-start gap-4">
                            <div className="text-4xl animate-float">{icon}</div>
                            <div className="flex-1">
                                <p className="text-white/50 text-xs uppercase tracking-wider mb-1">{label}</p>
                                <p className="font-display font-bold text-3xl text-white mb-1">
                                    {parseFloat(val || 0).toLocaleString()}
                                    <span className="text-lg text-white/50 ml-1.5">{unit}</span>
                                </p>
                                <p className="text-white/30 text-xs leading-relaxed">{desc}</p>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* SDG alignment */}
            <div className="glass-card p-6">
                <h3 className="text-white font-semibold mb-4">UN SDG Alignment</h3>
                <div className="grid sm:grid-cols-3 gap-4">
                    {[
                        { sdg: 'SDG 11', title: 'Sustainable Cities', icon: '🏙️', desc: 'Promoting responsible waste disposal in urban areas' },
                        { sdg: 'SDG 12', title: 'Responsible Production', icon: '♻️', desc: 'Encouraging circular economy through AI-powered sorting' },
                        { sdg: 'SDG 13', title: 'Climate Action', icon: '🌡️', desc: 'Quantifying and reducing individual carbon footprints' },
                    ].map(({ sdg, title, icon, desc }) => (
                        <div key={sdg} className="bg-white/5 rounded-xl p-4 border border-white/10">
                            <div className="text-3xl mb-2">{icon}</div>
                            <p className="text-eco-400 text-xs font-semibold mb-0.5">{sdg}</p>
                            <p className="text-white font-medium text-sm mb-1">{title}</p>
                            <p className="text-white/40 text-xs">{desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
