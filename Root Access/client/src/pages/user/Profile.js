import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import api from '../../services/api';

export default function Profile() {
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({ name: '', city: '' });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [history, setHistory] = useState([]);
    const [summary, setSummary] = useState(null);

    useEffect(() => {
        api.get('/profile')
            .then(r => {
                setProfile(r.data);
                setForm({ name: r.data.name, city: r.data.city || '' });
            })
            .catch(() => {
                const demo = { name: 'EcoVision Demo', email: 'admin@ecoscan.ai', city: 'Mumbai', points: 860, total_uploads: 0, total_carbon: '0.00', badges: [] };
                setProfile(demo);
                setForm({ name: demo.name, city: demo.city });
            })
            .finally(() => setLoading(false));

        // Load points history and summary in parallel
        api.get('/points/history').then(r => setHistory(r.data)).catch(() => { });
        api.get('/points/summary').then(r => setSummary(r.data)).catch(() => { });
    }, []);

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await api.put('/profile', form);
            setProfile(p => ({ ...p, ...form }));
            toast.success('Profile updated!');
        } catch { toast.error('Update failed'); }
        finally { setSaving(false); }
    };

    const generateCertificate = () => {
        if (!profile) return;
        const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

        // Background
        doc.setFillColor(10, 15, 13);
        doc.rect(0, 0, 297, 210, 'F');

        // Border
        doc.setDrawColor(34, 197, 94);
        doc.setLineWidth(2);
        doc.rect(10, 10, 277, 190);
        doc.setLineWidth(0.5);
        doc.setDrawColor(168, 224, 99, 0.5);
        doc.rect(14, 14, 269, 182);

        // Logo area
        doc.setFontSize(40);
        doc.text('♻️', 148, 45, { align: 'center' });

        // Title
        doc.setTextColor(168, 224, 99);
        doc.setFontSize(28);
        doc.setFont('helvetica', 'bold');
        doc.text('EcoVision AI', 148, 60, { align: 'center' });

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text('Certificate of Environmental Impact', 148, 72, { align: 'center' });

        // Name
        doc.setFontSize(10);
        doc.setTextColor(200, 200, 200);
        doc.text('This certifies that', 148, 90, { align: 'center' });

        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(34, 197, 94);
        doc.text(profile.name, 148, 105, { align: 'center' });

        // Impact text
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(200, 200, 200);
        doc.text('has contributed to environmental sustainability by reducing', 148, 118, { align: 'center' });

        doc.setFontSize(20);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(168, 224, 99);
        doc.text(`${parseFloat(profile.total_carbon || 0).toFixed(2)} kg of CO₂ emissions`, 148, 132, { align: 'center' });

        doc.setFontSize(11);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(150, 150, 150);
        doc.text(`through ${profile.total_uploads || 0} waste uploads on the EcoVision AI platform`, 148, 143, { align: 'center' });

        // Footer
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`Issued: ${new Date().toLocaleDateString()}`, 148, 170, { align: 'center' });
        doc.text('www.ecovision.ai', 148, 178, { align: 'center' });

        doc.save(`EcoVision_Certificate_${profile.name.replace(' ', '_')}.pdf`);
        toast.success('Certificate downloaded!');
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" /></div>;

    return (
        <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Profile</h1>
                <p className="text-white/50 text-sm mt-1">Manage your account and view achievements</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
                {/* Edit form */}
                <form onSubmit={handleSave} className="glass-card p-6 space-y-4">
                    <h3 className="text-white font-semibold">Account Info</h3>
                    <div>
                        <label className="block text-white/60 text-sm mb-1.5">Full Name</label>
                        <input className="input-field" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
                    </div>
                    <div>
                        <label className="block text-white/60 text-sm mb-1.5">Email</label>
                        <input className="input-field opacity-50 cursor-not-allowed" value={profile?.email} readOnly />
                    </div>
                    <div>
                        <label className="block text-white/60 text-sm mb-1.5">City</label>
                        <input className="input-field" placeholder="Your city" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
                    </div>
                    <button type="submit" disabled={saving} className="btn-primary w-full">
                        {saving ? 'Saving...' : '💾 Save Changes'}
                    </button>
                </form>

                {/* Impact summary */}
                <div className="glass-card p-6 space-y-5">
                    <h3 className="text-white font-semibold">Total Impact</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {[
                            { icon: '📤', label: 'Uploads', val: profile?.total_uploads || 0, color: 'text-eco-400' },
                            { icon: '💨', label: 'CO₂ Saved', val: `${parseFloat(profile?.total_carbon || 0).toFixed(1)} kg`, color: 'text-blue-400' },
                            { icon: '⭐', label: 'Points', val: profile?.points || 0, color: 'text-amber-400' },
                            { icon: '🏅', label: 'Badges', val: profile?.badges?.length || 0, color: 'text-purple-400' },
                        ].map(({ icon, label, val, color }) => (
                            <div key={label} className="glass-card p-3 text-center">
                                <div className="text-2xl mb-1">{icon}</div>
                                <p className={`font-bold text-lg ${color}`}>{val}</p>
                                <p className="text-white/40 text-xs">{label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Certificate */}
                    <button onClick={generateCertificate} className="btn-primary w-full flex items-center justify-center gap-2">
                        📜 Download Impact Certificate
                    </button>
                </div>
            </div>

            {/* Badges */}
            {profile?.badges?.length > 0 && (
                <div className="glass-card p-5">
                    <h3 className="text-white font-semibold mb-4">Earned Badges</h3>
                    <div className="flex flex-wrap gap-3">
                        {profile.badges.map(b => (
                            <motion.div key={b.id} whileHover={{ scale: 1.05 }}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-eco-500/10 border border-eco-500/25">
                                <span className="text-xl">{b.icon}</span>
                                <div>
                                    <p className="text-white text-sm font-medium">{b.name}</p>
                                    <p className="text-white/40 text-xs">{new Date(b.earned_at).toLocaleDateString()}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
            {/* Points History */}
            <div className="glass-card p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-white font-semibold">Points History</h3>
                    {summary && (
                        <span className="text-amber-400 font-bold text-sm">{summary.total_points.toLocaleString()} pts total</span>
                    )}
                </div>

                {/* By type summary */}
                {summary?.by_type?.length > 0 && (
                    <div className="grid grid-cols-3 gap-3">
                        {summary.by_type.map(t => (
                            <div key={t.waste_type} className="glass-card p-3 text-center">
                                <p className="text-white font-semibold">{t.pts}</p>
                                <p className="text-white/40 text-xs capitalize mt-0.5">{t.waste_type}</p>
                                <p className="text-white/25 text-xs">{t.uploads} upload{t.uploads !== 1 ? 's' : ''}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Event timeline */}
                {history.length === 0 ? (
                    <p className="text-white/30 text-sm text-center py-4">No points earned yet — upload some waste!</p>
                ) : (
                    <div className="space-y-1 max-h-72 overflow-y-auto pr-1">
                        {history.map((ev, i) => (
                            <motion.div key={ev.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                                className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-7 h-7 rounded-full bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-400 text-xs font-bold flex-shrink-0">
                                        +{ev.points}
                                    </span>
                                    <div>
                                        <p className="text-white/80 text-sm capitalize">{ev.reason}</p>
                                        <p className="text-white/30 text-xs">{new Date(ev.created_at).toLocaleString()}</p>
                                    </div>
                                </div>
                                <span className="text-amber-400 font-bold text-sm">+{ev.points}</span>
                            </motion.div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
