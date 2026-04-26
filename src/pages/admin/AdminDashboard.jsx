import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, BookMarked, AlertCircle, Clock, 
  CreditCard, Activity, BookOpen, ArrowRight, 
  IndianRupee, Zap, Shield, Database, HardDrive,
  BarChart3, RefreshCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const SystemStatus = ({ label, value, icon: Icon, color }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', padding: '0.5rem 0' }}>
    <Icon size={14} color={color} />
    <div style={{ flex: 1, fontSize: '0.75rem' }}>{label}</div>
    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{value}</div>
  </div>
);

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalMembers: 0,
    borrowed: 0,
    overdue: 0,
    pendingFines: 0,
    recent: [],
    overdueList: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getStats().then(res => {
      if (res.success) setStats(res.data);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1100px' }}>
        
        {/* Admin Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
              <Shield size={16} color="var(--color-primary)" />
              <span className="text-label" style={{ fontSize: '0.65rem' }}>System Administrator</span>
            </div>
            <h2 className="text-display" style={{ fontSize: '1.8rem' }}>Control Center</h2>
          </motion.div>
          
          <motion.button 
            whileHover={{ rotate: 180 }}
            onClick={() => { setLoading(true); api.getStats().then(res => setStats(res.data)).finally(() => setLoading(false)); }}
            className="btn-glass" style={{ padding: '0.6rem' }}
          >
            <RefreshCcw size={18} />
          </motion.button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
          
          {/* Main Grid: Stats & Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            
            <motion.div whileHover={{ y: -5 }} className="premium-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ width: '40px', height: '40px', background: 'var(--color-primary-container)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookMarked size={20} color="var(--color-primary)" />
                </div>
                <div className="text-label" style={{ fontSize: '0.6rem' }}>Catalog</div>
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.totalBooks}</div>
              <div className="text-small">Total Books in Library</div>
              <div style={{ marginTop: '1rem', height: '4px', background: 'var(--color-surface-variant)', borderRadius: '2px' }}>
                <div style={{ width: '75%', height: '100%', background: 'var(--color-primary)', borderRadius: '2px' }} />
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="premium-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ width: '40px', height: '40px', background: 'var(--color-secondary-container)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} color="var(--color-secondary)" />
                </div>
                <div className="text-label" style={{ fontSize: '0.6rem' }}>Community</div>
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{stats.totalMembers}</div>
              <div className="text-small">Registered Members</div>
              <div style={{ marginTop: '1rem', display: 'flex', gap: '0.25rem' }}>
                {[1,2,3,4,5,6,7].map(i => <div key={i} style={{ flex: 1, height: '4px', background: i < 5 ? 'var(--color-secondary)' : 'var(--color-surface-variant)', borderRadius: '2px' }} />)}
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -5 }} className="premium-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ width: '40px', height: '40px', background: 'var(--color-error-container)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AlertCircle size={20} color="var(--color-error)" />
                </div>
                <div className="text-label" style={{ fontSize: '0.6rem' }}>Critical</div>
              </div>
              <div style={{ fontSize: '1.75rem', fontWeight: 700, color: stats.overdue > 0 ? 'var(--color-error)' : 'inherit' }}>{stats.overdue}</div>
              <div className="text-small">Overdue Returns</div>
              <div className="btn-glass" style={{ marginTop: '0.8rem', width: '100%', fontSize: '0.7rem', padding: '0.4rem' }} onClick={() => navigate('/admin/records')}>
                Resolve Issues
              </div>
            </motion.div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '1.5rem' }}>
            
            {/* System Monitor */}
            <div className="premium-card" style={{ padding: '1.5rem' }}>
              <h3 className="text-title" style={{ marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Activity size={18} color="var(--color-primary)" /> System Monitor
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <SystemStatus label="Database Health" value="Optimal" icon={Database} color="#8fdb8f" />
                <SystemStatus label="Server Load" value="12%" icon={Zap} color="var(--color-tertiary)" />
                <SystemStatus label="Storage Used" value="1.4 GB" icon={HardDrive} color="var(--color-secondary)" />
                <div style={{ marginTop: '1rem', padding: '1rem', background: 'var(--color-surface-container-lowest)', borderRadius: 'var(--radius-md)' }}>
                  <div className="text-label" style={{ fontSize: '0.6rem', marginBottom: '0.5rem' }}>API Response Time</div>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: '4px', height: '30px' }}>
                    {[10, 15, 12, 18, 25, 20, 15, 10, 5, 8, 12, 14, 16].map((h, i) => (
                      <div key={i} style={{ flex: 1, height: `${h}px`, background: 'var(--color-primary)', opacity: 0.3 + (i/20), borderRadius: '1px' }} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Activity Feed */}
            <div className="premium-card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 className="text-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <RefreshCcw size={18} color="var(--color-primary)" /> Live Activity
                </h3>
                <div className="status-indicator status-online" />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {stats.recent.slice(0, 4).map((a, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: a.status === 'Returned' ? '#8fdb8f' : 'var(--color-primary)', marginTop: '6px' }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.8rem' }}>
                        <span style={{ fontWeight: 600 }}>{a.member_name}</span> 
                        <span style={{ opacity: 0.7 }}> {a.status.toLowerCase()} </span>
                        <span style={{ fontWeight: 500 }}>{a.book_title}</span>
                      </div>
                      <div className="text-small" style={{ fontSize: '0.65rem' }}>Just now</div>
                    </div>
                  </div>
                ))}
                {stats.recent.length === 0 && <p className="text-small">No recent activity detected.</p>}
              </div>
              <button className="btn-ghost" style={{ marginTop: '1.25rem', width: '100%', fontSize: '0.75rem', padding: '0.5rem' }} onClick={() => navigate('/admin/logs')}>
                View Full Logs
              </button>
            </div>
          </div>

          {/* Catalog Distribution & Fast Actions */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            <div className="premium-card" style={{ padding: '1.25rem' }}>
              <h3 className="text-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <BarChart3 size={16} color="var(--color-primary)" /> Genre Distribution
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                {[
                  { name: 'Fiction', val: 45, col: 'var(--color-primary)' },
                  { name: 'Science', val: 30, col: 'var(--color-secondary)' },
                  { name: 'History', val: 15, col: 'var(--color-tertiary)' },
                  { name: 'Other', val: 10, col: 'var(--color-outline)' }
                ].map((g, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                      <span>{g.name}</span>
                      <span>{g.val}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'var(--color-surface-container-lowest)', borderRadius: '3px', overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${g.val}%` }} transition={{ delay: 0.5 + (i*0.1), duration: 1 }} style={{ height: '100%', background: g.col }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate('/admin/catalog')} className="btn-premium">
                Add New Resource
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => navigate('/admin/members')} className="btn-ghost">
                Issue Digital Card
              </motion.button>
              <div className="surface" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-outline)' }}>
                <div className="text-label" style={{ fontSize: '0.6rem', marginBottom: '0.5rem' }}>Quick Tip</div>
                <p className="text-small" style={{ fontSize: '0.7rem' }}>Use the logs section to track real-time database changes and audit member actions.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
