import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { useAuth } from './context/AuthContext';

// Public
import Landing from './pages/Landing';
import Login from './pages/Login';

// User
import UserLayout from './layouts/UserLayout';
import Dashboard from './pages/user/Dashboard';
import Upload from './pages/user/Upload';
import Records from './pages/user/Records';
import Analytics from './pages/user/Analytics';
import Leaderboard from './pages/user/Leaderboard';
import Profile from './pages/user/Profile';
import GreenPoints from './pages/user/GreenPoints';

// Admin
import AdminLayout from './layouts/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminUsers from './pages/admin/AdminUsers';
import AdminWasteRecords from './pages/admin/AdminWasteRecords';
import AdminAIMonitor from './pages/admin/AdminAIMonitor';
import AdminSustainability from './pages/admin/AdminSustainability';

// Redirect unauthenticated users to /login
const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return null; // wait for localStorage restore before redirecting
  return token ? children : <Navigate to="/login" replace />;
};

// Redirect non-admins to /dashboard
const AdminRoute = ({ children }) => {
  const { token, user, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster position="top-right" toastOptions={{ style: { background: '#0d1a14', color: '#f0fdf4', border: '1px solid rgba(34,197,94,0.2)' } }} />
          <Routes>
            {/* Public */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />

            {/* User dashboard */}
            <Route path="/dashboard" element={<PrivateRoute><UserLayout /></PrivateRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="upload" element={<Upload />} />
              <Route path="records" element={<Records />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="leaderboard" element={<Leaderboard />} />
              <Route path="profile" element={<Profile />} />
              <Route path="green-points" element={<GreenPoints />} />
            </Route>

            {/* Admin panel */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
              <Route index element={<AdminOverview />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="waste-records" element={<AdminWasteRecords />} />
              <Route path="ai-monitor" element={<AdminAIMonitor />} />
              <Route path="sustainability" element={<AdminSustainability />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
