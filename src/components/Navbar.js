import React from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

const Navbar = () => {
  const location = useLocation();

  // Do not render the Navbar on public/auth pages
  const isPublicPage = ['/', '/login', '/register'].includes(location.pathname);
  
  if (isPublicPage) return null;

  return (
    <motion.nav 
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ 
        display: 'flex', 
        alignItems: 'center', 
        padding: '20px 40px', 
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        background: 'rgba(5, 5, 5, 0.7)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
      }}
    >
      <div style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '-0.5px' }}>
        3<span style={{ color: '#818CF8' }}>Skill</span> <span style={{ color: '#666', fontSize: '14px', fontWeight: '400', marginLeft: '5px' }}>Architecture</span>
      </div>
    </motion.nav>
  );
};

export default Navbar;