import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Library, Lock, Mail, Phone, User, BookOpen, Sparkles, PenTool, GraduationCap, Loader2, ArrowLeft, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { api } from '../services/api';

const useIsMobile = () => {
  const [m, setM] = React.useState(window.innerWidth < 640);
  React.useEffect(() => { const h = () => setM(window.innerWidth < 640); window.addEventListener('resize', h); return () => window.removeEventListener('resize', h); }, []);
  return m;
};

/* ─── Animated Study Scene (ORIGINAL) ─── */
const StudyScene = ({ compact }) => (
  <div style={{ position: 'relative', width: '100%', maxWidth: compact ? '220px' : '360px', aspectRatio: '1', margin: '0 auto' }}>
    <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.25, 0.1] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      style={{ position: 'absolute', top: '15%', left: '20%', width: '60%', height: '60%', background: 'radial-gradient(circle, var(--neon-glow) 0%, transparent 70%)', filter: 'blur(35px)', zIndex: 0 }} />
    <motion.div animate={{ y: [0, -14, 0], rotate: [-2, 2, -2] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      style={{ position: 'absolute', top: '15%', left: '15%', width: '70%', height: '50%', zIndex: 3 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: '48%', height: '100%', background: 'var(--book-bg-3)', borderRadius: '10px 2px 2px 10px', border: '1px solid var(--glass-border)', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
        <div style={{ padding: '20% 12%', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {[80, 65, 70, 45, 60, 50, 40].map((w, i) => (<div key={i} style={{ height: '2px', width: `${w}%`, background: 'var(--book-spine)', borderRadius: '1px', opacity: 0.5 }} />))}
        </div>
      </div>
      <div style={{ position: 'absolute', right: 0, top: 0, width: '48%', height: '100%', background: 'var(--book-bg-2)', borderRadius: '2px 10px 10px 2px', border: '1px solid var(--glass-border)', boxShadow: '0 10px 40px rgba(0,0,0,0.3)', overflow: 'hidden' }}>
        <div style={{ padding: '20% 12%', display: 'flex', flexDirection: 'column', gap: '5px' }}>
          {[70, 80, 55, 65, 45, 60, 35].map((w, i) => (<div key={i} style={{ height: '2px', width: `${w}%`, background: 'var(--book-spine)', borderRadius: '1px', opacity: 0.5 }} />))}
        </div>
      </div>
      <div style={{ position: 'absolute', left: '48%', top: '5%', width: '4%', height: '90%', background: 'linear-gradient(to bottom, transparent, var(--book-spine), transparent)', zIndex: 4 }} />
    </motion.div>
    <motion.div animate={{ y: [0, -8, 0], rotate: [30, 35, 30], x: [0, 3, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }} style={{ position: 'absolute', top: '60%', right: '12%', zIndex: 5, opacity: 0.6 }}><PenTool size={compact ? 18 : 24} color="var(--particle-color)" /></motion.div>
    <motion.div animate={{ opacity: [0, 0.8, 0], scale: [0.8, 1.2, 0.8], rotate: [0, 180, 360] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 1 }} style={{ position: 'absolute', top: '10%', right: '18%', zIndex: 5 }}><Sparkles size={compact ? 14 : 18} color="var(--particle-color)" /></motion.div>
    <motion.div animate={{ y: [0, -10, 0], rotate: [-5, 5, -5] }} transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }} style={{ position: 'absolute', top: '5%', left: '20%', zIndex: 5, opacity: 0.4 }}><GraduationCap size={compact ? 20 : 28} color="var(--particle-color)" /></motion.div>
    <motion.div animate={{ y: [0, -6, 0], x: [0, 4, 0] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }} style={{ position: 'absolute', bottom: '18%', left: '8%', zIndex: 5, opacity: 0.35 }}><BookOpen size={compact ? 16 : 22} color="var(--particle-color)" /></motion.div>
    {[{ x: '10%', y: '30%', d: 0, s: 4 }, { x: '85%', y: '40%', d: 1.5, s: 5 }, { x: '70%', y: '80%', d: 2.5, s: 3.5 }, { x: '25%', y: '75%', d: 3.5, s: 4.5 }].map((p, i) => (
      <motion.div key={i} animate={{ opacity: [0, 0.5, 0], scale: [0, 1, 0] }} transition={{ duration: p.s, delay: p.d, repeat: Infinity }}
        style={{ position: 'absolute', left: p.x, top: p.y, width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--particle-color)', boxShadow: '0 0 6px var(--neon-glow)', zIndex: 4 }} />
    ))}
    <motion.div animate={{ rotate: 360 }} transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
      style={{ position: 'absolute', top: '8%', left: '8%', width: '84%', height: '84%', border: '1px solid var(--color-outline-variant)', borderRadius: '50%', zIndex: 0, opacity: 0.4 }}>
      <div style={{ position: 'absolute', top: '-3px', left: '50%', transform: 'translateX(-50%)', width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--color-primary)', boxShadow: '0 0 8px var(--neon-glow)', opacity: 0.7 }} />
    </motion.div>
  </div>
);

/* ─── OTP Input ─── */
const OtpInput = ({ length = 6, onComplete }) => {
  const [values, setValues] = useState(Array(length).fill(''));
  const refs = useRef([]);
  const handleChange = (i, val) => { if (!/^\d?$/.test(val)) return; const next = [...values]; next[i] = val; setValues(next); if (val && i < length - 1) refs.current[i + 1]?.focus(); if (next.every(v => v !== '')) onComplete(next.join('')); };
  const handleKeyDown = (i, e) => { if (e.key === 'Backspace' && !values[i] && i > 0) refs.current[i - 1]?.focus(); };
  const handlePaste = (e) => { const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length); if (t.length === length) { setValues(t.split('')); onComplete(t); } };
  useEffect(() => { refs.current[0]?.focus(); }, []);
  return (
    <div style={{ display: 'flex', gap: '0.4rem', justifyContent: 'center' }}>
      {values.map((v, i) => (
        <input key={i} ref={el => refs.current[i] = el} type="text" inputMode="numeric" maxLength={1} value={v}
          onChange={e => handleChange(i, e.target.value)} onKeyDown={e => handleKeyDown(i, e)} onPaste={i === 0 ? handlePaste : undefined}
          style={{ width: '42px', height: '50px', textAlign: 'center', fontSize: '1.3rem', fontWeight: 700, borderRadius: 'var(--radius-md)', border: `2px solid ${v ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`, backgroundColor: 'var(--color-surface-container-lowest)', color: 'var(--color-on-surface)', outline: 'none', fontFamily: 'var(--font-main)', transition: 'border-color 0.2s, box-shadow 0.2s', boxShadow: v ? '0 0 0 2px var(--neon-glow)' : 'none' }} />
      ))}
    </div>
  );
};

const ResendTimer = ({ onResend }) => {
  const [sec, setSec] = useState(60);
  useEffect(() => { if (sec <= 0) return; const t = setInterval(() => setSec(s => s - 1), 1000); return () => clearInterval(t); }, [sec]);
  return sec > 0
    ? <span className="text-small" style={{ color: 'var(--color-on-surface-variant)' }}>Resend in {sec}s</span>
    : <button onClick={() => { onResend(); setSec(60); }} style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.82rem', background: 'none', border: 'none', cursor: 'pointer' }}>Resend OTP</button>;
};

function detectMethod(value) {
  if (value.includes('@')) return 'email';
  return 'phone';
}

const Signup = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const isMobile = useIsMobile();

  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const recaptchaVerifierRef = useRef(null);

  const getRecaptchaVerifier = () => {
    if (recaptchaVerifierRef.current) {
      recaptchaVerifierRef.current.clear();
    }
    recaptchaVerifierRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
      size: 'invisible',
      callback: () => {}
    });
    return recaptchaVerifierRef.current;
  };

  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const handleSignup = async (e) => {
    e?.preventDefault();
    if (!name.trim()) { setError('Please enter your name'); return; }
    if (!identifier.trim()) { setError('Please enter your email or phone number'); return; }
    if (!password.trim()) { setError('Please enter your password'); return; }
    
    setError(''); setLoading(true);
    try {
      const res = await api.sendEmailOtp(identifier.trim());
      if (res.success) {
        setOtpSent(true);
        setSuccessMsg(`OTP sent to ${identifier}`);
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        setError(res.error || 'Failed to send OTP.');
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (otp) => {
    setError(''); setLoading(true);
    try {
      const value = identifier.toLowerCase().trim();
      const res = await api.verifyEmailOtp(value, otp, name.trim(), role);
      if (res.success) {
        // Log in locally with full user data from backend
        login(res.user);
        navigate(res.user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard');
      } else {
        setError(res.error || 'Invalid code');
      }
    } catch (err) {
      setError(err.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError(''); setLoading(true);
    try {
      const value = identifier.toLowerCase().trim();
      const method = detectMethod(value);
      if (method === 'email') {
        const res = await api.sendEmailOtp(value);
        if (res.success) {
          setSuccessMsg('OTP resent to email!');
        } else {
          setError(res.error || 'Failed to resend');
        }
      } else {
        const appVerifier = getRecaptchaVerifier();
        const confResult = await signInWithPhoneNumber(auth, value, appVerifier);
        setConfirmationResult(confResult);
        setSuccessMsg('OTP resent to phone!');
      }
      setTimeout(() => setSuccessMsg(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to resend');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialSignup = async (provider) => {
    setError(''); setLoading(true);
    try {
      await signInWithPopup(auth, provider);
      const res = await api.syncFirebaseUser('user');
      if (res.success) {
        navigate('/user/dashboard');
      } else {
        setError(res.error || 'Account sync failed.');
        auth.signOut();
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Social signup failed');
    } finally {
      setLoading(false);
    }
  };

  const detectedMethod = detectMethod(identifier);

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
      <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.12, 0.2, 0.12] }} transition={{ duration: 8, repeat: Infinity }}
        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'radial-gradient(circle at 50% 30%, var(--neon-glow) 0%, transparent 60%)', filter: 'blur(60px)', zIndex: 0 }} />

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: isMobile ? '1rem' : '2rem 1.5rem', position: 'relative', zIndex: 1,
        flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? '0.25rem' : '2rem',
        maxWidth: '1100px', margin: '0 auto', width: '100%', textAlign: 'left'
      }}>
        {/* LEFT — Form */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}
          style={{ flex: '1 1 320px', minWidth: 0, maxWidth: '440px', width: '100%' }}>

          <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, type: 'spring' }}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.85rem', borderRadius: 'var(--radius-full)', backgroundColor: 'var(--glass-bg)', backdropFilter: 'blur(12px)', border: '1px solid var(--glass-border)', marginBottom: isMobile ? '0.85rem' : '1.25rem' }}>
            <Library size={14} color="var(--color-primary)" />
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--color-primary)' }}>LIBRAFOLIO</span>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 700, lineHeight: 1.15, marginBottom: '0.5rem', letterSpacing: '-0.01em' }}>
            Create Account
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="text-body" style={{ marginBottom: '1.5rem', fontSize: 'clamp(0.78rem, 2vw, 0.88rem)' }}>
            Join Librafolio with OTP for a seamless library experience.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <AnimatePresence>
              {error && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-error-container)', color: 'var(--color-error)', fontSize: '0.78rem', marginBottom: '0.85rem', fontWeight: 500 }}>{error}</motion.div>}
              {successMsg && <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{ padding: '0.6rem 0.9rem', borderRadius: 'var(--radius-md)', backgroundColor: 'rgba(34,197,94,0.15)', color: '#22c55e', fontSize: '0.78rem', marginBottom: '0.85rem', fontWeight: 500 }}>{successMsg}</motion.div>}
            </AnimatePresence>

            <AnimatePresence mode="wait">
              {!otpSent ? (
                <motion.form key="signup-form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }}
                  onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', textAlign: 'left' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', justifyContent: 'flex-start' }}>
                    {[
                      { key: 'user', label: 'Student', Icon: GraduationCap },
                      { key: 'admin', label: 'Admin', Icon: ShieldCheck },
                    ].map(({ key, label, Icon }) => (
                      <motion.button
                        key={key}
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setRole(key)}
                        style={{
                          flex: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.5rem',
                          padding: '0.65rem',
                          borderRadius: 'var(--radius-md)',
                          border: `1px solid ${role === key ? 'var(--color-primary)' : 'var(--color-outline-variant)'}`,
                          backgroundColor: role === key ? 'var(--color-primary-container)' : 'var(--glass-bg)',
                          color: role === key ? 'var(--color-on-primary-container)' : 'var(--color-on-surface-variant)',
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                      >
                        <Icon size={16} />
                        {label}
                      </motion.button>
                    ))}
                  </div>

                  {/* Name */}
                  <div>
                    <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Full Name</label>
                    <div className="form-input">
                      <User size={15} color="var(--color-on-surface-variant)" />
                      <input type="text" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                  </div>
                  {/* Single Email / Phone */}
                  <div>
                    <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Email or Phone</label>
                    <div className="form-input">
                      {detectedMethod === 'email' ? <Mail size={15} color="var(--color-on-surface-variant)" /> : <Phone size={15} color="var(--color-on-surface-variant)" />}
                      <input type="text" placeholder="you@example.com or 98765 43210" value={identifier} onChange={e => setIdentifier(e.target.value)} required />
                    </div>
                  </div>
                  {/* Password */}
                  <div>
                    <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Password</label>
                    <div className="form-input">
                      <Lock size={15} color="var(--color-on-surface-variant)" />
                      <input type={showPassword ? 'text' : 'password'} placeholder="Min 6 characters" value={password} onChange={e => setPassword(e.target.value)} required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                        {showPassword ? <EyeOff size={15} color="var(--color-on-surface-variant)" /> : <Eye size={15} color="var(--color-on-surface-variant)" />}
                      </button>
                    </div>
                  </div>

                  <motion.button whileTap={{ scale: 0.97 }} type="submit" className="btn-primary" disabled={loading}
                    style={{ marginTop: '0.5rem', padding: isMobile ? '0.65rem' : '0.85rem', fontSize: isMobile ? '0.8rem' : '0.9rem', width: '100%', background: 'linear-gradient(135deg, var(--color-primary), #7c3aed)', opacity: loading ? 0.7 : 1 }}>
                    {loading ? <><Loader2 size={16} className="spin-icon" /> Sending OTP...</> : 'VERIFY & SIGN UP'}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.div key="otp-form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                  <button onClick={() => { setOtpSent(false); setError(''); }}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--color-on-surface-variant)', fontSize: '0.8rem', marginBottom: '1rem', background: 'none', border: 'none', cursor: 'pointer' }}>
                    <ArrowLeft size={14} /> Back
                  </button>
                  <p className="text-small" style={{ marginBottom: '0.75rem' }}>
                    Enter the 6-digit code sent to <strong style={{ color: 'var(--color-on-surface)' }}>{identifier}</strong>
                  </p>
                  <OtpInput length={6} onComplete={handleVerifyOtp} />
                  {loading && <div style={{ textAlign: 'center', marginTop: '1rem' }}><Loader2 size={18} color="var(--color-primary)" className="spin-icon" /></div>}
                  <div style={{ textAlign: 'center', marginTop: '1rem' }}><ResendTimer onResend={handleResend} /></div>
                  <p className="text-small" style={{ textAlign: 'center', marginTop: '0.75rem', fontSize: '0.7rem', opacity: 0.7 }}>
                    💡 Check your {detectedMethod === 'email' ? 'inbox (& spam)' : 'phone'} for the code
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
              <div className="text-small" style={{ marginBottom: '1.5rem' }}>
                Already have an account? <Link to="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Login</Link>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1.5rem', opacity: 0.6 }}>
                <div style={{ height: '1px', width: '50px', backgroundColor: 'var(--color-outline)' }} />
                <span className="text-label" style={{ color: 'var(--color-on-surface-variant)', letterSpacing: '0' }}>OR</span>
                <div style={{ height: '1px', width: '50px', backgroundColor: 'var(--color-outline)' }} />
              </div>
              <div className="text-small" style={{ marginBottom: '1rem' }}>Quick Access</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button type="button" onClick={() => handleSocialSignup(googleProvider)} className="hover-lift"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0.6rem 1.2rem', borderRadius: 'var(--radius-md)', backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)', fontSize: '0.8rem', fontWeight: 600 }}>
                  <img src="https://www.google.com/favicon.ico" alt="Google" style={{ width: '16px', height: '16px' }} />
                  Google
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>

        <div id="recaptcha-container" style={{ visibility: 'hidden', position: 'absolute' }}></div>

        {/* RIGHT — StudyScene (ORIGINAL) */}
        <motion.div initial={{ opacity: 0, scale: 0.9, y: isMobile ? 30 : 0 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
          style={{ flex: isMobile ? '0 0 auto' : '1 1 300px', width: '100%', maxWidth: isMobile ? '350px' : '420px', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 5 }}>
          <div style={{ width: '100%', maxWidth: '100%', padding: isMobile ? '0 1rem' : 0 }}><StudyScene compact={isMobile} /></div>
        </motion.div>
      </div>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .spin-icon { animation: spin 1s linear infinite; }`}</style>
    </div>
  );
};

export default Signup;
