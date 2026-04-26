import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, AlertTriangle, Clock, CheckCircle, X, Check, IndianRupee, Smartphone, Wallet, QrCode } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../App';

const statusConfig = {
  Paid: { bg: 'var(--color-surface-bright)', color: '#8fdb8f', icon: CheckCircle },
  Overdue: { bg: 'var(--color-error-container)', color: '#ff9993', icon: AlertTriangle },
  Pending: { bg: 'var(--color-surface-variant)', color: 'var(--color-primary)', icon: Clock },
};

const FINE_PER_DAY = 5; // ₹5 per day

const UserFines = () => {
  const { memberId } = useAuth();
  const [fines, setFines] = useState([]);
  const [payModal, setPayModal] = useState(null);
  const [payMethod, setPayMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [toastMsg, setToastMsg] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!memberId) { setLoading(false); return; }
    api.getMember(memberId).then(res => {
      if (res.success && res.data.loans) {
        const activeFines = res.data.loans.map(b => {
          const diffDays = Math.floor((new Date() - new Date(b.due_date)) / (1000 * 60 * 60 * 24));
          const fineAmount = diffDays > 0 ? diffDays * FINE_PER_DAY : 0;
          return {
            id: b.id, // transaction ID
            item: b.title,
            author: b.author,
            amount: fineAmount,
            status: fineAmount > 0 ? 'Overdue' : 'Pending',
            date: new Date(b.due_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
            daysLate: diffDays > 0 ? diffDays : 0
          };
        }).filter(f => f.amount > 0);
        setFines(activeFines);
      }
    }).finally(() => setLoading(false));
  }, [memberId]);

  const totalDue = fines.filter(f => f.status !== 'Paid').reduce((s, f) => s + f.amount, 0);

  const handlePay = async (id) => {
    // Return the book to clear the fine via API
    const res = await api.returnBook(id);
    if (res.success) {
      setFines(prev => prev.map(f => f.id === id ? { ...f, status: 'Paid' } : f));
      setPayModal(null);
      setPayMethod('upi');
      setUpiId('');
      setToastMsg('Payment successful! Book returned.');
      setTimeout(() => setToastMsg(''), 2500);
    } else {
      // If book already returned, just mark as paid locally
      setFines(prev => prev.map(f => f.id === id ? { ...f, status: 'Paid' } : f));
      setPayModal(null);
      setToastMsg('Fine cleared!');
      setTimeout(() => setToastMsg(''), 2500);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">My Fines</h2>
          <p className="text-body">View and pay your outstanding fines · Rate: ₹{FINE_PER_DAY}/day</p>
        </motion.div>

        {/* Total due banner */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="surface-high"
          style={{
            padding: '1.25rem',
            borderRadius: 'var(--radius-lg)',
            marginBottom: '1rem',
            textAlign: 'center'
          }}
        >
          <div className="text-small" style={{ marginBottom: '0.25rem' }}>Total Amount Due</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: totalDue > 0 ? '#ff9993' : '#8fdb8f', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            <IndianRupee size={24} />{totalDue.toFixed(0)}
          </div>
          {totalDue > 0 && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                const unpaid = fines.find(f => f.status !== 'Paid');
                if (unpaid) { setPayModal(unpaid); setPayMethod('upi'); setUpiId(''); }
              }}
              className="btn-primary"
              style={{ marginTop: '0.85rem', width: 'auto', padding: '0.6rem 1.5rem', fontSize: '0.8rem' }}
            >
              <Wallet size={14} /> Pay Now
            </motion.button>
          )}
        </motion.div>

        {/* Fines list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {fines.map((f, i) => {
            const cfg = statusConfig[f.status];
            const StatusIcon = cfg.icon;
            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="surface-high"
                style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{f.item}</div>
                    <div className="text-small">{f.daysLate} days late · Due {f.date}</div>
                  </div>
                  <span style={{
                    padding: '3px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 600,
                    backgroundColor: cfg.bg, color: cfg.color,
                    display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0
                  }}>
                    <StatusIcon size={10} /> {f.status}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.9rem', display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                    <IndianRupee size={13} />{f.amount.toFixed(0)}
                  </span>
                  {f.status !== 'Paid' ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => { setPayModal(f); setPayMethod('upi'); setUpiId(''); }}
                      style={{
                        backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)',
                        padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-full)',
                        fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.3rem'
                      }}>
                      <Wallet size={12} /> Pay
                    </motion.button>
                  ) : (
                    <span style={{ fontSize: '0.7rem', color: '#8fdb8f', fontWeight: 600 }}>✓ Paid</span>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {fines.length === 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '2rem 0' }}
          >
            <CheckCircle size={32} color="#8fdb8f" style={{ marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>No fines!</p>
            <p className="text-small">You have no outstanding balance.</p>
          </motion.div>
        )}

        {fines.length > 0 && fines.every(f => f.status === 'Paid') && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ textAlign: 'center', padding: '2rem 0' }}
          >
            <CheckCircle size={32} color="#8fdb8f" style={{ marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 600 }}>All fines cleared!</p>
            <p className="text-small">You have no outstanding balance.</p>
          </motion.div>
        )}

        {/* Payment Modal with UPI/Card/Cash */}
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
                  border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-ambient)',
                  maxHeight: '90vh', overflowY: 'auto'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                  <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>Pay Fine</h3>
                  <button onClick={() => setPayModal(null)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
                </div>

                <div className="surface" style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <div className="text-small" style={{ marginBottom: '0.15rem' }}>Book</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{payModal.item}</div>
                  <div className="text-small" style={{ marginTop: '0.5rem', marginBottom: '0.15rem' }}>Amount</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '2px' }}>
                    <IndianRupee size={16} />{payModal.amount.toFixed(0)}
                  </div>
                </div>

                {/* Payment Method Tabs */}
                <div className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem' }}>Payment Method</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.35rem', marginBottom: '1rem' }}>
                  {[
                    { key: 'upi', label: 'UPI', Icon: Smartphone },
                    { key: 'card', label: 'Card', Icon: CreditCard },
                    { key: 'cash', label: 'Cash', Icon: Wallet }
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
                      <input type="text" placeholder="Enter UPI ID (e.g., name@paytm)" value={upiId} onChange={e => setUpiId(e.target.value)} />
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.75rem', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)' }}>
                      <QrCode size={56} color="var(--color-on-surface-variant)" style={{ margin: '0 auto 0.35rem' }} />
                      <p className="text-small">Scan QR code to pay</p>
                      <p style={{ fontSize: '0.65rem', color: 'var(--color-on-surface-variant)', marginTop: '0.15rem' }}>
                        GPay · PhonePe · Paytm · BHIM
                      </p>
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
                    <div className="form-input">
                      <input type="text" placeholder="Cardholder name" />
                    </div>
                  </div>
                )}

                {/* Cash info */}
                {payMethod === 'cash' && (
                  <div style={{ marginBottom: '1rem', padding: '0.75rem', backgroundColor: 'var(--color-surface-container)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                    <Wallet size={24} color="var(--color-on-surface-variant)" style={{ margin: '0 auto 0.35rem' }} />
                    <p className="text-small">Pay at the library counter</p>
                    <p style={{ fontSize: '0.65rem', color: 'var(--color-on-surface-variant)', marginTop: '0.15rem' }}>
                      Show this receipt to the librarian
                    </p>
                  </div>
                )}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setPayModal(null)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handlePay(payModal.id)}
                    className="btn-primary"
                    style={{ flex: 1, backgroundColor: '#8fdb8f', color: '#0a0a0c' }}
                  >
                    <Check size={14} /> Pay ₹{payModal.amount.toFixed(0)}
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
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }}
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

export default UserFines;
