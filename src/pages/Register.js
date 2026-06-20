import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API_URL from '../config';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');
    setIsSuccess(false);

    try {
      // Pointing to /api/auth/register to match server.js
      await axios.post(`${API_URL}/api/auth/register`, { name, email, password, role });
      
      setIsSuccess(true);
      setMessage('Architecture verified. Redirecting to gateway...');
      
      // Delay navigation to show the success message
      setTimeout(() => navigate('/login'), 2000);
    } catch (error) {
      setIsSuccess(false);
      setMessage(error.response?.data?.message || 'Initialization failed. Please check your data.');
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' }}>
      
      {/* LOCAL STYLES FOR INPUTS & DROPDOWN */}
      <style>{`
        .auth-input {
          width: 100%;
          padding: 16px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          color: #ffffff;
          font-size: 15px;
          margin-bottom: 16px;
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
        /* Specialized select styling for Dark Mode */
        select.auth-input {
          cursor: pointer;
          appearance: none;
          background-image: url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22292.4%22%20height%3D%22292.4%22%3E%3Cpath%20fill%3D%22%236B7280%22%20d%3D%22M287%2069.4a17.6%2017.6%200%200%200-13-5.4H18.4c-5%200-9.3%201.8-12.9%205.4A17.6%2017.6%200%200%200%200%2082.2c0%205%201.8%209.3%205.4%2012.9l128%20127.9c3.6%203.6%207.8%205.4%2012.8%205.4s9.2-1.8%2012.8-5.4L287%2095c3.5-3.5%205.4-7.8%205.4-12.8%200-5-1.9-9.2-5.5-12.8z%22%2F%3E%3C%2Fsvg%3E");
          background-repeat: no-repeat;
          background-position: right 16px top 50%;
          background-size: 12px auto;
        }
        select.auth-input option {
          background: #0A0A0A;
          color: #ffffff;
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
          maxWidth: '460px',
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
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', padding: '6px 16px', borderRadius: '100px', fontSize: '12px', fontWeight: '600', color: '#A1A1AA', marginBottom: '20px', border: '1px solid rgba(255,255,255,0.05)' }}>
            <span className="badge-dot"></span>
            System Access
          </div>
          <h2 style={{ fontSize: '32px', fontWeight: '800', margin: '0 0 10px 0', letterSpacing: '-0.5px' }}>
            Initialize <span className="text-glow">Profile.</span>
          </h2>
          <p style={{ color: '#A1A1AA', fontSize: '15px', margin: 0 }}>
            Join the 3Skill ecosystem and configure your role.
          </p>
        </div>
        
        <form onSubmit={handleRegister}>
          <input 
            type="text" 
            className="auth-input"
            placeholder="Full Name" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            required 
          />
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
            placeholder="Create Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
          />
          
          <select 
            className="auth-input" 
            value={role} 
            onChange={(e) => setRole(e.target.value)} 
            required
          >
            <option value="student">Role: Student</option>
            <option value="instructor">Role: Instructor</option>
          </select>
          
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
            {isLoading ? 'Processing...' : 'Register Account'}
          </button>
        </form>
        
        {message && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ 
              background: isSuccess ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
              border: `1px solid ${isSuccess ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
              color: isSuccess ? '#34D399' : '#F87171', 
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
          Already integrated? <Link to="/login" className="auth-link-custom">Sign in here</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;