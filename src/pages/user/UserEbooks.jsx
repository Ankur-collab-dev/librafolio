import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Tablet, Check, X, CheckCircle, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useAuth } from '../../App';

const UserEbooks = () => {
  const { memberId } = useAuth();
  const navigate = useNavigate();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [books, setBooks] = useState([]);
  const [allGenres, setAllGenres] = useState(['All']);
  const [borrowModal, setBorrowModal] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [borrowing, setBorrowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 30;

  useEffect(() => {
    api.getBooks({ format: 'ebook' }).then(res => {
      if (res.success) {
        const genres = [...new Set(res.data.map(b => b.genre).filter(Boolean))].sort();
        setAllGenres(['All', ...genres]);
      }
    });
  }, []);

  const loadBooks = () => {
    setLoading(true);
    const params = { format: 'ebook' };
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
    if (!memberId) { alert('Please log in as a member to borrow ebooks.'); return; }
    setBorrowing(true);
    const res = await api.borrowBook(memberId, borrowModal.id, 7); // Ebooks are strictly 7 days
    setBorrowing(false);
    if (res.success) {
      setBorrowModal(null);
      setToastMsg('Ebook borrowed successfully! Available for 7 days.');
      setTimeout(() => setToastMsg(''), 2500);
      loadBooks();
    } else {
      alert(res.error || 'Failed to borrow ebook');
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-lg)', background: 'rgba(79,172,254,0.15)', color: '#4facfe' }}>
            <Tablet size={24} />
          </div>
          <div>
            <h2 className="text-headline">Digital Library</h2>
            <p className="text-body" style={{ fontSize: '0.85rem' }}>Instant access to our growing collection of Ebooks.</p>
          </div>
        </motion.div>

        <div className="form-input" style={{ marginBottom: '1rem', background: 'var(--color-surface-container)' }}>
          <Search size={18} color="var(--color-primary)" />
          <input type="text" placeholder="Search ebooks..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        {allGenres.length > 1 && (
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', marginBottom: '1.5rem', paddingBottom: '4px' }}>
            {allGenres.map(c => (
              <button key={c} onClick={() => setCat(c)} style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius-full)',
                backgroundColor: cat === c ? 'var(--color-primary)' : 'var(--color-surface-container)',
                color: cat === c ? '#fff' : 'var(--color-on-surface-variant)',
                fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap',
                transition: 'all 0.2s', boxShadow: cat === c ? '0 4px 12px rgba(79, 172, 254, 0.4)' : 'none'
              }}>{c}</button>
            ))}
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0' }}>
            <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [0.95, 1.05, 0.95] }} transition={{ repeat: Infinity, duration: 2 }}>
              <Tablet size={40} color="var(--color-primary)" style={{ filter: 'drop-shadow(0 0 10px rgba(79,172,254,0.5))' }} />
              <p className="text-body" style={{ marginTop: '1rem', fontWeight: 600 }}>Syncing Library...</p>
            </motion.div>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1.25rem' }}>
              {paginatedBooks.map((b, idx) => (
                <motion.div
                  key={b.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx * 0.05, 0.5) }}
                  className="surface-high hover-lift"
                  onClick={() => navigate(`/book/${b.id}`)}
                  style={{
                    padding: '0.75rem', borderRadius: 'var(--radius-xl)',
                    position: 'relative', cursor: 'pointer',
                    background: 'var(--color-surface-container-high)',
                    border: '1px solid var(--color-outline-variant)'
                  }}
                >
                  <div style={{
                    width: '100%', paddingTop: '140%',
                    background: b.cover_url ? 'var(--color-surface-container)' : coverGrads[b.id % coverGrads.length],
                    backgroundImage: b.cover_url ? `url(${b.cover_url})` : 'none',
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    borderRadius: 'var(--radius-lg)', position: 'relative', marginBottom: '0.75rem',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
                  }}>
                    {!b.cover_url && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Tablet color="rgba(255,255,255,0.4)" size={32} />
                      </div>
                    )}
                  </div>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.15rem' }}>
                    <span className="text-label" style={{ color: 'var(--color-primary)', fontSize: '0.6rem', fontWeight: 700 }}>{b.genre?.toUpperCase()}</span>
                  </div>
                  <h4 style={{
                    fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.1rem',
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--color-on-surface)'
                  }}>{b.title}</h4>
                  <span className="text-small" style={{ fontSize: '0.7rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', opacity: 0.7 }}>
                    {b.author}
                  </span>
                  
                  <button
                    onClick={(e) => { e.stopPropagation(); setBorrowModal(b); }}
                    className="btn-primary"
                    style={{
                      marginTop: '0.75rem', padding: '0.5rem', fontSize: '0.75rem', fontWeight: 600,
                      width: '100%', borderRadius: 'var(--radius-lg)'
                    }}
                  >
                    Borrow Digital Copy
                  </button>
                </motion.div>
              ))}
            </div>

            {hasMore && (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <motion.button
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setPage(p => p + 1)}
                  className="btn-ghost"
                  style={{ width: 'auto', padding: '0.6rem 2.5rem', fontSize: '0.85rem', fontWeight: 600, borderRadius: 'var(--radius-full)' }}
                >
                  Load More ({books.length - paginatedBooks.length} remaining)
                </motion.button>
              </div>
            )}

            {books.length === 0 && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '5rem 0' }}>
                <div style={{ display: 'inline-flex', padding: '1.5rem', borderRadius: '50%', background: 'var(--color-surface-container)', marginBottom: '1.5rem' }}>
                  <Tablet size={48} color="var(--color-on-surface-variant)" />
                </div>
                <h3 className="text-headline" style={{ marginBottom: '0.5rem' }}>No Ebooks Available</h3>
                <p className="text-body" style={{ maxWidth: '400px', margin: '0 auto', opacity: 0.7 }}>
                  We couldn't find any Ebooks matching your criteria. Wait for an admin to upload some digital copies!
                </p>
              </motion.div>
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
                style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(5px)' }}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                style={{
                  position: 'fixed', top: '50%', left: '50%',
                  zIndex: 80, width: '90%', maxWidth: '380px',
                  background: 'linear-gradient(145deg, var(--color-surface-container-high), var(--color-surface-container-highest))',
                  borderRadius: 'var(--radius-xl)', padding: '1.75rem',
                  border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ padding: '0.5rem', background: 'rgba(79,172,254,0.15)', borderRadius: 'var(--radius-md)', color: '#4facfe' }}>
                      <Tablet size={20} />
                    </div>
                    <h3 className="text-headline" style={{ fontSize: '1.15rem' }}>Borrow Ebook</h3>
                  </div>
                  <button onClick={() => setBorrowModal(null)} style={{ color: 'var(--color-on-surface-variant)', background: 'var(--color-surface-container)', padding: '0.35rem', borderRadius: '50%' }}><X size={16} /></button>
                </div>

                <div className="surface" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', marginBottom: '1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="text-small" style={{ opacity: 0.6, marginBottom: '0.25rem' }}>Title</div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--color-on-surface)' }}>{borrowModal.title}</div>
                  <div className="text-small" style={{ marginTop: '0.25rem', opacity: 0.8 }}>{borrowModal.author}</div>
                  
                  <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '1rem 0' }} />
                  
                  <div className="text-small" style={{ opacity: 0.6, marginBottom: '0.25rem' }}>Access Duration</div>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#4facfe' }}>7 Days Digital Access</div>
                  <p className="text-small" style={{ marginTop: '0.5rem', color: 'var(--color-on-surface-variant)' }}>You can read this instantly online using the built-in Ebook Reader.</p>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button onClick={() => setBorrowModal(null)} className="btn-ghost" style={{ flex: 1, padding: '0.7rem' }}>Cancel</button>
                  <motion.button
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleBorrow}
                    className="btn-primary"
                    style={{ flex: 1, padding: '0.7rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
                    disabled={borrowing}
                  >
                    {borrowing ? 'Processing...' : <><Check size={16} /> Get Access</>}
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
              initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 30, scale: 0.9 }}
              style={{
                position: 'fixed', bottom: '2rem', left: '50%', transform: 'translateX(-50%)',
                zIndex: 90, padding: '0.75rem 1.5rem', borderRadius: 'var(--radius-full)',
                background: 'linear-gradient(135deg, #4facfe, #00f2fe)', color: '#fff',
                fontSize: '0.85rem', fontWeight: 600, boxShadow: '0 10px 20px rgba(0, 242, 254, 0.3)',
                display: 'flex', alignItems: 'center', gap: '0.5rem', whiteSpace: 'nowrap'
              }}
            >
              <CheckCircle size={16} /> {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default UserEbooks;
