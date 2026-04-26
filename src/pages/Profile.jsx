import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, BookMarked, Calendar, Edit2, LogOut, Phone, IndianRupee, Shield, Library } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../App';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id || user?.uid) {
      const id = user.id || user.uid;
      api.getMember(id).then(res => {
        if (res.success) setMember(res.data);
        else setMember(user); // Use auth user as fallback
      }).catch(() => {
        setMember(user);
      }).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const displayName = member?.name || user?.displayName || user?.name || 'Librafolio Member';
  const displayEmail = member?.email || user?.email || 'member@librafolio.com';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Profile Header */}
          <div className="surface-high" style={{
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            textAlign: 'center',
            marginBottom: '1rem'
          }}>
            <div style={{
              width: '64px', height: '64px',
              borderRadius: '50%',
              backgroundColor: 'var(--color-surface-container-highest)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 0.75rem',
              fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)'
            }}>
              {initial}
            </div>
            <h2 className="text-headline">{displayName}</h2>
            <p className="text-small" style={{ marginTop: '0.15rem' }}>{displayEmail}</p>
            {user?.role === 'admin' && (
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '0.5rem',
                padding: '3px 10px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 600,
                backgroundColor: 'var(--color-primary-container)', color: 'var(--color-primary)'
              }}>
                <Shield size={10} /> Admin
              </span>
            )}
            {member?.id && (
              <p className="text-small" style={{ marginTop: '0.5rem', fontFamily: 'monospace', fontSize: '0.7rem' }}>
                Member ID: {member.id}
              </p>
            )}
          </div>

          {/* Info Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
            {[
              { icon: User, label: 'Full Name', value: displayName },
              { icon: Mail, label: 'Email Address', value: displayEmail },
              ...(member?.phone ? [{ icon: Phone, label: 'Phone Number', value: member.phone }] : []),
              { icon: Shield, label: 'Membership Level', value: member?.role === 'admin' ? 'System Administrator' : 'Premium Silver' },
              { icon: BookMarked, label: 'Active Loans', value: member?.active_loans != null ? `${member.active_loans} books` : '0 books' },
              ...(member?.total_fines > 0 ? [{ icon: IndianRupee, label: 'Outstanding Fines', value: `₹${member.total_fines.toFixed(0)}` }] : []),
              { icon: Calendar, label: 'Member Since', value: member?.joined ? new Date(member.joined).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : 'April 2024' },
            ].map((item, i) => (
              <div key={i} className="surface" style={{
                padding: '0.85rem',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <item.icon size={16} color="var(--color-primary)" />
                <div style={{ flex: 1 }}>
                  <div className="text-small">{item.label}</div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{item.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Currently Borrowed */}
          {member?.loans && member.loans.length > 0 && (
            <div className="surface-high" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }}>
              <h3 className="text-title" style={{ marginBottom: '0.75rem' }}>Currently Borrowed</h3>
              {member.loans.map((b, i) => {
                const daysLeft = (new Date(b.due_date) - new Date()) / (1000 * 60 * 60 * 24);
                const isOverdue = daysLeft < 0;
                return (
                  <div key={i} className="surface" style={{
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: i < member.loans.length - 1 ? '0.35rem' : 0
                  }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>{b.title}</span>
                    <span className="text-small" style={{ color: isOverdue ? '#ff9993' : 'var(--color-on-surface-variant)', flexShrink: 0 }}>
                      {isOverdue
                        ? `${Math.abs(Math.floor(daysLeft))}d overdue`
                        : `Due ${new Date(b.due_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}`
                      }
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Digital Library Card */}
          <div className="surface-high" style={{
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1rem',
            background: 'linear-gradient(135deg, var(--color-primary) 0%, #6366f1 100%)',
            color: 'white',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: 0.1 }}>
              <Library size={120} />
            </div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8 }}>Digital Library Pass</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{displayName}</div>
                </div>
                <Library size={24} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.1em', opacity: 0.8 }}>Member ID</div>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{member?.id || 'LIB-7729-X'}</div>
                </div>
                <div style={{ 
                  backgroundColor: 'white', 
                  padding: '4px', 
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <div style={{ width: '40px', height: '40px', backgroundColor: '#000', maskImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\'%3E%3Cpath d=\'M3 4h2v16H3V4zm3 0h1v16H6V4zm3 0h2v16H9V4zm3 0h3v16h-3V4zm4 0h1v16h-1V4zm3 0h2v16h-2V4z\'/%3E%3C/svg%3E")', maskRepeat: 'no-repeat', maskPosition: 'center' }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '0.85rem',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-surface-container-highest)',
              color: 'var(--color-error)',
              fontWeight: 600,
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              border: '1px solid var(--color-outline-variant)'
            }}
          >
            <LogOut size={16} /> Sign Out
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;
