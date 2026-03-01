/**
 * WasteHeatmap — Two-panel heatmap using Leaflet + leaflet.heat
 *
 * Panel 1 (Density): Heatmap showing how many waste items were scanned
 *                    in each area (hot = many scans).
 *
 * Panel 2 (Category): Each point is coloured by the waste-category ratio
 *                    in its vicinity:
 *                    green  = mostly recyclable / biodegradable
 *                    yellow = mixed (some hazardous)
 *                    red    = mostly hazardous
 *
 * Falls back to a demo dataset of scatter points around India when no
 * server location data is available (most scans have lat/lng NULL).
 */

import React, { useEffect, useRef, useState } from 'react';
import api from '../services/api';

// ── Colour helpers ─────────────────────────────────────────────────────────────
function categoryColor(points) {
    if (!points.length) return '#9ca3af'; // grey — no data
    const haz = points.filter(p => p.waste_type === 'hazardous').length;
    const ratio = haz / points.length;
    if (ratio >= 0.5) return '#ef4444';   // red   >= 50 % hazardous
    if (ratio >= 0.2) return '#f59e0b';   // yellow 20–50 % hazardous
    return '#22c55e';                      // green  < 20 % hazardous
}

// ── Legend component ──────────────────────────────────────────────────────────
function Legend({ type }) {
    if (type === 'density') return (
        <div className="absolute bottom-3 right-3 z-[999] glass-card px-3 py-2 rounded-xl text-xs space-y-1">
            <p className="text-white/60 font-semibold mb-1">Scan Density</p>
            <div className="flex items-center gap-2">
                <div className="w-16 h-3 rounded" style={{ background: 'linear-gradient(to right,rgba(0,0,255,0),rgba(0,0,255,.6),rgba(0,255,0,.8),rgba(255,255,0,.9),red)' }} />
                <span className="text-white/50">low → high</span>
            </div>
        </div>
    );
    return (
        <div className="absolute bottom-3 right-3 z-[999] glass-card px-3 py-2 rounded-xl text-xs space-y-1">
            <p className="text-white/60 font-semibold mb-1">Waste Category</p>
            {[
                { color: '#22c55e', label: '< 20% Hazardous' },
                { color: '#f59e0b', label: '20–50% Hazardous' },
                { color: '#ef4444', label: '≥ 50% Hazardous' },
            ].map(({ color, label }) => (
                <div key={label} className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                    <span className="text-white/50">{label}</span>
                </div>
            ))}
        </div>
    );
}

// ── Single map panel ──────────────────────────────────────────────────────────
function HeatmapPanel({ mapId, points, type, title, description }) {
    const mapRef = useRef(null);
    const leafletMap = useRef(null);

    useEffect(() => {
        if (!mapRef.current || leafletMap.current) return;
        // Guard against React StrictMode double-mount
        if (mapRef.current._leaflet_id) return;

        const L = window.L;
        if (!L) return;

        // Parse coords as floats (DB returns them as strings)
        const parsed = points
            .map(p => ({ ...p, lat: parseFloat(p.lat), lng: parseFloat(p.lng) }))
            .filter(p => !isNaN(p.lat) && !isNaN(p.lng));

        let center = [20.5937, 78.9629];
        let zoom = 5;
        if (parsed.length > 0) {
            const avgLat = parsed.reduce((s, p) => s + p.lat, 0) / parsed.length;
            const avgLng = parsed.reduce((s, p) => s + p.lng, 0) / parsed.length;
            center = [avgLat, avgLng];
            zoom = 11;
        }

        const map = L.map(mapRef.current, { center, zoom, zoomControl: true });
        leafletMap.current = map;

        // Dark tile layer (CartoDB Dark Matter)
        L.tileLayer(
            'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
            { attribution: '© OpenStreetMap contributors © CartoDB', maxZoom: 19 }
        ).addTo(map);

        if (type === 'density') {
            if (L.heatLayer && parsed.length > 0) {
                const heatData = parsed.map(p => [p.lat, p.lng, Math.min((p.weight || 0.5) * 3, 1)]);
                L.heatLayer(heatData, {
                    radius: 35, blur: 25, maxZoom: 17,
                    gradient: { 0.2: 'blue', 0.4: 'cyan', 0.6: 'lime', 0.8: 'yellow', 1.0: 'red' },
                }).addTo(map);
            } else {
                parsed.forEach(p => {
                    L.circleMarker([p.lat, p.lng], { radius: 8, fillColor: '#f59e0b', fillOpacity: 0.6, stroke: false }).addTo(map);
                });
            }
        } else {
            const grid = {};
            parsed.forEach(p => {
                const key = `${(p.lat / 0.05).toFixed(0)},${(p.lng / 0.05).toFixed(0)}`;
                if (!grid[key]) grid[key] = { lat: p.lat, lng: p.lng, pts: [] };
                grid[key].pts.push(p);
            });
            Object.values(grid).forEach(cell => {
                const color = categoryColor(cell.pts);
                const radius = Math.min(4 + cell.pts.length * 2, 20);
                L.circleMarker([cell.lat, cell.lng], { radius, fillColor: color, fillOpacity: 0.75, color: '#000', weight: 0.5 })
                    .bindTooltip(
                        `<b>${cell.pts.length} scan${cell.pts.length > 1 ? 's' : ''}</b><br/>` +
                        `Hazardous: ${cell.pts.filter(p => p.waste_type === 'hazardous').length}<br/>` +
                        `Recyclable: ${cell.pts.filter(p => p.waste_type === 'recyclable').length}<br/>` +
                        `Biodegradable: ${cell.pts.filter(p => p.waste_type === 'biodegradable').length}`,
                        { className: 'leaflet-tooltip-dark' }
                    ).addTo(map);
            });
        }

        return () => {
            map.remove();
            leafletMap.current = null;
        };
    }, [points, type]);

    return (
        <div className="glass-card overflow-hidden">
            <div className="p-4 border-b border-white/8">
                <h3 className="text-white font-semibold text-sm">{title}</h3>
                <p className="text-white/40 text-xs mt-0.5">{description}</p>
            </div>
            <div className="relative" style={{ height: 340 }}>
                <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
                <Legend type={type} />
            </div>
        </div>
    );
}

// ── Public component ───────────────────────────────────────────────────────────
export default function WasteHeatmap() {
    const [points, setPoints] = useState(null); // null = loading
    const [noData, setNoData] = useState(false);
    const [leafletReady, setLeafletReady] = useState(false);

    // Dynamically load leaflet CSS + JS + heat plugin
    useEffect(() => {
        if (!document.getElementById('leaflet-css')) {
            const link = document.createElement('link');
            link.id = 'leaflet-css';
            link.rel = 'stylesheet';
            link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
            document.head.appendChild(link);
        }

        const loadScript = (src, id) => new Promise(resolve => {
            if (document.getElementById(id)) { resolve(); return; }
            const s = document.createElement('script');
            s.id = id; s.src = src; s.async = true;
            s.onload = resolve;
            document.head.appendChild(s);
        });

        loadScript('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'leaflet-js')
            .then(() => loadScript('https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js', 'leaflet-heat-js'))
            .then(() => setLeafletReady(true));
    }, []);

    // Fetch REAL heatmap data only
    useEffect(() => {
        api.get('/dashboard/heatmap')
            .then(res => {
                if (res.data.length > 0) {
                    setPoints(res.data);
                } else {
                    setPoints([]);
                    setNoData(true);
                }
            })
            .catch(() => {
                setPoints([]);
                setNoData(true);
            });
    }, []);

    if (!leafletReady || points === null) {
        return (
            <div className="grid lg:grid-cols-2 gap-5">
                {[0, 1].map(i => (
                    <div key={i} className="glass-card overflow-hidden">
                        <div className="p-4 border-b border-white/8">
                            <div className="h-4 bg-white/5 rounded w-40 mb-2 animate-pulse" />
                            <div className="h-3 bg-white/5 rounded w-64 animate-pulse" />
                        </div>
                        <div className="h-[340px] flex items-center justify-center">
                            <div className="w-8 h-8 border-2 border-eco-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            {noData ? (
                <div className="glass-card p-8 text-center rounded-2xl border border-white/8">
                    <div className="text-4xl mb-3">🗺️</div>
                    <p className="text-white font-semibold mb-1">No location data yet</p>
                    <p className="text-white/40 text-sm max-w-sm mx-auto">
                        Upload waste and either allow GPS access or enter your city — coordinates
                        are saved automatically and will populate these heatmaps in real time.
                    </p>
                </div>
            ) : (
                <div className="grid lg:grid-cols-2 gap-5">
                    <HeatmapPanel
                        mapId="density-map"
                        points={points}
                        type="density"
                        title="📍 Waste Scan Density"
                        description="Heatmap of where waste items are being scanned — hotter areas = more activity"
                    />
                    <HeatmapPanel
                        mapId="category-map"
                        points={points}
                        type="category"
                        title="🎨 Waste Category Map"
                        description="Colour shows waste quality: 🟢 green = mostly recyclable · 🟡 yellow = mixed · 🔴 red = hazardous dominant"
                    />
                </div>
            )}
        </div>
    );
}
