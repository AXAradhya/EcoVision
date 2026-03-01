import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';

const typeStyle = { biodegradable: 'badge-bio', recyclable: 'badge-rec', hazardous: 'badge-haz' };

export default function AdminWasteRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [correcting, setCorrecting] = useState(null);
    const [newType, setNewType] = useState('');

    useEffect(() => {
        api.get('/admin/waste-records').then(r => setRecords(r.data)).finally(() => setLoading(false));
    }, []);

    const handleCorrect = async (id) => {
        if (!newType) return toast.error('Select a type');
        try {
            await api.put(`/admin/waste-records/${id}/correct`, { waste_type: newType });
            setRecords(r => r.map(rec => rec.id === id ? { ...rec, waste_type: newType } : rec));
            setCorrecting(null);
            toast.success('Record corrected');
        } catch { toast.error('Correction failed'); }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Waste Records Monitoring</h1>
                <p className="text-white/50 text-sm">{records.length} total records across all users</p>
            </div>

            <div className="glass-card overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-6 h-6 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="eco-table">
                            <thead><tr>
                                <th>Date</th><th>User</th><th>Image</th><th>Type</th><th>Weight</th><th>CO₂</th><th>Confidence</th><th>Actions</th>
                            </tr></thead>
                            <tbody>
                                {records.map(r => (
                                    <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                        <td className="text-xs text-white/50">{new Date(r.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <p className="text-sm text-white">{r.user_name}</p>
                                            <p className="text-xs text-white/40">{r.user_email}</p>
                                        </td>
                                        <td>
                                            {r.image_url
                                                ? <img src={`http://localhost:5000${r.image_url}`} alt="w" className="w-10 h-10 rounded-lg object-cover border border-white/10" />
                                                : <span className="text-white/20 text-xs">N/A</span>}
                                        </td>
                                        <td>
                                            {correcting === r.id ? (
                                                <select className="input-field text-xs py-1 px-2" value={newType} onChange={e => setNewType(e.target.value)}>
                                                    <option value="">Select...</option>
                                                    <option value="biodegradable">Biodegradable</option>
                                                    <option value="recyclable">Recyclable</option>
                                                    <option value="hazardous">Hazardous</option>
                                                </select>
                                            ) : (
                                                <span className={`stat-badge border ${typeStyle[r.waste_type] || ''}`}>{r.waste_type}</span>
                                            )}
                                        </td>
                                        <td>{r.weight} kg</td>
                                        <td className="text-eco-400">{parseFloat(r.carbon_saved || 0).toFixed(2)} kg</td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <div className="h-1.5 w-14 bg-white/10 rounded-full">
                                                    <div className="h-full bg-eco-500 rounded-full" style={{ width: `${r.confidence || 0}%` }} />
                                                </div>
                                                <span className="text-xs text-white/50">{parseFloat(r.confidence || 0).toFixed(0)}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            {correcting === r.id ? (
                                                <div className="flex gap-1">
                                                    <button onClick={() => handleCorrect(r.id)} className="text-xs px-2 py-1 bg-eco-500/20 border border-eco-500/30 text-eco-400 rounded-lg">Save</button>
                                                    <button onClick={() => setCorrecting(null)} className="text-xs px-2 py-1 bg-white/5 border border-white/10 text-white/50 rounded-lg">Cancel</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => { setCorrecting(r.id); setNewType(r.waste_type); }}
                                                    className="text-xs px-2 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg hover:bg-amber-500/20 transition-colors">
                                                    ✏️ Edit
                                                </button>
                                            )}
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
