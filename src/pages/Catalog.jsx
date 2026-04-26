import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen } from 'lucide-react';
import { api } from '../services/api';

const CATEGORIES = ['All', 'Computing', 'Design', 'AI', 'Philosophy', 'Fiction', 'Science', 'History', 'Technology', 'Non-Fiction', 'Biography', 'General'];

const ArchiveCard = ({ book }) => (
  <motion.div
    layout
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    transition={{ duration: 0.25 }}
    className="surface-high hover-lift"
    style={{
      padding: '0.75rem',
      borderRadius: 'var(--radius-lg)',
      position: 'relative',
      overflow: 'hidden'
    }}
  >
    <div style={{
      width: '100%',
      paddingTop: '130%',
      background: 'var(--book-bg-1)',
      borderRadius: 'var(--radius-md)',
      position: 'relative',
      marginBottom: '0.75rem'
    }}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <BookOpen color="rgba(14,14,16,0.4)" size={32} />
      </div>
    </div>
    <div>
      <span className="text-label" style={{ color: 'var(--color-primary)', marginBottom: '0.15rem', display: 'block' }}>{book.genre}</span>
      <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.15rem' }}>{book.title}</h4>
      <span className="text-small">{book.author}</span>
    </div>
  </motion.div>
);

const Catalog = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [books, setBooks] = useState([]);

  useEffect(() => {
    api.getBooks().then(res => {
      if (res.success) setBooks(res.data);
    });
  }, []);

  const filteredBooks = books.filter(book => {
    const matchCat = activeCategory === 'All' || book.genre === activeCategory;
    const matchSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        book.author.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Book Catalog</h2>
          <p className="text-body">Browse the collection</p>
        </motion.div>

        {/* Search */}
        <div className="form-input" style={{ marginBottom: '0.75rem' }}>
          <Search size={16} color="var(--color-on-surface-variant)" />
          <input
            type="text"
            placeholder="Search books..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Chips */}
        <div style={{ display: 'flex', gap: '0.35rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '4px' }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '0.35rem 0.85rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: activeCategory === cat ? 'var(--color-primary-container)' : 'var(--color-surface-container-highest)',
                color: activeCategory === cat ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                border: activeCategory === cat ? '1px solid var(--color-primary)' : '1px solid transparent',
                fontSize: '0.75rem',
                fontWeight: 500,
                whiteSpace: 'nowrap'
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '0.75rem'
        }}>
          <AnimatePresence mode='popLayout'>
            {filteredBooks.map(book => <ArchiveCard key={book.id} book={book} />)}
          </AnimatePresence>
        </motion.div>

        {filteredBooks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 0' }}>
            <p className="text-body">No books found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Catalog;
