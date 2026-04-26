import React from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

const AppShell = ({ children }) => {
  const location = useLocation();
  const isPublicPage = ['/', '/login', '/signup'].includes(location.pathname);

  return (
    <div style={{ position: 'relative', minHeight: '100dvh', display: 'flex' }}>
      {/* Sidebar - only on authenticated pages */}
      {!isPublicPage && <Sidebar />}

      {/* Main Content */}
      <main style={{
        flex: 1,
        position: 'relative',
        zIndex: 1,
        minHeight: '100dvh',
        width: '100%'
      }}>
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  );
};

export default AppShell;
