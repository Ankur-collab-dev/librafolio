import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, BookOpen, User, Calendar, Hash, Tag, Layers, Check, X, CheckCircle, IndianRupee, Clock, Tablet, MonitorPlay } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../App';

const BookDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { memberId, userRole, user } = useAuth();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [borrowModal, setBorrowModal] = useState(false);
  const [borrowDays, setBorrowDays] = useState(14);
  const [borrowing, setBorrowing] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [imgError, setImgError] = useState(false);
  const [ebookAccess, setEbookAccess] = useState(null);
  const [borrowingEbook, setBorrowingEbook] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
        const res = await api.getBook(id);
        if (res.success) {
            setBook(res.data);
            if (res.data.format === 'ebook' || res.data.format === 'both') {
                const accessRes = await api.checkEbookAccess(id, user?.memberId);
                if (accessRes.success) setEbookAccess(accessRes);
            }
        }
        setLoading(false);
    };
    fetchData();
  }, [id, user]);

  const handleBorrow = async () => {
    if (!memberId) { alert('Please log in to borrow.'); return; }
    setBorrowing(true);
    const res = await api.borrowBook(memberId, book.id, borrowDays);
    setBorrowing(false);
    if (res.success) {
      setBorrowModal(false);
      setBook({ ...book, available: book.available - 1 });
      setToastMsg('Book borrowed successfully!');
      setTimeout(() => setToastMsg(''), 3000);
    } else {
      alert(res.error || 'Failed to borrow');
    }
  };

  const handleBorrowEbook = async () => {
    if (!memberId) { alert('Please log in to borrow.'); return; }
    setBorrowingEbook(true);
    try {
      const res = await api.borrowEbook(memberId, book.id);
      if (res.success) {
        setEbookAccess({ hasAccess: true, borrow: res.data });
        setToastMsg(`Ebook borrowed! Access expires ${res.data.expiryDate}`);
        setTimeout(() => setToastMsg(''), 3000);
      } else {
        alert(res.error || 'Failed to borrow ebook.');
      }
    } catch (err) {
      alert('Error borrowing ebook.');
    }
    setBorrowingEbook(false);
  };

  if (loading) return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }}>
          <BookOpen size={40} color="var(--color-primary)" />
          <p className="text-body" style={{ marginTop: '1rem' }}>Loading book details...</p>
        </motion.div>
      </div>
    </div>
  );

  if (!book) return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: '2rem', textAlign: 'center' }}>
        <BookOpen size={40} color="var(--color-on-surface-variant)" />
        <p style={{ marginTop: '1rem', fontSize: '1rem', fontWeight: 600 }}>Book not found</p>
        <button onClick={() => navigate(-1)} className="btn-primary" style={{ marginTop: '1rem', maxWidth: '200px' }}>
          <ArrowLeft size={14} /> Go Back
        </button>
      </div>
    </div>
  );

  const coverGrads = [
    'linear-gradient(135deg, #667eea, #764ba2)', 'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)', 'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)', 'linear-gradient(135deg, #a18cd1, #fbc2eb)'
  ];
  const gradIdx = book.id % coverGrads.length;

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: '1rem' }}>
        {/* Back button */}
        <motion.button
          initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
          onClick={() => navigate(-1)}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.4rem',
            background: 'none', border: 'none', color: 'var(--color-primary)',
            fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer', marginBottom: '1.25rem',
            padding: '0.4rem 0'
          }}
        >
          <ArrowLeft size={16} /> Back to Catalog
        </motion.button>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
          style={{
            display: 'flex', flexDirection: 'column', gap: '1.5rem',
            marginBottom: '2rem'
          }}
        >
          {/* Cover + Quick Info */}
          <div style={{
            display: 'flex', gap: '1.25rem', alignItems: 'flex-start',
            flexDirection: 'row'
          }}>
            {/* Cover Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              style={{
                width: '140px', minWidth: '140px', aspectRatio: '2/3',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                border: '1px solid var(--glass-border)',
                flexShrink: 0
              }}
            >
              {book.cover_url && !imgError ? (
                <img
                  src={book.cover_url}
                  alt={book.title}
                  onError={() => setImgError(true)}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              ) : (
                <div style={{
                  width: '100%', height: '100%',
                  background: coverGrads[gradIdx],
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <BookOpen size={40} color="rgba(255,255,255,0.4)" />
                </div>
              )}
            </motion.div>

            {/* Book Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <span className="text-label" style={{
                color: 'var(--color-primary)', display: 'inline-block',
                marginBottom: '0.3rem',
                padding: '2px 8px', borderRadius: '6px',
                backgroundColor: 'rgba(var(--color-primary-rgb, 139,92,246), 0.12)'
              }}>
                {book.genre}
              </span>
              <h1 style={{
                fontSize: 'clamp(1.1rem, 4vw, 1.6rem)', fontWeight: 700,
                lineHeight: 1.2, marginBottom: '0.35rem',
                color: 'var(--color-on-surface)'
              }}>
                {book.title}
              </h1>
              <p style={{
                fontSize: '0.9rem', color: 'var(--color-on-surface-variant)',
                marginBottom: '0.6rem', display: 'flex', alignItems: 'center', gap: '0.3rem'
              }}>
                <User size={13} /> {book.author}
              </p>

              {/* Availability Pill */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.3rem 0.7rem', borderRadius: 'var(--radius-full)',
                fontSize: '0.75rem', fontWeight: 700,
                backgroundColor: book.available > 0 ? 'rgba(143,219,143,0.12)' : 'rgba(255,153,147,0.12)',
                color: book.available > 0 ? '#8fdb8f' : '#ff9993',
                border: `1px solid ${book.available > 0 ? 'rgba(143,219,143,0.25)' : 'rgba(255,153,147,0.25)'}`
              }}>
                <Layers size={12} />
                {book.available} / {book.copies} available
              </div>

              {/* Borrow Button (user only) */}
              {userRole === 'user' && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => book.available > 0 && setBorrowModal(true)}
                  className={book.available > 0 ? 'btn-primary' : 'btn-ghost'}
                  disabled={book.available < 1}
                  style={{
                    marginTop: '0.75rem', padding: '0.55rem 1.25rem',
                    fontSize: '0.82rem', width: 'auto', maxWidth: '200px',
                    opacity: book.available > 0 ? 1 : 0.5
                  }}
                >
                  {book.available > 0 ? (
                    <><BookOpen size={14} /> Borrow this Book</>
                  ) : 'Currently Unavailable'}
                </motion.button>
              )}

              {/* ── Ebook Section ── */}
              {book && (book.format === 'ebook' || book.format === 'both') && (
                <div style={{
                  marginTop: '1rem', padding: '1rem', borderRadius: 'var(--radius-lg)',
                  background: 'linear-gradient(135deg, rgba(79,172,254,0.08), rgba(0,242,254,0.08))',
                  border: '1px solid rgba(79,172,254,0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <Tablet size={18} color="#4facfe" />
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#4facfe' }}>Digital Copy Available</span>
                    <span style={{
                      padding: '2px 6px', borderRadius: '4px', fontSize: '0.6rem', fontWeight: 700,
                      backgroundColor: 'rgba(79,172,254,0.15)', color: '#4facfe', textTransform: 'uppercase'
                    }}>{book.ebook_format || 'PDF'}</span>
                  </div>

                  {ebookAccess?.hasAccess ? (
                    <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                      <motion.button
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        onClick={() => navigate(`/read/${book.id}`)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                          padding: '0.7rem 1rem', borderRadius: 'var(--radius-full)', border: 'none',
                          background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#fff',
                          fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'var(--font-main)'
                        }}
                      >
                        <MonitorPlay size={16} /> Read Online
                      </motion.button>
                      <p style={{ fontSize: '0.68rem', color: 'var(--color-on-surface-variant)', textAlign: 'center' }}>
                        Access expires: {ebookAccess.borrow?.expiry_date || ebookAccess.borrow?.expiryDate}
                      </p>
                    </div>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={handleBorrowEbook}
                      disabled={borrowingEbook}
                      style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem',
                        padding: '0.7rem 1rem', borderRadius: 'var(--radius-full)', border: '1px solid rgba(79,172,254,0.4)',
                        background: 'rgba(79,172,254,0.1)', color: '#4facfe',
                        fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer', fontFamily: 'var(--font-main)',
                        opacity: borrowingEbook ? 0.6 : 1, width: '100%'
                      }}
                    >
                      <Tablet size={16} /> {borrowingEbook ? 'Borrowing...' : 'Borrow Ebook (7 days)'}
                    </motion.button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Detail Cards Grid */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.65rem', marginBottom: '1.5rem'
          }}
        >
          {[
            { label: 'Published', value: book.year || 'Unknown', icon: Calendar, color: '#4facfe' },
            { label: 'ISBN', value: book.isbn || 'N/A', icon: Hash, color: '#f093fb' },
            { label: 'Genre', value: book.genre, icon: Tag, color: '#43e97b' },
            { label: 'Total Copies', value: book.copies, icon: Layers, color: '#fa709a' }
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + i * 0.06 }}
              className="surface-high"
              style={{
                padding: '0.85rem', borderRadius: 'var(--radius-lg)',
                display: 'flex', flexDirection: 'column', gap: '0.3rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <item.icon size={14} color={item.color} />
                <span className="text-label" style={{ color: 'var(--color-on-surface-variant)' }}>{item.label}</span>
              </div>
              <span style={{
                fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-on-surface)',
                wordBreak: 'break-all'
              }}>
                {item.value}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* About Section */}
        <motion.div
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="surface-high"
          style={{ padding: '1.15rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem' }}
        >
          <h3 className="text-title" style={{ marginBottom: '0.65rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <BookOpen size={16} color="var(--color-primary)" /> About This Book
          </h3>
          <p className="text-body" style={{ lineHeight: 1.7 }}>
            <strong>{book.title}</strong> by <em>{book.author}</em>
            {book.year ? `, first published in ${book.year}` : ''}.
            This book belongs to the <strong>{book.genre}</strong> genre.
            {book.isbn ? ` ISBN: ${book.isbn}.` : ''}
          </p>
          <p className="text-body" style={{ marginTop: '0.5rem', lineHeight: 1.7 }}>
            Currently, our library holds <strong>{book.copies} {book.copies === 1 ? 'copy' : 'copies'}</strong> of this title,
            with <strong>{book.available}</strong> available for borrowing.
            {book.available > 0 && userRole === 'user'
              ? ' You can borrow this book for up to 30 days.'
              : book.available === 0
                ? ' All copies are currently checked out — please check back later.'
                : ''
            }
          </p>
          {userRole === 'user' && (
            <div style={{
              marginTop: '0.75rem', padding: '0.5rem 0.75rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(255,153,147,0.08)',
              border: '1px solid rgba(255,153,147,0.15)',
              display: 'flex', alignItems: 'center', gap: '0.4rem'
            }}>
              <IndianRupee size={13} color="#ff9993" />
              <span style={{ fontSize: '0.78rem', color: '#ff9993', fontWeight: 500 }}>
                Late return fee: ₹5 per day after due date
              </span>
            </div>
          )}
        </motion.div>

        {/* Borrow Modal */}
        <AnimatePresence>
          {borrowModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setBorrowModal(false)}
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
                  <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>Borrow Book</h3>
                  <button onClick={() => setBorrowModal(false)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
                </div>

                <div className="surface" style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <div className="text-small" style={{ marginBottom: '0.15rem' }}>Book</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{book.title}</div>
                  <div className="text-small" style={{ marginTop: '0.25rem' }}>{book.author}</div>
                  <div className="text-small" style={{ marginTop: '0.5rem', marginBottom: '0.15rem' }}>Loan Period</div>
                  <select value={borrowDays} onChange={e => setBorrowDays(parseInt(e.target.value))} style={{
                    width: '100%', padding: '0.5rem', borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)',
                    color: 'var(--color-on-surface)', fontSize: '0.85rem', fontFamily: 'var(--font-main)', outline: 'none'
                  }}>
                    <option value={7}>7 days</option>
                    <option value={14}>14 days</option>
                    <option value={21}>21 days</option>
                    <option value={30}>30 days</option>
                  </select>
                  <p className="text-small" style={{ marginTop: '0.5rem', color: '#ff9993' }}>Late fee: ₹5/day after due date</p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => setBorrowModal(false)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBorrow}
                    className="btn-primary"
                    style={{ flex: 1 }}
                    disabled={borrowing}
                  >
                    {borrowing ? 'Processing...' : <><Check size={14} /> Confirm Borrow</>}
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

export default BookDetail;
