import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, Check, X, CheckCircle, Tablet } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../App';

const UserCatalog = () => {
  const { memberId } = useAuth();
  const navigate = useNavigate();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [books, setBooks] = useState([]);
  const [allGenres, setAllGenres] = useState(['All']);
  const [borrowModal, setBorrowModal] = useState(null);
  const [borrowDays, setBorrowDays] = useState(14);
  const [toastMsg, setToastMsg] = useState('');
  const [borrowing, setBorrowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 30;

  // Load genre list once on mount from ALL books
  useEffect(() => {
    api.getBooks({}).then(res => {
      if (res.success) {
        const genres = [...new Set(res.data.map(b => b.genre).filter(Boolean))].sort();
        setAllGenres(['All', ...genres]);
      }
    });
  }, []);

  const loadBooks = () => {
    setLoading(true);
    const params = {};
    if (q.trim()) params.q = q.trim();
    if (cat !== 'All') params.genre = cat;
    api.getBooks(params).then(res => {
      if (res.success) {
        setBooks(res.data);
      }
      setLoading(false);
    });
  };

  useEffect(() => {
    setPage(1);
    loadBooks();
  }, [cat]);

  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); loadBooks(); }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  const handleBorrow = async () => {
    if (!memberId) { alert('Please log in as a member to borrow books.'); return; }
    setBorrowing(true);
    const res = await api.borrowBook(memberId, borrowModal.id, borrowDays);
    setBorrowing(false);
    if (res.success) {
      setBorrowModal(null);
      setToastMsg('Book borrowed successfully!');
      setTimeout(() => setToastMsg(''), 2500);
      loadBooks();
    } else {
      alert(res.error || 'Failed to borrow book');
    }
  };

  const coverGrads = [
    'linear-gradient(135deg, #667eea, #764ba2)',
    'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)',
    'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)',
    'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  ];

  const paginatedBooks = books.slice(0, page * ITEMS_PER_PAGE);
  const hasMore = paginatedBooks.length < books.length;

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Browse Books</h2>
          <p className="text-body">Discover and borrow from {books.length} books</p>
        </motion.div>

        <div className="form-input" style={{ marginBottom: '0.75rem' }}>
          <Search size={16} color="var(--color-on-surface-variant)" />
          <input type="text" placeholder="Search books..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '4px' }}>
          {allGenres.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding: '0.35rem 0.85rem', borderRadius: 'var(--radius-full)',
              backgroundColor: cat === c ? 'var(--color-primary-container)' : 'var(--color-surface-container-highest)',
              color: cat === c ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
              border: cat === c ? '1px solid var(--color-primary)' : '1px solid transparent',
              fontSize: '0.75rem', fontWeight: 500, whiteSpace: 'nowrap'
            }}>{c}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }}>
              <BookOpen size={32} color="var(--color-primary)" />
              <p className="text-body" style={{ marginTop: '0.75rem' }}>Loading catalog...</p>
            </motion.div>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
              {paginatedBooks.map((b, idx) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.02, 0.5) }}
                  className="surface-high hover-lift"
                  onClick={() => navigate(`/book/${b.id}`)}
                  style={{
                    padding: '0.6rem', borderRadius: 'var(--radius-lg)',
                    position: 'relative', cursor: 'pointer'
                  }}
                >
                  <div style={{
                    width: '100%', paddingTop: '140%',
                    background: b.cover_url ? 'var(--color-surface-container)' : coverGrads[b.id % coverGrads.length],
                    backgroundImage: b.cover_url ? `url(${b.cover_url})` : 'none',
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    borderRadius: 'var(--radius-md)', position: 'relative', marginBottom: '0.5rem',
                    border: '1px solid var(--glass-border)'
                  }}>
                    {!b.cover_url && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <BookOpen color="rgba(255,255,255,0.3)" size={24} />
                      </div>
                    )}
                    <div style={{
                      position: 'absolute', top: '0.4rem', right: '0.4rem',
                      padding: '2px 5px', borderRadius: '5px', fontSize: '0.5rem', fontWeight: 700,
                      backgroundColor: b.available > 0 ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0.75)',
                      color: b.available > 0 ? '#8fdb8f' : '#ff9993',
                      backdropFilter: 'blur(8px)'
                    }}>
                      {b.available}/{b.copies}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.05rem' }}>
                    <span className="text-label" style={{ color: 'var(--color-primary)', fontSize: '0.58rem' }}>{b.genre}</span>
                    {(b.format === 'ebook' || b.format === 'both') && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '1px 4px', borderRadius: '4px', fontSize: '0.5rem', fontWeight: 700, backgroundColor: 'rgba(79,172,254,0.15)', color: '#4facfe' }}>
                        <Tablet size={8} /> {b.format === 'both' ? 'BOTH' : 'EBOOK'}
                      </span>
                    )}
                  </div>
                  <h4 style={{
                    fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.1rem',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                  }}>{b.title}</h4>
                  <span className="text-small" style={{ fontSize: '0.65rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {b.author}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); b.available > 0 && setBorrowModal(b); }}
                    className={b.available > 0 ? 'btn-primary' : 'btn-ghost'}
                    style={{
                      marginTop: '0.4rem', padding: '0.35rem', fontSize: '0.68rem',
                      opacity: b.available > 0 ? 1 : 0.5
                    }}
                    disabled={b.available < 1}
                  >
                    {b.available > 0 ? 'Borrow' : 'Unavailable'}
                  </button>
                </motion.div>
              ))}
            </div>

            {/* Load More */}
            {hasMore && (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPage(p => p + 1)}
                  className="btn-ghost"
                  style={{ width: 'auto', padding: '0.5rem 2rem', fontSize: '0.8rem' }}
                >
                  Load More ({books.length - paginatedBooks.length} remaining)
                </motion.button>
              </div>
            )}

            {books.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <BookOpen size={32} color="var(--color-on-surface-variant)" style={{ marginBottom: '0.75rem' }} />
                <p className="text-body">No books found.</p>
              </div>
            )}
          </>
        )}

        {/* Borrow Modal */}
        <AnimatePresence>
          {borrowModal && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={() => setBorrowModal(null)}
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
                  <button onClick={() => setBorrowModal(null)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
                </div>

                <div className="surface" style={{ padding: '0.85rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <div className="text-small" style={{ marginBottom: '0.15rem' }}>Book</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{borrowModal.title}</div>
                  <div className="text-small" style={{ marginTop: '0.25rem' }}>{borrowModal.author}</div>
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
                  <button onClick={() => setBorrowModal(null)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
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

export default UserCatalog;
