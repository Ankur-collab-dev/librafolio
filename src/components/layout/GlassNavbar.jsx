import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Library, LayoutDashboard, BookOpen, CreditCard, Activity, Users, Settings, MessageSquare, User, Menu, X, LogOut } from 'lucide-react';

const GlassNavbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Catalog', path: '/catalog', icon: BookOpen },
    { name: 'Members', path: '/members', icon: Users },
    { name: 'Records', path: '/records', icon: CreditCard },
    { name: 'Logs', path: '/logs', icon: Activity },
    { name: 'Profile', path: '/profile', icon: User },
    { name: 'Support', path: '/support', icon: MessageSquare },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  return (
    <>
      {/* Desktop Top Bar */}
      <header className="glass-panel" style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'none',
        padding: '0 1.5rem',
        height: '56px',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}
      id="desktop-nav"
      >
        <style>{`
          @media (min-width: 768px) {
            #desktop-nav { display: flex !important; }
          }
        `}</style>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <Library size={18} color="var(--color-primary)" />
          <span style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--color-primary)' }}>Librafolio</span>
        </div>

        <nav style={{ display: 'flex', gap: '0.25rem' }}>
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link key={item.name} to={item.path} style={{
                position: 'relative',
                padding: '0.4rem 0.7rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                color: isActive ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                fontWeight: 500,
                fontSize: '0.75rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: isActive ? 'var(--color-surface-bright)' : 'transparent',
                transition: 'all 0.2s'
              }}>
                <Icon size={14} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <button onClick={() => navigate('/')} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--color-on-surface-variant)', fontSize: '0.75rem' }}>
          <LogOut size={14} /> Logout
        </button>
      </header>

      {/* Mobile Bottom Tab Bar */}
      <nav className="glass-panel" style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        display: 'flex',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: '0.5rem 0',
        paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))',
        height: 'auto'
      }}
      id="mobile-nav"
      >
        <style>{`
          @media (min-width: 768px) {
            #mobile-nav { display: none !important; }
          }
        `}</style>

        {[navItems[0], navItems[1], navItems[4], navItems[5]].map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <button key={item.name} onClick={() => handleNav(item.path)} style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              color: isActive ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
              fontSize: '0.6rem',
              padding: '0.25rem 0.5rem',
              transition: 'color 0.2s',
              position: 'relative'
            }}>
              {isActive && <div style={{
                position: 'absolute', top: '-4px', width: '20px', height: '2px',
                backgroundColor: 'var(--color-primary)', borderRadius: '2px'
              }}/>}
              <Icon size={18} />
              <span>{item.name}</span>
            </button>
          );
        })}

        {/* More button */}
        <button onClick={() => setMobileOpen(true)} style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2px',
          color: 'var(--color-on-surface-variant)',
          fontSize: '0.6rem',
          padding: '0.25rem 0.5rem'
        }}>
          <Menu size={18} />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile Slide-up Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              style={{
                position: 'fixed', inset: 0, zIndex: 60,
                backgroundColor: 'rgba(0,0,0,0.6)'
              }}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="surface-high"
              style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                zIndex: 70,
                borderRadius: '1rem 1rem 0 0',
                padding: '1.5rem 1rem',
                maxHeight: '70vh',
                overflowY: 'auto'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Menu</span>
                <button onClick={() => setMobileOpen(false)}><X size={20} color="var(--color-on-surface-variant)" /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <button key={item.name} onClick={() => handleNav(item.path)} style={{
                      display: 'flex', alignItems: 'center', gap: '0.75rem',
                      padding: '0.75rem',
                      borderRadius: 'var(--radius-md)',
                      backgroundColor: isActive ? 'var(--color-surface-bright)' : 'transparent',
                      color: isActive ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                      fontSize: '0.85rem', fontWeight: 500, width: '100%'
                    }}>
                      <Icon size={18} />
                      {item.name}
                    </button>
                  );
                })}

                <div style={{ height: '1px', backgroundColor: 'var(--color-outline-variant)', margin: '0.5rem 0' }} />

                <button onClick={() => { navigate('/'); setMobileOpen(false); }} style={{
                  display: 'flex', alignItems: 'center', gap: '0.75rem',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  color: 'var(--color-error)',
                  fontSize: '0.85rem', fontWeight: 500, width: '100%'
                }}>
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
};

export default GlassNavbar;
