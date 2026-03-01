import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '', city: '', role: 'user' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
        setLoading(true);
        try {
            const { data } = await api.post('/auth/register', form);
            login(data.user, data.token);
            toast.success(`Welcome to EcoVision, ${data.user.name}! 🌱`);
            navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    return (
        <div className="min-h-screen bg-eco-mesh flex items-center justify-center px-4 py-12">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-eco-700/8 rounded-full blur-3xl" />
            </div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="text-5xl mb-3 animate-float">🌱</div>
                    <h1 className="font-display font-bold text-3xl gradient-text">Join EcoVision</h1>
                    <p className="text-white/50 mt-1">Start your sustainability journey today</p>
                </div>

                <form onSubmit={handleSubmit} className="glass-card p-8 space-y-4">
                    <div>
                        <label className="block text-white/70 text-sm font-medium mb-2">Full Name</label>
                        <input type="text" placeholder="Aditya Sharma" required className="input-field" value={form.name} onChange={set('name')} />
                    </div>
                    <div>
                        <label className="block text-white/70 text-sm font-medium mb-2">Email</label>
                        <input type="email" placeholder="you@example.com" required className="input-field" value={form.email} onChange={set('email')} />
                    </div>
                    <div>
                        <label className="block text-white/70 text-sm font-medium mb-2">Password</label>
                        <input type="password" placeholder="At least 6 characters" required className="input-field" value={form.password} onChange={set('password')} />
                    </div>
                    <div>
                        <label className="block text-white/70 text-sm font-medium mb-2">City (optional)</label>
                        <input type="text" placeholder="Mumbai" className="input-field" value={form.city} onChange={set('city')} />
                    </div>

                    {/* Role selection */}
                    <div>
                        <label className="block text-white/70 text-sm font-medium mb-2">Account Type</label>
                        <div className="grid grid-cols-2 gap-3">
                            {['user', 'admin'].map(r => (
                                <button type="button" key={r}
                                    onClick={() => setForm({ ...form, role: r })}
                                    className={`py-3 rounded-xl border text-sm font-medium transition-all ${form.role === r
                                            ? 'bg-eco-500/25 border-eco-500/50 text-eco-300'
                                            : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'
                                        }`}
                                >
                                    {r === 'user' ? '👤 User' : '🔑 Admin'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary w-full mt-2 flex items-center justify-center gap-2">
                        {loading ? <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : '🌿'}
                        {loading ? 'Creating account...' : 'Create Account'}
                    </button>
                </form>

                <p className="text-center text-white/50 mt-6 text-sm">
                    Already have an account?{' '}
                    <Link to="/login" className="text-eco-400 hover:text-eco-300 font-medium">Sign in →</Link>
                </p>
            </motion.div>
        </div>
    );
}
