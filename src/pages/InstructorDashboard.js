import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API_URL from '../config';
const InstructorDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); 
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  
  const [profile, setProfile] = useState({
    name: '3Skill Expert',
    bio: 'Software Architect & Educator shaping the next generation of engineers.',
    github: '',
    linkedin: ''
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [videoTitle, setVideoTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [selectedCourseResource, setSelectedCourseResource] = useState('');
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [resourceType, setResourceType] = useState('link');
  const [selectedCourseAssignment, setSelectedCourseAssignment] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [assignmentDesc, setAssignmentDesc] = useState('');
  const [assignmentDueDate, setAssignmentDueDate] = useState('');
  const [selectedCourseAnnouncement, setSelectedCourseAnnouncement] = useState('');
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementMsg, setAnnouncementMsg] = useState('');
  
  const [selectedCourseForGrading, setSelectedCourseForGrading] = useState('');
  const [grades, setGrades] = useState({}); 
  const [feedbacks, setFeedbacks] = useState({});
  const [points, setPoints] = useState({});

  const navigate = useNavigate();
  const authHeader = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  useEffect(() => { 
    fetchMyCourses(); 
    const savedProfile = localStorage.getItem('instructorProfile');
    if (savedProfile) setProfile(JSON.parse(savedProfile));
    else {
      const userData = JSON.parse(localStorage.getItem('user') || '{}');
      if (userData.name) setProfile(prev => ({ ...prev, name: userData.name }));
    }
  }, []);

  const fetchMyCourses = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/courses/my-courses`, authHeader);
      setCourses(response.data);
    } catch (error) { console.error('Failed to fetch courses'); }
    finally { setIsLoading(false); }
  };

  const fetchSubmissions = async (courseId) => {
    if (!courseId) return setSubmissions([]);
    try {
      const response = await axios.get(`${API_URL}/api/courses/${courseId}/submissions`, authHeader);
      setSubmissions(response.data);
    } catch (error) { console.error('Failed to fetch submissions'); }
  };

  const handleSelectGradingCourse = (e) => {
    const cId = e.target.value;
    setSelectedCourseForGrading(cId);
    fetchSubmissions(cId);
  };

  const showMessage = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 4000);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    localStorage.setItem('instructorProfile', JSON.stringify(profile));
    showMessage('✅ Profile identity updated!');
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/courses/create`, { title, description }, authHeader);
      showMessage('✨ Module Created Successfully!'); setTitle(''); setDescription(''); fetchMyCourses(); 
    } catch (error) { showMessage('Failed to create course.'); }
  };

  const handleAddVideo = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/courses/${selectedCourse}/videos`, { title: videoTitle, url: videoUrl }, authHeader);
      showMessage('📺 Video Added!'); setVideoTitle(''); setVideoUrl(''); fetchMyCourses();
    } catch (error) { showMessage('Failed to add video.'); }
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/courses/${selectedCourseResource}/resources`, { title: resourceTitle, url: resourceUrl, type: resourceType }, authHeader);
      showMessage('📎 Resource Attached!'); setResourceTitle(''); setResourceUrl(''); fetchMyCourses();
    } catch (error) { showMessage('Failed to attach resource.'); }
  };

  const handleAddAssignment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/courses/${selectedCourseAssignment}/assignments`, { title: assignmentTitle, description: assignmentDesc, dueDate: assignmentDueDate }, authHeader);
      showMessage('📝 Assignment Deployed!'); setAssignmentTitle(''); setAssignmentDesc(''); setAssignmentDueDate(''); fetchMyCourses();
    } catch (error) { showMessage('Failed to add assignment.'); }
  };

  const handleAddAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/courses/${selectedCourseAnnouncement}/announcements`, { title: announcementTitle, message: announcementMsg }, authHeader);
      showMessage('📢 Broadcast Sent!'); setAnnouncementTitle(''); setAnnouncementMsg(''); fetchMyCourses();
    } catch (error) { showMessage('Failed to broadcast.'); }
  };

  const submitGrade = async (sub) => {
    const finalGrade = grades[sub._id] || (sub.grade !== 'Pending' ? sub.grade : null);
    const finalFeedback = feedbacks[sub._id] || sub.feedback || '';
    const finalPoints = points[sub._id] !== undefined ? points[sub._id] : (sub.pointsEarned || 0);

    if (!finalGrade || finalGrade === 'Pending') return alert("Please select a valid Letter Grade (A, B, C, F)!");

    try {
      await axios.post(`${API_URL}/api/courses/submissions/${sub._id}/grade`, 
        { grade: finalGrade, feedback: finalFeedback, pointsEarned: Number(finalPoints) }, authHeader);
      showMessage('✅ Grade & Points Saved!');
      fetchSubmissions(selectedCourseForGrading); 
    } catch (error) { alert("Failed to save grade."); }
  };

  const pageVariants = { hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } }, exit: { opacity: 0, y: -10 } };

  return (
    <div className="dashboard-wrapper">
      <style>{`
        * { box-sizing: border-box; }
        .dashboard-wrapper { display: flex; min-height: 100vh; width: 100vw; background: #050505; color: #fff; font-family: 'Inter', sans-serif; overflow-x: hidden; }
        
        /* BULLETPROOF SIDEBAR */
        .sidebar { width: 280px; min-width: 280px; flex-shrink: 0; background: #0a0a0a; border-right: 1px solid rgba(255, 255, 255, 0.05); display: flex; flex-direction: column; padding: 30px 20px; position: sticky; top: 0; height: 100vh; z-index: 50; }
        
        .main-content { flex: 1; min-width: 0; padding: 40px 50px; position: relative; }
        
        .nav-item { padding: 14px 16px; margin-bottom: 8px; border-radius: 12px; cursor: pointer; display: flex; align-items: center; gap: 12px; font-weight: 600; font-size: 15px; color: #9CA3AF; transition: all 0.2s ease; white-space: nowrap; }
        .nav-item:hover { background: rgba(255, 255, 255, 0.03); color: #fff; }
        .nav-item.active { background: rgba(99, 102, 241, 0.1); color: #818CF8; border: 1px solid rgba(99, 102, 241, 0.2); }
        
        .sign-out-btn { margin-top: auto; width: 100%; padding: 14px; border-radius: 12px; border: 1px solid rgba(239, 68, 68, 0.2); background: rgba(239, 68, 68, 0.1); color: #F87171; cursor: pointer; font-weight: bold; font-size: 15px; display: flex; align-items: center; justify-content: center; gap: 10px; transition: 0.2s; }
        .sign-out-btn:hover { background: rgba(239, 68, 68, 0.2); color: #fff; }

        .dash-card { background: linear-gradient(145deg, rgba(20,20,20,0.8) 0%, rgba(5,5,5,0.95) 100%); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.3); margin-bottom: 25px; }
        .dash-input { width: 100%; padding: 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; color: #fff; margin-bottom: 15px; outline: none; transition: 0.3s; font-family: inherit; }
        .dash-input:focus { border-color: #818CF8; background: rgba(255,255,255,0.06); }
        .dash-btn { width: 100%; padding: 14px; border-radius: 10px; border: none; cursor: pointer; font-weight: bold; transition: 0.3s; }
        .btn-indigo { background: #6366F1; color: white; } .btn-indigo:hover { background: #4F46E5; transform: translateY(-2px); }
        .btn-emerald { background: #10B981; color: white; } .btn-emerald:hover { background: #059669; transform: translateY(-2px); }
        .btn-rose { background: #E11D48; color: white; } .btn-rose:hover { background: #BE123C; transform: translateY(-2px); }
        
        .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 40px; }
        .stat-box { background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); padding: 25px; border-radius: 16px; text-align: center; }
        .stat-num { font-size: 36px; font-weight: 800; color: #fff; margin-bottom: 5px; }
        .custom-scroll::-webkit-scrollbar { width: 6px; } .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>

      {/* --- SIDEBAR NAVIGATION --- */}
      <div className="sidebar">
        <div style={{ marginBottom: '40px', padding: '0 10px' }}>
          <h2 style={{ fontSize: '26px', margin: 0, fontWeight: '900', letterSpacing: '1px', whiteSpace: 'nowrap' }}>
            3Skill <span style={{ color: '#818CF8' }}>Expert.</span>
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div className={`nav-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
            <span style={{ fontSize: '18px' }}>📊</span> Analytics Overview
          </div>
          <div className={`nav-item ${activeTab === 'modules' ? 'active' : ''}`} onClick={() => setActiveTab('modules')}>
            <span style={{ fontSize: '18px' }}>🛠️</span> Module Architecture
          </div>
          <div className={`nav-item ${activeTab === 'evaluation' ? 'active' : ''}`} onClick={() => setActiveTab('evaluation')}>
            <span style={{ fontSize: '18px' }}>💯</span> Evaluation Hub
          </div>
          <div className={`nav-item ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>
            <span style={{ fontSize: '18px' }}>👤</span> Expert Profile
          </div>
        </div>

        {/* Fixed Sign Out Button */}
        <button className="sign-out-btn" onClick={() => { localStorage.clear(); navigate('/login'); }}>
          <span style={{ fontSize: '18px' }}>🚪</span> Sign Out
        </button>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="main-content">
        {message && <div style={{ padding: '15px', background: 'rgba(16, 185, 129, 0.1)', color: '#34D399', borderRadius: '12px', marginBottom: '30px', textAlign: 'center', fontWeight: 'bold', border: '1px solid rgba(16,185,129,0.2)' }}>{message}</div>}
        {isLoading && <p style={{ color: '#888', marginBottom: '20px' }}>Syncing data...</p>}

        <AnimatePresence mode="wait">
          
          {/* 1. OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <motion.div key="overview" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
              <h2 style={{ fontSize: '32px', margin: '0 0 10px 0' }}>Welcome back, {profile.name}.</h2>
              <p style={{ color: '#9CA3AF', marginBottom: '40px' }}>Here is the high-level overview of your teaching ecosystem.</p>
              
              <div className="stat-grid">
                <div className="stat-box">
                  <div className="stat-num" style={{ color: '#818CF8' }}>{courses.length}</div>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Active Modules</div>
                </div>
                <div className="stat-box">
                  <div className="stat-num" style={{ color: '#10B981' }}>{courses.reduce((acc, curr) => acc + (curr.videos?.length || 0), 0)}</div>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Media Nodes Deployed</div>
                </div>
                <div className="stat-box">
                  <div className="stat-num" style={{ color: '#F59E0B' }}>{courses.reduce((acc, curr) => acc + (curr.assignments?.length || 0), 0)}</div>
                  <div style={{ fontSize: '12px', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>Tasks Assigned</div>
                </div>
              </div>

              <div className="dash-card">
                <h3 style={{ margin: '0 0 20px 0', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px' }}>🔑 Classroom Access Codes</h3>
                <div className="custom-scroll" style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {courses.length === 0 ? <p style={{ color: '#6B7280' }}>No modules built yet.</p> : courses.map(course => (
                    <div key={course._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 15px', background: 'rgba(255,255,255,0.02)', borderRadius: '8px', marginBottom: '10px' }}>
                      <span style={{ fontWeight: '500' }}>{course.title}</span>
                      <span style={{ color: '#818CF8', fontWeight: '900', letterSpacing: '2px', background: 'rgba(99,102,241,0.1)', padding: '4px 12px', borderRadius: '6px' }}>{course.accessCode}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 2. MODULE ARCHITECTURE TAB */}
          {activeTab === 'modules' && (
            <motion.div key="modules" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
              <h2 style={{ fontSize: '32px', margin: '0 0 30px 0' }}>Module Architecture.</h2>
              
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '30px' }}>
                <div>
                  <div className="dash-card">
                    <h3 style={{ margin: '0 0 20px 0' }}>🛠️ Build New Module</h3>
                    <form onSubmit={handleCreateCourse}>
                      <input className="dash-input" placeholder="Module Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                      <textarea className="dash-input" placeholder="Course Syllabus / Description" value={description} onChange={(e) => setDescription(e.target.value)} required rows="3" />
                      <button type="submit" className="dash-btn btn-indigo">Deploy Architecture</button>
                    </form>
                  </div>
                  <div className="dash-card">
                    <h3 style={{ margin: '0 0 20px 0' }}>📺 Attach Media Node</h3>
                    <select className="dash-input" onChange={(e) => setSelectedCourse(e.target.value)}>
                      <option value="">-- Select Target Module --</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                    <input className="dash-input" placeholder="Sequence Title" value={videoTitle} onChange={(e) => setVideoTitle(e.target.value)} />
                    <input className="dash-input" placeholder="Secure Media URL (YouTube)" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
                    <button onClick={handleAddVideo} className="dash-btn btn-emerald">Inject Video</button>
                  </div>
                </div>

                <div>
                  <div className="dash-card">
                    <h3 style={{ margin: '0 0 20px 0' }}>📝 Deploy Task</h3>
                    <select className="dash-input" onChange={(e) => setSelectedCourseAssignment(e.target.value)}>
                      <option value="">-- Select Target Module --</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                    <input className="dash-input" placeholder="Task Name" value={assignmentTitle} onChange={(e) => setAssignmentTitle(e.target.value)} />
                    <textarea className="dash-input" placeholder="Instructions for students" value={assignmentDesc} onChange={(e) => setAssignmentDesc(e.target.value)} rows="2" />
                    <input type="date" className="dash-input" onChange={(e) => setAssignmentDueDate(e.target.value)} />
                    <button onClick={handleAddAssignment} className="dash-btn btn-indigo" style={{ background: '#F59E0B' }}>Dispatch Task</button>
                  </div>
                  
                  <div className="dash-card">
                    <h3 style={{ margin: '0 0 20px 0' }}>📢 Broadcast Alert</h3>
                    <select className="dash-input" onChange={(e) => setSelectedCourseAnnouncement(e.target.value)}>
                      <option value="">-- Select Target Module --</option>
                      {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                    </select>
                    <input className="dash-input" placeholder="Alert Subject" value={announcementTitle} onChange={(e) => setAnnouncementTitle(e.target.value)} />
                    <textarea className="dash-input" placeholder="Type message..." value={announcementMsg} onChange={(e) => setAnnouncementMsg(e.target.value)} rows="2" />
                    <button onClick={handleAddAnnouncement} className="dash-btn btn-rose">Send Notification</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. EVALUATION HUB TAB */}
          {activeTab === 'evaluation' && (
            <motion.div key="evaluation" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
              <h2 style={{ fontSize: '32px', margin: '0 0 30px 0' }}>Evaluation Hub.</h2>
              <div className="dash-card" style={{ minHeight: '600px' }}>
                <select className="dash-input" style={{ marginBottom: '30px', padding: '16px', fontSize: '16px' }} onChange={handleSelectGradingCourse}>
                  <option value="">-- Select Module to Grade --</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>

                <div className="custom-scroll" style={{ maxHeight: '650px', overflowY: 'auto', paddingRight: '10px' }}>
                  {submissions.length === 0 && selectedCourseForGrading && (
                    <div style={{ textAlign: 'center', padding: '50px', color: '#6B7280' }}>
                      <div style={{ fontSize: '48px', marginBottom: '10px' }}>📭</div>
                      <p>No pending submissions for this module.</p>
                    </div>
                  )}

                  {submissions.map((sub) => (
                    <div key={sub._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', padding: '25px', borderRadius: '16px', marginBottom: '20px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px', marginBottom: '15px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>👤 {sub.studentId?.name || 'Student'}</span>
                        <span style={{ color: sub.status === 'Graded' ? '#34D399' : '#FBBF24', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', background: sub.status === 'Graded' ? 'rgba(52,211,153,0.1)' : 'rgba(251,191,36,0.1)', padding: '4px 10px', borderRadius: '6px' }}>
                          {sub.status}
                        </span>
                      </div>
                      
                      <p style={{ color: '#D1D5DB', fontSize: '15px', marginBottom: '20px', lineHeight: '1.6' }}><strong>Submission:</strong><br/>{sub.answer}</p>
                      
                      {sub.resourceUrl && (
                        <a href={sub.resourceUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', color: '#818CF8', fontSize: '14px', marginBottom: '20px', textDecoration: 'none', background: 'rgba(129, 140, 248, 0.1)', padding: '8px 12px', borderRadius: '8px' }}>
                          🔗 View External Resource
                        </a>
                      )}

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#9CA3AF', marginBottom: '5px' }}>Letter Grade</label>
                          <select className="dash-input" defaultValue={sub.grade} onChange={(e) => setGrades({...grades, [sub._id]: e.target.value})}>
                            <option value="Pending">Pending</option><option value="A">A - Excellent</option><option value="B">B - Good</option><option value="C">C - Average</option><option value="F">F - Failed</option>
                          </select>
                        </div>
                        <div>
                          <label style={{ display: 'block', fontSize: '12px', color: '#9CA3AF', marginBottom: '5px' }}>XP Points Awarded</label>
                          <input type="number" className="dash-input" placeholder="e.g. 100" defaultValue={sub.pointsEarned} onChange={(e) => setPoints({...points, [sub._id]: e.target.value})} />
                        </div>
                      </div>
                      
                      <textarea className="dash-input" placeholder="Personalized Instructor Feedback..." rows="2" defaultValue={sub.feedback} onChange={(e) => setFeedbacks({...feedbacks, [sub._id]: e.target.value})} />
                      <button className="dash-btn btn-indigo" onClick={() => submitGrade(sub)}>Approve & Award XP</button>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. EXPERT PROFILE TAB */}
          {activeTab === 'profile' && (
            <motion.div key="profile" variants={pageVariants} initial="hidden" animate="visible" exit="exit">
              <h2 style={{ fontSize: '32px', margin: '0 0 30px 0' }}>Expert Identity.</h2>
              <div className="dash-card" style={{ maxWidth: '700px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '30px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '30px' }}>
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366F1, #8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '40px', border: '4px solid rgba(255,255,255,0.1)' }}>
                    👨‍🏫
                  </div>
                  <div>
                    <h3 style={{ margin: '0 0 5px 0', fontSize: '24px' }}>{profile.name}</h3>
                    <p style={{ color: '#34D399', margin: 0, fontWeight: 'bold', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '1px' }}>Verified Instructor</p>
                  </div>
                </div>

                <form onSubmit={handleSaveProfile}>
                  <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>Display Name</label>
                  <input className="dash-input" value={profile.name} onChange={(e) => setProfile({...profile, name: e.target.value})} required />

                  <label style={{ display: 'block', fontSize: '13px', color: '#9CA3AF', marginBottom: '8px', fontWeight: 'bold' }}>Professional Bio</label>
                  <textarea className="dash-input" rows="3" value={profile.bio} onChange={(e) => setProfile({...profile, bio: e.target.value})} placeholder="Tell your students about your expertise..." />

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

                  <button type="submit" className="dash-btn btn-indigo" style={{ marginTop: '20px' }}>Save Profile Settings</button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};

export default InstructorDashboard;