import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LogIn, LogOut, Search, IndianRupee, Clock, Filter } from 'lucide-react';
import { api } from '../../services/api';

const tc = {
  'Check-out': { icon: LogOut, color: 'var(--color-secondary)' },
  'Return': { icon: LogIn, color: '#8fdb8f' }
};

const AdminLogs = () => {
  const [logs, setLogs] = useState([]);
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    api.getTransactions().then(res => {
      if (res.success) {
        const formatted = res.data.map(t => ({
          id: t.id,
          type: t.status === 'Returned' ? 'Return' : 'Check-out',
          item: t.book_title,
          user: t.member_name,
          borrowDate: t.borrow_date,
          dueDate: t.due_date,
          returnDate: t.return_date,
          fine: t.fine || 0,
          time: new Date(t.status === 'Returned' ? t.return_date : t.borrow_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })
        }));
        setLogs(formatted);
      }
    });
  }, []);

  const filtered = logs.filter(log => {
    const matchSearch = !q.trim() || log.item.toLowerCase().includes(q.toLowerCase()) || log.user.toLowerCase().includes(q.toLowerCase()) || log.id.toLowerCase().includes(q.toLowerCase());
    const matchType = typeFilter === 'All' || log.type === typeFilter;
    return matchSearch && matchType;
  });

  return (
  <div className="page-wrapper">
    <div className="container">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
        <h2 className="text-headline">Transaction Logs</h2>
        <p className="text-body">System activity ledger · {logs.length} total</p>
      </motion.div>

      {/* Search */}
      <div className="form-input" style={{ marginBottom: '0.65rem' }}>
        <Search size={16} color="var(--color-on-surface-variant)" />
        <input type="text" placeholder="Search by book, member, or ID..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '4px' }}>
        {['All', 'Check-out', 'Return'].map(f => (
          <button key={f} onClick={() => setTypeFilter(f)} style={{
            padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-full)',
            backgroundColor: typeFilter === f ? 'var(--color-primary-container)' : 'var(--color-surface-container-highest)',
            color: typeFilter === f ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
            border: typeFilter === f ? '1px solid var(--color-primary)' : '1px solid transparent',
            fontSize: '0.7rem', fontWeight: 500, whiteSpace: 'nowrap'
          }}>{f}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {filtered.map((log, i) => {
          const cfg = tc[log.type]; const Icon = cfg.icon;
          return (
            <motion.div key={log.id + '-' + i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              className="surface-high" style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  width: '32px', height: '32px', backgroundColor: 'var(--color-surface-container-highest)',
                  borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}><Icon size={14} color={cfg.color} /></div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{log.item}</div>
                  <div className="text-small">{log.type} · {log.user}</div>
                  {log.dueDate && (
                    <div className="text-small" style={{ fontSize: '0.6rem', display: 'flex', alignItems: 'center', gap: '3px', marginTop: '2px' }}>
                      <Clock size={8} /> Due: {new Date(log.dueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
                      {log.fine > 0 && (
                        <span style={{ color: '#ff9993', display: 'inline-flex', alignItems: 'center', gap: '1px', marginLeft: '4px' }}>
                          <IndianRupee size={8} />{log.fine.toFixed(0)} fine
                        </span>
                      )}
                    </div>
                  )}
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

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <p className="text-body">No logs found.</p>
        </div>
      )}
    </div>
  </div>
  );
};

export default AdminLogs;
