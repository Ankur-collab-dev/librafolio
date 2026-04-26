import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../App';

const backgrounds = {
  dashboard: {
    color1: 'rgba(79, 172, 254, 0.3)', // Soft Blue
    color2: 'rgba(132, 94, 194, 0.3)', // Soft Purple
  },
  catalog: {
    color1: 'rgba(72, 219, 149, 0.3)', // Pastel Green
    color2: 'rgba(84, 160, 255, 0.3)', // Sky Blue
  },
  ebook: {
    color1: 'rgba(255, 159, 243, 0.3)', // Pinkish
    color2: 'rgba(72, 219, 149, 0.3)',  // Greenish
  },
  fines: {
    color1: 'rgba(255, 107, 107, 0.3)', // Soft Red
    color2: 'rgba(254, 202, 87, 0.3)',  // Soft Yellow/Orange
  },
  personal: {
    color1: 'rgba(255, 159, 243, 0.3)', // Soft Magenta
    color2: 'rgba(95, 39, 205, 0.3)',   // Soft Deep Purple
  },
  public: {
    color1: 'rgba(79, 172, 254, 0.3)',
    color2: 'rgba(255, 159, 243, 0.3)',
  },
  default: {
    color1: 'rgba(79, 172, 254, 0.2)',
    color2: 'rgba(132, 94, 194, 0.2)',
  }
};

const AnimatedBackground = () => {
  const location = useLocation();
  const { theme } = useTheme();

  const variant = useMemo(() => {
    const path = location.pathname;
    if (path.includes('dashboard')) return 'dashboard';
    if (path.includes('catalog') || path.includes('book')) return 'catalog';
    if (path.includes('ebooks') || path.includes('read')) return 'ebook';
    if (path.includes('fines') || path.includes('records') || path.includes('members')) return 'fines';
    if (path.includes('profile') || path.includes('settings') || path.includes('support')) return 'personal';
    if (path === '/' || path === '/login' || path === '/signup') return 'public';
    return 'default';
  }, [location.pathname]);

  // Significant reduction in opacity for a subtle "wash" look
  const opacityMod = theme === 'light' ? 0.3 : 0.6;
  const colors = backgrounds[variant] || backgrounds.default;

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      zIndex: -1,
      pointerEvents: 'none',
      overflow: 'hidden',
      background: theme === 'dark' ? '#0f111a' : '#f8fafc' 
    }}>
      {/* Soft Noise Texture */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.02,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3%3Cfilter id='noiseFilter'%3%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3%3C/filter%3%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3%3C/svg%3")`,
        zIndex: 1
      }} />

      <AnimatePresence mode="popLayout">
        <motion.div
          key={variant}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 2 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          {/* Layer 1: Large full-screen color wash */}
          <div 
            className="dynamic-orb-1"
            style={{
              position: 'absolute',
              width: '180vw', height: '180vh',
              top: '-40%', left: '-40%',
              background: `radial-gradient(circle at center, ${colors.color1.replace(/0\.\d+\)$/, String(0.15 * opacityMod) + ')')} 0%, transparent 80%)`,
              filter: 'blur(120px)',
            }}
          />
          
          {/* Layer 2: Complementary wash from other side */}
          <div 
            className="dynamic-orb-2"
            style={{
              position: 'absolute',
              width: '200vw', height: '200vh',
              bottom: '-50%', right: '-50%',
              background: `radial-gradient(circle at center, ${colors.color2.replace(/0\.\d+\)$/, String(0.12 * opacityMod) + ')')} 0%, transparent 80%)`,
              filter: 'blur(140px)',
            }}
          />

          {/* Layer 3: Central subtle pulse wash */}
          <div 
            className="dynamic-orb-pulse"
            style={{
              position: 'absolute',
              width: '150vw', height: '150vh',
              top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(circle at center, ${colors.color1.replace(/0\.\d+\)$/, String(0.08 * opacityMod) + ')')} 0%, transparent 70%)`,
              filter: 'blur(100px)',
            }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default AnimatedBackground;
