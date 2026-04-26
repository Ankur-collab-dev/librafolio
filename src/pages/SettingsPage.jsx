import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun, Bell, Globe, Shield, Palette, ChevronRight } from 'lucide-react';
import { useTheme } from '../App';

const Toggle = ({ value, onChange }) => (
  <button
    onClick={() => onChange(!value)}
    style={{
      width: '40px', height: '22px', borderRadius: '11px',
      backgroundColor: value ? 'var(--color-primary)' : 'var(--color-surface-bright)',
      position: 'relative', transition: 'background-color 0.2s', flexShrink: 0
    }}
  >
    <div style={{
      width: '16px', height: '16px', borderRadius: '50%',
      backgroundColor: value ? 'var(--color-on-primary)' : 'var(--color-on-surface-variant)',
      position: 'absolute', top: '3px',
      left: value ? '21px' : '3px', transition: 'left 0.2s'
    }} />
  </button>
);

const SettingsPage = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const [notifications, setNotifications] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <div className="page-wrapper">
      <div className="container">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1rem' }}>
          <h2 className="text-headline">Settings</h2>
          <p className="text-body">Customize your experience</p>
        </motion.div>

        {/* Appearance */}
        <div style={{ marginBottom: '1rem' }}>
          <h3 className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem', paddingLeft: '0.25rem' }}>Appearance</h3>
          <div className="surface-high" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {isDark ? <Moon size={16} color="var(--color-primary)" /> : <Sun size={16} color="var(--color-primary)" />}
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Dark Mode</div>
                  <div className="text-small">{isDark ? 'Currently dark' : 'Currently light'}</div>
                </div>
              </div>
              <Toggle value={isDark} onChange={toggleTheme} />
            </div>
            <div style={{ height: '1px', backgroundColor: 'var(--color-outline-variant)', margin: '0 0.85rem' }} />
            <div style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Palette size={16} color="var(--color-primary)" />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Theme</div>
                  <div className="text-small">Ethereal Archive</div>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-on-surface-variant)" />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div style={{ marginBottom: '1rem' }}>
          <h3 className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem', paddingLeft: '0.25rem' }}>Notifications</h3>
          <div className="surface-high" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Bell size={16} color="var(--color-primary)" />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Push Notifications</div>
                  <div className="text-small">Due dates & reminders</div>
                </div>
              </div>
              <Toggle value={notifications} onChange={setNotifications} />
            </div>
          </div>
        </div>

        {/* Security */}
        <div style={{ marginBottom: '1rem' }}>
          <h3 className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem', paddingLeft: '0.25rem' }}>Security</h3>
          <div className="surface-high" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Shield size={16} color="var(--color-primary)" />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Two-Factor Auth</div>
                  <div className="text-small">{twoFactor ? 'Enabled' : 'Disabled'}</div>
                </div>
              </div>
              <Toggle value={twoFactor} onChange={setTwoFactor} />
            </div>
          </div>
        </div>

        {/* Language */}
        <div style={{ marginBottom: '1rem' }}>
          <h3 className="text-label" style={{ color: 'var(--color-on-surface-variant)', marginBottom: '0.5rem', paddingLeft: '0.25rem' }}>Preferences</h3>
          <div className="surface-high" style={{ borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
            <div style={{ padding: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Globe size={16} color="var(--color-primary)" />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>Language</div>
                  <div className="text-small">English (US)</div>
                </div>
              </div>
              <ChevronRight size={16} color="var(--color-on-surface-variant)" />
            </div>
          </div>
        </div>

        <p className="text-small" style={{ textAlign: 'center', padding: '1rem 0' }}>Librafolio v1.0 · © 2026</p>
      </div>
    </div>
  );
};

export default SettingsPage;
