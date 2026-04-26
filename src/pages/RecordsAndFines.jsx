import React from 'react';
import { motion } from 'framer-motion';
import { CreditCard, AlertTriangle, CheckCircle, Search, Clock } from 'lucide-react';

const RECORDS = [
  { id: 'F001', user: 'Alex Chen', item: 'Design of Everyday Things', amount: '$15.00', status: 'Pending', date: 'Apr 18' },
  { id: 'F002', user: 'Sarah J.', item: 'Neuromancer', amount: '$5.50', status: 'Paid', date: 'Apr 10' },
  { id: 'F003', user: 'Marcus V.', item: 'Deep Learning', amount: '$42.00', status: 'Overdue', date: 'Mar 22' },
  { id: 'F004', user: 'Emma S.', item: 'Dune', amount: '$8.00', status: 'Pending', date: 'Apr 15' },
];

const statusConfig = {
  Paid: { bg: 'var(--color-surface-bright)', color: 'var(--color-on-surface)', icon: CheckCircle },
  Overdue: { bg: 'var(--color-error-container)', color: '#ff9993', icon: AlertTriangle },
  Pending: { bg: 'var(--color-surface-variant)', color: 'var(--color-primary)', icon: Clock },
};

const RecordsAndFines = () => {
  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Records & Fines</h2>
          <p className="text-body">Manage payments and penalties</p>
        </motion.div>

        <div className="form-input" style={{ marginBottom: '1rem' }}>
          <Search size={16} color="var(--color-on-surface-variant)" />
          <input type="text" placeholder="Search records..." />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {RECORDS.map((r, i) => {
            const cfg = statusConfig[r.status];
            const StatusIcon = cfg.icon;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="surface-high"
                style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{r.user}</div>
                    <div className="text-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.item}</div>
                  </div>
                  <span style={{
                    padding: '3px 8px',
                    borderRadius: '10px',
                    fontSize: '0.65rem',
                    fontWeight: 600,
                    backgroundColor: cfg.bg,
                    color: cfg.color,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                    flexShrink: 0
                  }}>
                    <StatusIcon size={10} /> {r.status}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="text-small">{r.date}</span>
                  <button style={{
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-on-primary)',
                    padding: '0.35rem 0.75rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.3rem'
                  }}>
                    <CreditCard size={12} /> {r.amount}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RecordsAndFines;
