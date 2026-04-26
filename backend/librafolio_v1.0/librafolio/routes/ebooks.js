const express = require('express');
const router = express.Router();
const db = require('../database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const mime = require('mime-types');

// ── Upload config ─────────────────────────────────────────
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'ebooks');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueName = crypto.randomUUID() + ext;
    cb(null, uniqueName);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = ['.pdf', '.epub'];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only PDF and EPUB files are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB
});

// ── POST /api/ebooks/upload/:bookId — Admin uploads ebook ──
router.post('/upload/:bookId', upload.single('ebook'), (req, res) => {
  try {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.bookId);
    if (!book) {
      // Clean up uploaded file
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(404).json({ success: false, error: 'Book not found.' });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded.' });
    }

    // Remove old ebook file if exists
    if (book.ebook_filename) {
      const oldPath = path.join(UPLOAD_DIR, book.ebook_filename);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const newFormat = book.format === 'physical' ? 'both' : book.format;

    db.prepare(
      'UPDATE books SET ebook_filename = ?, ebook_format = ?, ebook_size = ?, format = ? WHERE id = ?'
    ).run(req.file.filename, ext, req.file.size, newFormat, req.params.bookId);

    const updated = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.bookId);
    console.log(`📄 Ebook uploaded for "${updated.title}" (${ext}, ${(req.file.size / 1024 / 1024).toFixed(1)}MB)`);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/ebooks/:bookId/file — Remove ebook file ────
router.delete('/:bookId/file', (req, res) => {
  try {
    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.bookId);
    if (!book) return res.status(404).json({ success: false, error: 'Book not found.' });

    if (book.ebook_filename) {
      const filePath = path.join(UPLOAD_DIR, book.ebook_filename);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    const newFormat = book.format === 'both' ? 'physical' : 'physical';
    db.prepare(
      'UPDATE books SET ebook_filename = NULL, ebook_format = NULL, ebook_size = 0, format = ? WHERE id = ?'
    ).run(newFormat, req.params.bookId);

    res.json({ success: true, message: 'Ebook file removed.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/ebooks/borrow — User borrows ebook ──────────
router.post('/borrow', (req, res) => {
  try {
    const { memberId, bookId } = req.body;
    if (!memberId || !bookId) {
      return res.status(400).json({ success: false, error: 'Member ID and Book ID are required.' });
    }

    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(bookId);
    if (!book) return res.status(404).json({ success: false, error: 'Book not found.' });
    if (!book.ebook_filename) {
      return res.status(400).json({ success: false, error: 'No ebook file available for this book.' });
    }
    if (book.format !== 'ebook' && book.format !== 'both') {
      return res.status(400).json({ success: false, error: 'This book does not have a digital version.' });
    }

    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(memberId);
    if (!member) return res.status(404).json({ success: false, error: 'Member not found.' });

    // Check if user already has an active borrow
    const existing = db.prepare(
      "SELECT * FROM ebook_borrows WHERE member_id = ? AND book_id = ? AND status = 'Active' AND expiry_date >= date('now')"
    ).get(memberId, bookId);
    if (existing) {
      return res.status(400).json({ success: false, error: 'You already have an active digital borrow for this book.' });
    }

    const id = crypto.randomUUID();
    const today = new Date();
    const expiry = new Date(today);
    expiry.setDate(expiry.getDate() + 7);

    const borrowDate = today.toISOString().split('T')[0];
    const expiryDate = expiry.toISOString().split('T')[0];

    db.prepare(
      'INSERT INTO ebook_borrows (id, member_id, book_id, borrow_date, expiry_date, status) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(id, memberId, bookId, borrowDate, expiryDate, 'Active');

    console.log(`📱 Ebook borrowed: Member ${memberId}, Book "${book.title}", Expires ${expiryDate}`);

    res.status(201).json({
      success: true,
      data: { id, memberId, bookId, borrowDate, expiryDate, status: 'Active', bookTitle: book.title }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/ebooks/:bookId/access?memberId= — Check access ─
router.get('/:bookId/access', (req, res) => {
  try {
    const { memberId } = req.query;
    if (!memberId) return res.status(400).json({ success: false, error: 'memberId required.' });

    const borrow = db.prepare(
      "SELECT * FROM ebook_borrows WHERE member_id = ? AND book_id = ? AND status = 'Active' AND expiry_date >= date('now') ORDER BY expiry_date DESC LIMIT 1"
    ).get(memberId, req.params.bookId);

    if (borrow) {
      const progress = db.prepare(
        'SELECT * FROM reading_progress WHERE member_id = ? AND book_id = ?'
      ).get(memberId, req.params.bookId);

      res.json({
        success: true,
        hasAccess: true,
        borrow,
        progress: progress || null
      });
    } else {
      res.json({ success: true, hasAccess: false });
    }
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/ebooks/:bookId/read?memberId= — Stream file ───
router.get('/:bookId/read', (req, res) => {
  try {
    const { memberId } = req.query;
    if (!memberId) return res.status(403).json({ success: false, error: 'Authentication required.' });

    // Verify active borrow
    const borrow = db.prepare(
      "SELECT * FROM ebook_borrows WHERE member_id = ? AND book_id = ? AND status = 'Active' AND expiry_date >= date('now')"
    ).get(memberId, req.params.bookId);

    if (!borrow) {
      return res.status(403).json({ success: false, error: 'No active digital borrow. Please borrow the ebook first.' });
    }

    const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.bookId);
    if (!book || !book.ebook_filename) {
      return res.status(404).json({ success: false, error: 'Ebook file not found.' });
    }

    const filePath = path.join(UPLOAD_DIR, book.ebook_filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, error: 'Ebook file missing from server.' });
    }

    const contentType = mime.lookup(filePath) || 'application/octet-stream';
    const stat = fs.statSync(filePath);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stat.size);
    res.setHeader('Content-Disposition', `inline; filename="${book.title}.${book.ebook_format}"`);
    res.setHeader('Cache-Control', 'no-store');

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/ebooks/my-borrows/:memberId — User's borrows ──
router.get('/my-borrows/:memberId', (req, res) => {
  try {
    const borrows = db.prepare(`
      SELECT eb.*, b.title AS book_title, b.author AS book_author, b.cover_url,
             b.ebook_format, b.genre
      FROM ebook_borrows eb
      JOIN books b ON b.id = eb.book_id
      WHERE eb.member_id = ?
      ORDER BY eb.borrow_date DESC
    `).all(req.params.memberId);

    // Mark expired ones
    const now = new Date().toISOString().split('T')[0];
    const enriched = borrows.map(b => ({
      ...b,
      status: b.expiry_date < now ? 'Expired' : b.status,
      daysLeft: Math.max(0, Math.ceil((new Date(b.expiry_date) - new Date()) / (1000 * 60 * 60 * 24)))
    }));

    // Also get reading progress for each
    const withProgress = enriched.map(b => {
      const progress = db.prepare(
        'SELECT progress, current_page FROM reading_progress WHERE member_id = ? AND book_id = ?'
      ).get(req.params.memberId, b.book_id);
      return { ...b, readingProgress: progress ? progress.progress : 0 };
    });

    res.json({ success: true, data: withProgress, total: withProgress.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── POST /api/ebooks/progress — Save reading progress ──────
router.post('/progress', (req, res) => {
  try {
    const { memberId, bookId, progress, currentPage } = req.body;
    if (!memberId || !bookId) {
      return res.status(400).json({ success: false, error: 'memberId and bookId required.' });
    }

    const existing = db.prepare(
      'SELECT id FROM reading_progress WHERE member_id = ? AND book_id = ?'
    ).get(memberId, bookId);

    if (existing) {
      db.prepare(
        'UPDATE reading_progress SET progress = ?, current_page = ?, updated_at = datetime("now") WHERE id = ?'
      ).run(progress || 0, currentPage || null, existing.id);
    } else {
      const id = crypto.randomUUID();
      db.prepare(
        'INSERT INTO reading_progress (id, member_id, book_id, progress, current_page) VALUES (?, ?, ?, ?, ?)'
      ).run(id, memberId, bookId, progress || 0, currentPage || null);
    }

    res.json({ success: true, message: 'Progress saved.' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/ebooks/progress/:bookId/:memberId — Get progress
router.get('/progress/:bookId/:memberId', (req, res) => {
  try {
    const progress = db.prepare(
      'SELECT * FROM reading_progress WHERE member_id = ? AND book_id = ?'
    ).get(req.params.memberId, req.params.bookId);

    res.json({ success: true, data: progress || { progress: 0, current_page: null } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;
