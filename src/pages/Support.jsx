import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Send, Mail, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

const FAQ = [
  { q: 'How do I borrow a book?', a: 'Navigate to the Catalog, find the book you want, and click "Borrow". You can hold up to 5 books at once.' },
  { q: 'What are the late fees?', a: 'Late fees are ₹5/day. You can view and pay fines in the My Fines section using UPI, Card, or Cash.' },
  { q: 'How do I return a book?', a: 'Go to My Books, find the book you want to return, and click the Return button. Any applicable fines will be shown.' },
  { q: 'How to contact the librarian?', a: 'Use the contact form below or email us at support@librafolio.com.' },
];

const Support = () => {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Help & Support</h2>
          <p className="text-body">Find answers or contact us</p>
        </motion.div>

        {/* FAQ Section */}
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 className="text-title" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <HelpCircle size={16} /> FAQ
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {FAQ.map((item, i) => (
              <div key={i} className="surface-high" style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{
                    width: '100%',
                    padding: '0.75rem 0.85rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.8rem',
                    fontWeight: 500,
                    color: 'var(--color-on-surface)',
                    textAlign: 'left'
                  }}
                >
                  {item.q}
                  {openFaq === i ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    style={{ padding: '0 0.85rem 0.75rem' }}
                  >
                    <p className="text-body" style={{ fontSize: '0.78rem' }}>{item.a}</p>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="surface-high" style={{ padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
          <h3 className="text-title" style={{ marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MessageSquare size={16} /> Contact Us
          </h3>

          <form style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Email</label>
              <div className="form-input">
                <Mail size={14} color="var(--color-on-surface-variant)" />
                <input type="email" placeholder="you@example.com" />
              </div>
            </div>

            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Subject</label>
              <div className="form-input">
                <input type="text" placeholder="How can we help?" />
              </div>
            </div>

            <div>
              <label className="text-label" style={{ color: 'var(--color-on-surface-variant)', display: 'block', marginBottom: '0.3rem' }}>Message</label>
              <textarea
                placeholder="Describe your issue..."
                rows={4}
                style={{
                  width: '100%',
                  backgroundColor: 'var(--color-surface-container-lowest)',
                  border: '1px solid var(--color-outline-variant)',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.7rem 0.85rem',
                  color: 'var(--color-on-surface)',
                  fontFamily: 'var(--font-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  resize: 'vertical'
                }}
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="button"
              className="btn-primary"
            >
              <Send size={14} /> Send Message
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Support;
