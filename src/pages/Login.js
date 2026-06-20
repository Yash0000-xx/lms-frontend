import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API_URL from '../config';
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    
    try {
      // Sending request to backend
      const response = await axios.post(`${API_URL}/api/auth/login`, { email, password });
      
      // Extracting data from the user object sent by your backend
      const userRole = response.data.user.role;
      const token = response.data.token;

      // Saving to browser storage
      localStorage.setItem('token', token);
      localStorage.setItem('role', userRole);
      
      // Final Navigation Logic
      if (userRole === 'instructor') {
        navigate('/instructor-dashboard');
      } else {
        navigate('/student-dashboard');
      }
    } catch (error) {
      // Displaying error message if login fails
      setMessage(error.response?.data?.message || 'Authentication failed. Please check your credentials.');
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      
      {/* LOCAL STYLES FOR INPUTS */}
      <style>{`
        .auth-input {
          width: 100%;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          color: #ffffff;
          font-size: 15px;
          margin-bottom: 20px;
          outline: none;
          transition: all 0.3s ease;
          box-sizing: border-box;
        }
        .auth-input:focus {
          border-color: #818CF8;
          background: rgba(255, 255, 255, 0.05);
          box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.15);
        }
        .auth-input::placeholder {
          color: #6B7280;
        }
        .auth-link-custom {
          color: #818CF8;
          text-decoration: none;
          font-weight: 600;
          transition: color 0.2s ease;
        }
        .auth-link-custom:hover {
          color: #A5B4FC;
          text-decoration: underline;
        }
      `}</style>

      {/* AURORA BACKGROUND */}
      <div className="aurora-bg">
        <div className="aurora-blob blob-1"></div>
        <div className="aurora-blob blob-2"></div>
        <div className="aurora-blob blob-3"></div>
      </div>

      {/* GLASSMORPHIC AUTH CARD */}
      <motion.div 
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: '100%',
          maxWidth: '420px',
          background: 'linear-gradient(145deg, rgba(20,20,20,0.8) 0%, rgba(5,5,5,0.9) 100%)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '32px',
          padding: '50px 40px',
          boxShadow: '0 30px 60px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
          position: 'relative',
          zIndex: 2,
          margin: '20px'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 16px', borderRadius: '100px', fontSize: '12px', fontWeight: '600', color: '#A1A1AA', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span className="badge-dot"></span>
            Secure Gateway
          </div>
          <h2 style={{ fontSize: '32px', fontWeight: '800', margin: '0 0 10px 0', letterSpacing: '-0.5px' }}>
            Welcome <span className="text-glow">Back.</span>
          </h2>
          <p style={{ color: '#A1A1AA', fontSize: '15px', margin: 0 }}>
            Authenticate to access your 3Skill workspace.
          </p>
        </div>
        
        <form onSubmit={handleLogin}>
          <input 
            type="email" 
            className="auth-input"
            placeholder="Email Address" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            required 
          />
          <input 
            type="password" 
            className="auth-input"
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={isLoading}
            style={{ 
              width: '100%', 
              padding: '16px', 
              fontSize: '16px', 
              marginTop: '10px',
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? 'wait' : 'pointer'
            }}
          >
            {isLoading ? 'Authenticating...' : 'Sign In to Portal'}
          </button>
        </form>
        
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              background: 'rgba(239, 68, 68, 0.1)', 
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#F87171', 
              textAlign: 'center', 
              marginTop: '20px', 
              padding: '12px',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500' 
            }}
          >
            {message}
          </motion.div>
        )}
        
        <p style={{ textAlign: 'center', marginTop: '30px', fontSize: '14px', color: '#888888' }}>
          Don't have an access token? <Link to="/register" className="auth-link-custom">Request one here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Login;