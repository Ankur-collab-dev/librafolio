import React from 'react';
import { motion } from 'framer-motion';
import { UserPlus, MoreVertical, Shield } from 'lucide-react';

const MEMBERS = [
  { id: 'M-1002', name: 'Alice Walker', email: 'alice.w@uni.edu', role: 'Student', joined: 'Oct 2024' },
  { id: 'M-1003', name: 'Prof. Davis', email: 'davis.j@uni.edu', role: 'Faculty', joined: 'Jan 2022' },
  { id: 'M-1004', name: 'Emma Stone', email: 'emma.s@uni.edu', role: 'Student', joined: 'Sep 2025' },
  { id: 'M-1005', name: 'Raj Patel', email: 'raj.p@uni.edu', role: 'Student', joined: 'Mar 2025' },
];

const MemberManagement = () => {
  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-headline">Members</h2>
            <p className="text-body">Manage library members</p>
          </motion.div>
          
          <motion.button
            whileTap={{ scale: 0.95 }}
            className="btn-primary"
            style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
          >
            <UserPlus size={14} /> Add
          </motion.button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {MEMBERS.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="surface-high"
              style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '36px', height: '36px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--color-surface-container-highest)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-primary)',
                  flexShrink: 0
                }}>
                  {m.name.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{m.name}</div>
                  <div className="text-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.email}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
                  <span style={{
                    padding: '3px 8px',
                    borderRadius: '10px',
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    backgroundColor: m.role === 'Faculty' ? 'var(--color-surface-bright)' : 'var(--color-surface-variant)',
                    color: 'var(--color-on-surface)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}>
                    {m.role === 'Faculty' && <Shield size={9} />}
                    {m.role}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MemberManagement;
