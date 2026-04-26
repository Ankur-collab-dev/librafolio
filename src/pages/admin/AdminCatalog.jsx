import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, Plus, Trash, Edit2, X, Check, Save, Upload, Tablet, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';

const CATS = ['All', 'Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Philosophy', 'General'];

const emptyBook = { title: '', author: '', isbn: '', genre: 'General', copies: 1, year: '', cover_url: '', format: 'physical' };

const BookFormModal = ({ book, onClose, onSave, isEdit }) => {
  const [form, setForm] = useState({ ...(book || emptyBook), format: book?.format || 'physical' });
  const [saving, setSaving] = useState(false);
  const [ebookFile, setEbookFile] = useState(null);
  const fileRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.author.trim()) return;
    setSaving(true);
    await onSave(form, ebookFile);
    setSaving(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.6)' }}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
        animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
        exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
        style={{
          position: 'fixed', top: '50%', left: '50%',
          zIndex: 80, width: '90%', maxWidth: '480px',
          backgroundColor: 'var(--color-surface-container-high)',
          borderRadius: 'var(--radius-xl)', padding: '1.5rem',
          border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-ambient)',
          maxHeight: '90vh', overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>{isEdit ? 'Edit Book' : 'Add New Book'}</h3>
          <button onClick={onClose} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div>
            <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Title *</label>
            <div className="form-input">
              <input type="text" placeholder="Book title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
            </div>
          </div>
          <div>
            <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Author *</label>
            <div className="form-input">
              <input type="text" placeholder="Author name" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} required />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>ISBN</label>
              <div className="form-input">
                <input type="text" placeholder="ISBN" value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Year</label>
              <div className="form-input">
                <input type="number" placeholder="Year" value={form.year} onChange={e => setForm({ ...form, year: e.target.value })} />
              </div>
            </div>
          </div>
          <div>
            <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Cover Image URL</label>
            <div className="form-input">
              <input type="text" placeholder="https://..." value={form.cover_url} onChange={e => setForm({ ...form, cover_url: e.target.value })} />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Genre</label>
              <select value={form.genre} onChange={e => setForm({ ...form, genre: e.target.value })} style={{
                width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)',
                color: 'var(--color-on-surface)', fontSize: '0.85rem', fontFamily: 'var(--font-main)', outline: 'none'
              }}>
                {CATS.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Copies</label>
              <div className="form-input">
                <input type="number" min="1" value={form.copies} onChange={e => setForm({ ...form, copies: parseInt(e.target.value) || 1 })} />
              </div>
            </div>
          </div>
          {/* Format selector */}
          <div>
            <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Format</label>
            <select value={form.format} onChange={e => setForm({ ...form, format: e.target.value })} style={{
              width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)',
              color: 'var(--color-on-surface)', fontSize: '0.85rem', fontFamily: 'var(--font-main)', outline: 'none'
            }}>
              <option value="physical">📖 Physical Only</option>
              <option value="ebook">📱 Ebook Only</option>
              <option value="both">📖+📱 Both</option>
            </select>
          </div>
          {/* Ebook file upload */}
          {(form.format === 'ebook' || form.format === 'both') && (
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>
                Ebook File (PDF / EPUB) {isEdit && book?.ebook_filename ? '— replace existing' : ''}
              </label>
              <div
                onClick={() => fileRef.current?.click()}
                style={{
                  padding: '0.85rem', borderRadius: 'var(--radius-md)',
                  border: '1px dashed var(--color-outline-variant)',
                  backgroundColor: 'var(--color-surface-container-lowest)',
                  cursor: 'pointer', textAlign: 'center',
                  transition: 'border-color 0.2s'
                }}
              >
                <Upload size={18} color="var(--color-primary)" style={{ marginBottom: '0.25rem' }} />
                <p style={{ fontSize: '0.78rem', color: 'var(--color-on-surface-variant)' }}>
                  {ebookFile ? `📄 ${ebookFile.name} (${(ebookFile.size / 1024 / 1024).toFixed(1)}MB)` : 'Click to upload PDF or EPUB'}
                </p>
                {isEdit && book?.ebook_filename && !ebookFile && (
                  <p style={{ fontSize: '0.68rem', color: 'var(--color-primary)', marginTop: '0.2rem' }}>
                    Current: {book.ebook_format?.toUpperCase()} ({(book.ebook_size / 1024 / 1024).toFixed(1)}MB)
                  </p>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.epub"
                style={{ display: 'none' }}
                onChange={e => { if (e.target.files[0]) setEbookFile(e.target.files[0]); }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={onClose} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
            <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn-primary" style={{ flex: 1 }} disabled={saving}>
              {saving ? 'Saving...' : <><Save size={14} /> {isEdit ? 'Update' : 'Add Book'}</>}
            </motion.button>
          </div>
        </form>
      </motion.div>
    </>
  );
};

const AdminCatalog = () => {
  const navigate = useNavigate();
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const [books, setBooks] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [toastMsg, setToastMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 30;

  const loadBooks = () => {
    setLoading(true);
    const params = {};
    if (q.trim()) params.q = q.trim();
    if (cat !== 'All') params.genre = cat;
    api.getBooks(params).then(res => {
      if (res.success) setBooks(res.data);
      setLoading(false);
    });
  };

  useEffect(() => { setPage(1); loadBooks(); }, [cat]);
  useEffect(() => {
    const timer = setTimeout(() => { setPage(1); loadBooks(); }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this book?")) {
      const res = await api.deleteBook(id);
      if (res.success) { showToast('Book deleted'); loadBooks(); }
      else alert(res.error);
    }
  };

  const handleAddBook = async (book, ebookFile) => {
    const res = await api.addBook(book);
    if (res.success) {
      if (ebookFile && res.data?.id) {
        const uploadRes = await api.uploadEbook(res.data.id, ebookFile);
        if (!uploadRes.success) alert('Book added but ebook upload failed: ' + (uploadRes.error || ''));
      }
      setShowAdd(false); showToast('Book added!'); loadBooks();
    } else alert(res.error || 'Failed to add');
  };

  const handleEditBook = async (book, ebookFile) => {
    const res = await api.updateBook(editBook.id, book);
    if (res.success) {
      if (ebookFile) {
        const uploadRes = await api.uploadEbook(editBook.id, ebookFile);
        if (!uploadRes.success) alert('Book updated but ebook upload failed: ' + (uploadRes.error || ''));
      }
      setEditBook(null); showToast('Book updated!'); loadBooks();
    } else alert(res.error || 'Failed to update');
  };

  const showToast = (msg) => { setToastMsg(msg); setTimeout(() => setToastMsg(''), 2500); };

  const coverGrads = [
    'linear-gradient(135deg, #667eea, #764ba2)', 'linear-gradient(135deg, #f093fb, #f5576c)',
    'linear-gradient(135deg, #4facfe, #00f2fe)', 'linear-gradient(135deg, #43e97b, #38f9d7)',
    'linear-gradient(135deg, #fa709a, #fee140)', 'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  ];

  const paginatedBooks = books.slice(0, page * ITEMS_PER_PAGE);
  const hasMore = paginatedBooks.length < books.length;

  return (
    <div className="page-wrapper">
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-headline">Catalog Management</h2>
            <p className="text-body">Add, edit, or remove books · {books.length} total</p>
          </motion.div>
          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowAdd(true)} className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
            <Plus size={14} /> Add Book
          </motion.button>
        </div>

        <div className="form-input" style={{ marginBottom: '0.75rem' }}>
          <Search size={16} color="var(--color-on-surface-variant)" />
          <input type="text" placeholder="Search by title, author, or ISBN..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>

        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '4px' }}>
          {CATS.map(c => (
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
                  style={{ padding: '0.6rem', borderRadius: 'var(--radius-lg)', position: 'relative', cursor: 'pointer' }}
                >
                  <div style={{ position: 'absolute', top: '0.6rem', right: '0.6rem', zIndex: 10, display: 'flex', gap: '3px' }}>
                    <button onClick={(e) => { e.stopPropagation(); setEditBook(b); }} style={{ padding: '4px', background: 'rgba(0,0,0,0.6)', borderRadius: '5px', backdropFilter: 'blur(4px)' }}>
                      <Edit2 size={12} color="var(--color-primary)" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(b.id); }} style={{ padding: '4px', background: 'rgba(0,0,0,0.6)', borderRadius: '5px', backdropFilter: 'blur(4px)' }}>
                      <Trash size={12} color="#ff9993" />
                    </button>
                  </div>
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
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.05rem' }}>
                    <span className="text-label" style={{ color: 'var(--color-primary)', fontSize: '0.58rem' }}>{b.genre}</span>
                    {(b.format === 'ebook' || b.format === 'both') && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', padding: '1px 4px', borderRadius: '4px', fontSize: '0.5rem', fontWeight: 700, backgroundColor: 'rgba(79,172,254,0.15)', color: '#4facfe' }}>
                        <Tablet size={8} /> {b.format === 'both' ? 'BOTH' : 'EBOOK'}
                      </span>
                    )}
                  </div>
                  <h4 style={{ fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.1rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.title}</h4>
                  <span className="text-small" style={{ fontSize: '0.65rem', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.author}</span>
                  <div style={{ marginTop: '0.3rem', display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                    <span style={{
                      padding: '2px 6px', borderRadius: '6px', fontSize: '0.55rem', fontWeight: 600,
                      backgroundColor: b.available > 0 ? 'rgba(143,219,143,0.15)' : 'rgba(255,153,147,0.15)',
                      color: b.available > 0 ? '#8fdb8f' : '#ff9993'
                    }}>
                      {b.available}/{b.copies} available
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>

            {hasMore && (
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <motion.button whileTap={{ scale: 0.95 }} onClick={() => setPage(p => p + 1)}
                  className="btn-ghost" style={{ width: 'auto', padding: '0.5rem 2rem', fontSize: '0.8rem' }}>
                  Load More ({books.length - paginatedBooks.length} remaining)
                </motion.button>
              </div>
            )}

            {books.length === 0 && (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <BookOpen size={32} color="var(--color-on-surface-variant)" style={{ marginBottom: '0.75rem' }} />
                <p className="text-body">No books found matching your criteria.</p>
              </div>
            )}
          </>
        )}

        <AnimatePresence>
          {showAdd && <BookFormModal onClose={() => setShowAdd(false)} onSave={handleAddBook} />}
        </AnimatePresence>
        <AnimatePresence>
          {editBook && <BookFormModal book={editBook} isEdit onClose={() => setEditBook(null)} onSave={handleEditBook} />}
        </AnimatePresence>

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
              <Check size={14} /> {toastMsg}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AdminCatalog;
