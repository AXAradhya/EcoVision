import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    return (
        <div className="flex h-screen bg-eco-mesh overflow-hidden">
            <Sidebar role="admin" open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Navbar onMenuToggle={() => setSidebarOpen(o => !o)} isAdmin />
                <main className="flex-1 overflow-y-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
