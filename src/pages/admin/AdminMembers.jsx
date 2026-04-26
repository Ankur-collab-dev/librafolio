import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Shield, Trash, Search, BookMarked, IndianRupee, X, Check } from 'lucide-react';
import { api } from '../../services/api';

const AdminMembers = () => {
  const [members, setMembers] = useState([]);
  const [q, setQ] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Add member form
  const [form, setForm] = useState({ name: '', email: '', phone: '', type: 'Student' });

  const loadMembers = () => {
    const params = {};
    if (q.trim()) params.q = q.trim();
    api.getMembers(params).then(res => {
      if (res.success) setMembers(res.data);
    });
  };

  useEffect(() => {
    loadMembers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadMembers(), 300);
    return () => clearTimeout(timer);
  }, [q]);

  const handleDelete = async (id) => {
    if (window.confirm("Delete this member?")) {
      const res = await api.deleteMember(id);
      if (res.success) {
        showToast('Member removed successfully');
        loadMembers();
      } else {
        alert(res.error);
      }
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const res = await api.addMember(form);
    if (res.success) {
      setShowAdd(false);
      setForm({ name: '', email: '', phone: '', type: 'Student' });
      showToast('Member added successfully!');
      loadMembers();
    } else {
      alert(res.error || 'Failed to add member');
    }
  };

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const typeColors = {
    Student: 'var(--color-surface-variant)',
    Faculty: 'var(--color-surface-bright)',
    Staff: 'var(--color-primary-container)',
    Public: 'var(--color-secondary-container)'
  };

  return (
  <div className="page-wrapper">
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h2 className="text-headline">Members</h2>
          <p className="text-body">Manage library members · {members.length} registered</p>
        </motion.div>
        <motion.button whileTap={{ scale: 0.95 }} onClick={() => setShowAdd(true)} className="btn-primary" style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem' }}>
          <UserPlus size={14} /> Add Member
        </motion.button>
      </div>

      {/* Search */}
      <div className="form-input" style={{ marginBottom: '0.75rem' }}>
        <Search size={16} color="var(--color-on-surface-variant)" />
        <input type="text" placeholder="Search by name, email, or ID..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {members.map((m, i) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            className="surface-high" style={{ padding: '0.85rem', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '36px', height: '36px', borderRadius: '50%',
                backgroundColor: 'var(--color-surface-container-highest)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-primary)', flexShrink: 0
              }}>{m.name.charAt(0)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {m.name}
                  <span style={{ fontSize: '0.6rem', color: 'var(--color-on-surface-variant)', fontWeight: 400 }}>{m.id}</span>
                </div>
                <div className="text-small" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.email}</div>
                {m.phone && <div className="text-small" style={{ fontSize: '0.65rem' }}>{m.phone}</div>}
              </div>

              {/* Stats */}
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexShrink: 0 }}>
                {m.active_loans > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.6rem', fontWeight: 600, color: 'var(--color-primary)' }}>
                    <BookMarked size={10} /> {m.active_loans}
                  </span>
                )}
                {m.total_fines > 0 && (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '2px', fontSize: '0.6rem', fontWeight: 600, color: '#ff9993' }}>
                    <IndianRupee size={9} />{m.total_fines.toFixed(0)}
                  </span>
                )}
              </div>

              <span style={{
                padding: '3px 8px', borderRadius: '10px', fontSize: '0.65rem', fontWeight: 600,
                backgroundColor: typeColors[m.type] || 'var(--color-surface-variant)',
                color: 'var(--color-on-surface)', display: 'inline-flex', alignItems: 'center', gap: '3px'
              }}>
                {m.type === 'Faculty' && <Shield size={9} />} {m.type}
              </span>
              <button onClick={() => handleDelete(m.id)} style={{ padding: '4px', background: 'var(--color-surface-variant)', borderRadius: '5px', flexShrink: 0 }}>
                <Trash size={14} color="#ff9993" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {members.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3rem 0' }}>
          <p className="text-body">No members found.</p>
        </div>
      )}

      {/* Add Member Modal */}
      <AnimatePresence>
        {showAdd && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAdd(false)}
              style={{ position: 'fixed', inset: 0, zIndex: 70, backgroundColor: 'rgba(0,0,0,0.6)' }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
              exit={{ opacity: 0, scale: 0.9, x: "-50%", y: "-50%" }}
              style={{
                position: 'fixed', top: '50%', left: '50%',
                zIndex: 80, width: '90%', maxWidth: '400px',
                backgroundColor: 'var(--color-surface-container-high)',
                borderRadius: 'var(--radius-xl)', padding: '1.5rem',
                border: '1px solid var(--color-outline-variant)', boxShadow: 'var(--shadow-ambient)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <h3 className="text-headline" style={{ fontSize: '1.1rem' }}>Add New Member</h3>
                <button onClick={() => setShowAdd(false)} style={{ color: 'var(--color-on-surface-variant)' }}><X size={18} /></button>
              </div>

              <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Name *</label>
                  <div className="form-input">
                    <input type="text" placeholder="Full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Email *</label>
                  <div className="form-input">
                    <input type="email" placeholder="email@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Phone</label>
                  <div className="form-input">
                    <input type="text" placeholder="+91 xxxxx xxxxx" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div>
                  <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Member Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{
                    width: '100%', padding: '0.75rem 1rem', borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)',
                    color: 'var(--color-on-surface)', fontSize: '0.85rem', fontFamily: 'var(--font-main)', outline: 'none'
                  }}>
                    {['Student', 'Faculty', 'Staff', 'Public'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button type="button" onClick={() => setShowAdd(false)} className="btn-ghost" style={{ flex: 1 }}>Cancel</button>
                  <motion.button whileTap={{ scale: 0.95 }} type="submit" className="btn-primary" style={{ flex: 1 }}>
                    <Check size={14} /> Add Member
                  </motion.button>
                </div>
              </form>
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
            <Check size={14} /> {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </div>
  );
};

export default AdminMembers;
