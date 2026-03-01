import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Navbar({ onMenuToggle, isAdmin }) {
    const { user } = useAuth();
    const { isDark, toggle } = useTheme();
    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

    return (
        <header className="h-16 bg-dark-800/60 backdrop-blur-xl border-b border-white/10 flex items-center px-6 gap-4 flex-shrink-0 z-10 transition-colors duration-300">
            {/* Hamburger */}
            <button onClick={onMenuToggle}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/60 hover:text-white"
                aria-label="Toggle sidebar">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            </button>

            <div className="flex-1" />

            {/* Right side */}
            <div className="flex items-center gap-3">
                {isAdmin && (
                    <span className="stat-badge bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs">
                        Admin
                    </span>
                )}

                {/* Theme toggle */}
                <button
                    onClick={toggle}
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    className="w-9 h-9 rounded-xl border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:bg-white/10 hover:border-eco-500/30 transition-all duration-200"
                    aria-label="Toggle theme"
                >
                    {isDark ? (
                        /* Sun icon */
                        <svg className="w-4.5 h-4.5 w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="5" />
                            <line x1="12" y1="1" x2="12" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="23" />
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                            <line x1="1" y1="12" x2="3" y2="12" />
                            <line x1="21" y1="12" x2="23" y2="12" />
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                    ) : (
                        /* Moon icon */
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                    )}
                </button>

                {/* Avatar */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-eco-500 to-eco-700 flex items-center justify-center text-white text-xs font-bold shadow-md">
                        {initials}
                    </div>
                    <div className="hidden sm:block">
                        <p className="text-white text-sm font-medium leading-none">{user?.name}</p>
                        <p className="text-white/40 text-xs mt-0.5">{user?.email}</p>
                    </div>
                </div>
            </div>
        </header>
    );
}
