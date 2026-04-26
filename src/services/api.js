import { auth } from './firebase';

const API_BASE = '/api';

async function request(url, options = {}) {
  try {
    // Auto-attach Firebase auth token if available
    let token = null;
    if (auth.currentUser) {
      token = await auth.currentUser.getIdToken();
    }
    
    if (token) {
      options.headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`
      };
    }
    const res = await fetch(url, options);
    const data = await res.json();
    return data;
  } catch (err) {
    console.error('API Error:', err);
    return { success: false, error: err.message };
  }
}

export const api = {
  // ── Auth ──────────────────────────────────────────────
  syncFirebaseUser: (roleRequested = 'user') => request(`${API_BASE}/auth/me`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ roleRequested })
  }),

  // ── Email OTP ──────────────────────────────────────────
  sendEmailOtp: (email) => request(`${API_BASE}/auth/send-email-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  }),

  verifyEmailOtp: (email, code, name = '', role = 'user') => request(`${API_BASE}/auth/verify-email-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, name, role })
  }),

  logout: () => request(`${API_BASE}/auth/logout`, { method: 'POST' }),

  // ── Health ────────────────────────────────────────────
  health: () => request(`${API_BASE}/health`),

  // ── Books ─────────────────────────────────────────────
  getBooks: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`${API_BASE}/books${query ? '?' + query : ''}`);
  },
  getBook: (id) => request(`${API_BASE}/books/${id}`),
  addBook: (book) => request(`${API_BASE}/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book)
  }),
  updateBook: (id, book) => request(`${API_BASE}/books/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book)
  }),
  deleteBook: (id) => request(`${API_BASE}/books/${id}`, { method: 'DELETE' }),

  // ── Members ───────────────────────────────────────────
  getMembers: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`${API_BASE}/members${query ? '?' + query : ''}`);
  },
  getMember: (id) => request(`${API_BASE}/members/${id}`),
  addMember: (member) => request(`${API_BASE}/members`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(member)
  }),
  deleteMember: (id) => request(`${API_BASE}/members/${id}`, { method: 'DELETE' }),

  // ── Transactions ──────────────────────────────────────
  getTransactions: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`${API_BASE}/transactions${query ? '?' + query : ''}`);
  },
  getStats: () => request(`${API_BASE}/transactions/stats`),
  borrowBook: (memberId, bookId, days) => request(`${API_BASE}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ memberId, bookId, days })
  }),
  returnBook: (txnId) => request(`${API_BASE}/transactions/${txnId}/return`, {
    method: 'PUT'
  }),

  // ── Ebooks ────────────────────────────────────────────
  uploadEbook: (bookId, file) => {
    const formData = new FormData();
    formData.append('ebook', file);
    // Use raw fetch for FormData (no Content-Type header — browser sets boundary)
    return fetch(`${API_BASE}/ebooks/upload/${bookId}`, {
      method: 'POST',
      body: formData
    }).then(r => r.json()).catch(err => ({ success: false, error: err.message }));
  },
  deleteEbookFile: (bookId) => request(`${API_BASE}/ebooks/${bookId}/file`, { method: 'DELETE' }),
  borrowEbook: (memberId, bookId) => request(`${API_BASE}/ebooks/borrow`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ memberId, bookId })
  }),
  checkEbookAccess: (bookId, memberId) =>
    request(`${API_BASE}/ebooks/${bookId}/access?memberId=${memberId}`),
  getMyEbookBorrows: (memberId) =>
    request(`${API_BASE}/ebooks/my-borrows/${memberId}`),
  getEbookReadUrl: (bookId, memberId) =>
    `${API_BASE}/ebooks/${bookId}/read?memberId=${memberId}`,
  saveReadingProgress: (memberId, bookId, progress, currentPage) =>
    request(`${API_BASE}/ebooks/progress`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, bookId, progress, currentPage })
    }),
  getReadingProgress: (bookId, memberId) =>
    request(`${API_BASE}/ebooks/progress/${bookId}/${memberId}`),
};
