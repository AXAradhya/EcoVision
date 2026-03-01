import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../../services/api';
import ConfidenceMeter from '../../components/ConfidenceMeter';

const CARBON_MAP = { biodegradable: 0.5, recyclable: 2.5, hazardous: 1.0 };
const TYPE_COLORS = {
    biodegradable: 'bg-eco-500/20 text-eco-400 border-eco-500/40',
    recyclable: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    hazardous: 'bg-red-500/20  text-red-400  border-red-500/40',
};
const TYPE_ICONS = { biodegradable: '🌿', recyclable: '♻️', hazardous: '⚠️' };

// ── Geocoding helper: city name → lat/lng ─────────────────────────────────────
async function geocodeCity(city) {
    try {
        const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
        const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
        const data = await res.json();
        if (data.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    } catch { /* silent */ }
    return null;
}

export default function Upload() {
    const [mode, setMode] = useState('upload');
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [weight, setWeight] = useState('');
    const [unit, setUnit] = useState('kg');     // 'kg' | 'grams'
    const [note, setNote] = useState('');
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    // Location state
    const [lat, setLat] = useState(null);
    const [lng, setLng] = useState(null);
    const [locStatus, setLocStatus] = useState('idle');   // idle | requesting | granted | denied | manual
    const [cityInput, setCityInput] = useState('');
    const [geocoding, setGeocoding] = useState(false);
    const [locLabel, setLocLabel] = useState('');

    const webcamRef = useRef(null);

    // ── Request GPS on mount ────────────────────────────────────────────────────
    useEffect(() => {
        if (!navigator.geolocation) {
            setLocStatus('denied');
            return;
        }
        setLocStatus('requesting');
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setLat(pos.coords.latitude);
                setLng(pos.coords.longitude);
                setLocStatus('granted');
                setLocLabel(`GPS: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
            },
            () => {
                setLocStatus('denied');
            },
            { timeout: 8000 }
        );
    }, []);

    // ── Geocode city name ───────────────────────────────────────────────────────
    const handleCitySubmit = async () => {
        if (!cityInput.trim()) return;
        setGeocoding(true);
        const result = await geocodeCity(cityInput.trim());
        setGeocoding(false);
        if (result) {
            setLat(result.lat);
            setLng(result.lng);
            setLocStatus('manual');
            setLocLabel(`📍 ${cityInput.trim()}`);
            toast.success(`Location set to ${cityInput.trim()}`);
        } else {
            toast.error('City not found — try a more specific name');
        }
    };

    // ── Weight in kg (always send kg to backend) ────────────────────────────────
    const weightKg = () => {
        const v = parseFloat(weight);
        if (isNaN(v) || v <= 0) return null;
        return unit === 'grams' ? v / 1000 : v;
    };

    const weightLabel = unit === 'kg' ? 'kg' : 'grams';

    // ── Drop / file select ─────────────────────────────────────────────────────
    const onDrop = useCallback((accepted) => {
        const f = accepted[0];
        if (!f) return;
        setFile(f);
        setPreview(URL.createObjectURL(f));
        setResult(null);
        setNote('');
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, accept: { 'image/*': [] }, maxFiles: 1,
    });

    // ── Camera capture ───────────────────────────────────────────────────────────
    const capturePhoto = () => {
        const imageSrc = webcamRef.current.getScreenshot();
        fetch(imageSrc).then(r => r.blob()).then(blob => {
            const f = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
            setFile(f);
            setPreview(imageSrc);
            setResult(null);
            setNote('');
            setMode('upload');
            toast.success('Photo captured!');
        });
    };

    // ── Submit ───────────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) return toast.error('Please select or capture an image');
        const wKg = weightKg();
        if (!wKg) return toast.error(`Enter a valid weight in ${weightLabel}`);
        setLoading(true);
        try {
            const fd = new FormData();
            fd.append('image', file);
            fd.append('weight', wKg);
            if (note.trim()) fd.append('note', note.trim());
            if (lat) fd.append('lat', lat);
            if (lng) fd.append('lng', lng);
            const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
            setResult(data.record);
            toast.success(`Classified as ${data.record.waste_type}! +${data.record.points_earned} pts`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upload failed');
        } finally {
            setLoading(false);
        }
    };

    // ── Location status badge ─────────────────────────────────────────────────
    const LocBadge = () => {
        if (locStatus === 'requesting') return (
            <span className="flex items-center gap-1.5 text-xs text-amber-400/80">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                Requesting location…
            </span>
        );
        if (locStatus === 'granted' || locStatus === 'manual') return (
            <span className="flex items-center gap-1.5 text-xs text-eco-400">
                <span className="w-2 h-2 rounded-full bg-eco-400" />
                {locLabel}
            </span>
        );
        return null;
    };

    // ── Estimated carbon preview ──────────────────────────────────────────────
    const wKgPreview = weightKg();
    const estCarbon = wKgPreview ? (CARBON_MAP.recyclable * wKgPreview).toFixed(2) : null;

    return (
        <div className="max-w-3xl mx-auto space-y-6 animate-fade-in px-4 sm:px-0">
            {/* Header */}
            <div>
                <h1 className="font-display font-bold text-2xl text-white">Upload Waste</h1>
                <p className="text-white/50 text-sm mt-1">Upload or capture a photo — AI identifies the product and classifies the waste type</p>
            </div>

            {/* Mode toggle */}
            <div className="flex gap-3">
                {[
                    { key: 'upload', label: 'Upload File', icon: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />, icon2: <><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" /></> },
                    { key: 'camera', label: 'Live Camera', icon: <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />, icon2: <circle cx="12" cy="13" r="4" /> },
                ].map(({ key, label, icon, icon2 }) => (
                    <button key={key} onClick={() => setMode(key)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all border flex items-center justify-center gap-2 ${mode === key ? 'bg-eco-500/20 border-eco-500/50 text-eco-300' : 'bg-white/5 border-white/15 text-white/50 hover:bg-white/10'}`}>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">{icon}{icon2}</svg>
                        {label}
                    </button>
                ))}
            </div>

            {/* Upload zone or Camera */}
            <AnimatePresence mode="wait">
                {mode === 'upload' ? (
                    <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {!preview ? (
                            <div {...getRootProps()}
                                className={`glass-card p-12 text-center cursor-pointer transition-all border-2 border-dashed ${isDragActive ? 'border-eco-500/60 bg-eco-500/10' : 'border-white/15 hover:border-eco-500/40 hover:bg-white/5'}`}>
                                <input {...getInputProps()} />
                                <div className="w-16 h-16 rounded-2xl bg-eco-500/10 border border-eco-500/20 flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-eco-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                                    </svg>
                                </div>
                                <p className="text-white font-medium mb-1">{isDragActive ? 'Drop it here!' : 'Drag & drop a waste image'}</p>
                                <p className="text-white/40 text-sm">JPEG, PNG, WebP — AI will identify the product</p>
                            </div>
                        ) : (
                            <div className="relative glass-card overflow-hidden">
                                <img src={preview} alt="Preview" className="w-full max-h-72 object-contain bg-black/30" />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-dark-900/80 to-transparent p-3">
                                    <p className="text-white/70 text-xs">Image ready for AI analysis</p>
                                </div>
                                <button onClick={() => { setPreview(null); setFile(null); setResult(null); setNote(''); }}
                                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-dark-900/80 flex items-center justify-center text-white hover:bg-red-500/80 transition-colors">✕</button>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div key="camera" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="glass-card overflow-hidden">
                        {/* Full aspect-ratio camera — let webcam determine its own height */}
                        <div className="w-full bg-black flex items-center justify-center" style={{ aspectRatio: '4/3' }}>
                            <Webcam
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                screenshotQuality={0.95}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                videoConstraints={{
                                    facingMode: 'environment',
                                    width: { ideal: 1920 },
                                    height: { ideal: 1440 },
                                    aspectRatio: 4 / 3,
                                }}
                            />
                        </div>
                        <div className="p-4 flex gap-3">
                            <button onClick={capturePhoto} className="btn-primary flex-1 flex items-center justify-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <circle cx="12" cy="12" r="3" /><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                </svg>
                                Capture Photo
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Form */}
            <form onSubmit={handleSubmit} className="glass-card p-5 space-y-5">

                {/* Note */}
                <div>
                    <label className="block text-white/70 text-sm font-medium mb-1.5">
                        <span className="flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-eco-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            Add a note
                            <span className="text-white/35 font-normal text-xs">(optional — helps AI with edge cases)</span>
                        </span>
                    </label>
                    <textarea rows={2} placeholder="e.g. Used motor oil container, or mixed plastic and metal item"
                        className="input-field resize-none text-sm w-full" value={note}
                        onChange={e => setNote(e.target.value)} maxLength={200} />
                    <div className="flex items-center justify-between mt-1">
                        <p className="text-white/30 text-xs">Tip: describe the material, condition, or what type of waste it is</p>
                        {note && <p className="text-white/30 text-xs">{note.length}/200</p>}
                    </div>
                </div>

                {/* Weight with Kg / Grams toggle */}
                <div>
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-white/70 text-sm font-medium">Estimated Weight</label>
                        {/* Unit toggle pill */}
                        <div className="flex bg-white/5 border border-white/10 rounded-lg overflow-hidden text-xs">
                            {['kg', 'grams'].map(u => (
                                <button key={u} type="button" onClick={() => setUnit(u)}
                                    className={`px-3 py-1.5 font-semibold transition-all ${unit === u ? 'bg-eco-500 text-white' : 'text-white/40 hover:text-white/70'}`}>
                                    {u === 'kg' ? 'kg' : 'g'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="relative">
                        <input type="number" step={unit === 'kg' ? '0.01' : '1'} min="0.01" max={unit === 'kg' ? '1000' : '1000000'}
                            placeholder={unit === 'kg' ? 'e.g. 0.5' : 'e.g. 500'}
                            className="input-field pr-16" value={weight}
                            onChange={e => setWeight(e.target.value)} />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 text-sm font-medium pointer-events-none">
                            {unit === 'kg' ? 'kg' : 'g'}
                        </span>
                    </div>
                    {/* Slider */}
                    <input type="range" min="0" max={unit === 'kg' ? '50' : '50000'} step={unit === 'kg' ? '0.1' : '100'}
                        value={weight || 0}
                        onChange={e => setWeight(e.target.value)}
                        className="w-full mt-2 accent-eco-500 cursor-pointer" />
                    <div className="flex justify-between text-white/20 text-xs mt-0.5">
                        <span>0</span>
                        <span>{unit === 'kg' ? '25 kg' : '25,000 g'}</span>
                        <span>{unit === 'kg' ? '50 kg' : '50,000 g'}</span>
                    </div>
                </div>

                {estCarbon && (
                    <div className="bg-eco-500/10 border border-eco-500/20 rounded-xl p-3 text-sm text-white/70">
                        Est. carbon saving: <span className="text-eco-400 font-bold">{estCarbon} kg CO₂</span>
                        {' '}(if recyclable) · Weight: <span className="text-white/60">{wKgPreview?.toFixed(3)} kg</span>
                    </div>
                )}

                {/* Location section */}
                <div className="border-t border-white/8 pt-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-white/70 text-sm font-medium flex items-center gap-1.5">
                            <svg className="w-3.5 h-3.5 text-eco-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
                            </svg>
                            Location
                        </label>
                        <LocBadge />
                    </div>

                    {/* Show manual city input once GPS is denied */}
                    {(locStatus === 'denied' || locStatus === 'manual') && (
                        <div className="space-y-2">
                            {locStatus === 'denied' && (
                                <p className="text-amber-400/80 text-xs flex items-center gap-1.5">
                                    <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                                    </svg>
                                    GPS not available — enter your city to appear on heatmaps
                                </p>
                            )}
                            <div className="flex gap-2">
                                <input type="text" placeholder="e.g. Mumbai, Delhi, Bangalore…"
                                    className="input-field flex-1 text-sm"
                                    value={cityInput} onChange={e => setCityInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleCitySubmit())} />
                                <button type="button" onClick={handleCitySubmit} disabled={geocoding || !cityInput.trim()}
                                    className="px-4 py-2 rounded-xl bg-eco-500/20 border border-eco-500/40 text-eco-300 text-sm font-medium hover:bg-eco-500/30 transition-all disabled:opacity-50">
                                    {geocoding ? '…' : 'Set'}
                                </button>
                            </div>
                            {locStatus === 'manual' && lat && (
                                <p className="text-white/30 text-xs">Coordinates: {lat.toFixed(4)}, {lng.toFixed(4)}</p>
                            )}
                        </div>
                    )}
                    {locStatus === 'granted' && (
                        <p className="text-white/30 text-xs">Your GPS coordinates will be saved with this upload to populate the waste heatmap</p>
                    )}
                    {locStatus === 'idle' && (
                        <p className="text-white/30 text-xs">Waiting for location…</p>
                    )}
                </div>

                <button type="submit" disabled={loading || !file}
                    className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3">
                    {loading
                        ? <><span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> AI Analysing Image...</>
                        : <><svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg> Analyse & Classify Waste</>
                    }
                </button>
            </form>

            {/* Result */}
            <AnimatePresence>
                {result && (
                    <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-4">
                        <div className="glass-card p-5 border border-eco-500/25">
                            <p className="text-eco-400/70 text-xs uppercase tracking-widest font-semibold mb-4 flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
                                AI Product Identification
                            </p>
                            <div className="flex flex-col sm:flex-row items-start gap-4">
                                {preview && (
                                    <img src={preview} alt="Analysed"
                                        className="w-full sm:w-24 h-48 sm:h-24 rounded-xl object-cover flex-shrink-0 border border-white/10" />
                                )}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap mb-2">
                                        <h2 className="text-white font-bold text-xl">{result.product_name || 'Waste Item'}</h2>
                                        <span className={`text-xs font-bold px-3 py-0.5 rounded-full border capitalize ${TYPE_COLORS[result.waste_type]}`}>
                                            {TYPE_ICONS[result.waste_type]} {result.waste_type}
                                        </span>
                                    </div>
                                    {result.product_description && (
                                        <p className="text-white/60 text-sm mb-3 leading-relaxed">{result.product_description}</p>
                                    )}
                                    {result.disposal_tip && (
                                        <div className="flex items-start gap-2 bg-eco-500/10 border border-eco-500/20 rounded-xl px-3 py-2.5 text-sm">
                                            <svg className="w-4 h-4 text-eco-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                            </svg>
                                            <span className="text-eco-300"><span className="font-semibold">Disposal: </span>{result.disposal_tip}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {result.reasoning && (
                                <p className="text-white/25 text-xs mt-3 italic border-t border-white/5 pt-3">
                                    AI reasoning: {result.reasoning}
                                </p>
                            )}
                        </div>

                        <ConfidenceMeter wasteType={result.waste_type} confidence={result.confidence} />

                        <div className="grid grid-cols-3 gap-3 sm:gap-4">
                            {[
                                { label: 'CO₂ Saved', val: `${result.carbon_saved} kg`, color: 'text-eco-400' },
                                { label: 'Points Earned', val: `+${result.points_earned}`, color: 'text-amber-400' },
                                { label: 'Weight', val: `${result.weight} kg`, color: 'text-blue-400' },
                            ].map(({ label, val, color }) => (
                                <div key={label} className="glass-card p-4 text-center">
                                    <p className={`font-bold text-base sm:text-lg ${color}`}>{val}</p>
                                    <p className="text-white/40 text-xs mt-0.5">{label}</p>
                                </div>
                            ))}
                        </div>

                        {/* Points Breakdown */}
                        {result.points_breakdown?.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                                className="glass-card p-4 border border-amber-500/20"
                            >
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-amber-400/80 text-xs uppercase tracking-widest font-semibold flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>
                                        Points Earned
                                    </p>
                                    {result.streak_days >= 2 && (
                                        <span className="text-xs bg-orange-500/20 border border-orange-500/30 text-orange-400 px-2 py-0.5 rounded-full font-semibold">
                                            🔥 {result.streak_days}-day streak!
                                        </span>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    {result.points_breakdown.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between text-sm">
                                            <span className="text-white/60 capitalize">{item.label}</span>
                                            <span className="text-amber-400 font-bold">+{item.points}</span>
                                        </div>
                                    ))}
                                    <div className="border-t border-white/8 pt-2 flex items-center justify-between">
                                        <span className="text-white font-semibold">Total earned</span>
                                        <span className="text-amber-400 font-bold text-lg">+{result.points_earned} pts</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div className="glass-card px-4 py-2.5 flex items-center justify-between">
                            <p className="text-white/30 text-xs">Powered by: {result.model}</p>
                            <p className="text-eco-400 text-xs font-medium flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-eco-400 animate-pulse" />
                                Analysis complete
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
