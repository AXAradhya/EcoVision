import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';

export default function AdminUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        api.get('/admin/users').then(r => setUsers(r.data)).finally(() => setLoading(false));
    }, []);

    const toggleBlock = async (id) => {
        try {
            const { data } = await api.put(`/admin/users/${id}/block`);
            setUsers(u => u.map(user => user.id === id ? { ...user, is_blocked: data.is_blocked } : user));
            toast.success(data.message);
        } catch { toast.error('Failed'); }
    };

    const deleteUser = async (id) => {
        if (!window.confirm('Delete this user permanently?')) return;
        try {
            await api.delete(`/admin/users/${id}`);
            setUsers(u => u.filter(user => user.id !== id));
            toast.success('User deleted');
        } catch { toast.error('Failed'); }
    };

    const filtered = users.filter(u =>
        u.name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="font-display font-bold text-2xl text-white">Users Management</h1>
                    <p className="text-white/50 text-sm">{users.length} registered users</p>
                </div>
                <input type="text" placeholder="🔍 Search users..." className="input-field max-w-xs text-sm"
                    value={search} onChange={e => setSearch(e.target.value)} />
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
                                <th>User</th><th>City</th><th>Points</th><th>Uploads</th><th>CO₂ Saved</th><th>Joined</th><th>Status</th><th>Actions</th>
                            </tr></thead>
                            <tbody>
                                {filtered.map(u => (
                                    <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 rounded-full bg-eco-500/20 flex items-center justify-center text-eco-400 font-bold text-sm">
                                                    {u.name?.[0]?.toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-white font-medium text-sm">{u.name}</p>
                                                    <p className="text-white/40 text-xs">{u.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="text-white/60">{u.city || '—'}</td>
                                        <td className="text-amber-400 font-medium">{u.points}</td>
                                        <td>{u.uploads}</td>
                                        <td className="text-eco-400">{parseFloat(u.total_carbon || 0).toFixed(2)} kg</td>
                                        <td className="text-white/50 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`stat-badge border text-xs ${u.is_blocked ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-eco-500/20 text-eco-400 border-eco-500/30'}`}>
                                                {u.is_blocked ? 'Blocked' : 'Active'}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => toggleBlock(u.id)}
                                                    className={`text-xs px-2 py-1 rounded-lg border transition-colors ${u.is_blocked ? 'bg-eco-500/20 border-eco-500/30 text-eco-400' : 'bg-red-500/20 border-red-500/30 text-red-400'
                                                        } hover:opacity-80`}>
                                                    {u.is_blocked ? 'Unblock' : 'Block'}
                                                </button>
                                                <button onClick={() => deleteUser(u.id)}
                                                    className="text-xs px-2 py-1 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20 transition-colors">
                                                    Delete
                                                </button>
                                            </div>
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
