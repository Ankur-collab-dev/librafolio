import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, AlertTriangle, CheckCircle, Search, Clock, IndianRupee, X, Check, Smartphone, Wallet, QrCode } from 'lucide-react';
import { api } from '../../services/api';

const statusConfig = {
  Paid: { bg: 'var(--color-surface-bright)', color: '#8fdb8f', icon: CheckCircle },
  Overdue: { bg: 'var(--color-error-container)', color: '#ff9993', icon: AlertTriangle },
  Pending: { bg: 'var(--color-surface-variant)', color: 'var(--color-primary)', icon: Clock },
};

const AdminRecords = () => {
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('cash');
  const [upiId, setUpiId] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const loadRecords = () => {
    api.getTransactions().then(res => {
      if (res.success) {
        const formatted = res.data.map(t => ({
          id: t.id,
          user: t.member_name,
          item: t.book_title,
          amount: t.fine || 0,
          status: t.status === 'Borrowed' ? 'Pending' : t.status === 'Returned' ? 'Paid' : 'Overdue',
          date: new Date(t.borrow_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          dueDate: t.due_date,
          borrowDate: t.borrow_date
        }));
        setRecords(formatted);
      }
    });
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const filtered = records.filter(r => {
    const matchSearch = r.user.toLowerCase().includes(search.toLowerCase()) || r.item.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || r.status === filter;
    return matchSearch && matchFilter;
  });

  const totalOutstanding = records.filter(r => r.status !== 'Paid').reduce((s, r) => s + r.amount, 0);
  const totalCollected = records.filter(r => r.status === 'Paid').reduce((s, r) => s + r.amount, 0);

  const handleCollect = async (id) => {
    const res = await api.returnBook(id);
    if (res.success) {
      setPayModal(null);
      setPayMethod('cash');
      setUpiId('');
      setToastMsg('Book returned & Fine collected!');
      setTimeout(() => setToastMsg(''), 2500);
      loadRecords();
    } else {
      alert(res.error);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Fine Collection</h2>
          <p className="text-body">Collect and manage member fines · Rate: ₹5/day</p>
        </motion.div>

        {/* Summary cards - responsive */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem', marginBottom: '1rem' }}>
          <div className="surface-high" style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
            <div className="text-small" style={{ marginBottom: '0.2rem' }}>Outstanding</div>
            <div style={{ fontSize: 'clamp(0.95rem, 3vw, 1.15rem)', fontWeight: 700, color: '#ff9993', display: 'flex', alignItems: 'center', gap: '2px' }}>
              <IndianRupee size={14} />{totalOutstanding.toFixed(0)}
            </div>
          </div>
          <div className="surface-high" style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
            <div className="text-small" style={{ marginBottom: '0.2rem' }}>Collected</div>
            <div style={{ fontSize: 'clamp(0.95rem, 3vw, 1.15rem)', fontWeight: 700, color: '#8fdb8f', display: 'flex', alignItems: 'center', gap: '2px' }}>
              <IndianRupee size={14} />{totalCollected.toFixed(0)}
            </div>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="form-input" style={{ marginBottom: '0.65rem' }}>
          <Search size={16} color="var(--color-on-surface-variant)" />
          <input type="text" placeholder="Search by name or book..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '4px' }}>
          {['All', 'Pending', 'Overdue', 'Paid'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '0.3rem 0.75rem', borderRadius: 'var(--radius-full)',
              backgroundColor: filter === f ? 'var(--color-primary-container)' : 'var(--color-surface-container-highest)',
              color: filter === f ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
              border: filter === f ? '1px solid var(--color-primary)' : '1px solid transparent',
              fontSize: '0.7rem', fontWeight: 500, whiteSpace: 'nowrap'
            }}>{f}</button>
          ))}
        </div>

        {/* Records list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {filtered.map((r, i) => {
            const cfg = statusConfig[r.status];
            const StatusIcon = cfg.icon;
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="surface-high"
                style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem', gap: '0.5rem' }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, wordBreak: 'break-word' }}>{r.user}</div>
                    <div className="text-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.item}</div>
                  </div>
                  <span style={{
                    padding: '3px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 600,
                    backgroundColor: cfg.bg, color: cfg.color,
                    display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0
                  }}>
                    <StatusIcon size={10} /> {r.status}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexWrap: 'wrap' }}>
                    <span className="text-small">{r.date}</span>
                    <span style={{ color: 'var(--color-on-surface-variant)', fontSize: '0.7rem' }}>·</span>
                    <span style={{ fontWeight: 700, fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                      <IndianRupee size={12} />{r.amount.toFixed(0)}
                    </span>
                  </div>
                  {r.status !== 'Paid' ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { setPayModal(r); setPayMethod('cash'); setUpiId(''); }}
                      style={{
                        backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)',
                        padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem',
                        flexShrink: 0
                      }}>
                      <Wallet size={12} /> Collect
                    </motion.button>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: '#8fdb8f', fontWeight: 600, flexShrink: 0 }}>✓ Cleared</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <p className="text-body">No records found.</p>
          </div>
        )}

        {/* Payment Modal with UPI/Card/Cash methods */}
        <AnimatePresence>
          {payModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setPayModal(null)}
                style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.6)' }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
                animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
                style={{
                  position: 'fixed', top: '50%', left: '50%',
                  zIndex: 80, width: '92%', maxWidth: '380px',
                  backgroundColor: 'var(--color-surface-container-high)',
                  borderRadius: 'var(--radius-xl)', padding: '1.5rem',
                  border: '1px solid var(--color-outline-variant)',
                  boxShadow: 'var(--shadow-ambient)',
                  maxHeight: '90vh', overflowY: 'auto'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>Collect Fine</h3>
                  <button onClick={() => setPayModal(null)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
                </div>

                <div className="surface" style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <div className="text-small" style={{ marginBottom: '0.15rem' }}>Member</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{payModal.user}</div>
                  <div className="text-small" style={{ marginTop: '0.5rem', marginBottom: '0.15rem' }}>Book</div>
                  <div style={{ fontSize: '0.85rem' }}>{payModal.item}</div>
                  <div className="text-small" style={{ marginTop: '0.5rem', marginBottom: '0.15rem' }}>Fine Amount</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <IndianRupee size={16} />{payModal.amount.toFixed(0)}
                  </div>
                </div>

                {/* Payment Method Tabs */}
                <div className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem' }}>Payment Method</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.35rem', marginBottom: '1rem' }}>
                  {[
                    { key: 'cash', label: 'Cash', Icon: Wallet },
                    { key: 'upi', label: 'UPI', Icon: Smartphone },
                    { key: 'card', label: 'Card', Icon: CreditCard }
                  ].map(({ key, label, Icon }) => (
                    <button
                      key={key}
                      onClick={() => setPayMethod(key)}
                      style={{
                        padding: '0.6rem 0.5rem',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${payMethod === key ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`,
                        backgroundColor: payMethod === key ? 'var(--color-surface-bright)' : 'transparent',
                        color: 'var(--color-on-surface)',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem',
                        fontSize: '0.7rem', fontWeight: 600, transition: 'all 0.2s'
                      }}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>

                {/* UPI Details */}
                {payMethod === 'upi' && (
                  <div style={{ marginBottom: '1rem' }}>
                    <div className="form-input" style={{ marginBottom: '0.5rem' }}>
                      <Smartphone size={14} color="var(--color-on-surface-variant)" />
                      <input type="text" placeholder="Enter UPI ID (e.g., user@paytm)" value={upiId} onChange={e => setUpiId(e.target.value)} />
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.5rem', opacity: 0.6 }}>
                      <QrCode size={48} color="var(--color-on-surface-variant)" style={{ margin: '0 auto 0.25rem' }} />
                      <p className="text-small">Or scan QR code to collect</p>
                    </div>
                  </div>
                )}

                {/* Card Details */}
                {payMethod === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                    <div className="form-input">
                      <CreditCard size={14} color="var(--color-on-surface-variant)" />
                      <input type="text" placeholder="Card number" maxLength={19} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                      <div className="form-input">
                        <input type="text" placeholder="MM/YY" maxLength={5} />
                      </div>
                      <div className="form-input">
                        <input type="text" placeholder="CVV" maxLength={4} />
                      </div>
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setPayModal(null)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleCollect(payModal.id)}
                    className="btn-primary"
                    style={{ flex: 1, backgroundColor: '#8fdb8f', color: '#0a0a0c' }}
                  >
                    <Check size={14} /> Confirm & Return
                  </motion.button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Toast */}
        <AnimatePresence>
          {toastMsg && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              style={{
                position: 'fixed', bottom: '5rem', left: '50%', transform: 'translateX(-50%)',
                zIndex: 90, padding: '0.65rem 1.25rem', borderRadius: 'var(--radius-full)',
                backgroundColor: '#8fdb8f', color: '#0a0a0c',
                fontSize: '0.8rem', fontWeight: 600, boxShadow: 'var(--shadow-ambient)',
                display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap'
              }}
            >
              <CheckCircle size={14} /> {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminRecords;
