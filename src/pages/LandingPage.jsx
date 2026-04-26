import React from 'react';
import { motion } from 'framer-motion';
import { Library, ArrowRight, Bookmark, Activity, DollarSign, LayoutDashboard, CheckCircle, Users, BookOpen, Globe, Award, Mail, MessageCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

/* ─── Neon Book Stack Animation ─── */
const useIsMobile = () => {
  const [m, setM] = React.useState(window.innerWidth < 640);
  React.useEffect(() => { const h = () => setM(window.innerWidth < 640); window.addEventListener('resize', h); return () => window.removeEventListener('resize', h); }, []);
  return m;
};

const NeonBookStack = ({ compact }) => (
  <div style={{ position: 'relative', width: '100%', maxWidth: compact ? '220px' : '360px', aspectRatio: '1', margin: '0 auto' }}>
    {/* Ambient glow behind stack */}
    <motion.div
      animate={{ scale: [1, 1.15, 1], opacity: [0.15, 0.3, 0.15] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        position: 'absolute', top: '20%', left: '15%', width: '70%', height: '60%',
        background: 'radial-gradient(circle, rgba(198,198,199,0.2) 0%, transparent 70%)',
        filter: 'blur(40px)', zIndex: 0
      }}
    />

    {/* Book 1 — back */}
    <motion.div
      animate={{ y: [0, -8, 0], rotate: [-6, -4, -6] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      style={{
        position: 'absolute', top: '28%', left: '18%', width: '55%', height: '60%',
        borderRadius: '6px 12px 12px 6px',
        background: 'var(--book-bg-1)',
        border: '1px solid rgba(198,198,199,0.1)',
        boxShadow: '0 0 20px rgba(198,198,199,0.05), inset 0 0 30px rgba(0,0,0,0.3)',
        zIndex: 1
      }}
    >
      <div style={{ position: 'absolute', left: '8%', top: '15%', bottom: '15%', width: '2px', background: 'rgba(198,198,199,0.08)' }} />
    </motion.div>

    {/* Book 2 — middle */}
    <motion.div
      animate={{ y: [0, -12, 0], rotate: [2, 4, 2] }}
      transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
      style={{
        position: 'absolute', top: '22%', left: '28%', width: '52%', height: '62%',
        borderRadius: '6px 12px 12px 6px',
        background: 'var(--book-bg-2)',
        border: '1px solid rgba(198,198,199,0.15)',
        boxShadow: '0 0 25px rgba(198,198,199,0.08), inset 0 0 20px rgba(0,0,0,0.2)',
        zIndex: 2
      }}
    >
      {/* Neon spine line */}
      <div style={{ position: 'absolute', left: '8%', top: '12%', bottom: '12%', width: '2px', background: 'linear-gradient(to bottom, rgba(198,198,199,0.3), rgba(198,198,199,0.05))' }} />
      {/* Title lines */}
      <div style={{ position: 'absolute', top: '25%', left: '18%', right: '15%' }}>
        <div style={{ height: '3px', width: '70%', background: 'rgba(198,198,199,0.15)', borderRadius: '2px', marginBottom: '6px' }} />
        <div style={{ height: '3px', width: '45%', background: 'rgba(198,198,199,0.1)', borderRadius: '2px' }} />
      </div>
    </motion.div>

    {/* Book 3 — front (hero book with neon glow) */}
    <motion.div
      animate={{ y: [0, -16, 0], rotate: [-2, 0, -2] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      style={{
        position: 'absolute', top: '16%', left: '22%', width: '56%', height: '65%',
        borderRadius: '6px 14px 14px 6px',
        background: 'var(--book-bg-3)',
        border: '1px solid rgba(198,198,199,0.2)',
        boxShadow: '0 0 40px rgba(198,198,199,0.12), 0 20px 60px rgba(0,0,0,0.4)',
        zIndex: 3, overflow: 'hidden'
      }}
    >
      {/* Neon edge glow */}
      <div style={{
        position: 'absolute', top: 0, right: 0, bottom: 0, width: '3px',
        background: 'linear-gradient(to bottom, rgba(198,198,199,0.05), rgba(198,198,199,0.3), rgba(198,198,199,0.05))',
        borderRadius: '0 14px 14px 0'
      }} />
      {/* Spine */}
      <div style={{ position: 'absolute', left: '7%', top: '10%', bottom: '10%', width: '2px', background: 'linear-gradient(to bottom, rgba(198,198,199,0.35), rgba(198,198,199,0.08))' }} />
      {/* Cover content */}
      <div style={{ position: 'absolute', top: '20%', left: '16%', right: '12%' }}>
        <div style={{ height: '4px', width: '80%', background: 'rgba(198,198,199,0.25)', borderRadius: '2px', marginBottom: '8px' }} />
        <div style={{ height: '3px', width: '55%', background: 'rgba(198,198,199,0.15)', borderRadius: '2px', marginBottom: '14px' }} />
        <div style={{ height: '2px', width: '40%', background: 'rgba(198,198,199,0.08)', borderRadius: '2px' }} />
      </div>
      {/* Decorative icon */}
      <div style={{ position: 'absolute', bottom: '15%', left: '16%', opacity: 0.2 }}>
        <Library size={24} />
      </div>
    </motion.div>

    {/* Floating particles around books (Disabled on mobile for performance) */}
    {!compact && [
      { x: '10%', y: '40%', d: 3, s: 5 }, { x: '80%', y: '25%', d: 1, s: 4 },
      { x: '75%', y: '75%', d: 2, s: 6 }, { x: '15%', y: '70%', d: 4, s: 3 },
      { x: '50%', y: '10%', d: 0, s: 5 }, { x: '85%', y: '50%', d: 1.5, s: 4.5 },
    ].map((p, i) => (
      <motion.div
        key={i}
        animate={{ opacity: [0, 0.6, 0], scale: [0, 1, 0], y: [0, -10, 0] }}
        transition={{ duration: p.s, delay: p.d, repeat: Infinity }}
        style={{
          position: 'absolute', left: p.x, top: p.y,
          width: '4px', height: '4px', borderRadius: '50%',
          backgroundColor: 'var(--color-primary)',
          boxShadow: '0 0 6px rgba(198,198,199,0.4)',
          zIndex: 4, willChange: 'opacity, transform'
        }}
      />
    ))}

    {/* Orbiting ring (Disabled on mobile for performance) */}
    {!compact && (
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '5%', left: '5%', width: '90%', height: '90%',
          border: '1px solid rgba(198,198,199,0.04)',
          borderRadius: '50%', zIndex: 0, willChange: 'transform'
        }}
      >
        <div style={{
          position: 'absolute', top: '-3px', left: '50%', transform: 'translateX(-50%)',
          width: '6px', height: '6px', borderRadius: '50%',
          backgroundColor: 'var(--color-primary)',
          boxShadow: '0 0 8px rgba(198,198,199,0.5)',
          opacity: 0.6
        }} />
      </motion.div>
    )}
  </div>
);

const LandingPage = () => {
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* BG gradient orbs - Full Screen (Static on mobile for performance) */}
      <motion.div
        initial={{ opacity: 0.15 }}
        animate={isMobile ? { opacity: 0.15 } : { scale: [1, 1.2, 1], opacity: [0.12, 0.2, 0.12] }}
        transition={{ duration: 8, repeat: Infinity }}
        style={{
          position: 'absolute', top: 0, left: 0,
          width: '100%', height: '100%',
          background: 'radial-gradient(circle at 50% 10%, var(--neon-glow) 0%, transparent 60%)',
          filter: isMobile ? 'none' : 'blur(60px)', zIndex: 0, willChange: isMobile ? 'auto' : 'transform, opacity'
        }}
      />

      {/* Main hero layout (min height 100vh) */}
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? '2rem 1.25rem' : '3rem 2rem', position: 'relative', zIndex: 1,
        flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '1rem' : '4rem',
        maxWidth: '1500px', margin: '0 auto', width: '100%',
        textAlign: isMobile ? 'center' : 'left'
      }}>
        {/* TEXT DOMAIN */}
        <motion.div
           initial={{ opacity: 0, x: isMobile ? 0 : -20, y: isMobile ? -20 : 0 }}
           animate={{ opacity: 1, x: 0, y: 0 }}
           transition={{ duration: 0.5 }}
           style={{ flex: isMobile ? '1' : '1 1 500px', width: '100%', maxWidth: isMobile ? '500px' : '600px', zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: isMobile ? 'center' : 'flex-start' }}
        >
          {/* Logo badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, type: 'spring' }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
              padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--glass-bg)', backdropFilter: 'blur(12px)',
              border: '1px solid var(--glass-border)', marginBottom: isMobile ? '0.85rem' : '1.25rem'
            }}
          >
            <Library size={14} color="var(--color-primary)" />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--color-primary)' }}>LIBRAFOLIO</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{
              fontSize: 'clamp(2.2rem, 5vw, 4rem)',
              fontWeight: 700, lineHeight: 1.15, marginBottom: '0.75rem',
              letterSpacing: '-0.01em',
              color: 'var(--color-on-surface)'
            }}
          >
            Your Digital
            <br />
            <span style={{ color: 'var(--color-primary)' }}>Library Hub</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-body"
            style={{
              marginBottom: '1rem',
              fontSize: 'clamp(0.85rem, 2vw, 1rem)',
              maxWidth: '480px',
              textAlign: isMobile ? 'center' : 'left'
            }}
          >
            A modern management system for academic institutions.
            Track books, manage members, collect fines, and streamline
            every library operation in one place.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '2rem', justifyContent: isMobile ? 'center' : 'flex-start' }}
          >
            {['12K+ Books', '3.4K Students', 'Fine Payments', 'Real-time Logs'].map((t) => (
              <span key={t} style={{
                padding: '0.25rem 0.6rem', borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--glass-bg)', border: '1px solid var(--glass-border)',
                fontSize: '0.65rem', fontWeight: 500, color: 'var(--color-on-surface-variant)'
              }}>
                {t}
              </span>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: isMobile ? 'center' : 'flex-start' }}
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary"
              onClick={() => navigate('/signup')}
              style={{ width: 'auto', padding: '0.85rem 2.5rem', boxShadow: '0 4px 20px var(--neon-glow)', fontSize: '1rem', fontWeight: 600 }}
            >
              Get Started <ArrowRight size={18} />
            </motion.button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-small"
            style={{ marginTop: '1.5rem' }}
          >
            Librafolio v1.0 — Empowering Academic Excellence
          </motion.p>
        </motion.div>

        {/* ANIMATION DOMAIN (Right on Desktop, Bottom on Mobile) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: isMobile ? 30 : 0 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            flex: isMobile ? '0 0 auto' : '1 1 400px', 
            width: '100%', 
            maxWidth: isMobile ? '350px' : '500px',
            position: 'relative',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5
          }}
        >
          <div style={{ width: '100%', maxWidth: '100%', padding: isMobile ? '0 1rem' : 0 }}>
            <NeonBookStack compact={isMobile} />
          </div>
        </motion.div>
      </div>

      {/* Scrollable Features Section */}
      <div style={{ 
        width: '100%', maxWidth: '1500px', margin: '0 auto', 
        padding: isMobile ? '3rem 1.5rem' : '4rem 2rem', 
        display: 'flex', flexDirection: 'column', gap: '2.5rem', 
        zIndex: 1, position: 'relative' 
      }}>
         <motion.div
           initial={{ opacity: 0, y: 30 }}
           whileInView={{ opacity: 1, y: 0 }}
           viewport={{ once: true, margin: "-100px" }}
           transition={{ duration: 0.6 }}
           style={{ textAlign: 'center', marginBottom: isMobile ? '1rem' : '2rem' }}
         >
           <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 700, marginBottom: '1rem', color: 'var(--color-on-surface)' }}>
             Smarter Library Management
           </h2>
           <p className="text-body" style={{ maxWidth: '600px', margin: '0 auto', fontSize: 'clamp(0.85rem, 2vw, 1.05rem)' }}>
             Experience a next-generation platform designed for seamless automation, robust analytics, and a completely frictionless user experience on any device.
           </p>
         </motion.div>

         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: isMobile ? '1.25rem' : '2rem' }}>
            {[
              { title: 'Real-time Tracking', desc: 'Instantly view catalog status, active checkouts, and overdue returns with live data synchronization.', icon: Activity },
              { title: 'Fine Automation', desc: 'Secure gateway integration for automated, transparent, and hassle-free fine collection.', icon: DollarSign },
              { title: 'Analytics Dashboard', desc: 'Comprehensive visual logs and analytics to understand book circulation and student activity.', icon: LayoutDashboard }
            ].map((feat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: 0.2 + (i * 0.1) }}
                  className="glass-panel"
                  style={{ 
                    padding: isMobile ? '1.5rem' : '2rem', 
                    borderRadius: 'var(--radius-lg)', 
                    textAlign: 'left',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                  }}
                >
                  <feat.icon size={isMobile ? 24 : 32} color="var(--color-primary)" style={{ marginBottom: '1.25rem' }} />
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 600, marginBottom: '0.75rem' }}>{feat.title}</h3>
                  <p className="text-body" style={{ fontSize: '0.85rem' }}>{feat.desc}</p>
                </motion.div>
            ))}
         </div>
      </div>

      {/* Scrolling Details - Trust / Stats Banner */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{
          width: '100%',
          backgroundColor: 'var(--color-surface-bright)',
          borderTop: '1px solid var(--color-outline-variant)',
          borderBottom: '1px solid var(--color-outline-variant)',
          padding: isMobile ? '2rem 1.5rem' : '3rem 2rem',
          position: 'relative',
          zIndex: 1
        }}
      >
        <div style={{
          maxWidth: '1500px', margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row',
          justifyContent: 'space-around', alignItems: 'center', gap: isMobile ? '2.5rem' : '2rem'
        }}>
          {[
            { metric: '50K+', label: 'Books Available', icon: BookOpen },
            { metric: '100%', label: 'Paperless Automation', icon: CheckCircle },
            { metric: '15+', label: 'Connected Departments', icon: Globe },
            { metric: '9.8/10', label: 'Student Satisfaction', icon: Award }
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}
            >
              <stat.icon size={24} color="var(--color-on-surface-variant)" style={{ marginBottom: '0.5rem', opacity: 0.7 }} />
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-on-surface)', letterSpacing: '-0.02em' }}>{stat.metric}</div>
              <div className="text-label" style={{ color: 'var(--color-primary)' }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Feature Deep-Dive Section */}
      <div style={{ 
        width: '100%', maxWidth: '1500px', margin: '0 auto', 
        padding: isMobile ? '3rem 1.5rem' : '4.5rem 2rem', 
        display: 'flex', flexDirection: isMobile ? 'column' : 'row-reverse', alignItems: 'center', gap: isMobile ? '3rem' : '6rem', 
        zIndex: 1, position: 'relative' 
      }}>
        {/* Visual / Animation Side */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ flex: 1, width: '100%' }}
        >
          <div className="glass-panel" style={{
            position: 'relative', width: '100%', paddingBottom: '75%', borderRadius: 'var(--radius-xl)', overflow: 'hidden',
            background: 'linear-gradient(135deg, var(--color-surface-bright) 0%, var(--glass-bg) 100%)',
            border: '1px solid var(--color-outline-variant)'
          }}>
             {/* Fake UI mockup pieces for aesthetics */}
             <div style={{ position: 'absolute', top: '2rem', left: '2rem', right: '2rem', height: '3rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface)', display: 'flex', alignItems: 'center', padding: '0 1rem', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
               <div style={{ height: '8px', width: '60px', backgroundColor: 'var(--color-outline)', borderRadius: '4px' }} />
             </div>
             <div style={{ position: 'absolute', top: '6rem', left: '2rem', right: '40%', height: '8rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface)', opacity: 0.8 }} />
             <div style={{ position: 'absolute', top: '15rem', left: '2rem', right: '2rem', height: '4rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-primary)', opacity: 0.9, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
               <span style={{ height: '6px', width: '80px', backgroundColor: '#fff', borderRadius: '3px', opacity: 0.5 }} />
             </div>
             {/* Floating elements */}
             <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 4, repeat: Infinity }} style={{ position: 'absolute', top: '5rem', right: '15%', width: '3rem', height: '3rem', borderRadius: '50%', backgroundColor: 'var(--color-secondary)', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }} />
          </div>
        </motion.div>

        {/* Text Side */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ flex: 1 }}
        >
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 700, marginBottom: '1rem', color: 'var(--color-on-surface)', lineHeight: 1.2 }}>
            Empower the journey of continuous learning.
          </h2>
          <p className="text-body" style={{ marginBottom: '2rem', fontSize: '1.05rem' }}>
            We've engineered a sophisticated digital framework built strictly for the modern academic institution. 
            From managing massive physical catalogs to offering instant oversight over student records.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {[
              { title: 'Intuitive Dashboard Interfaces', icon: LayoutDashboard },
              { title: 'Smart Member Management', icon: Users },
              { title: 'Comprehensive Transaction History', icon: Activity }
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-container)' }}>
                  <item.icon size={20} color="var(--color-primary)" />
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 500, alignSelf: 'center' }}>{item.title}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Integrations / Filler Content Strip */}
      <div style={{ width: '100%', borderTop: '1px solid var(--color-outline-variant)', borderBottom: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-lowest)' }}>
         <div style={{ maxWidth: '1500px', margin: '0 auto', padding: '2.5rem 2rem', textAlign: 'center' }}>
            <h4 className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '1.5rem' }}>SEAMLESSLY INTEGRATES WITH CAMPUS SYSTEMS</h4>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '3rem', opacity: 0.6 }}>
               {['Canvas', 'Blackboard', 'Google Workspace', 'Microsoft Azure', 'Stripe'].map(brand => (
                 <span key={brand} style={{ fontSize: '1.25rem', fontWeight: 700, letterSpacing: '-0.03em', color: 'var(--color-on-surface)' }}>{brand}</span>
               ))}
            </div>
         </div>
      </div>

      {/* Call To Action Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ 
          width: 'calc(100% - 2rem)', maxWidth: '1200px', margin: '3rem auto', 
          padding: '3rem 2rem', borderRadius: 'var(--radius-xl)', 
          textAlign: 'center', position: 'relative', overflow: 'hidden',
          background: 'linear-gradient(135deg, var(--color-surface-bright) 0%, var(--glass-bg) 100%)',
          border: '1px solid var(--color-primary-container)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.1)'
        }}
      >
        <div style={{ position: 'absolute', top: '0', left: '0', width: '100%', height: '100%', background: 'radial-gradient(ellipse at center, var(--neon-glow) 0%, transparent 70%)', opacity: 0.5, pointerEvents: 'none' }} />
        
        <h2 style={{ fontSize: 'clamp(1.5rem, 3.5vw, 2.2rem)', fontWeight: 800, marginBottom: '1rem', color: 'var(--color-on-surface)' }}>
          Ready to Modernize Your Library?
        </h2>
        <p className="text-body" style={{ maxWidth: '450px', margin: '0 auto 2rem' }}>
          Join the community of students and faculties experiencing automated resource management globally. Everything you need, exactly when you need it.
        </p>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="btn-primary"
          onClick={() => navigate('/signup')}
          style={{ width: 'auto', padding: '0.85rem 2.5rem', boxShadow: '0 4px 15px var(--neon-glow)', fontSize: '1rem', fontWeight: 600 }}
        >
          Create Free Account <ArrowRight size={18} />
        </motion.button>
      </motion.div>

      {/* Simple Connect With Us Text */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
         <h4 className="text-title" style={{ fontSize: '0.95rem', fontWeight: 600 }}>Connect With Us</h4>
         <div style={{ display: 'flex', gap: '1.25rem', color: 'var(--color-on-surface-variant)' }}>
           {[
             { name: 'Twitter', Icon: Globe },
             { name: 'Facebook', Icon: Users },
             { name: 'LinkedIn', Icon: LayoutDashboard },
             { name: 'Email', Icon: Mail }
           ].map((soc, i) => (
             <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem', cursor: 'pointer' }} className="hover-lift">
               <soc.Icon size={14} /> {soc.name}
             </span>
           ))}
         </div>
      </div>

      {/* Bottom line */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, var(--color-outline-variant), transparent)',
          margin: '2rem 2rem 1.5rem'
        }}
      />

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        style={{
          textAlign: 'center', padding: '0 1.5rem 1.25rem',
          display: 'flex', justifyContent: 'center', gap: '1.5rem'
        }}
      >
        <span className="text-small" style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Bookmark size={10} /> Open Source
        </span>
        <span className="text-small">v1.0</span>
        <span className="text-small">© 2026</span>
      </motion.div>
    </div>
  );
};

export default LandingPage;
