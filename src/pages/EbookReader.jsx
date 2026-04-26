import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize, Sun, Moon, BookOpen } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../App';
import * as pdfjsLib from 'pdfjs-dist';

// PDF.js worker setup
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

const EbookReader = () => {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const { memberId, user } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [readerMode, setReaderMode] = useState(null); // 'pdf' or 'epub'

  // PDF State
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.3);
  const [rendering, setRendering] = useState(false);
  const canvasRef = useRef(null);

  // EPUB State
  const [epubBook, setEpubBook] = useState(null);
  const [rendition, setRendition] = useState(null);
  const epubViewerRef = useRef(null);

  // Shared
  const [darkReader, setDarkReader] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const readerContainerRef = useRef(null);
  const progressSaveTimer = useRef(null);

  // ── Load book data and verify access ─────────────────
  useEffect(() => {
    const init = async () => {
      try {
        const bookRes = await api.getBook(bookId);
        if (!bookRes.success) { setError('Book not found.'); setLoading(false); return; }
        setBook(bookRes.data);

        const mid = memberId || user?.member_id || user?.id;
        if (!mid) { setError('Please log in to read.'); setLoading(false); return; }

        const accessRes = await api.checkEbookAccess(bookId, mid);
        if (!accessRes.success || !accessRes.hasAccess) {
          setError('You do not have active access. Please borrow the ebook first.');
          setLoading(false);
          return;
        }

        const format = bookRes.data.ebook_format?.toLowerCase();
        setReaderMode(format === 'epub' ? 'epub' : 'pdf');

        // Restore progress
        const progressRes = await api.getReadingProgress(bookId, mid);
        const savedPage = progressRes?.data?.current_page;

        if (format === 'epub') {
          await loadEpub(bookRes.data, mid, savedPage);
        } else {
          await loadPdf(bookRes.data, mid, savedPage ? parseInt(savedPage) : 1);
        }
      } catch (err) {
        setError('Failed to load ebook: ' + err.message);
      }
      setLoading(false);
    };
    init();

    return () => {
      if (progressSaveTimer.current) clearInterval(progressSaveTimer.current);
    };
  }, [bookId]);

  // ── PDF Loading ──────────────────────────────────────
  const loadPdf = async (bookData, mid, startPage) => {
    const url = api.getEbookReadUrl(bookData.id, mid);
    try {
      const doc = await pdfjsLib.getDocument({ url, withCredentials: false }).promise;
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
      setCurrentPage(startPage || 1);
    } catch (err) {
      setError('Failed to load PDF: ' + err.message);
    }
  };

  // ── PDF Rendering ────────────────────────────────────
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;
    let cancelled = false;

    const renderPage = async () => {
      setRendering(true);
      try {
        const page = await pdfDoc.getPage(currentPage);
        const viewport = page.getViewport({ scale });
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: ctx, viewport }).promise;
        if (!cancelled) setRendering(false);
      } catch (err) {
        if (!cancelled) setRendering(false);
      }
    };

    renderPage();
    return () => { cancelled = true; };
  }, [pdfDoc, currentPage, scale]);

  // ── EPUB Loading ─────────────────────────────────────
  const loadEpub = async (bookData, mid, savedLocation) => {
    try {
      const ePub = (await import('epubjs')).default;
      const url = api.getEbookReadUrl(bookData.id, mid);
      const book = ePub(url);
      setEpubBook(book);

      await book.ready;

      if (epubViewerRef.current) {
        const rend = book.renderTo(epubViewerRef.current, {
          width: '100%',
          height: '100%',
          spread: 'none'
        });

        if (savedLocation) {
          rend.display(savedLocation);
        } else {
          rend.display();
        }

        setRendition(rend);
      }
    } catch (err) {
      setError('Failed to load EPUB: ' + err.message);
    }
  };

  // ── Auto-save progress ──────────────────────────────
  useEffect(() => {
    const mid = memberId || user?.member_id || user?.id;
    if (!mid || !book) return;

    progressSaveTimer.current = setInterval(() => {
      let progress = 0;
      let page = null;

      if (readerMode === 'pdf' && totalPages > 0) {
        progress = currentPage / totalPages;
        page = String(currentPage);
      } else if (readerMode === 'epub' && rendition) {
        const loc = rendition.currentLocation();
        if (loc?.start?.cfi) {
          page = loc.start.cfi;
          progress = loc.start.percentage || 0;
        }
      }

      api.saveReadingProgress(mid, bookId, progress, page).catch(() => {});
    }, 30000);

    return () => { if (progressSaveTimer.current) clearInterval(progressSaveTimer.current); };
  }, [book, readerMode, currentPage, totalPages, rendition]);

  // ── Save progress on page change ────────────────────
  const saveProgressNow = useCallback(() => {
    const mid = memberId || user?.member_id || user?.id;
    if (!mid || !book) return;

    let progress = 0, page = null;
    if (readerMode === 'pdf' && totalPages > 0) {
      progress = currentPage / totalPages;
      page = String(currentPage);
    }
    api.saveReadingProgress(mid, bookId, progress, page).catch(() => {});
  }, [memberId, user, book, readerMode, currentPage, totalPages, bookId]);

  // ── Navigation helpers ──────────────────────────────
  const goNextPage = () => {
    if (readerMode === 'pdf') {
      if (currentPage < totalPages) { setCurrentPage(p => p + 1); saveProgressNow(); }
    } else if (rendition) {
      rendition.next();
    }
  };

  const goPrevPage = () => {
    if (readerMode === 'pdf') {
      if (currentPage > 1) { setCurrentPage(p => p - 1); saveProgressNow(); }
    } else if (rendition) {
      rendition.prev();
    }
  };

  const handlePageInput = (e) => {
    const val = parseInt(e.target.value);
    if (val >= 1 && val <= totalPages) setCurrentPage(val);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      readerContainerRef.current?.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  // ── Keyboard navigation ─────────────────────────────
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') goNextPage();
      else if (e.key === 'ArrowLeft') goPrevPage();
      else if (e.key === 'Escape') navigate(-1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentPage, totalPages, rendition, readerMode]);

  // ── Error / Loading states ──────────────────────────
  if (loading) return (
    <div style={styles.loadingWrapper}>
      <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }}>
        <BookOpen size={48} color="#4facfe" />
        <p style={{ marginTop: '1rem', color: 'var(--color-on-surface-variant)' }}>Loading ebook...</p>
      </motion.div>
    </div>
  );

  if (error) return (
    <div style={styles.loadingWrapper}>
      <div style={{ textAlign: 'center' }}>
        <BookOpen size={48} color="#ff6b6b" />
        <p style={{ margin: '1rem 0', color: '#ff6b6b', fontSize: '0.9rem' }}>{error}</p>
        <button onClick={() => navigate(-1)} style={styles.backBtnAlt}>← Go Back</button>
      </div>
    </div>
  );

  const progressPercent = readerMode === 'pdf' && totalPages > 0
    ? Math.round((currentPage / totalPages) * 100) : 0;

  return (
    <div ref={readerContainerRef} style={{
      ...styles.container,
      backgroundColor: darkReader ? '#1a1a2e' : '#f8f8f0'
    }}>
      {/* ── Top Toolbar ─────────────────────────── */}
      <motion.div
        initial={{ y: -60 }} animate={{ y: 0 }}
        style={{
          ...styles.toolbar,
          background: darkReader
            ? 'rgba(20,20,40,0.92)'
            : 'rgba(255,255,255,0.95)',
          borderBottom: darkReader
            ? '1px solid rgba(79,172,254,0.15)'
            : '1px solid rgba(0,0,0,0.08)'
        }}
      >
        <button onClick={() => { saveProgressNow(); navigate(-1); }} style={styles.toolBtn}>
          <ArrowLeft size={18} color={darkReader ? '#ccc' : '#333'} />
        </button>

        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <h3 style={{
            fontSize: '0.82rem', fontWeight: 600,
            color: darkReader ? '#e0e0e0' : '#222',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }}>
            {book?.title || 'Ebook Reader'}
          </h3>
          <span style={{ fontSize: '0.65rem', color: darkReader ? '#888' : '#666' }}>
            {book?.author}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '0.25rem' }}>
          <button onClick={() => setDarkReader(d => !d)} style={styles.toolBtn}>
            {darkReader ? <Sun size={16} color="#ffd93d" /> : <Moon size={16} color="#333" />}
          </button>
          <button onClick={toggleFullscreen} style={styles.toolBtn}>
            <Maximize size={16} color={darkReader ? '#ccc' : '#333'} />
          </button>
        </div>
      </motion.div>

      {/* ── Progress Bar ────────────────────────── */}
      {readerMode === 'pdf' && (
        <div style={{
          height: '3px',
          background: darkReader ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
        }}>
          <div style={{
            height: '100%', width: `${progressPercent}%`,
            background: 'linear-gradient(90deg, #4facfe, #00f2fe)',
            transition: 'width 0.3s ease'
          }} />
        </div>
      )}

      {/* ── Content Area ────────────────────────── */}
      <div style={styles.contentArea}>
        {readerMode === 'pdf' ? (
          <div style={styles.pdfWrapper}>
            <canvas
              ref={canvasRef}
              style={{
                maxWidth: '100%',
                height: 'auto',
                filter: darkReader ? 'invert(0.88) hue-rotate(180deg)' : 'none',
                borderRadius: '4px'
              }}
            />
            {rendering && (
              <div style={styles.renderingOverlay}>
                <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                  <BookOpen size={24} color="#4facfe" />
                </motion.div>
              </div>
            )}
          </div>
        ) : (
          <div
            ref={epubViewerRef}
            style={{
              width: '100%', height: '100%',
              filter: darkReader ? 'invert(0.88) hue-rotate(180deg)' : 'none'
            }}
          />
        )}
      </div>

      {/* ── Bottom Controls ─────────────────────── */}
      <motion.div
        initial={{ y: 60 }} animate={{ y: 0 }}
        style={{
          ...styles.bottomBar,
          background: darkReader
            ? 'rgba(20,20,40,0.92)'
            : 'rgba(255,255,255,0.95)',
          borderTop: darkReader
            ? '1px solid rgba(79,172,254,0.15)'
            : '1px solid rgba(0,0,0,0.08)'
        }}
      >
        <button onClick={goPrevPage} style={styles.navBtn}
          disabled={readerMode === 'pdf' && currentPage <= 1}>
          <ChevronLeft size={20} color={darkReader ? '#ccc' : '#333'} />
        </button>

        {readerMode === 'pdf' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} style={styles.toolBtn}>
              <ZoomOut size={15} color={darkReader ? '#aaa' : '#555'} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
              <input
                type="number" value={currentPage} min={1} max={totalPages}
                onChange={handlePageInput}
                style={{
                  width: '38px', textAlign: 'center', padding: '0.2rem',
                  borderRadius: '6px', border: darkReader ? '1px solid rgba(255,255,255,0.1)' : '1px solid #ddd',
                  backgroundColor: darkReader ? 'rgba(255,255,255,0.05)' : '#fff',
                  color: darkReader ? '#fff' : '#222', fontSize: '0.75rem',
                  fontFamily: 'var(--font-main)', outline: 'none'
                }}
              />
              <span style={{ fontSize: '0.72rem', color: darkReader ? '#888' : '#666' }}>
                / {totalPages}
              </span>
            </div>

            <button onClick={() => setScale(s => Math.min(3, s + 0.2))} style={styles.toolBtn}>
              <ZoomIn size={15} color={darkReader ? '#aaa' : '#555'} />
            </button>

            <span style={{ fontSize: '0.65rem', color: '#4facfe', fontWeight: 600 }}>
              {progressPercent}%
            </span>
          </div>
        )}

        {readerMode === 'epub' && (
          <span style={{ fontSize: '0.75rem', color: darkReader ? '#888' : '#666' }}>
            Use ← → keys to navigate
          </span>
        )}

        <button onClick={goNextPage} style={styles.navBtn}
          disabled={readerMode === 'pdf' && currentPage >= totalPages}>
          <ChevronRight size={20} color={darkReader ? '#ccc' : '#333'} />
        </button>
      </motion.div>
    </div>
  );
};

// ── Inline Styles ──────────────────────────────────────
const styles = {
  container: {
    position: 'fixed', inset: 0, zIndex: 9999,
    display: 'flex', flexDirection: 'column',
    fontFamily: 'var(--font-main)',
    transition: 'background-color 0.3s ease'
  },
  toolbar: {
    display: 'flex', alignItems: 'center', gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
    zIndex: 10
  },
  toolBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '0.35rem', borderRadius: '8px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s'
  },
  contentArea: {
    flex: 1, overflow: 'auto',
    display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
    padding: '1rem'
  },
  pdfWrapper: {
    position: 'relative', display: 'flex',
    justifyContent: 'center', alignItems: 'flex-start'
  },
  renderingOverlay: {
    position: 'absolute', inset: 0,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '4px'
  },
  bottomBar: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '0.5rem 1rem',
    backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
    zIndex: 10
  },
  navBtn: {
    background: 'none', border: 'none', cursor: 'pointer',
    padding: '0.5rem', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'background 0.2s'
  },
  loadingWrapper: {
    position: 'fixed', inset: 0, zIndex: 9999,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'var(--color-surface)', fontFamily: 'var(--font-main)'
  },
  backBtnAlt: {
    padding: '0.5rem 1.5rem', borderRadius: '999px',
    border: '1px solid rgba(79,172,254,0.4)',
    background: 'rgba(79,172,254,0.1)', color: '#4facfe',
    fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer',
    fontFamily: 'var(--font-main)'
  }
};

export default EbookReader;
