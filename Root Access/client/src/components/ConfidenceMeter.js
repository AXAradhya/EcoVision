import React from 'react';
import { motion } from 'framer-motion';

const typeConfig = {
    recyclable: { label: 'Recyclable', color: '#3b82f6', bg: 'bg-blue-500/20 border-blue-500/30 text-blue-300', icon: '♻️' },
    biodegradable: { label: 'Biodegradable', color: '#22c55e', bg: 'bg-green-500/20 border-green-500/30 text-green-300', icon: '🌿' },
    hazardous: { label: 'Hazardous', color: '#ef4444', bg: 'bg-red-500/20 border-red-500/30 text-red-300', icon: '⚠️' },
};

export default function ConfidenceMeter({ wasteType, confidence }) {
    const cfg = typeConfig[wasteType] || typeConfig.recyclable;
    const pct = Math.min(Math.max(confidence, 0), 100);

    return (
        <div className="glass-card p-4 space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-xl">{cfg.icon}</span>
                    <div>
                        <p className="text-white/50 text-xs uppercase tracking-wider">AI Classification</p>
                        <p className="text-white font-semibold font-display">{cfg.label}</p>
                    </div>
                </div>
                <div className={`stat-badge border ${cfg.bg}`}>
                    {pct.toFixed(1)}% confidence
                </div>
            </div>

            {/* Progress bar */}
            <div className="h-2.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(90deg, ${cfg.color}80, ${cfg.color})` }}
                />
            </div>

            {/* Labels */}
            <div className="flex justify-between text-xs text-white/30">
                <span>0%</span>
                <span className="text-white/60 font-medium">{pct.toFixed(1)}%</span>
                <span>100%</span>
            </div>
        </div>
    );
}
