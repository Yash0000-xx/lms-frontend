import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import API_URL from '../config';
// --- PDF Generation Libraries ---
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

const CoursePlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [completedVideos, setCompletedVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true); // Added for stability
  
  const [answers, setAnswers] = useState({});
  const [resourceUrls, setResourceUrls] = useState({}); 
  const [submissionMessage, setSubmissionMessage] = useState('');
  
  // Certificate State
  const [certStatus, setCertStatus] = useState(null);
  const [activeTab, setActiveTab] = useState('tasks');

  const authHeader = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };

  useEffect(() => {
    const initPlayer = async () => {
      setIsLoading(true);
      await Promise.all([fetchCourseDetails(), fetchProgress(), fetchCertificateStatus()]);
      setIsLoading(false);
    };
    initPlayer();
  }, [courseId]);

  const fetchCourseDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/${courseId}`, authHeader);
      setCourse(response.data);
      if (response.data.videos && response.data.videos.length > 0) setCurrentVideo(response.data.videos[0]);
    } catch (error) { console.error('Failed to load course details', error); }
  };

  const fetchProgress = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/my-progress`, authHeader);
      setCompletedVideos(response.data);
    } catch (error) { console.error('Failed to fetch progress', error); }
  };

  const fetchCertificateStatus = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/courses/${courseId}/certificate-status`, authHeader);
      setCertStatus(response.data);
    } catch (error) { console.error('Failed to fetch certificate status', error); }
  };

  const markAsComplete = async () => {
    if (!currentVideo) return;
    try {
      const response = await axios.post(`${API_URL}/api/courses/video/${currentVideo._id}/complete`, {}, authHeader);
      setCompletedVideos(response.data);
      fetchCertificateStatus(); 
    } catch (error) { console.error('Failed to mark complete', error); }
  };

  const handleSubmitAssignment = async (assignmentId) => {
    if (!answers[assignmentId]) return alert("Please type an answer first!");
    
    try {
      await axios.post(`${API_URL}/api/courses/${courseId}/assignments/${assignmentId}/submit`, 
        { 
          answer: answers[assignmentId], 
          resourceUrl: resourceUrls[assignmentId] || '' 
        }, 
        authHeader
      );
      
      setSubmissionMessage('✅ Assignment submitted successfully!');
      setAnswers({ ...answers, [assignmentId]: '' });
      setResourceUrls({ ...resourceUrls, [assignmentId]: '' });
      setTimeout(() => setSubmissionMessage(''), 4000);
    } catch (error) { 
      const errorMsg = error.response?.data?.message || "Failed to submit. Please check your connection.";
      alert(errorMsg); 
      console.error(error);
    }
  };

  const downloadCertificate = async () => {
    const element = document.getElementById('certificate-node');
    if (!element) return;

    try {
      const canvas = await html2canvas(element, { scale: 3, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${course.title}_Certificate.pdf`);
    } catch (error) {
      console.error('PDF Generation Failed', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const getEmbedUrl = (url) => {
    if (!url) return '';
    let videoId = url.includes('v=') ? url.split('v=')[1].split('&')[0] : url.split('/').pop();
    return `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`;
  };

  if (isLoading) return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#050505' }}>
      <div style={{ color: '#818CF8', fontSize: '20px', fontWeight: 'bold', letterSpacing: '2px' }}>INITIALIZING MODULE...</div>
    </div>
  );

  const progress = course.videos?.length ? Math.round((completedVideos.filter(id => course.videos.find(v => v._id === id)).length / course.videos.length) * 100) : 0;

  return (
    <div style={{ minHeight: '100vh', padding: '40px 20px', position: 'relative', background: '#050505', color: '#fff' }}>
      <style>{`
        .dash-input { width: 100%; padding: 14px 16px; background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 12px; color: #ffffff; font-size: 14px; margin-bottom: 16px; outline: none; transition: all 0.3s ease; box-sizing: border-box; }
        .dash-input:focus { border-color: #818CF8; background: rgba(255, 255, 255, 0.05); box-shadow: 0 0 0 3px rgba(129, 140, 248, 0.15); }
        .dash-card { background: linear-gradient(145deg, rgba(20,20,20,0.8) 0%, rgba(5,5,5,0.95) 100%); backdrop-filter: blur(20px); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 24px; padding: 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.4); }
        .dash-btn { padding: 14px 24px; border-radius: 12px; font-weight: 600; cursor: pointer; border: none; transition: 0.3s; }
        .btn-indigo { background: #6366F1; color: white; }
        .btn-indigo:hover { background: #4F46E5; transform: translateY(-2px); }
        .tab-btn { background: transparent; border: none; color: #9CA3AF; font-size: 15px; font-weight: 600; padding: 10px 15px; cursor: pointer; border-bottom: 2px solid transparent; transition: 0.3s; white-space: nowrap; }
        .tab-btn.active { color: #818CF8; border-bottom: 2px solid #818CF8; }
        .tab-btn:hover:not(.active) { color: #fff; }
        .custom-scroll::-webkit-scrollbar { width: 6px; }
        .custom-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .pdf-export-container { position: absolute; left: -9999px; top: -9999px; }
      `}</style>

      <div className="aurora-bg">
        <div className="aurora-blob blob-1" style={{ opacity: 0.1 }}></div>
        <div className="aurora-blob blob-2" style={{ opacity: 0.1 }}></div>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', position: 'relative', zIndex: 2 }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <button onClick={() => navigate('/student-dashboard')} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            ← Back to Workspace
          </button>
          <div style={{ textAlign: 'right', color: '#9CA3AF', fontSize: '13px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Course Expert: {course.instructor?.name || '3Skill Expert'}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '30px' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            {currentVideo ? (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="dash-card" style={{ padding: '20px' }}>
                <div style={{ borderRadius: '16px', overflow: 'hidden', marginBottom: '20px', background: '#000', boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
                  <iframe width="100%" height="550px" src={getEmbedUrl(currentVideo.url)} title="Video" frameBorder="0" allowFullScreen></iframe>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 10px' }}>
                  <div>
                    <h2 style={{ fontSize: '26px', fontWeight: '800', margin: '0 0 5px 0' }}>{currentVideo.title}</h2>
                    <p style={{ color: '#9CA3AF', margin: 0, fontSize: '14px' }}>Part of: {course.title}</p>
                  </div>
                  {completedVideos.includes(currentVideo._id) ? 
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)', color: '#34D399', padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold' }}>✓ Node Conquered</div> : 
                    <button onClick={markAsComplete} className="dash-btn btn-indigo">Mark as Complete</button>
                  }
                </div>
              </motion.div>
            ) : (
              <div className="dash-card" style={{ padding: '60px', textAlign: 'center' }}><p style={{ color: '#6B7280', fontSize: '18px' }}>No media nodes deployed.</p></div>
            )}

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="dash-card" style={{ padding: '30px' }}>
              <div style={{ display: 'flex', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '30px', overflowX: 'auto', paddingBottom: '5px' }}>
                <button className={`tab-btn ${activeTab === 'tasks' ? 'active' : ''}`} onClick={() => setActiveTab('tasks')}>📝 Tasks</button>
                <button className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`} onClick={() => setActiveTab('resources')}>📎 Resources</button>
                <button className={`tab-btn ${activeTab === 'alerts' ? 'active' : ''}`} onClick={() => setActiveTab('alerts')}>📢 Alerts</button>
                <button className={`tab-btn ${activeTab === 'certificate' ? 'active' : ''}`} onClick={() => setActiveTab('certificate')} style={{ color: certStatus?.eligible ? '#FBBF24' : '#9CA3AF' }}>🎓 Certification</button>
              </div>

              <AnimatePresence mode="wait">
                {activeTab === 'tasks' && (
                  <motion.div key="tasks" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                    {submissionMessage && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#34D399', padding: '15px', borderRadius: '12px', marginBottom: '20px', textAlign: 'center', fontWeight: 'bold' }}>{submissionMessage}</div>}
                    {(!course.assignments || course.assignments.length === 0) ? <p style={{ color: '#6B7280', textAlign: 'center' }}>No tasks required.</p> : (
                      <div style={{ display: 'grid', gap: '25px' }}>
                        {course.assignments.map((a) => (
                          <div key={a._id} style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', padding: '25px' }}>
                            <h4 style={{ margin: '0 0 10px 0', fontSize: '20px', color: '#fff' }}>{a.title}</h4>
                            <p style={{ color: '#9CA3AF', marginBottom: '20px', lineHeight: '1.6' }}>{a.description}</p>
                            <textarea className="dash-input" placeholder="Write your solution..." rows="3" value={answers[a._id] || ''} onChange={(e) => setAnswers({ ...answers, [a._id]: e.target.value })} />
                            <input type="url" className="dash-input" placeholder="Optional: Attach external link (Figma, GitHub)" value={resourceUrls[a._id] || ''} onChange={(e) => setResourceUrls({ ...resourceUrls, [a._id]: e.target.value })} />
                            <button onClick={() => handleSubmitAssignment(a._id)} className="dash-btn btn-indigo" style={{ width: '100%' }}>Submit Work</button>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'resources' && (
                  <motion.div key="resources" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                    {(!course.resources || course.resources.length === 0) ? <p style={{ color: '#6B7280', textAlign: 'center' }}>No resources.</p> : (
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                        {course.resources.map((res, idx) => (
                          <a key={idx} href={res.url} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
                            <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                              <div style={{ fontSize: '24px' }}>{res.type === 'pdf' ? '📄' : res.type === 'github' ? '💻' : '🔗'}</div>
                              <div><h4 style={{ color: '#fff', margin: '0 0 5px 0' }}>{res.title}</h4><p style={{ color: '#818CF8', margin: 0, fontSize: '12px' }}>Open {res.type}</p></div>
                            </div>
                          </a>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'alerts' && (
                  <motion.div key="alerts" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                    {(!course.announcements || course.announcements.length === 0) ? <p style={{ color: '#6B7280', textAlign: 'center' }}>No alerts.</p> : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {[...course.announcements].reverse().map((ann, idx) => (
                          <div key={idx} style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '4px solid #34D399', borderRadius: '4px 12px 12px 4px', padding: '20px' }}>
                            <h4 style={{ color: '#fff', margin: '0 0 10px 0', fontSize: '18px' }}>{ann.title}</h4><p style={{ color: '#D1D5DB', margin: '0 0 10px 0', lineHeight: '1.5' }}>{ann.message}</p>
                            <p style={{ color: '#6B7280', margin: 0, fontSize: '12px' }}>{new Date(ann.createdAt).toLocaleDateString()}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {activeTab === 'certificate' && (
                  <motion.div key="certificate" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                    {!certStatus?.eligible ? (
                      <div style={{ padding: '40px', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                        <div style={{ fontSize: '48px', marginBottom: '15px' }}>🔒</div>
                        <h3 style={{ color: '#fff', margin: '0 0 10px 0' }}>Certificate Locked</h3>
                        <p style={{ color: '#9CA3AF', maxWidth: '400px', margin: '0 auto', lineHeight: '1.5' }}>{certStatus?.message || "Loading status..."}</p>
                      </div>
                    ) : (
                      <div style={{ padding: '20px', textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '15px' }}>🏆</div>
                        <h3 style={{ color: '#fff', margin: '0 0 10px 0', fontSize: '24px' }}>Congratulations, {certStatus.studentName}!</h3>
                        <p style={{ color: '#9CA3AF', marginBottom: '30px' }}>You have successfully completed the architecture and passed all evaluations.</p>
                        <button onClick={downloadCertificate} className="dash-btn btn-indigo" style={{ background: 'linear-gradient(90deg, #F59E0B, #D97706)', padding: '16px 40px', fontSize: '18px', boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)' }}>
                          Download Official Certificate (PDF)
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="dash-card" style={{ padding: '25px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '15px', color: '#fff' }}>Module Progress</h3>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '10px', overflow: 'hidden', marginBottom: '10px' }}>
                <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #6366F1, #8B5CF6)', transition: 'width 0.8s ease' }}></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#9CA3AF', fontSize: '13px' }}>
                <span>{progress}% Completed</span>
                <span>{completedVideos.length}/{course.videos?.length || 0} Nodes</span>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="dash-card" style={{ padding: '25px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '20px', color: '#fff', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ color: '#818CF8' }}>📋</span> Sequence
              </h3>
              <div className="custom-scroll" style={{ maxHeight: '600px', overflowY: 'auto', paddingRight: '10px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {(!course.videos || course.videos.length === 0) ? <p style={{ color: '#6B7280' }}>Empty sequence.</p> : (
                  course.videos.map((v, i) => {
                    const isCompleted = completedVideos.includes(v._id);
                    const isActive = currentVideo?._id === v._id;
                    return (
                      <div key={v._id} onClick={() => setCurrentVideo(v)} style={{ padding: '16px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s ease', background: isActive ? 'rgba(99, 102, 241, 0.15)' : 'rgba(255,255,255,0.02)', border: isActive ? '1px solid rgba(99, 102, 241, 0.5)' : '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                        <div style={{ background: isCompleted ? '#10B981' : (isActive ? '#6366F1' : 'rgba(255,255,255,0.1)'), color: isCompleted || isActive ? '#fff' : '#9CA3AF', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>
                          {isCompleted ? '✓' : (i + 1)}
                        </div>
                        <div style={{ fontWeight: isActive ? '700' : '500', color: isActive ? '#fff' : '#D1D5DB', fontSize: '14px', lineHeight: '1.4' }}>{v.title}</div>
                      </div>
                    )
                  })
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="pdf-export-container">
        <div id="certificate-node" style={{ width: '1000px', height: '700px', padding: '40px', background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)', color: '#0f172a', position: 'relative', fontFamily: "'Georgia', serif", boxSizing: 'border-box' }}>
          <div style={{ width: '100%', height: '100%', border: '8px double #94a3b8', padding: '40px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', background: '#ffffff', boxShadow: 'inset 0 0 50px rgba(0,0,0,0.05)' }}>
            <h4 style={{ color: '#64748b', textTransform: 'uppercase', letterSpacing: '4px', margin: '0 0 20px 0' }}>3Skill Official Certification</h4>
            <h1 style={{ fontSize: '56px', fontWeight: 'bold', color: '#0f172a', margin: '0 0 30px 0', fontFamily: "'Times New Roman', Times, serif" }}>Certificate of Completion</h1>
            <p style={{ fontSize: '22px', color: '#475569', fontStyle: 'italic', marginBottom: '20px' }}>This is to proudly certify that</p>
            <h2 style={{ fontSize: '48px', color: '#4338ca', margin: '0 0 30px 0', borderBottom: '2px solid #cbd5e1', paddingBottom: '10px', display: 'inline-block', minWidth: '400px' }}>
              {certStatus?.studentName}
            </h2>
            <p style={{ fontSize: '22px', color: '#475569', maxWidth: '700px', lineHeight: '1.5', margin: '0 0 30px 0' }}>
              has successfully demonstrated mastery and completed all required curriculum and evaluations for the architectural module:
            </p>
            <h3 style={{ fontSize: '32px', color: '#0f172a', fontWeight: 'bold', margin: '0 0 60px 0' }}>{certStatus?.courseName}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', padding: '0 40px', boxSizing: 'border-box' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ borderBottom: '1px solid #475569', width: '200px', marginBottom: '10px', fontSize: '20px', paddingBottom: '5px' }}>
                  {certStatus ? new Date(certStatus.issueDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
                </div>
                <p style={{ margin: 0, color: '#64748b', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Date of Issuance</p>
              </div>
              <div style={{ width: '120px', height: '120px', background: 'linear-gradient(135deg, #fbbf24 0%, #d97706 100%)', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', border: '4px dashed #b45309', boxShadow: '0 10px 20px rgba(0,0,0,0.1)' }}>
                <span style={{ fontSize: '24px', fontWeight: 'bold' }}>VERIFIED</span>
                <span style={{ fontSize: '12px' }}>3SKILL ALUMNI</span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ borderBottom: '1px solid #475569', width: '200px', marginBottom: '10px', fontFamily: "'Brush Script MT', cursive", fontSize: '32px', color: '#1e293b', paddingBottom: '5px' }}>
                  {certStatus?.instructorName}
                </div>
                <p style={{ margin: 0, color: '#64748b', fontSize: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>Instructor Signature</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePlayer;