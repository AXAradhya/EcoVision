import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts';

const mockMetrics = [
    { metric: 'Precision', value: 94.2 },
    { metric: 'Recall', value: 91.8 },
    { metric: 'F1 Score', value: 93.0 },
    { metric: 'Accuracy', value: 94.7 },
    { metric: 'Specificity', value: 96.1 },
];

const confusionData = [
    { actual: 'Biodegradable', bio: 142, rec: 8, haz: 2 },
    { actual: 'Recyclable', bio: 5, rec: 189, haz: 6 },
    { actual: 'Hazardous', bio: 2, rec: 7, haz: 94 },
];

export default function AdminAIMonitor() {
    const [retraining, setRetraining] = useState(false);

    const handleRetrain = () => {
        setRetraining(true);
        toast.loading('Retraining model...', { id: 'retrain', duration: 3000 });
        setTimeout(() => {
            setRetraining(false);
            toast.success('Model retrained successfully! Accuracy: 95.2%', { id: 'retrain' });
        }, 3000);
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-display font-bold text-2xl text-white">AI Model Monitoring</h1>
                    <p className="text-white/50 text-sm">EcoScan-MobileNet-v2 performance metrics</p>
                </div>
                <button onClick={handleRetrain} disabled={retraining} className="btn-primary flex items-center gap-2 text-sm">
                    {retraining ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🔄'}
                    {retraining ? 'Retraining...' : 'Retrain Model'}
                </button>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {mockMetrics.map(({ metric, value }, i) => (
                    <motion.div key={metric} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                        className="glass-card p-4 text-center">
                        <div className="relative w-16 h-16 mx-auto mb-3">
                            <svg className="w-16 h-16 -rotate-90">
                                <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                                <circle cx="32" cy="32" r="26" fill="none" stroke="#22c55e" strokeWidth="4"
                                    strokeDasharray={`${(value / 100) * 163.4} 163.4`} strokeLinecap="round" />
                            </svg>
                            <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-eco-400">
                                {value}%
                            </span>
                        </div>
                        <p className="text-white/60 text-xs">{metric}</p>
                    </motion.div>
                ))}
            </div>

            {/* Radar + Confusion Matrix */}
            <div className="grid lg:grid-cols-2 gap-6">
                <div className="chart-container">
                    <h3 className="text-white font-semibold mb-4">Model Performance Radar</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <RadarChart data={mockMetrics}>
                            <PolarGrid stroke="rgba(255,255,255,0.1)" />
                            <PolarAngleAxis dataKey="metric" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                            <Radar name="Accuracy" dataKey="value" stroke="#22c55e" fill="#22c55e" fillOpacity={0.2} strokeWidth={2} />
                            <Tooltip formatter={v => [`${v}%`]} contentStyle={{ background: '#0d1a14', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 8 }} />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>

                <div className="glass-card p-5">
                    <h3 className="text-white font-semibold mb-4">Confusion Matrix</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr>
                                    <th className="text-white/40 p-2 text-left">Actual ↓ / Predicted →</th>
                                    {['Bio', 'Rec', 'Haz'].map(h => <th key={h} className="p-2 text-center text-white/60">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {confusionData.map((row, i) => (
                                    <tr key={row.actual}>
                                        <td className="p-2 text-white/60 font-medium">{row.actual}</td>
                                        {[row.bio, row.rec, row.haz].map((val, j) => (
                                            <td key={j} className={`p-2 text-center rounded font-semibold ${i === j ? 'text-eco-400 bg-eco-500/20' : 'text-red-400/80'
                                                }`}>{val}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Model Info */}
            <div className="glass-card p-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Model', val: 'MobileNet-v2 Fine-tuned' },
                    { label: 'Dataset', val: 'TrashNet + Kaggle' },
                    { label: 'Classes', val: '3 (Bio, Rec, Haz)' },
                    { label: 'Last Retrain', val: new Date().toLocaleDateString() },
                ].map(({ label, val }) => (
                    <div key={label}>
                        <p className="text-white/40 text-xs uppercase tracking-wider mb-1">{label}</p>
                        <p className="text-white text-sm font-medium">{val}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
