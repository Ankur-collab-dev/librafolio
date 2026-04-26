import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  BookMarked, Clock, BookOpen, ArrowRight, IndianRupee, 
  AlertCircle, TrendingUp, Bell, ChevronRight, Award, 
  Calendar, Zap, Star
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../App';

const AnnouncementCard = ({ title, date, tag }) => (
  <motion.div 
    whileHover={{ x: 5 }}
    className="surface" 
    style={{ 
      padding: '0.85rem', borderRadius: 'var(--radius-lg)', 
      display: 'flex', gap: '0.75rem', alignItems: 'center',
      borderLeft: '3px solid var(--color-primary)', marginBottom: '0.5rem'
    }}
  >
    <div style={{ flex: 1 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
        <span className="text-label" style={{ fontSize: '0.6rem', color: 'var(--color-primary)' }}>{tag}</span>
        <span className="text-small" style={{ fontSize: '0.65rem' }}>{date}</span>
      </div>
      <div className="text-title" style={{ fontSize: '0.85rem' }}>{title}</div>
    </div>
    <ChevronRight size={14} className="text-body" />
  </motion.div>
);

const ReadingProgress = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const values = [2, 5, 3, 8, 4, 6];
  const max = Math.max(...values);

  return (
    <div className="premium-card" style={{ padding: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 className="text-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <TrendingUp size={16} color="var(--color-primary)" /> Reading Activity
        </h3>
        <span className="text-label" style={{ fontSize: '0.6rem' }}>This Year</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '80px', gap: '0.5rem' }}>
        {values.map((v, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem' }}>
            <motion.div 
              initial={{ height: 0 }}
              animate={{ height: `${(v/max)*100}%` }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              style={{ 
                width: '100%', 
                background: i === values.length - 1 ? 'var(--color-primary)' : 'var(--color-surface-variant)',
                borderRadius: '4px 4px 0 0',
                position: 'relative'
              }}
            >
              {i === values.length - 1 && <div className="animate-pulse-glow" style={{ position: 'absolute', inset: 0, borderRadius: 'inherit' }} />}
            </motion.div>
            <span style={{ fontSize: '0.6rem', opacity: 0.6 }}>{months[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const UserDashboard = () => {
  const navigate = useNavigate();
  const { user, memberId } = useAuth();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!memberId) { setLoading(false); return; }
    api.getMember(memberId).then(res => {
      if (res.success) setMember(res.data);
    }).finally(() => setLoading(false));
  }, [memberId]);

  const borrowedCount = member?.loans?.length || 0;
  const dueSoonCount = member?.loans?.filter(l => {
    const daysLeft = (new Date(l.due_date) - new Date()) / (1000 * 60 * 60 * 24);
    return daysLeft > 0 && daysLeft <= 3;
  }).length || 0;
  const overdueCount = member?.loans?.filter(l => new Date(l.due_date) < new Date()).length || 0;
  const totalFines = member?.total_fines || 0;
  const firstName = (member?.name || user?.name || 'Reader').split(' ')[0];

  return (
    <div className="page-wrapper">
      <div className="container" style={{ maxWidth: '1000px' }}>
        {/* Header Section */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="status-indicator status-online" />
              <span className="text-label" style={{ fontSize: '0.65rem' }}>Library Active</span>
            </div>
            <h2 className="text-display" style={{ fontSize: '1.8rem', marginBottom: '0.25rem' }}>Hello, {firstName}! 👋</h2>
            <p className="text-body">Ready to dive into another story today?</p>
          </motion.div>
          
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="surface"
            style={{ padding: '0.75rem', borderRadius: '50%', position: 'relative' }}
          >
            <Bell size={20} />
            <div style={{ 
              position: 'absolute', top: 8, right: 8, width: 8, height: 8, 
              background: 'var(--color-error)', borderRadius: '50%', border: '2px solid var(--color-surface)' 
            }} />
          </motion.button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.5rem' }}>
          {/* Main Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            
            {/* Left Column: Stats & Progress */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <motion.div 
                  whileHover={{ y: -5 }}
                  className="premium-card" 
                  style={{ padding: '1.25rem', background: 'linear-gradient(135deg, var(--color-surface-container), var(--color-surface-container-high))' }}
                >
                  <div style={{ color: 'var(--color-primary)', marginBottom: '0.5rem' }}><BookMarked size={24} /></div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{borrowedCount}</div>
                  <div className="text-label" style={{ fontSize: '0.6rem', opacity: 0.7 }}>Borrowed</div>
                </motion.div>

                <motion.div 
                  whileHover={{ y: -5 }}
                  className="premium-card" 
                  style={{ padding: '1.25rem', background: 'linear-gradient(135deg, var(--color-surface-container), var(--color-surface-container-high))' }}
                >
                  <div style={{ color: totalFines > 0 ? 'var(--color-error)' : 'var(--color-primary)', marginBottom: '0.5rem' }}>
                    <Zap size={24} />
                  </div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{totalFines.toFixed(0)}</div>
                  <div className="text-label" style={{ fontSize: '0.6rem', opacity: 0.7 }}>Pending Fines</div>
                </motion.div>
              </div>

              <ReadingProgress />

              <div className="premium-card" style={{ padding: '1.25rem' }}>
                <h3 className="text-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Award size={16} color="var(--color-primary)" /> Achievement
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '50px', height: '50px', borderRadius: '50%', background: 'var(--color-primary-container)', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center' 
                  }}>
                    <Star size={24} color="var(--color-primary)" fill="var(--color-primary)" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>Avid Reader</div>
                    <div className="text-small">Borrow 2 more books to level up</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Announcements & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div className="premium-card" style={{ padding: '1.25rem' }}>
                <h3 className="text-title" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Bell size={16} color="var(--color-primary)" /> Announcements
                </h3>
                <AnnouncementCard tag="NEW" date="Today" title="Extended Hours: Library now open till 10 PM" />
                <AnnouncementCard tag="EVENT" date="Oct 28" title="Annual Book Fair: Join us for the grand opening" />
                <AnnouncementCard tag="INFO" date="Oct 25" title="New Arrivals in 'Science Fiction' section" />
                
                <button className="text-label" style={{ 
                  marginTop: '0.5rem', width: '100%', padding: '0.5rem', 
                  fontSize: '0.6rem', color: 'var(--color-primary)', borderTop: '1px solid var(--color-outline-variant)' 
                }}>
                  View All News
                </button>
              </div>

              <div className="premium-card" style={{ 
                padding: '1.5rem', 
                background: 'var(--color-primary)', 
                color: 'var(--color-on-primary)',
                backgroundImage: 'linear-gradient(45deg, rgba(255,255,255,0.1) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.1) 50%, rgba(255,255,255,0.1) 75%, transparent 75%, transparent)',
                backgroundSize: '20px 20px'
              }}>
                <h3 className="text-headline" style={{ marginBottom: '0.5rem', color: 'inherit' }}>Explore Catalog</h3>
                <p style={{ fontSize: '0.8rem', opacity: 0.9, marginBottom: '1.25rem' }}>
                  Thousands of books waiting for your next adventure.
                </p>
                <motion.button 
                  whileHover={{ x: 5 }}
                  onClick={() => navigate('/user/catalog')}
                  className="btn-glass"
                  style={{ width: '100%', background: 'rgba(0,0,0,0.15)', color: 'white', border: 'none' }}
                >
                  Go to Catalog <ArrowRight size={16} />
                </motion.button>
              </div>

              {/* Quick Actions */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <motion.button 
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('/user/borrowed')}
                  className="surface hover-lift" 
                  style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}
                >
                  <Calendar size={18} style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>Due Dates</div>
                </motion.button>
                <motion.button 
                  whileHover={{ y: -3 }}
                  onClick={() => navigate('/user/borrowed')}
                  className="surface hover-lift" 
                  style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}
                >
                  <Clock size={18} style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }} />
                  <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>History</div>
                </motion.button>
              </div>
            </div>
          </div>

          {/* New Arrivals */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 className="text-title">New Arrivals</h3>
              <button className="text-small" onClick={() => navigate('/user/catalog')}>View All</button>
            </div>
            <div style={{ 
              display: 'flex', gap: '1rem', overflowX: 'auto', paddingBottom: '1rem', 
              scrollbarWidth: 'none', msOverflowStyle: 'none' 
            }}>
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <motion.div 
                  key={i}
                  whileHover={{ y: -5 }}
                  className="surface"
                  style={{ 
                    minWidth: '140px', padding: '0.75rem', borderRadius: 'var(--radius-lg)',
                    display: 'flex', flexDirection: 'column', gap: '0.5rem'
                  }}
                >
                  <div style={{ 
                    width: '100%', aspectRatio: '2/3', background: 'var(--color-surface-variant)', 
                    borderRadius: 'var(--radius-md)', overflow: 'hidden'
                  }}>
                    <img 
                      src={`https://picsum.photos/seed/lib${i}/200/300`} 
                      alt="Book Cover" 
                      style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }}
                    />
                  </div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Title of Book {i}
                  </div>
                  <div className="text-small" style={{ fontSize: '0.65rem' }}>Author {i}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
