import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function StatCard({ icon, label, value, unit = '', color = 'eco', delay = 0 }) {
    const countRef = useRef(null);
    const num = parseFloat(value) || 0;

    useEffect(() => {
        let start = 0;
        const end = num;
        if (!countRef.current) return;
        const duration = 1500;
        const step = end / (duration / 16);
        const timer = setInterval(() => {
            start = Math.min(start + step, end);
            if (countRef.current) {
                countRef.current.textContent = Number.isInteger(num)
                    ? Math.floor(start).toLocaleString()
                    : start.toFixed(2);
            }
            if (start >= end) clearInterval(timer);
        }, 16);
        return () => clearInterval(timer);
    }, [num]);

    const colorMap = {
        eco: 'from-eco-500/20 to-eco-700/10 border-eco-500/25 text-eco-400',
        blue: 'from-blue-500/20 to-blue-700/10 border-blue-500/25 text-blue-400',
        amber: 'from-amber-500/20 to-amber-700/10 border-amber-500/25 text-amber-400',
        red: 'from-red-500/20 to-red-700/10 border-red-500/25 text-red-400',
        purple: 'from-purple-500/20 to-purple-700/10 border-purple-500/25 text-purple-400',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className={`glass-card-hover p-5 bg-gradient-to-br ${colorMap[color] || colorMap.eco}`}
        >
            <div className="flex items-start justify-between mb-3">
                <div className="text-2xl">{icon}</div>
                <div className={`stat-badge bg-white/5 ${colorMap[color]?.split(' ').pop()}`}>
                    {unit}
                </div>
            </div>
            <div className="mt-1">
                <p className="text-white/50 text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
                <p className="font-display font-bold text-2xl text-white">
                    <span ref={countRef}>{Number.isInteger(num) ? num.toLocaleString() : num.toFixed(2)}</span>
                </p>
            </div>
        </motion.div>
    );
}
