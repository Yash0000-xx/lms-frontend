import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API_URL from '../config';

const StudentDashboard = () => {
  const [activeTab, setActiveTab] = useState('hub'); 
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [joinCode, setJoinCode] = useState('');
  const [stats, setStats] = useState({ learningStreak: 0, totalPoints: 0, completedVideosCount: 0 });

  const [profile, setProfile] = useState({
    name: 'Student Explorer',
    bio: 'Aspiring engineer leveling up my skills day by day.',
    github: '',
    linkedin: ''
  });

  const navigate = useNavigate();
  const authHeader = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  useEffect(() => {
    const initDashboard = async () => {
      setIsLoading(true);
      await Promise.all([fetchEnrolledCourses(), fetchStudentStats()]);
      setIsLoading(false);
    };
    initDashboard();

    const savedProfile = localStorage.getItem('studentProfile');
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    else {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      if (userData.name) setProfile(prev => ({ ...prev, name: userData.name }));
    }
  }, []);

  const fetchEnrolledCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/enrolled`, authHeader);
      setEnrolledCourses(response.data || []);
    } catch (error) { 
      console.error('Failed to fetch enrolled courses', error); 
    }
  };

  const fetchStudentStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/student-stats`, authHeader);
      setStats(response.data);
    } catch (error) { console.error('Failed to fetch stats', error); }
  };

  const showMessage = (msg, success = true) => {
    setMessage(msg);
    setIsSuccess(success);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleJoinCourse = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return showMessage('Please enter a 6-character code.', false);

    try {
      const response = await axios.post(`${API_URL}/api/courses/join`, { accessCode: joinCode.trim() }, authHeader);
      showMessage(response.data.message, true);
      setJoinCode('');
      fetchEnrolledCourses(); 
    } catch (error) {
      showMessage(error.response?.data?.message || 'Invalid code.', false);
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem('studentProfile', JSON.stringify(profile));
    showMessage('✅ Identity updated successfully!', true);
  };

  let upcomingDeadlines = [];
  enrolledCourses.forEach(course => {
    if (course.assignments) {
      course.assignments.forEach(a => {
        if (a.dueDate) upcomingDeadlines.push({ ...a, courseName: course.title });
      });
    }
  });
  upcomingDeadlines.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));

  let recentAnnouncements = [];
  enrolledCourses.forEach(course => {
    if (course.announcements) {
      course.announcements.forEach(a => {
        recentAnnouncements.push({ ...a, courseName: course.title });
      });
    }
  });
  recentAnnouncements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pageVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0, y: -10 } };
  const cardVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 100 } } };

  return (
    <div className="dashboard-wrapper">
      <style>{`
        * { box-sizing: border-box; }
        .dashboard-wrapper { display: flex; min-height: 100vh; width: 100vw; background: #050505; color: #fff; font-family: 'Inter', sans-serif; overflow-x: hidden; position: relative; }
        
        /* Aurora Background */
        .aurora-bg { position: absolute; top: 0; left: 0; width: 100%; height: 100%; overflow: hidden; z-index: 0; pointer-events: none; }
        .blob-1 { position: absolute; top: -10%; left: -10%; width: 500px; height: 500px; background: #6366F1; border-radius: 50%; filter: blur(100px); opacity: 0.15; }
        .blob-2 { position: absolute; bottom: -10%; right: -10%; width: 600px; height: 600px; background: #10B981; border-radius: 50%; filter: blur(120px); opacity: 0.15; }
        
        /* BULLETPROOF SIDEBAR */
        .sidebar { width: 280px; min-width: 280px; flex-shrink: 0; background: #0a0a0a; border-right: 1px solid rgba(255, 255, 255, 0.05); display: flex; flex-direction: column; padding: 30px 20px; position: sticky; top: 0; height: 100vh; z-index: 50; }
        
        .main-content { flex: 1; min-width: 0; padding: 40px 50px; position: relative; z-index: 10; }
        
        .nav-item { padding: 14px 16px; margin-bottom: 8px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 12px; font-weight: 600; font-size: 15px; color: #9CA3AF; transition: all 0.2s ease; white-space: nowrap; }
        .nav-item:hover { background: rgba(255, 255, 255, 0.03); color: #fff; }
        .nav-item.active { background: rgba(99, 102, 241, 0.1); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.2); }
        
        .sign-out-btn { margin-top: auto; width: 100%; padding: 14px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2); background: rgba(239, 68, 68, 0.1); color: #F87171; cursor: pointer; font-weight: bold; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 10px; transition: 0.2s; }
        .sign-out-btn:hover { background: rgba(239, 68, 68, 0.2); color: #fff; }

        .dash-card { background: linear-gradient(145deg, rgba(20,20,20,0.8) 0%, rgba(5,5,5,0.95) 100%); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); margin-bottom: 25px; backdrop-filter: blur(10px); }
        .dash-input { width: 100%; padding: 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; color: #fff; margin-bottom: 15px; outline: none; transition: 0.3s; font-family: inherit; }
        .dash-input:focus { border-color: #818CF8; background: rgba(255,255,255,0.06); }
        
        .join-input { flex: 1; padding: 16px 24px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); border-radius: 12px; color: #ffffff; font-size: 18px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; outline: none; transition: 0.3s; font-family: inherit; }
        .join-input:focus { border-color: #818CF8; box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.15); }
        .join-input::placeholder { color: #6B7280; font-weight: normal; letter-spacing: normal; text-transform: none; }
        
        .dash-btn { padding: 14px 24px; border-radius: 10px; border: none; cursor: pointer; font-weight: bold; transition: 0.3s; }
        .btn-indigo { background: #6366F1; color: white; } .btn-indigo:hover { background: #4F46E5; transform: translateY(-2px); }
        
        .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 30px; }
        .stat-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 30px; border-radius: 20px; text-align: center; display: flex; flex-direction: column; align-items: center; justify-content: center; }
        .stat-icon { font-size: 40px; margin-bottom: 15px; }
        .stat-num { font-size: 42px; font-weight: 900; color: #fff; margin-bottom: 5px; line-height: 1; }
        .stat-label { font-size: 13px; color: #9CA3AF; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; }
        
        .feed-item { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 16px; border-radius: 12px; margin-bottom: 12px; }
        .custom-scroll::-webkit-scrollbar { width: 6px; } .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>

      {/* --- BACKGROUND BLOBS --- */}
      <div className="aurora-bg">
        <div className="blob-1"></div>
        <div className="blob-2"></div>
      </div>

      {/* --- SIDEBAR NAVIGATION --- */}
      <div className="sidebar">
        <div style={{ marginBottom: '40px', padding: '0 10px' }}>
          <h2 style={{ fontSize: '26px', margin: 0, fontWeight: '900', letterSpacing: '1px', whiteSpace: 'nowrap' }}>
            3Skill <span style={{ color: '#818CF8' }}>Student.</span>
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className={`nav-item ${activeTab === 'hub' ? 'active' : ''}`} onClick={() => setActiveTab('hub')}>
            <span style={{ fontSize: '18px' }}>📚</span> Learning Hub
          </div>
          <div className={`nav-item ${activeTab === 'gamification' ? 'active' : ''}`} onClick={() => setActiveTab('gamification')}>
            <span style={{ fontSize: '18px' }}>⚡</span> Gamification
          </div>
          <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <span style={{ fontSize: '18px' }}>👤</span> My Profile
          </div>
        </div>

        {/* Fixed Sign Out Button */}
        <button className="sign-out-btn" onClick={() => { localStorage.clear(); navigate('/login'); }}>
          <span style={{ fontSize: '18px' }}>🚪</span> Sign Out
        </button>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="main-content">
        
        {message && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '16px', background: isSuccess ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: isSuccess ? '#34D399' : '#F87171', borderRadius: '12px', marginBottom: '30px', textAlign: 'center', fontWeight: 'bold', border: `1px solid ${isSuccess ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
            {message}
          </motion.div>
        )}

        {isLoading ? (
          <div style={{ textAlign: 'center', color: '#fff', marginTop: '100px', fontSize: '18px' }}>Syncing Workspace...</div>
        ) : (
          <AnimatePresence mode="wait">
            
            {/* 1. LEARNING HUB TAB */}
            {activeTab === 'hub' && (
              <motion.div key="hub" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
                
                <h2 style={{ fontSize: '32px', margin: '0 0 30px 0' }}>My Learning Hub.</h2>
                
                <motion.div variants={cardVariants} className="dash-card" style={{ marginBottom: '40px', padding: '35px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: '#fff', margin: '0 0 10px 0' }}>Join a New Architecture</h3>
                  <p style={{ color: '#A1A1AA', fontSize: '15px', marginBottom: '20px' }}>Got an access code from your instructor? Enter it below to unlock the module.</p>
                  
                  <form onSubmit={handleJoinCourse} style={{ display: 'flex', gap: '15px' }}>
                    <input type="text" className="join-input" placeholder="e.g. A7X9WQ" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} maxLength="6" />
                    <button type="submit" className="dash-btn btn-indigo" style={{ padding: '0 30px', whiteSpace: 'nowrap' }}>Join Course</button>
                  </form>
                </motion.div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '30px' }}>
                  <div>
                    <h3 style={{ fontSize: '22px', fontWeight: '700', color: '#fff', margin: '0 0 20px 0' }}>Active Modules</h3>
                    {enrolledCourses.length === 0 ? (
                      <div className="dash-card" style={{ padding: '40px', textAlign: 'center', borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.2)' }}>
                        <div style={{ fontSize: '40px', marginBottom: '15px' }}>🔭</div>
                        <p style={{ color: '#9CA3AF', margin: 0, fontSize: '16px' }}>You haven't joined any classrooms yet.<br/>Enter a code above to start learning!</p>
                      </div>
                    ) : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {enrolledCourses.map((course) => (
                          <motion.div key={course._id} className="dash-card" style={{ padding: '25px', marginBottom: '0' }} whileHover={{ y: -5 }}>
                            <div style={{ background: 'rgba(99, 102, 241, 0.1)', color: '#818CF8', width: '45px', height: '45px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px', marginBottom: '15px', fontSize: '20px' }}>✦</div>
                            <h4 style={{ color: '#fff', fontSize: '18px', margin: '0 0 10px 0' }}>{course.title}</h4>
                            <p style={{ color: '#9CA3AF', fontSize: '13px', margin: '0 0 25px 0', lineHeight: '1.5' }}>
                              {course.description.length > 70 ? course.description.substring(0, 70) + '...' : course.description}
                            </p>
                            <button className="dash-btn btn-indigo" style={{ width: '100%', padding: '10px' }} onClick={() => navigate(`/course/${course._id}`)}>
                              Enter Classroom
                            </button>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                    <div className="dash-card" style={{ padding: '25px', marginBottom: '0' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: '#F87171' }}>⏰</span> Priority Deadlines
                      </h3>
                      <div className="custom-scroll" style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '5px' }}>
                        {upcomingDeadlines.length === 0 ? <p style={{ color: '#6B7280', fontSize: '13px', margin: 0 }}>You're all caught up! No pending tasks.</p> : upcomingDeadlines.map((task, idx) => (
                          <div key={idx} className="feed-item">
                            <h4 style={{ color: '#fff', margin: '0 0 5px 0', fontSize: '14px' }}>{task.title}</h4>
                            <p style={{ color: '#818CF8', margin: '0 0 5px 0', fontSize: '12px', fontWeight: 'bold' }}>{task.courseName}</p>
                            <p style={{ color: '#F87171', margin: 0, fontSize: '12px' }}>Due: {new Date(task.dueDate).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="dash-card" style={{ padding: '25px', marginBottom: '0' }}>
                      <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#fff', margin: '0 0 15px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: '#34D399' }}>📢</span> Instructor Broadcasts
                      </h3>
                      <div className="custom-scroll" style={{ maxHeight: '250px', overflowY: 'auto', paddingRight: '5px' }}>
                        {recentAnnouncements.length === 0 ? <p style={{ color: '#6B7280', fontSize: '13px', margin: 0 }}>No recent broadcasts.</p> : recentAnnouncements.map((ann, idx) => (
                          <div key={idx} className="feed-item" style={{ borderLeft: '3px solid #34D399', borderRadius: '4px 12px 12px 4px' }}>
                            <p style={{ color: '#34D399', margin: '0 0 5px 0', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>{ann.courseName}</p>
                            <h4 style={{ color: '#fff', margin: '0 0 5px 0', fontSize: '14px' }}>{ann.title}</h4>
                            <p style={{ color: '#D1D5DB', margin: '0', fontSize: '13px', lineHeight: '1.4' }}>{ann.message}</p>
                            <p style={{ color: '#6B7280', margin: '8px 0 0 0', fontSize: '11px' }}>{new Date(ann.createdAt).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 2. GAMIFICATION TAB */}
            {activeTab === 'gamification' && (
              <motion.div key="gamification" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
                <h2 style={{ fontSize: '32px', margin: '0 0 10px 0' }}>Gamification Dashboard.</h2>
                <p style={{ color: '#9CA3AF', marginBottom: '40px' }}>Track your productivity, consistency, and overall mastery.</p>

                <div className="stat-grid">
                  <motion.div variants={cardVariants} className="dash-card stat-box" style={{ background: 'linear-gradient(145deg, rgba(99,102,241,0.1) 0%, rgba(20,20,20,0.8) 100%)', borderColor: 'rgba(99,102,241,0.2)' }}>
                    <div className="stat-icon">⚡</div>
                    <div className="stat-num" style={{ color: '#818CF8' }}>{stats.totalPoints}</div>
                    <div className="stat-label">Total XP Earned</div>
                  </motion.div>
                  <motion.div variants={cardVariants} className="dash-card stat-box" style={{ background: 'linear-gradient(145deg, rgba(245,158,11,0.1) 0%, rgba(20,20,20,0.8) 100%)', borderColor: 'rgba(245,158,11,0.2)' }}>
                    <div className="stat-icon">🔥</div>
                    <div className="stat-num" style={{ color: '#F59E0B' }}>{stats.learningStreak}</div>
                    <div className="stat-label">Day Streak</div>
                  </motion.div>
                  <motion.div variants={cardVariants} className="dash-card stat-box" style={{ background: 'linear-gradient(145deg, rgba(16,185,129,0.1) 0%, rgba(20,20,20,0.8) 100%)', borderColor: 'rgba(16,185,129,0.2)' }}>
                    <div className="stat-icon">🏆</div>
                    <div className="stat-num" style={{ color: '#10B981' }}>{stats.completedVideosCount}</div>
                    <div className="stat-label">Nodes Conquered</div>
                  </motion.div>
                </div>

                <div className="dash-card" style={{ padding: '40px' }}>
                  <h3 style={{ fontSize: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', margin: '0 0 25px 0' }}>🏅 Unlockable Achievements</h3>
                  <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                    
                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px', width: '200px', textAlign: 'center', opacity: stats.totalPoints >= 100 ? 1 : 0.4 }}>
                      <div style={{ fontSize: '40px', marginBottom: '10px' }}>🎯</div>
                      <h4 style={{ margin: '0 0 5px 0' }}>First Blood</h4>
                      <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>Earn 100 XP</p>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px', width: '200px', textAlign: 'center', opacity: stats.completedVideosCount >= 5 ? 1 : 0.4 }}>
                      <div style={{ fontSize: '40px', marginBottom: '10px' }}>🧠</div>
                      <h4 style={{ margin: '0 0 5px 0' }}>Avid Learner</h4>
                      <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>Conquer 5 Nodes</p>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '20px', width: '200px', textAlign: 'center', opacity: stats.learningStreak >= 7 ? 1 : 0.4 }}>
                      <div style={{ fontSize: '40px', marginBottom: '10px' }}>🌋</div>
                      <h4 style={{ margin: '0 0 5px 0' }}>Unstoppable</h4>
                      <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>7 Day Streak</p>
                    </div>

                  </div>
                </div>
              </motion.div>
            )}

            {/* 3. STUDENT PROFILE TAB */}
            {activeTab === 'profile' && (
              <motion.div key="profile" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
                <h2 style={{ fontSize: '32px', margin: '0 0 30px 0' }}>Student Identity.</h2>
                <div className="dash-card" style={{ maxWidth: '700px', padding: '40px' }}>
                  
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '30px' }}>
                    <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #34D399, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', border: '4px solid rgba(255,255,255,0.1)' }}>
                      🎓
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 5px 0', fontSize: '24px' }}>{profile.name}</h3>
                      <p style={{ color: '#818CF8', margin: 0, fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Active Scholar</p>
                    </div>
                  </div>

                  <form onSubmit={handleSaveProfile}>
                    <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>Display Name</label>
                    <input className="dash-input" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} required />

                    <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>Student Bio</label>
                    <textarea className="dash-input" rows="3" value={profile.bio} onChange={(e) => setProfile({...profile, bio: e.target.value})} placeholder="What are your learning goals?..." />

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>GitHub Profile</label>
                        <input className="dash-input" type="url" placeholder="https://github.com/..." value={profile.github} onChange={(e) => setProfile({...profile, github: e.target.value})} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>LinkedIn Profile</label>
                        <input className="dash-input" type="url" placeholder="https://linkedin.com/in/..." value={profile.linkedin} onChange={(e) => setProfile({...profile, linkedin: e.target.value})} />
                      </div>
                    </div>

                    <button type="submit" className="dash-btn btn-indigo" style={{ marginTop: '20px', width: 'auto', padding: '14px 40px' }}>
                      Save Profile
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;