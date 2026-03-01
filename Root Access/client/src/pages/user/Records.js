import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';

const typeStyle = {
    biodegradable: 'badge-bio',
    recyclable: 'badge-rec',
    hazardous: 'badge-haz',
};
const TYPE_ICONS = { biodegradable: '🌿', recyclable: '♻️', hazardous: '⚠️' };

// ── Image Preview Modal ───────────────────────────────────────────────
function PreviewModal({ record, onClose }) {
    if (!record) return null;
    const imgSrc = `http://localhost:5000${record.image_url}`;
    const typeColors = {
        biodegradable: 'bg-eco-500/20 text-eco-400 border-eco-500/40',
        recyclable: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
        hazardous: 'bg-red-500/20 text-red-400 border-red-500/40',
    };

    return (
        <AnimatePresence>
            <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{ background: 'rgba(0,0,0,0.80)', backdropFilter: 'blur(8px)' }}
                onClick={onClose}
            >
                <motion.div
                    key="modal"
                    initial={{ opacity: 0, scale: 0.92, y: 24 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92, y: 24 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 26 }}
                    className="glass-card w-full max-w-2xl overflow-hidden"
                    onClick={e => e.stopPropagation()}
                >
                    {/* ── Header ── */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-white font-bold text-lg">
                                {record.product_name || 'Waste Record'}
                            </h3>
                            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${typeColors[record.waste_type] || ''}`}>
                                {TYPE_ICONS[record.waste_type]} {record.waste_type}
                            </span>
                        </div>
                        <button
                            onClick={onClose}
                            className="ml-3 flex-shrink-0 w-8 h-8 rounded-lg bg-white/10 hover:bg-red-500/30 flex items-center justify-center text-white/60 hover:text-white transition-all"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                        </button>
                    </div>

                    {/* ── Body: two columns ── */}
                    <div className="flex flex-col md:flex-row">
                        {/* Left: Image */}
                        <div className="md:w-64 flex-shrink-0 bg-black/20 flex items-center justify-center min-h-48">
                            <img
                                src={imgSrc}
                                alt="Waste"
                                className="w-full max-h-72 object-contain"
                                onError={e => { e.target.style.display = 'none'; }}
                            />
                        </div>

                        {/* Right: Details */}
                        <div className="flex-1 p-5 space-y-4">
                            {/* Stats row */}
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: 'CO₂ Saved', val: `${parseFloat(record.carbon_saved).toFixed(2)} kg`, color: 'text-eco-400' },
                                    { label: 'Weight', val: `${record.weight} kg`, color: 'text-blue-400' },
                                    { label: 'Date', val: new Date(record.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), color: 'text-white/70' },
                                ].map(({ label, val, color }) => (
                                    <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
                                        <p className={`font-bold text-sm ${color}`}>{val}</p>
                                        <p className="text-white/40 text-xs mt-0.5">{label}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Confidence bar */}
                            <div>
                                <div className="flex justify-between text-xs text-white/50 mb-1.5">
                                    <span className="flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                        AI Confidence
                                    </span>
                                    <span className="font-semibold text-white/80">{parseFloat(record.confidence || 0).toFixed(1)}%</span>
                                </div>
                                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${record.confidence || 0}%` }}
                                        transition={{ duration: 0.7, delay: 0.15 }}
                                        className="h-full rounded-full bg-gradient-to-r from-eco-600 to-eco-400"
                                    />
                                </div>
                            </div>

                            {/* Disposal tip */}
                            {record.disposal_tip && (
                                <div className="flex items-start gap-2 bg-eco-500/10 border border-eco-500/20 rounded-xl px-3 py-2.5">
                                    <svg className="w-4 h-4 text-eco-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                                    <div>
                                        <p className="text-eco-300 text-xs font-semibold mb-0.5">Disposal Tip</p>
                                        <p className="text-white/70 text-sm">{record.disposal_tip}</p>
                                    </div>
                                </div>
                            )}

                            {/* AI reasoning */}
                            {record.reasoning && (
                                <p className="text-white/30 text-xs italic leading-relaxed border-t border-white/5 pt-3">
                                    AI: {record.reasoning}
                                </p>
                            )}

                            {/* Location + model footer */}
                            <div className="flex items-center justify-between pt-1">
                                {record.lat && record.lng ? (
                                    <p className="text-white/25 text-xs flex items-center gap-1">
                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                                        {parseFloat(record.lat).toFixed(4)}, {parseFloat(record.lng).toFixed(4)}
                                    </p>
                                ) : <span />}
                                {record.model && (
                                    <p className="text-white/25 text-xs">Model: {record.model}</p>
                                )}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}


// ── Main Component ────────────────────────────────────────────────────
export default function Records() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [preview, setPreview] = useState(null); // record to preview
    const [filters, setFilters] = useState({ type: '', from: '', to: '', min_carbon: '', max_carbon: '' });

    const fetchRecords = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filters.type) params.type = filters.type;
            if (filters.from) params.from = filters.from;
            if (filters.to) params.to = filters.to;
            if (filters.min_carbon) params.min_carbon = filters.min_carbon;
            if (filters.max_carbon) params.max_carbon = filters.max_carbon;
            const { data } = await api.get('/records', { params });
            setRecords(data);
        } catch { toast.error('Failed to load records'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchRecords(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleExport = async () => {
        try {
            const res = await api.get('/records/export', { responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url; a.download = 'waste_records.csv'; a.click();
            toast.success('CSV downloaded!');
        } catch { toast.error('Export failed'); }
    };

    const setF = (k) => (e) => setFilters(f => ({ ...f, [k]: e.target.value }));

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Preview modal */}
            {preview && <PreviewModal record={preview} onClose={() => setPreview(null)} />}

            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-display font-bold text-2xl text-white">My Records</h1>
                    <p className="text-white/50 text-sm mt-1">{records.length} records found</p>
                </div>
                <button onClick={handleExport} className="btn-secondary text-sm flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                    Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="glass-card p-5">
                <p className="text-white/60 text-xs uppercase tracking-wider mb-3 font-medium">Filters</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                    <select className="input-field text-sm" value={filters.type} onChange={setF('type')}>
                        <option value="">All Types</option>
                        <option value="biodegradable">Biodegradable</option>
                        <option value="recyclable">Recyclable</option>
                        <option value="hazardous">Hazardous</option>
                    </select>
                    <input type="date" className="input-field text-sm" value={filters.from} onChange={setF('from')} />
                    <input type="date" className="input-field text-sm" value={filters.to} onChange={setF('to')} />
                    <input type="number" className="input-field text-sm" placeholder="Min CO₂ (kg)" value={filters.min_carbon} onChange={setF('min_carbon')} />
                    <input type="number" className="input-field text-sm" placeholder="Max CO₂ (kg)" value={filters.max_carbon} onChange={setF('max_carbon')} />
                </div>
                <button onClick={fetchRecords} className="btn-primary text-sm mt-3 px-5 py-2">Apply Filters</button>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="flex items-center justify-center py-16">
                            <div className="w-6 h-6 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : records.length === 0 ? (
                        <div className="text-center py-16">
                            <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mx-auto mb-3">
                                <svg className="w-8 h-8 text-white/20" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 .707.293l5.414 5.414a1 1 0 0 1 .293.707V19a2 2 0 0 1-2 2z" /></svg>
                            </div>
                            <p className="text-white/40">No records yet. Start by uploading waste!</p>
                        </div>
                    ) : (
                        <table className="eco-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Image</th>
                                    <th>Type</th>
                                    <th>Weight</th>
                                    <th>CO₂ Saved</th>
                                    <th>Confidence</th>
                                    <th>Preview</th>
                                </tr>
                            </thead>
                            <tbody>
                                {records.map(r => (
                                    <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="border-b border-white/5">
                                        <td className="text-white/60 text-sm">{new Date(r.created_at).toLocaleDateString()}</td>
                                        <td>
                                            {r.image_url ? (
                                                <img
                                                    src={`http://localhost:5000${r.image_url}`}
                                                    alt="waste"
                                                    className="w-10 h-10 rounded-lg object-cover border border-white/10 cursor-pointer hover:border-eco-500/50 transition-all hover:scale-110"
                                                    onClick={() => setPreview(r)}
                                                    title="Click to preview"
                                                />
                                            ) : <span className="text-white/30 text-xs">No image</span>}
                                        </td>
                                        <td>
                                            <span className={`stat-badge border ${typeStyle[r.waste_type] || ''}`}>
                                                {TYPE_ICONS[r.waste_type]} {r.waste_type}
                                            </span>
                                        </td>
                                        <td className="text-white/70">{r.weight} kg</td>
                                        <td className="text-eco-400 font-medium">{parseFloat(r.carbon_saved).toFixed(2)} kg</td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 bg-white/10 rounded-full max-w-16">
                                                    <div className="h-full bg-eco-500 rounded-full" style={{ width: `${r.confidence || 0}%` }} />
                                                </div>
                                                <span className="text-white/60 text-xs">{parseFloat(r.confidence || 0).toFixed(1)}%</span>
                                            </div>
                                        </td>
                                        <td>
                                            {r.image_url ? (
                                                <button
                                                    onClick={() => setPreview(r)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-eco-500/15 border border-eco-500/30 text-eco-300 text-xs font-medium hover:bg-eco-500/25 hover:border-eco-500/50 transition-all"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                                                    Preview
                                                </button>
                                            ) : <span className="text-white/20 text-xs">—</span>}
                                        </td>
                                    </motion.tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
