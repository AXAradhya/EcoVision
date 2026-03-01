import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';

// ── Level definitions ─────────────────────────────────────────────────────────
const LEVELS = [
    { min: 0, max: 99, label: 'Eco Starter', icon: '🌱', color: 'from-green-600 to-green-800', textColor: 'text-green-400' },
    { min: 100, max: 299, label: 'Green Warrior', icon: '♻️', color: 'from-blue-600 to-blue-800', textColor: 'text-blue-400' },
    { min: 300, max: 699, label: 'Climate Champion', icon: '🌍', color: 'from-purple-600 to-purple-800', textColor: 'text-purple-400' },
    { min: 700, max: 1499, label: 'Sustainability Hero', icon: '🏆', color: 'from-amber-500 to-amber-700', textColor: 'text-amber-400' },
    { min: 1500, max: Infinity, label: 'EcoLens Legend', icon: '🌟', color: 'from-eco-500 to-eco-700', textColor: 'text-eco-400' },
];

function getLevel(pts) {
    return LEVELS.find(l => pts >= l.min && pts <= l.max) || LEVELS[0];
}

function getNextLevel(pts) {
    return LEVELS.find(l => l.min > pts) || null;
}

// ── Category badge colours ────────────────────────────────────────────────────
const CAT_COLORS = {
    discount: 'bg-blue-500/15 border-blue-500/30 text-blue-300',
    service: 'bg-eco-500/15 border-eco-500/30 text-eco-300',
    badge: 'bg-amber-500/15 border-amber-500/30 text-amber-300',
    donation: 'bg-purple-500/15 border-purple-500/30 text-purple-300',
};

// ── Reward Card ────────────────────────────────────────────────────────────────
function RewardCard({ reward, userPoints, onRedeem, redeeming }) {
    const canAfford = userPoints >= reward.points_cost;
    const outOfStock = reward.stock !== null && reward.stock === 0;
    const disabled = !canAfford || outOfStock || redeeming;

    return (
        <motion.div
            whileHover={!disabled ? { scale: 1.02, y: -2 } : {}}
            className={`glass-card p-5 flex flex-col gap-3 border transition-all ${canAfford && !outOfStock
                    ? 'border-white/12 hover:border-eco-500/40'
                    : 'border-white/6 opacity-60'
                }`}
        >
            <div className="flex items-start justify-between">
                <div className="text-3xl">{reward.icon}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize ${CAT_COLORS[reward.category] || CAT_COLORS.discount}`}>
                    {reward.category}
                </span>
            </div>
            <div className="flex-1">
                <h3 className="text-white font-semibold text-sm leading-snug">{reward.title}</h3>
                <p className="text-white/40 text-xs mt-1 leading-relaxed">{reward.description}</p>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/8">
                <div>
                    <p className="text-amber-400 font-bold text-lg leading-none">{reward.points_cost.toLocaleString()}</p>
                    <p className="text-white/30 text-xs">Green Points</p>
                </div>
                <div className="text-right">
                    {reward.stock !== null && (
                        <p className="text-white/25 text-xs mb-1">{reward.stock} left</p>
                    )}
                    <button
                        onClick={() => onRedeem(reward)}
                        disabled={disabled}
                        className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition-all ${outOfStock
                                ? 'bg-white/5 text-white/20 cursor-not-allowed'
                                : canAfford
                                    ? 'bg-eco-500 hover:bg-eco-400 text-white shadow-lg shadow-eco-900/30'
                                    : 'bg-white/5 text-white/30 cursor-not-allowed'
                            }`}
                    >
                        {outOfStock ? 'Out of Stock' : canAfford ? 'Redeem' : `Need ${reward.points_cost - userPoints} more`}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}

// ── Coupon modal ───────────────────────────────────────────────────────────────
function CouponModal({ coupon, onClose }) {
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.85, opacity: 0 }}
                className="glass-card p-8 max-w-sm w-full text-center border border-eco-500/30"
                onClick={e => e.stopPropagation()}
            >
                <div className="text-5xl mb-4">🎉</div>
                <h2 className="text-white font-bold text-xl mb-1">Reward Unlocked!</h2>
                <p className="text-white/50 text-sm mb-6">{coupon.reward}</p>

                <div className="bg-eco-500/10 border border-eco-500/30 rounded-2xl px-6 py-4 mb-4">
                    <p className="text-white/40 text-xs mb-1">Your Coupon Code</p>
                    <p className="font-mono text-eco-400 font-bold text-xl tracking-widest">{coupon.coupon_code}</p>
                </div>

                <p className="text-white/30 text-xs mb-6">
                    -{coupon.points_spent} pts deducted from your wallet.<br />
                    Show this code at checkout or in the partner app.
                </p>
                <button onClick={() => { navigator.clipboard?.writeText(coupon.coupon_code); toast.success('Code copied!'); }}
                    className="btn-primary w-full mb-2">Copy Code</button>
                <button onClick={onClose} className="text-white/40 text-sm hover:text-white/70 transition-colors">Close</button>
            </motion.div>
        </motion.div>
    );
}

// ── Main page ─────────────────────────────────────────────────────────────────
const FILTER_TABS = ['All', 'Discount', 'Service', 'Donation', 'Badge'];

export default function GreenPoints() {
    const [points, setPoints] = useState(null);
    const [catalog, setCatalog] = useState([]);
    const [history, setHistory] = useState([]);
    const [myRewards, setMyRewards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [tab, setTab] = useState('earn');    // 'earn' | 'redeem' | 'history'
    const [redeeming, setRedeeming] = useState(false);
    const [coupon, setCoupon] = useState(null);

    const load = useCallback(async () => {
        try {
            const [s, c, h, r] = await Promise.all([
                api.get('/points/summary'),
                api.get('/rewards/catalog'),
                api.get('/points/history'),
                api.get('/rewards/my'),
            ]);
            setPoints(s.data.total_points || 0);
            setCatalog(c.data);
            setHistory(h.data);
            setMyRewards(r.data);
        } catch { /* silent */ }
        finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleRedeem = async (reward) => {
        setRedeeming(true);
        try {
            const { data } = await api.post(`/rewards/redeem/${reward.id}`);
            setPoints(p => p - data.points_spent);
            setCoupon(data);
            toast.success(`${reward.title} redeemed!`);
            load(); // refresh catalog stock
        } catch (err) {
            toast.error(err.response?.data?.message || 'Redemption failed');
        } finally {
            setRedeeming(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
        </div>
    );

    const pts = points ?? 0;
    const level = getLevel(pts);
    const nextLvl = getNextLevel(pts);
    const progress = nextLvl ? Math.min(((pts - level.min) / (nextLvl.min - level.min)) * 100, 100) : 100;

    const filtered = filter === 'All' ? catalog : catalog.filter(r => r.category === filter.toLowerCase());

    const EARN_RULES = [
        { icon: '🌿', label: 'Biodegradable waste upload', pts: '10 pts' },
        { icon: '♻️', label: 'Recyclable waste upload', pts: '20 pts' },
        { icon: '⚠️', label: 'Hazardous waste upload', pts: '30 pts' },
        { icon: '⚖️', label: 'Upload weighing ≥ 1 kg', pts: '+5 pts' },
        { icon: '🏋️', label: 'Upload weighing ≥ 5 kg', pts: '+10 pts' },
        { icon: '☀️', label: 'First upload of the day', pts: '+10 pts' },
        { icon: '🔥', label: '2-day streak bonus', pts: '+4 pts' },
        { icon: '🔥', label: '7-day streak bonus', pts: '+14 pts' },
    ];

    return (
        <div className="space-y-6 animate-fade-in max-w-5xl mx-auto px-4 sm:px-0">
            {/* Header */}
            <div>
                <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
                    <span className="text-amber-400">⭐</span> Green Points
                </h1>
                <p className="text-white/50 text-sm mt-1">Earn points for every eco action · Redeem for real rewards across India</p>
            </div>

            {/* Wallet card */}
            <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${level.color} p-6 shadow-2xl`}>
                <div className="absolute inset-0 opacity-10"
                    style={{ backgroundImage: 'radial-gradient(circle at 70% 50%, white 0%, transparent 60%)' }} />
                <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-white/60 text-sm font-medium uppercase tracking-widest">Your Green Points</p>
                        <p className="text-white font-display font-bold text-5xl mt-1">{pts.toLocaleString()}</p>
                        <div className="flex items-center gap-2 mt-2">
                            <span className="text-2xl">{level.icon}</span>
                            <span className="text-white/80 font-semibold">{level.label}</span>
                        </div>
                    </div>
                    {nextLvl && (
                        <div className="w-full sm:w-52">
                            <div className="flex justify-between text-white/60 text-xs mb-1.5">
                                <span>Progress to {nextLvl.label}</span>
                                <span>{Math.round(progress)}%</span>
                            </div>
                            <div className="h-2.5 bg-black/20 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, ease: 'easeOut' }}
                                    className="h-full bg-white/80 rounded-full"
                                />
                            </div>
                            <p className="text-white/50 text-xs mt-1">{nextLvl.min - pts} pts to {nextLvl.label} {nextLvl.icon}</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Tab switcher */}
            <div className="flex gap-2 border-b border-white/8 pb-4">
                {[
                    { key: 'earn', label: 'How to Earn', icon: '⭐' },
                    { key: 'redeem', label: 'Rewards Store', icon: '🎁' },
                    { key: 'history', label: 'My Redemptions', icon: '📋' },
                ].map(({ key, label, icon }) => (
                    <button key={key} onClick={() => setTab(key)}
                        className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${tab === key
                                ? 'bg-eco-500/20 border-eco-500/40 text-eco-300'
                                : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
                            }`}>
                        <span>{icon}</span>{label}
                        {key === 'history' && myRewards.length > 0 && (
                            <span className="ml-1 bg-eco-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center">
                                {myRewards.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {/* Earn Rules tab */}
            {tab === 'earn' && (
                <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-3">
                        {EARN_RULES.map((rule, i) => (
                            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                className="glass-card px-4 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">{rule.icon}</span>
                                    <span className="text-white/70 text-sm">{rule.label}</span>
                                </div>
                                <span className="text-amber-400 font-bold text-sm whitespace-nowrap">{rule.pts}</span>
                            </motion.div>
                        ))}
                    </div>

                    {/* Level milestones */}
                    <div className="glass-card p-5">
                        <h3 className="text-white font-semibold mb-4">Level Milestones</h3>
                        <div className="space-y-3">
                            {LEVELS.map((l, i) => (
                                <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${pts >= l.min ? 'bg-eco-500/8 border-eco-500/25' : 'border-white/6 opacity-50'
                                    }`}>
                                    <span className="text-2xl">{l.icon}</span>
                                    <div className="flex-1">
                                        <p className="text-white font-medium text-sm">{l.label}</p>
                                        <p className="text-white/40 text-xs">{l.min.toLocaleString()} pts{l.max !== Infinity ? ` – ${l.max.toLocaleString()} pts` : '+'}</p>
                                    </div>
                                    {pts >= l.min && <span className="text-eco-400 text-xs font-semibold">✓ Reached</span>}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Rewards Store tab */}
            {tab === 'redeem' && (
                <div className="space-y-4">
                    {/* Category filter */}
                    <div className="flex gap-2 flex-wrap">
                        {FILTER_TABS.map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${filter === f
                                        ? 'bg-eco-500/20 border-eco-500/40 text-eco-300'
                                        : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'
                                    }`}>{f}</button>
                        ))}
                        <span className="ml-auto text-white/30 text-xs self-center">Balance: <b className="text-amber-400">{pts.toLocaleString()} pts</b></span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filtered.map((r, i) => (
                            <motion.div key={r.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                <RewardCard reward={r} userPoints={pts} onRedeem={handleRedeem} redeeming={redeeming} />
                            </motion.div>
                        ))}
                        {filtered.length === 0 && (
                            <p className="col-span-3 text-center text-white/30 py-12 text-sm">No rewards in this category yet</p>
                        )}
                    </div>
                </div>
            )}

            {/* My Redemptions tab */}
            {tab === 'history' && (
                <div className="space-y-3">
                    {myRewards.length === 0 ? (
                        <div className="glass-card p-10 text-center">
                            <div className="text-4xl mb-3">🎁</div>
                            <p className="text-white font-semibold mb-1">No redemptions yet</p>
                            <p className="text-white/40 text-sm">Visit the Rewards Store to redeem your first reward!</p>
                        </div>
                    ) : (
                        myRewards.map((r, i) => (
                            <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                                className="glass-card px-5 py-4 flex items-center gap-4">
                                <span className="text-2xl">{r.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-white font-medium text-sm">{r.title}</p>
                                    <p className="text-white/30 text-xs">{new Date(r.redeemed_at).toLocaleString()}</p>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className="font-mono text-eco-400 text-xs font-bold">{r.coupon_code}</p>
                                    <p className="text-red-400 text-xs">-{r.points_spent} pts</p>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            )}

            {/* Coupon modal */}
            <AnimatePresence>
                {coupon && <CouponModal coupon={coupon} onClose={() => setCoupon(null)} />}
            </AnimatePresence>
        </div>
    );
}
