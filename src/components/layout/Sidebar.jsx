import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, LayoutDashboard, BookOpen, Users, CreditCard, Activity,
  User, Settings, MessageSquare, LogOut, Library, BookMarked, Tablet
} from 'lucide-react';
import { useAuth } from '../../App';

const Sidebar = () => {
  const [open, setOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userRole, logout } = useAuth();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isAdmin = userRole === 'admin';
  const prefix = isAdmin ? '/admin' : '/user';

  const upperNav = isAdmin
    ? [
        { name: 'Dashboard', path: `${prefix}/dashboard`, icon: LayoutDashboard },
        { name: 'Catalog', path: `${prefix}/catalog`, icon: BookOpen },
        { name: 'Members', path: `${prefix}/members`, icon: Users },
        { name: 'Records', path: `${prefix}/records`, icon: CreditCard },
        { name: 'Logs', path: `${prefix}/logs`, icon: Activity },
      ]
    : [
        { name: 'Dashboard', path: `${prefix}/dashboard`, icon: LayoutDashboard },
        { name: 'Catalog', path: `${prefix}/catalog`, icon: BookOpen },
        { name: 'Ebooks', path: `${prefix}/ebooks`, icon: Tablet },
        { name: 'My Books', path: `${prefix}/borrowed`, icon: BookMarked },
        { name: 'My Fines', path: `${prefix}/fines`, icon: CreditCard },
      ];

  const lowerNav = [
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Support', path: '/support', icon: MessageSquare },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleNav = (path) => {
    navigate(path);
    setOpen(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
  };

  if (isMobile) {
    return (
      <>
        {/* Floating trigger button - mobile only */}
        <button
          onClick={() => setOpen(true)}
          style={{
            position: 'fixed',
            top: '1.25rem',
            left: '1.25rem',
            zIndex: 45,
            padding: '0.25rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'var(--color-on-surface)'
          }}
        >
          <Menu size={26} />
        </button>

        {/* Overlay */}
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setOpen(false)}
                style={{
                  position: 'fixed', inset: 0, zIndex: 55,
                  backgroundColor: 'rgba(0,0,0,0.5)'
                }}
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                style={{
                  position: 'fixed',
                  top: 0, left: 0, bottom: 0,
                  width: '280px',
                  maxWidth: '85vw',
                  zIndex: 60,
                  backgroundColor: 'rgba(25, 26, 35, 0.95)',
                  backdropFilter: 'blur(20px)',
                  borderRight: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden'
                }}
              >
                {/* Header */}
                <div style={{
                  padding: '1.25rem 1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid var(--color-outline-variant)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Library size={18} color="var(--color-primary)" />
                    <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-primary)' }}>Librafolio</span>
                  </div>
                  <button onClick={() => setOpen(false)} style={{ color: 'var(--color-on-surface-variant)' }}>
                    <X size={18} />
                  </button>
                </div>

                {/* Upper Nav */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 0.5rem' }}>
                  {upperNav.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <button
                        key={item.name}
                        onClick={() => handleNav(item.path)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isActive ? 'rgba(79, 172, 254, 0.15)' : 'transparent',
                          color: isActive ? '#4facfe' : 'var(--color-on-surface-variant)',
                          fontSize: '0.9rem', fontWeight: isActive ? 600 : 500, width: '100%',
                          transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)', textAlign: 'left',
                        }}
                      >
                        <Icon size={18} />
                        {item.name}
                      </button>
                    );
                  })}
                </div>

                {/* Lower Nav */}
                <div style={{
                  borderTop: '1px solid var(--color-outline-variant)',
                  padding: '0.75rem 0.5rem'
                }}>
                  {lowerNav.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <button
                        key={item.name}
                        onClick={() => handleNav(item.path)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-full)',
                          backgroundColor: isActive ? 'rgba(79, 172, 254, 0.15)' : 'transparent',
                          color: isActive ? '#4facfe' : 'var(--color-on-surface-variant)',
                          fontSize: '0.9rem', fontWeight: isActive ? 600 : 500, width: '100%',
                          transition: 'all 0.2s cubic-bezier(0.25, 0.8, 0.25, 1)', textAlign: 'left',
                        }}
                      >
                        <Icon size={18} />
                        {item.name}
                      </button>
                    );
                  })}

                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '0.7rem 1rem',
                      borderRadius: 'var(--radius-full)',
                      color: 'var(--color-error)',
                      fontSize: '0.9rem', fontWeight: 500, width: '100%',
                      textAlign: 'left'
                    }}
                  >
                    <LogOut size={18} />
                    Logout
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Desktop JioHotstar Sidebar
  return (
    <nav className="hotstar-sidebar">
      <div className="hotstar-sidebar-bg" />
      
      {/* Top Logo / Avatar */}
      <div style={{ padding: '2rem 0 1.5rem', display: 'flex', justifyContent: 'center', width: '70px', flexShrink: 0 }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--color-primary-container)', color: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: '1.2rem', boxShadow: '0 0 15px rgba(79, 172, 254, 0.3)', flexShrink: 0 }}>
          {(user?.name || user?.displayName || 'U').charAt(0).toUpperCase()}
        </div>
      </div>

      {/* Main Links */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', marginTop: '1rem' }}>
        {upperNav.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`hotstar-nav-item ${isActive ? 'active' : ''}`}
            >
              <div className="hotstar-nav-icon">
                <Icon size={22} color={isActive ? '#fff' : 'currentColor'} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="hotstar-nav-text">{item.name}</span>
            </div>
          );
        })}
      </div>

      {/* Bottom Links */}
      <div style={{ paddingBottom: '1.5rem', display: 'flex', flexDirection: 'column' }}>
        {lowerNav.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <div
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`hotstar-nav-item ${isActive ? 'active' : ''}`}
            >
              <div className="hotstar-nav-icon">
                <Icon size={22} color={isActive ? '#fff' : 'currentColor'} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className="hotstar-nav-text">{item.name}</span>
            </div>
          );
        })}
        
        {/* Logout */}
        <div
          onClick={handleLogout}
          className="hotstar-nav-item"
          style={{ marginTop: '0.5rem' }}
        >
          <div className="hotstar-nav-icon">
            <LogOut size={22} color="var(--color-error)" />
          </div>
          <span className="hotstar-nav-text" style={{ color: 'var(--color-error)' }}>Logout</span>
        </div>
      </div>
    </nav>
  );
};

export default Sidebar;
