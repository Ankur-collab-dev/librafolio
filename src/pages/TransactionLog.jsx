import React from 'react';
import { motion } from 'framer-motion';
import { LogIn, LogOut, RefreshCw } from 'lucide-react';

const LOGS = [
  { id: 'TX-9021', type: 'Check-out', item: 'Design of Everyday Things', user: 'Alice W.', time: '10:42 AM' },
  { id: 'TX-9020', type: 'Return', item: 'Neuromancer', user: 'Bob S.', time: '09:15 AM' },
  { id: 'TX-9019', type: 'System', item: 'Daily Backup', user: 'System', time: '03:00 AM' },
  { id: 'TX-9018', type: 'Check-out', item: 'Dune', user: 'Charlie D.', time: '04:12 PM' },
  { id: 'TX-9017', type: 'Return', item: 'Deep Learning', user: 'Emma S.', time: '02:30 PM' },
];

const typeConfig = {
  'Check-out': { icon: LogOut, color: 'var(--color-secondary)' },
  'Return': { icon: LogIn, color: 'var(--color-primary)' },
  'System': { icon: RefreshCw, color: 'var(--color-on-surface-variant)' },
};

const TransactionLog = () => {
  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Transaction Logs</h2>
          <p className="text-body">Activity ledger</p>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {LOGS.map((log, i) => {
            const cfg = typeConfig[log.type];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={log.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="surface-high"
                style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{
                    width: '32px', height: '32px',
                    backgroundColor: 'var(--color-surface-container-highest)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <Icon size={14} color={cfg.color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{log.item}</div>
                    <div className="text-small">{log.type} · {log.user}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <span className="text-small" style={{ fontFamily: 'monospace', fontSize: '0.65rem', color: 'var(--color-primary)' }}>{log.id}</span>
                    <div className="text-small">{log.time}</div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TransactionLog;
