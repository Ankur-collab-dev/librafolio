import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { api } from './services/api';
import AppShell from './components/layout/AppShell';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AnimatedBackground from './components/layout/AnimatedBackground';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCatalog from './pages/admin/AdminCatalog';
import AdminMembers from './pages/admin/AdminMembers';
import AdminRecords from './pages/admin/AdminRecords';
import AdminLogs from './pages/admin/AdminLogs';

import UserDashboard from './pages/user/UserDashboard';
import UserCatalog from './pages/user/UserCatalog';
import UserEbooks from './pages/user/UserEbooks';
import UserBorrowed from './pages/user/UserBorrowed';
import UserFines from './pages/user/UserFines';

import Profile from './pages/Profile';
import BookDetail from './pages/BookDetail';
import Support from './pages/Support';
import SettingsPage from './pages/SettingsPage';
import EbookReader from './pages/EbookReader';

// Auth Context
export const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

// Theme Context
export const ThemeContext = createContext();
export const useTheme = () => useContext(ThemeContext);

// Route protection component
function ProtectedRoute({ children, allowedRole }) {
  const { user, loading } = useAuth();
  if (loading) return null; // Still checking session
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(() => localStorage.getItem('librafolio-theme') || 'dark');

  // Derived values for backward compatibility
  const userRole = user?.role || null;
  const memberId = user?.member_id || user?.id || user?.uid || null;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('librafolio-theme', theme);
  }, [theme]);

  // Restore session on mount (Simulated)
  useEffect(() => {
    const savedUser = localStorage.getItem('librafolio-user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('librafolio-user');
      }
    }
    setLoading(false);
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('librafolio-user', JSON.stringify(userData));
    setLoading(false);
  };

  const logout = async () => {
    localStorage.removeItem('librafolio-user');
    setUser(null);
  };

  // Backward compat: setUserRole / setMemberId
  const setUserRole = () => {};
  const setMemberId = () => {};

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <AuthContext.Provider value={{ user, userRole, memberId, setUserRole, setMemberId, login, logout, loading }}>
        <Router>
          <AnimatedBackground />
          <AppShell>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              <Route path="/admin/dashboard" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/catalog" element={<ProtectedRoute allowedRole="admin"><AdminCatalog /></ProtectedRoute>} />
              <Route path="/admin/members" element={<ProtectedRoute allowedRole="admin"><AdminMembers /></ProtectedRoute>} />
              <Route path="/admin/records" element={<ProtectedRoute allowedRole="admin"><AdminRecords /></ProtectedRoute>} />
              <Route path="/admin/logs" element={<ProtectedRoute allowedRole="admin"><AdminLogs /></ProtectedRoute>} />

              <Route path="/user/dashboard" element={<ProtectedRoute allowedRole="user"><UserDashboard /></ProtectedRoute>} />
              <Route path="/user/catalog" element={<ProtectedRoute allowedRole="user"><UserCatalog /></ProtectedRoute>} />
              <Route path="/user/ebooks" element={<ProtectedRoute allowedRole="user"><UserEbooks /></ProtectedRoute>} />
              <Route path="/user/borrowed" element={<ProtectedRoute allowedRole="user"><UserBorrowed /></ProtectedRoute>} />
              <Route path="/user/fines" element={<ProtectedRoute allowedRole="user"><UserFines /></ProtectedRoute>} />

              <Route path="/book/:id" element={<BookDetail />} />
              <Route path="/read/:bookId" element={<ProtectedRoute><EbookReader /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/support" element={<Support />} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
            </Routes>
          </AppShell>
        </Router>
      </AuthContext.Provider>
    </ThemeContext.Provider>
  );
}

export default App;
