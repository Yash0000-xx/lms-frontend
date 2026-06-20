import React, { useLayoutEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

gsap.registerPlugin(ScrollTrigger);

const LandingPage = () => {
  const navigate = useNavigate();
  const mainRef = useRef(null);
  const heroRef = useRef(null);
  const horizontalSectionRef = useRef(null);
  const trackRef = useRef(null);
  const gatewayRef = useRef(null);

  // Spotlight Mouse Move Tracker
  const handleMouseMove = (e, refClass) => {
    if (!mainRef.current) return;
    const cards = mainRef.current.querySelectorAll(refClass);
    for (const card of cards) {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    }
  };

  useLayoutEffect(() => {
    // 1. Initialize Lenis Smooth Scrolling
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smooth: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0, 0);

    // 2. GSAP Animations
    let ctx = gsap.context(() => {
      
      // HERO PIN & FADE
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "+=100%", 
          scrub: 1, 
          pin: true,
        }
      });

      heroTl.to(".hero-title", { scale: 4, opacity: 0, ease: "power1.inOut" }, 0)
            .to(".hero-subtitle", { opacity: 0, y: -50 }, 0)
            .to(".button-group", { opacity: 0, y: -50 }, 0)
            .to(".hero-badge", { opacity: 0 }, 0);

      // HORIZONTAL SCROLL STORY
      const trackWidth = trackRef.current.scrollWidth;
      const amountToScroll = trackWidth - window.innerWidth;

      gsap.to(trackRef.current, {
        x: -amountToScroll,
        ease: "none",
        scrollTrigger: {
          trigger: horizontalSectionRef.current,
          start: "top top",
          end: `+=${amountToScroll}`, 
          pin: true,
          scrub: 1,
        }
      });

      // GATEWAY FADE IN
      gsap.from(".gateway-card", {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        scrollTrigger: {
          trigger: gatewayRef.current,
          start: "top 70%",
        }
      });

    }, mainRef);

    return () => {
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={mainRef}>
      
      {/* BACKGROUND EFFECTS */}
      <div className="aurora-bg">
        <div className="aurora-blob blob-1"></div>
        <div className="aurora-blob blob-2"></div>
        <div className="aurora-blob blob-3"></div>
      </div>

      {/* 1. CINEMATIC HERO */}
      <section className="hero-wrapper" ref={heroRef}>
        <div className="hero-content">
          
          <div className="hero-badge">
            <span className="badge-dot"></span>
            3Skill Core Architecture
          </div>
          
          <h1 className="hero-title">
            The Ultimate <br/> Learning <span className="text-glow">Ecosystem.</span>
          </h1>
          
          <p className="hero-subtitle">
            A secure, role-based platform featuring structured video hubs, dynamic assessment engines, and automated progress tracking.
          </p>
          
          <div className="button-group">
            <button className="btn btn-primary" onClick={() => navigate('/register')}>Join as Student</button>
            <button className="btn btn-secondary" onClick={() => navigate('/login')}>Instructor Login</button>
          </div>
          
        </div>
      </section>

      {/* 2. HORIZONTAL SCROLL STORY (Apple Style) */}
      <section className="horizontal-section" ref={horizontalSectionRef}>
        <div 
          className="horizontal-track" 
          ref={trackRef}
          onMouseMove={(e) => handleMouseMove(e, '.feature-panel')}
        >
          
          <div className="track-title">
            Engineered<br/>for Scale.
          </div>

          <div className="feature-panel" style={{ "--glow-color": "rgba(99, 102, 241, 0.4)" }}>
            <div className="card-icon">🔐</div>
            <h3 className="card-title">Role-Based Access Control</h3>
            <p className="card-text">A highly secure authentication layer that routes users to entirely different, dedicated experiences based on their permission level.</p>
          </div>

          <div className="feature-panel" style={{ "--glow-color": "rgba(16, 185, 129, 0.4)" }}>
            <div className="card-icon">📊</div>
            <h3 className="card-title">Analytics Engine</h3>
            <p className="card-text">Real-time progress bars, daily gamified streaks, and bird's-eye curriculum states.</p>
          </div>

          <div className="feature-panel" style={{ "--glow-color": "rgba(236, 72, 153, 0.4)" }}>
            <div className="card-icon">📺</div>
            <h3 className="card-title">The Content Hub</h3>
            <p className="card-text">Structured repositories where instructors organize video modules for sequential streaming.</p>
          </div>

          <div className="feature-panel" style={{ "--glow-color": "rgba(245, 158, 11, 0.4)" }}>
            <div className="card-icon">📝</div>
            <h3 className="card-title">Assessment Portal</h3>
            <p className="card-text">A dedicated portal for creating, submitting, and grading assignments with immediate feedback loops.</p>
          </div>

          <div className="feature-panel" style={{ "--glow-color": "rgba(139, 92, 246, 0.4)" }}>
            <div className="card-icon">🎓</div>
            <h3 className="card-title">Auto-Certificates</h3>
            <p className="card-text">Smart generation system that triggers downloadable credentials the moment a student hits 100% completion.</p>
          </div>

        </div>
      </section>

      {/* 3. GATEWAY PORTALS */}
      <section 
        className="gateway-section" 
        ref={gatewayRef} 
        onMouseMove={(e) => handleMouseMove(e, '.gateway-card')}
      >
        <h2 style={{ fontSize: '48px', fontWeight: 800, textAlign: 'center', marginBottom: '20px' }}>Select Workspace</h2>
        
        <div className="gateway-grid">
          <div className="gateway-card" style={{ "--glow-color": "rgba(255, 255, 255, 0.15)" }}>
            <div>
              <h3 className="card-title">Student Portal</h3>
              <p className="card-text" style={{ fontSize: '18px' }}>Access your enrolled modules, maintain your daily streak, stream video lectures, and submit your technical evaluations.</p>
            </div>
            <button className="btn btn-secondary" onClick={() => navigate('/login')} style={{ width: '100%', marginTop: '40px' }}>
              Enter Workspace
            </button>
          </div>

          <div className="gateway-card" style={{ "--glow-color": "rgba(255, 255, 255, 0.15)" }}>
            <div>
              <h3 className="card-title">Instructor Portal</h3>
              <p className="card-text" style={{ fontSize: '18px' }}>Manage RBAC configurations, upload new course materials, monitor student analytics, and grade technical architecture.</p>
            </div>
            <button className="btn btn-primary" onClick={() => navigate('/login')} style={{ width: '100%', marginTop: '40px' }}>
              Manage Platform
            </button>
          </div>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '60px 20px', textAlign: 'center', color: '#666', fontSize: '15px', position: 'relative', zIndex: 2 }}>
        &copy; 2026 3Skill Architecture. Internship Deployment. All rights reserved.
      </footer>
      
    </div>
  );
};

export default LandingPage;