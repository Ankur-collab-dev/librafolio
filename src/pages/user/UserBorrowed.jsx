import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Clock, RotateCcw, IndianRupee, CheckCircle, X, Check, ArrowDownLeft, Tablet, MonitorPlay, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../App';

const UserBorrowed = () => {
  const { memberId } = useAuth();
  const [loans, setLoans] = useState([]);
  const [ebookLoans, setEbookLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returnModal, setReturnModal] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [processing, setProcessing] = useState(false);
  const navigate = useNavigate();

  const loadLoans = () => {
    if (!memberId) { setLoading(false); return; }
    Promise.all([
      api.getMember(memberId),
      api.getMyEbookBorrows(memberId)
    ]).then(([memberRes, ebookRes]) => {
      if (memberRes.success && memberRes.data.loans) {
        setLoans(memberRes.data.loans);
      }
      if (ebookRes.success && ebookRes.data) {
        setEbookLoans(ebookRes.data);
      }
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLoans();
  }, [memberId]);

  const handleReturn = async (txnId) => {
    setProcessing(true);
    const res = await api.returnBook(txnId);
    setProcessing(false);
    if (res.success) {
      setReturnModal(null);
      const fineMsg = res.data.fine > 0 ? ` Fine: ₹${res.data.fine.toFixed(0)}` : '';
      showToast(`Book returned successfully!${fineMsg}`);
      loadLoans();
    } else {
      alert(res.error || 'Failed to return book');
    }
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  return (
  <div className="page-wrapper">
    <div className="container">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
        <h2 className="text-headline">My Books</h2>
        <p className="text-body">Physical items · {loans.length} active</p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {loans.map((b, i) => {
          const daysLeft = (new Date(b.due_date) - new Date()) / (1000 * 60 * 60 * 24);
          const isDueSoon = daysLeft > 0 && daysLeft <= 3;
          const isOverdue = daysLeft < 0;
          const fineAmount = isOverdue ? Math.abs(Math.floor(daysLeft)) * 5 : 0;
          // Get the transaction ID from the loan
          const txnId = b.id; // This is the transaction ID from the API
          return (
          <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
            className="surface-high" style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '0.75rem' }}>
            
            {/* Mini cover */}
            <div style={{
              width: '50px', height: '65px', background: b.cover_url ? 'var(--color-surface-container)' : 'var(--book-bg-1)',
              backgroundImage: b.cover_url ? `url(${b.cover_url})` : 'none',
              backgroundSize: 'cover', backgroundPosition: 'center',
              borderRadius: 'var(--radius-sm)', flexShrink: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid var(--glass-border)'
            }}>
              {!b.cover_url && <BookOpen size={18} color="rgba(14,14,16,0.4)" />}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.15rem' }}>{b.title}</h4>
              <div className="text-small" style={{ marginBottom: '0.25rem' }}>{b.author}</div>
              
              {/* Fine notice */}
              {isOverdue && fineAmount > 0 && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: '3px',
                  fontSize: '0.65rem', fontWeight: 600, color: '#ff9993',
                  backgroundColor: 'rgba(255,153,147,0.1)', padding: '2px 6px', borderRadius: '6px',
                  marginBottom: '0.25rem'
                }}>
                  <IndianRupee size={9} />{fineAmount} fine accrued
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: '3px',
                  fontSize: '0.68rem', fontWeight: 600,
                  color: isOverdue ? 'var(--color-error)' : isDueSoon ? '#ffb347' : 'var(--color-on-surface-variant)'
                }}>
                  <Clock size={10} />
                  {isOverdue
                    ? `${Math.abs(Math.floor(daysLeft))} days overdue`
                    : `Due ${new Date(b.due_date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}`
                  }
                </span>
                <button
                  onClick={() => setReturnModal({ ...b, txnId, fineAmount })}
                  style={{
                    backgroundColor: isOverdue ? 'rgba(255,153,147,0.15)' : 'var(--color-surface-bright)',
                    border: `1px solid ${isOverdue ? 'rgba(255,153,147,0.3)' : 'var(--color-outline-variant)'}`,
                    color: isOverdue ? '#ff9993' : 'var(--color-on-surface)',
                    padding: '0.3rem 0.6rem',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.68rem',
                    fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: '3px'
                  }}>
                  <ArrowDownLeft size={10} /> Return
                </button>
              </div>
            </div>
          </motion.div>
        );})}
        {loans.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <BookOpen size={32} color="var(--color-on-surface-variant)" style={{ marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{loading ? 'Loading...' : 'No physical books borrowed'}</p>
          </div>
        )}
      </div>

      {/* ── Digital Library Section ── */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginTop: '2.5rem', marginBottom: '1rem' }}>
        <h2 className="text-headline">Digital Library</h2>
        <p className="text-body">Ebooks and digital materials · {ebookLoans.length} items</p>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
        {ebookLoans.map((b, i) => {
          const isExpired = b.status === 'Expired';
          return (
            <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
              className="surface-high" style={{
                padding: '0.85rem', borderRadius: 'var(--radius-lg)', display: 'flex', gap: '0.75rem',
                opacity: isExpired ? 0.6 : 1
              }}>
              
              <div style={{
                width: '50px', height: '65px', background: b.cover_url ? 'var(--color-surface-container)' : 'var(--book-bg-1)',
                backgroundImage: b.cover_url ? `url(${b.cover_url})` : 'none',
                backgroundSize: 'cover', backgroundPosition: 'center',
                borderRadius: 'var(--radius-sm)', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '1px solid var(--glass-border)'
              }}>
                {!b.cover_url && <Tablet size={18} color="rgba(14,14,16,0.4)" />}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.15rem' }}>{b.book_title}</h4>
                  <span style={{ fontSize: '0.6rem', padding: '1px 6px', borderRadius: '4px', background: isExpired ? 'var(--color-surface-container-highest)' : 'rgba(79,172,254,0.15)', color: isExpired ? 'var(--color-on-surface-variant)' : '#4facfe', fontWeight: 700 }}>
                    {isExpired ? 'EXPIRED' : `${b.daysLeft} DAYS LEFT`}
                  </span>
                </div>
                <div className="text-small" style={{ marginBottom: '0.4rem' }}>{b.book_author}</div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ flex: 1, height: '4px', background: 'var(--color-surface-container-highest)', borderRadius: '2px' }}>
                    <div style={{ width: `${Math.round(b.readingProgress * 100)}%`, height: '100%', background: isExpired ? 'var(--color-on-surface-variant)' : 'linear-gradient(90deg, #4facfe, #00f2fe)', borderRadius: '2px' }} />
                  </div>
                  <span style={{ fontSize: '0.65rem', color: 'var(--color-on-surface-variant)' }}>
                    {Math.round(b.readingProgress * 100)}%
                  </span>
                </div>

                {!isExpired && (
                  <div style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => navigate(`/read/${b.book_id}`)}
                      style={{
                        background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#fff', border: 'none',
                        padding: '0.35rem 0.8rem', borderRadius: 'var(--radius-full)', fontSize: '0.7rem',
                        fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer'
                      }}>
                      <MonitorPlay size={12} /> Read
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
        {ebookLoans.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <Tablet size={32} color="var(--color-on-surface-variant)" style={{ marginBottom: '0.75rem' }} />
            <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{loading ? 'Loading...' : 'No digital books borrowed'}</p>
          </div>
        )}
      </div>

      {/* Return Book Modal */}
      <AnimatePresence>
        {returnModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setReturnModal(null)}
              style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.6)' }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              style={{
                position: 'fixed', top: '50%', left: '50%',
                zIndex: 80, width: '90%', maxWidth: '360px',
                backgroundColor: 'var(--color-surface-container-high)',
                borderRadius: 'var(--radius-xl)', padding: '1.5rem',
                border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-ambient)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>Return Book</h3>
                <button onClick={() => setReturnModal(null)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
              </div>

              <div className="surface" style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                <div className="text-small" style={{ marginBottom: '0.15rem' }}>Book</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{returnModal.title}</div>
                <div className="text-small" style={{ marginTop: '0.25rem' }}>{returnModal.author}</div>
                {returnModal.fineAmount > 0 && (
                  <>
                    <div className="text-small" style={{ marginTop: '0.5rem', marginBottom: '0.15rem' }}>Fine (₹5/day)</div>
                    <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ff9993', display: 'flex', alignItems: 'center', gap: '2px' }}>
                      <IndianRupee size={16} />{returnModal.fineAmount}
                    </div>
                  </>
                )}
              </div>

              {returnModal.fineAmount > 0 && (
                <p className="text-small" style={{ marginBottom: '1rem', color: '#ff9993' }}>
                  A fine of ₹{returnModal.fineAmount} will be applied for the overdue period.
                </p>
              )}

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button onClick={() => setReturnModal(null)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleReturn(returnModal.txnId)}
                  className="btn-primary"
                  style={{ flex: 1, backgroundColor: returnModal.fineAmount > 0 ? '#ff9993' : '#8fdb8f', color: '#0a0a0c' }}
                  disabled={processing}
                >
                  {processing ? 'Returning...' : <><Check size={14} /> Confirm Return</>}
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

export default UserBorrowed;
