import React from 'react';
import { motion } from 'framer-motion';
import { Users, BookMarked, AlertCircle, Clock, CreditCard, Activity, BookOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className="surface-high"
    style={{
      padding: '1rem',
      borderRadius: 'var(--radius-lg)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem'
    }}
  >
    <div style={{
      width: '40px', height: '40px',
      backgroundColor: 'var(--color-surface-container-highest)',
      borderRadius: 'var(--radius-md)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0
    }}>
      <Icon size={18} color={color || 'var(--color-primary)'} />
    </div>
    <div>
      <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{value}</div>
      <div className="text-small">{title}</div>
    </div>
  </motion.div>
);

const QuickLink = ({ title, icon: Icon, path, navigate, color }) => (
  <button
    onClick={() => navigate(path)}
    className="surface hover-lift"
    style={{
      padding: '1rem',
      borderRadius: 'var(--radius-lg)',
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      width: '100%',
      textAlign: 'left'
    }}
  >
    <Icon size={18} color={color || 'var(--color-primary)'} />
    <span style={{ flex: 1, fontSize: '0.85rem', fontWeight: 500 }}>{title}</span>
    <ArrowRight size={14} color="var(--color-on-surface-variant)" />
  </button>
);

const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Greeting */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1.5rem' }}>
          <h2 className="text-headline">Dashboard</h2>
          <p className="text-body">Overview of library activity</p>
        </motion.div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.75rem',
          marginBottom: '1.5rem'
        }}>
          <StatCard title="Total Books" value="12,482" icon={BookMarked} delay={0.05} />
          <StatCard title="Members" value="3,491" icon={Users} color="var(--color-secondary)" delay={0.1} />
          <StatCard title="Pending" value="142" icon={Clock} color="var(--color-tertiary)" delay={0.15} />
          <StatCard title="Overdue" value="28" icon={AlertCircle} color="var(--color-error)" delay={0.2} />
        </div>

        {/* Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <h3 className="text-title" style={{ marginBottom: '0.75rem' }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1.5rem' }}>
            <QuickLink title="Browse Catalog" icon={BookOpen} path="/catalog" navigate={navigate} />
            <QuickLink title="Member Management" icon={Users} path="/members" navigate={navigate} color="var(--color-secondary)" />
            <QuickLink title="Records & Fines" icon={CreditCard} path="/records" navigate={navigate} color="var(--color-error)" />
            <QuickLink title="Transaction Logs" icon={Activity} path="/logs" navigate={navigate} color="var(--color-on-surface-variant)" />
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="surface-high"
          style={{ padding: '1rem', borderRadius: 'var(--radius-lg)' }}
        >
          <h3 className="text-title" style={{ marginBottom: '0.75rem' }}>Recent Activity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[
              { action: 'Checked out', item: 'The Design of Everyday Things', user: 'Alice W.', time: '2m ago' },
              { action: 'Returned', item: 'Neuromancer', user: 'Bob S.', time: '14m ago' },
              { action: 'Reserved', item: 'Dune', user: 'Charlie D.', time: '1h ago' },
              { action: 'Fine Paid', item: 'Deep Learning', user: 'Emma S.', time: '3h ago' },
            ].map((a, i) => (
              <div key={i} className="surface" style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.25rem'
              }}>
                <div style={{ minWidth: 0 }}>
                  <span style={{ color: 'var(--color-primary)', fontWeight: 500, fontSize: '0.8rem' }}>{a.action}</span>
                  <span style={{ color: 'var(--color-on-surface-variant)', margin: '0 0.3rem', fontSize: '0.8rem' }}>·</span>
                  <span style={{ fontSize: '0.8rem' }}>{a.item}</span>
                </div>
                <span className="text-small" style={{ whiteSpace: 'nowrap' }}>{a.time}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
