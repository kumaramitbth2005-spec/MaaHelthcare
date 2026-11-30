import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  useMotionValue,
  AnimatePresence
} from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import BrandLogoMark from '../components/BrandLogoMark'
import HolographicHeart3D from '../components/landing/HolographicHeart3D'
import Scene3DBackground from '../components/landing/Scene3DBackground'
import '../styles/landing.css'

// ─── Interactive 3D Perspective Tilt Card ────────────────────────────────────
function Tilt3DCard({ children, className = '', onClick, role, tabIndex, onKeyDown, variants }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [8, -8]), { stiffness: 260, damping: 24 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-8, 8]), { stiffness: 260, damping: 24 })

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      className={`hm-tilt-card ${className}`}
      style={{ perspective: 1000, rotateX, rotateY }}
      variants={variants}
      whileHover={{ y: -6, scale: 1.015 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      role={role}
      tabIndex={tabIndex}
      onKeyDown={onKeyDown}
    >
      {children}
    </motion.div>
  )
}

// ─── Animated Number Counter (Intersection Observer) ─────────────────────────
function AnimatedCounter({ target, suffix = '', prefix = '', duration = 1400 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [count, setCount] = useState(0)

  useEffect(() => {
    if (!inView) return
    let start = null
    let frameId

    const step = (ts) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress < 1) {
        frameId = requestAnimationFrame(step)
      }
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [inView, target, duration])

  return (
    <span ref={ref}>
      {prefix}{count}{suffix}
    </span>
  )
}

// ─── Animation Variants ───────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }
  })
}

const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 }
  }
}

const cardItem = {
  hidden: { opacity: 0, y: 26, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] }
  }
}

// ─── Features Data (100% Connected to Real Working Dashboard Modules) ─────────
const FEATURES = [
  {
    id: 'medicine-id',
    tab: 'medicines',
    title: 'Medicine Identification',
    desc: 'Search medicines to understand active compounds, dosages, clinical uses, and side effects powered by OpenFDA data.',
    color: '#38bdf8',
    bg: 'rgba(6, 182, 212, 0.16)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10.5 3a2.5 2.5 0 0 0 0 5h3a2.5 2.5 0 0 0 0-5h-3z" />
        <path d="M13.5 8H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h5.5" />
        <path d="M12 13v4" /><path d="M10 15h4" />
      </svg>
    )
  },
  {
    id: 'drug-compare',
    tab: 'drug-interactions',
    title: 'Medicine Comparison & Interactions',
    desc: 'Compare multiple medicines simultaneously to detect active compound overlaps, contraindications, and overdose risks.',
    color: '#22d3ee',
    bg: 'rgba(37, 99, 235, 0.18)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    )
  },
  {
    id: 'ai-assistant',
    tab: 'medicines',
    title: 'AI Health Assistant',
    desc: 'Ask medicine and safety questions and receive clear, structured educational guidance powered by Gemini AI.',
    color: '#60a5fa',
    bg: 'rgba(37, 99, 235, 0.18)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M8 10h.01" /><path d="M12 10h.01" /><path d="M16 10h.01" />
      </svg>
    )
  },
  {
    id: 'symptom-checker',
    tab: 'symptom-checker',
    title: 'Body Symptom Evaluation',
    desc: 'Interactive body-map symptom and burn evaluator that helps you understand discomfort and urgency in simple terms.',
    color: '#67e8f9',
    bg: 'rgba(6, 182, 212, 0.16)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    )
  },
  {
    id: 'medical-records',
    tab: 'records',
    title: 'Medical Records & Timeline',
    desc: 'Organize, store, and review your prescriptions, lab PDFs, interaction checks, and health timeline in one place.',
    color: '#38bdf8',
    bg: 'rgba(37, 99, 235, 0.18)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    )
  },
  {
    id: 'health-dashboard',
    tab: 'dashboard',
    title: 'Personal Health Dashboard',
    desc: 'Track daily medication schedules, smart audio reminders, adherence analytics, and nearby emergency hospitals.',
    color: '#22d3ee',
    bg: 'rgba(6, 182, 212, 0.16)',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
      </svg>
    )
  }
]

const STEPS = [
  {
    num: '01',
    title: 'Enter Medicines or Health Info',
    desc: 'Add your active medicines, symptoms, or medical records into your HelthMediaCare workspace.'
  },
  {
    num: '02',
    title: 'AI & FDA Engine Analyzes',
    desc: 'HelthMediaCare cross-references OpenFDA clinical data and Gemini AI to evaluate compounds and risks.'
  },
  {
    num: '03',
    title: 'Understand in Simple Language',
    desc: 'Get clear, jargon-free safety explanations, interaction alerts, and dosage guidance.'
  },
  {
    num: '04',
    title: 'Save & Track Your Health',
    desc: 'Store findings in your medical timeline, set audio dose alarms, and locate nearby hospitals anytime.'
  }
]

const WHY_ITEMS = [
  {
    title: 'Easy-to-Understand Medical Info',
    desc: 'Complex drug labels and clinical interaction data translated into clear, actionable guidance anyone can follow.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    )
  },
  {
    title: 'Time-Saving Assistance',
    desc: 'Check drug combinations, look up dosages, and find nearby emergency hospitals in seconds instead of searching scattered sites.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    )
  },
  {
    title: 'Organized Health Records',
    desc: 'Every safety check, symptom evaluation, and prescription record is automatically structured in your personal timeline.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
      </svg>
    )
  },
  {
    title: 'Privacy-Focused Design',
    desc: 'Protected routes, OTP-verified authentication, and guest exploration mode keep you in control of your health session.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    )
  },
  {
    title: 'Accessible User Experience',
    desc: 'Responsive across mobile, tablet, and desktop with dark/light themes, clear contrast, and intuitive navigation.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    )
  },
  {
    title: 'Emergency Hospital Radar',
    desc: 'Interactive Leaflet map integration helps locate nearby hospitals and trauma care centers whenever urgent help is needed.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    )
  }
]

export default function LandingPage() {
  const navigate = useNavigate()
  const { token, login } = useAuth()
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrollProgVal, setScrollProgVal] = useState(0)

  const { scrollYProgress } = useScroll()
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001
  })

  // Parallax background orb & scroll transitions
  const orbY1 = useTransform(scrollYProgress, [0, 1], [0, 140])
  const orbY2 = useTransform(scrollYProgress, [0, 1], [0, -160])
  const heroHeartScale = useTransform(scrollYProgress, [0, 0.25], [1, 0.88])
  const showcaseScale = useTransform(scrollYProgress, [0.42, 0.72], [0.92, 1.06])

  useEffect(() => {
    const unsubscribe = scrollYProgress.on('change', (v) => {
      setScrollProgVal(v)
    })
    const onScroll = () => setIsScrolled(window.scrollY > 36)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      unsubscribe()
      window.removeEventListener('scroll', onScroll)
    }
  }, [scrollYProgress])

  const scrollToSection = (id) => {
    setMobileMenuOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const handleGetStarted = () => {
    if (token) {
      navigate('/dashboard')
    } else {
      navigate('/auth')
    }
  }

  const handleGuestContinue = () => {
    const guestUser = {
      _id: 'guest_user_id',
      phone: 'guest@medisafe.com',
      name: 'Guest User',
      isPhoneVerified: true
    }
    login(`guest_jwt_${Date.now()}`, guestUser)
    navigate('/dashboard')
  }

  const handleFeatureClick = (tab) => {
    if (token) {
      navigate('/dashboard', { state: { initialTab: tab } })
    } else {
      navigate('/auth', { state: { from: { pathname: '/dashboard' }, initialTab: tab } })
    }
  }

  return (
    <div className="hm-landing">
      {/* Scroll Progress Indicator */}
      <motion.div className="hm-scroll-progress" style={{ scaleX: smoothProgress }} />

      {/* Full-Page Interactive 3D Neural Starfield & Geometric Depth */}
      <Scene3DBackground scrollProgress={scrollProgVal} />

      {/* Ambient Parallax Background */}
      <div className="hm-bg-ambience" aria-hidden="true">
        <div className="hm-bg-grid" />
        <motion.div className="hm-orb hm-orb-blue" style={{ y: orbY1 }} />
        <motion.div className="hm-orb hm-orb-cyan" style={{ y: orbY2 }} />
        <div className="hm-orb hm-orb-purple" />
      </div>

      {/* ── Sticky Navigation Bar ────────────────────────────────── */}
      <header className={`hm-navbar ${isScrolled ? 'scrolled' : ''}`}>
        <div className="hm-navbar-inner">
          <div className="hm-brand" onClick={() => scrollToSection('hero')} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && scrollToSection('hero')}>
            <BrandLogoMark size={36} />
            <span className="hm-brand-name">HELTHMEDIACARE</span>
          </div>

          <nav className="hm-nav-links" aria-label="Primary Navigation">
            <button type="button" className="hm-nav-link" onClick={() => scrollToSection('features')}>Features</button>
            <button type="button" className="hm-nav-link" onClick={() => scrollToSection('how-it-works')}>How It Works</button>
            <button type="button" className="hm-nav-link" onClick={() => scrollToSection('ai-brain')}>AI Brain</button>
            <button type="button" className="hm-nav-link" onClick={() => scrollToSection('why-us')}>Why Us</button>
          </nav>

          <div className="hm-nav-actions">
            <button type="button" className="hm-btn-ghost" onClick={() => navigate('/auth')}>
              Sign In
            </button>
            <button type="button" className="hm-btn-primary-sm" onClick={handleGetStarted}>
              Get Started
            </button>
          </div>

          <button
            type="button"
            className="hm-mobile-toggle"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((o) => !o)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="hm-mobile-menu"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              <button type="button" className="hm-nav-link" style={{ textAlign: 'left' }} onClick={() => scrollToSection('features')}>Features</button>
              <button type="button" className="hm-nav-link" style={{ textAlign: 'left' }} onClick={() => scrollToSection('how-it-works')}>How It Works</button>
              <button type="button" className="hm-nav-link" style={{ textAlign: 'left' }} onClick={() => scrollToSection('ai-brain')}>AI Brain</button>
              <button type="button" className="hm-nav-link" style={{ textAlign: 'left' }} onClick={() => scrollToSection('why-us')}>Why Us</button>
              <div style={{ display: 'flex', gap: '0.65rem', paddingTop: '0.5rem' }}>
                <button type="button" className="hm-btn-ghost" style={{ flex: 1 }} onClick={() => navigate('/auth')}>Sign In</button>
                <button type="button" className="hm-btn-primary-sm" style={{ flex: 1 }} onClick={handleGetStarted}>Get Started</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ── 1. HERO SECTION ──────────────────────────────────────── */}
      <section id="hero" className="hm-hero">
        <div className="hm-container">
          <div className="hm-hero-grid">
            {/* Left Content */}
            <div>
              <motion.div
                className="hm-hero-badge"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0}
              >
                <span className="hm-pulse-dot" />
                AI-POWERED HEALTHCARE ASSISTANT
              </motion.div>

              <motion.h1
                className="hm-hero-title"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.08}
              >
                Your Health, Powered by{' '}
                <span className="hm-gradient-text">Intelligence.</span>
              </motion.h1>

              <motion.p
                className="hm-hero-desc"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.16}
              >
                HelthMediaCare combines OpenFDA clinical safety data with Gemini AI to check drug interactions, identify medicines, evaluate body symptoms, organize medical records, and locate emergency hospitals—all in one intelligent workspace.
              </motion.p>

              <motion.div
                className="hm-hero-cta-row"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.24}
              >
                <button type="button" className="hm-btn-hero-primary" onClick={handleGetStarted}>
                  <span>Get Started</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </button>
                <button type="button" className="hm-btn-hero-secondary" onClick={() => scrollToSection('features')}>
                  <span>Explore Features</span>
                </button>
              </motion.div>

              <motion.div
                className="hm-hero-stats"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                custom={0.32}
              >
                <div>
                  <div className="hm-stat-val"><AnimatedCounter target={6} suffix="+" /></div>
                  <div className="hm-stat-label">Clinical Safety Tools</div>
                </div>
                <div>
                  <div className="hm-stat-val"><AnimatedCounter target={24} suffix="/7" /></div>
                  <div className="hm-stat-label">AI Safety Guidance</div>
                </div>
                <div>
                  <div className="hm-stat-val"><AnimatedCounter target={100} suffix="%" /></div>
                  <div className="hm-stat-label">FDA-Backed Checks</div>
                </div>
              </motion.div>
            </div>

            {/* Right Visual: 3D Holographic Anatomical Heart + Orbital Rings + 8 Floating Medical Instruments */}
            <motion.div
              className="hm-hero-visual"
              style={{ scale: heroHeartScale }}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hm-brain-glow-ring" />
              <HolographicHeart3D scrollProgress={scrollProgVal} />

              {/* 1. Glowing Holographic Stethoscope */}
              <motion.div
                className="hm-instrument hm-inst-1"
                animate={{ y: [0, -9, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(56, 189, 248, 0.16)', color: '#38bdf8' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/><circle cx="20" cy="10" r="2"/></svg>
                </span>
                <span>Stethoscope</span>
              </motion.div>

              {/* 2. Digital Blood Pressure Monitor */}
              <motion.div
                className="hm-instrument hm-inst-2"
                animate={{ y: [0, 8, 0], rotate: [1.5, -1.5, 1.5] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(168, 85, 247, 0.18)', color: '#c084fc' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M7 12h2l2-3 2 6 2-3h2"/></svg>
                </span>
                <span>BP Monitor</span>
              </motion.div>

              {/* 3. ECG Heart Rate Monitor */}
              <motion.div
                className="hm-instrument hm-inst-3"
                animate={{ y: [0, -7, 0], rotate: [-1, 1, -1] }}
                transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(34, 211, 238, 0.18)', color: '#22d3ee' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                </span>
                <span>ECG Rate</span>
              </motion.div>

              {/* 4. Medical Syringe */}
              <motion.div
                className="hm-instrument hm-inst-4"
                animate={{ y: [0, 9, 0], rotate: [1, -1.5, 1] }}
                transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(129, 140, 248, 0.18)', color: '#818cf8' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m18 2 4 4"/><path d="m17 7 3-3"/><path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5"/><path d="m9 11 4 4"/><path d="m5 19-3 3"/></svg>
                </span>
                <span>Syringe</span>
              </motion.div>

              {/* 5. Medical Scanner */}
              <motion.div
                className="hm-instrument hm-inst-5"
                animate={{ y: [0, -8, 0], rotate: [-1.5, 1, -1.5] }}
                transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(6, 182, 212, 0.18)', color: '#38bdf8' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>
                </span>
                <span>AI Scanner</span>
              </motion.div>

              {/* 6. Digital Thermometer */}
              <motion.div
                className="hm-instrument hm-inst-6"
                animate={{ y: [0, 7, 0], rotate: [1, -1, 1] }}
                transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(244, 114, 182, 0.18)', color: '#f472b6' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
                </span>
                <span>Thermometer</span>
              </motion.div>

              {/* 7. Medical Cross Hologram */}
              <motion.div
                className="hm-instrument hm-inst-7"
                animate={{ y: [0, -7, 0], rotate: [-1, 1.5, -1] }}
                transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(16, 185, 129, 0.18)', color: '#34d399' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M12 5v14M5 12h14"/></svg>
                </span>
                <span>Medical Cross</span>
              </motion.div>

              {/* 8. Floating Medicine Capsule */}
              <motion.div
                className="hm-instrument hm-inst-8"
                animate={{ y: [0, 8, 0], rotate: [1.5, -1, 1.5] }}
                transition={{ duration: 4.3, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
              >
                <span className="hm-inst-icon" style={{ background: 'rgba(59, 130, 246, 0.18)', color: '#60a5fa' }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>
                </span>
                <span>Medicine Capsule</span>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Neon ECG Heartbeat Waveform Traveling Across Hero */}
        <div className="hm-ecg-strip" aria-hidden="true">
          <svg className="hm-ecg-svg" viewBox="0 0 1200 70" preserveAspectRatio="none">
            <defs>
              <linearGradient id="hmEcgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#a855f7" />
              </linearGradient>
            </defs>
            <path
              className="hm-ecg-path"
              d="M0,38 L160,38 L180,32 L195,40 L210,10 L225,62 L240,26 L255,38 L460,38 L480,32 L495,40 L510,10 L525,62 L540,26 L555,38 L780,38 L800,32 L815,40 L830,10 L845,62 L860,26 L875,38 L1200,38"
            />
          </svg>
        </div>
      </section>

      {/* ── 2. FEATURES SECTION ──────────────────────────────────── */}
      <section id="features" className="hm-section">
        <div className="hm-container">
          <motion.div
            className="hm-section-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="hm-section-eyebrow">Core Capabilities</span>
            <h2 className="hm-section-title">
              Intelligent Tools Built for{' '}
              <span className="hm-gradient-text">Real Medication Safety</span>
            </h2>
            <p className="hm-section-subtitle">
              Every capability below connects directly to a live module inside your HelthMediaCare dashboard—no placeholders, no guesswork.
            </p>
          </motion.div>

          <motion.div
            className="hm-features-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {FEATURES.map((feat) => (
              <Tilt3DCard
                key={feat.id}
                className="hm-feature-card"
                variants={cardItem}
                onClick={() => handleFeatureClick(feat.tab)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleFeatureClick(feat.tab)}
              >
                <motion.div
                  className="hm-feature-icon"
                  style={{ background: feat.bg, color: feat.color }}
                  whileHover={{ rotate: [0, -6, 6, 0], scale: 1.08 }}
                  transition={{ duration: 0.4 }}
                >
                  {feat.icon}
                </motion.div>
                <h3 className="hm-feature-title">{feat.title}</h3>
                <p className="hm-feature-desc">{feat.desc}</p>
                <span className="hm-feature-link">
                  Open Module
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </Tilt3DCard>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── 3. HOW IT WORKS ──────────────────────────────────────── */}
      <section id="how-it-works" className="hm-section">
        <div className="hm-container">
          <motion.div
            className="hm-section-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="hm-section-eyebrow">Workflow</span>
            <h2 className="hm-section-title">
              How <span className="hm-gradient-text">HelthMediaCare</span> Works
            </h2>
            <p className="hm-section-subtitle">
              From entering your medicines to receiving clear, actionable safety insights in four simple steps.
            </p>
          </motion.div>

          <motion.div
            className="hm-timeline"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            <div className="hm-timeline-line" aria-hidden="true" />
            {STEPS.map((step) => (
              <motion.div key={step.num} className="hm-step-card" variants={cardItem} whileHover={{ y: -4 }}>
                <div className="hm-step-num">{step.num}</div>
                <h3 className="hm-step-title">{step.title}</h3>
                <p className="hm-step-desc">{step.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* Holographic Medical Scanning Animation */}
          <motion.div
            className="hm-holo-scan-panel"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65 }}
          >
            <motion.div
              className="hm-scan-doc-wrap"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="hm-scan-beam" aria-hidden="true" />
              <div className="hm-scan-doc-header">
                <span>Rx Safety Scan</span>
                <span style={{ color: '#34d399' }}>● Active</span>
              </div>
              <div className="hm-scan-line" style={{ width: '85%' }} />
              <div className="hm-scan-line" style={{ width: '68%' }} />
              <div className="hm-scan-line" style={{ width: '92%', background: 'rgba(56, 189, 248, 0.24)' }} />
              <div className="hm-scan-line" style={{ width: '74%' }} />
              <div className="hm-scan-line" style={{ width: '58%', background: 'rgba(168, 85, 247, 0.24)' }} />
            </motion.div>

            <div>
              <span className="hm-section-eyebrow" style={{ marginBottom: '0.75rem' }}>Holographic AI Analysis</span>
              <h3 style={{ margin: '0 0 0.65rem', fontSize: '1.45rem', fontWeight: 800, color: '#ffffff' }}>
                Real-Time Compound &amp; Safety Verification
              </h3>
              <p style={{ margin: 0, color: '#94a3b8', lineHeight: 1.6, fontSize: '0.95rem' }}>
                Each medicine and symptom entry is cross-checked across connected neural nodes for active ingredient overlaps, dosage safety, and interaction alerts.
              </p>
              <div className="hm-scan-nodes">
                <div className="hm-scan-node">
                  <span style={{ color: '#22d3ee' }}>●</span> OpenFDA Compound Check
                </div>
                <div className="hm-scan-node">
                  <span style={{ color: '#a855f7' }}>●</span> Gemini AI Risk Summary
                </div>
                <div className="hm-scan-node">
                  <span style={{ color: '#38bdf8' }}>●</span> Overdose Guardrail
                </div>
                <div className="hm-scan-node">
                  <span style={{ color: '#34d399' }}>●</span> Timeline Auto-Log
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 4. AI BRAIN SHOWCASE ─────────────────────────────────── */}
      <section id="ai-brain" className="hm-brain-showcase">
        <div className="hm-container">
          <motion.div
            className="hm-section-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="hm-section-eyebrow">Neural Intelligence Engine</span>
            <h2 className="hm-section-title">
              Powered by <span className="hm-gradient-text">Clinical AI &amp; OpenFDA</span>
            </h2>
            <p className="hm-section-subtitle">
              As you scroll, explore how our neural safety engine connects compound interactions, symptom patterns, and dosage schedules.
            </p>
          </motion.div>

          <div className="hm-showcase-wrap">
            <motion.div
              className="hm-showcase-col"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              <motion.div className="hm-neural-pill" variants={cardItem}>
                <h4>
                  <span style={{ color: '#22d3ee' }}>●</span> Active Compound Mapping
                </h4>
                <p>Detects overlapping ingredients across prescriptions and OTC drugs before an accidental overdose occurs.</p>
              </motion.div>
              <motion.div className="hm-neural-pill" variants={cardItem}>
                <h4>
                  <span style={{ color: '#818cf8' }}>●</span> Gemini AI Safety Consult
                </h4>
                <p>Ask natural-language questions about medicines, timing, and precautions with instant structured answers.</p>
              </motion.div>
            </motion.div>

            <motion.div className="hm-showcase-center" style={{ scale: showcaseScale }}>
              <div className="hm-brain-glow-ring" style={{ width: 420, height: 420 }} />
              <div className="hm-showcase-head-card">
                <img
                  src="/images/ai-neural-head.jpg"
                  alt="Futuristic AI Neural Network Brain Profile"
                  className="hm-showcase-head-img"
                  loading="lazy"
                />
                <div className="hm-showcase-head-overlay" aria-hidden="true" />
              </div>
            </motion.div>

            <motion.div
              className="hm-showcase-col"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              <motion.div className="hm-neural-pill" variants={cardItem}>
                <h4>
                  <span style={{ color: '#a855f7' }}>●</span> Smart Audio Alarms
                </h4>
                <p>Schedule morning, afternoon, and evening doses with ringing reminders and adherence tracking.</p>
              </motion.div>
              <motion.div className="hm-neural-pill" variants={cardItem}>
                <h4>
                  <span style={{ color: '#34d399' }}>●</span> Body Symptom Diagnostics
                </h4>
                <p>Interactive body-region symptom evaluation to help assess urgency and next steps clearly.</p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── 5. WHY HELTHMEDIACARE ────────────────────────────────── */}
      <section id="why-us" className="hm-section">
        <div className="hm-container">
          <motion.div
            className="hm-section-header"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
          >
            <span className="hm-section-eyebrow">Why HelthMediaCare</span>
            <h2 className="hm-section-title">
              Designed for <span className="hm-gradient-text">Clarity, Speed &amp; Trust</span>
            </h2>
            <p className="hm-section-subtitle">
              Healthcare software should reduce anxiety, not add to it. Every screen is crafted for effortless daily use.
            </p>
          </motion.div>

          <div className="hm-why-layout">
            <motion.div
              className="hm-why-list"
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
            >
              {WHY_ITEMS.map((item) => (
                <motion.div key={item.title} className="hm-why-card" variants={cardItem} whileHover={{ x: 4 }}>
                  <div className="hm-why-icon">{item.icon}</div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Interactive Smartphone App Preview */}
            <motion.div
              className="hm-phone-wrap"
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="hm-phone-frame">
                <div className="hm-phone-screen">
                  <div className="hm-phone-notch" />
                  <div className="hm-phone-header">
                    <p className="hm-phone-greeting">HelthMediaCare</p>
                    <p className="hm-phone-sub">How can I help you stay safe today?</p>
                  </div>

                  <div className="hm-phone-items">
                    {FEATURES.slice(0, 4).map((feat) => (
                      <button
                        key={feat.id}
                        type="button"
                        className="hm-phone-item"
                        onClick={() => handleFeatureClick(feat.tab)}
                      >
                        <span className="hm-phone-item-icon" style={{ background: feat.bg, color: feat.color }}>
                          {feat.icon}
                        </span>
                        <span>
                          <span className="hm-phone-item-title">{feat.title}</span>
                          <span className="hm-phone-item-desc">Tap to launch module</span>
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="hm-phone-bar">
                    <span className="active">Home</span>
                    <span>Safety</span>
                    <span>Records</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── 6. FINAL CTA ─────────────────────────────────────────── */}
      <section className="hm-section" style={{ paddingTop: '2rem', paddingBottom: '6rem' }}>
        <div className="hm-container">
          <motion.div
            className="hm-cta-card"
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="hm-section-eyebrow">Start Your Safer Health Journey</span>
            <h2 className="hm-cta-title">
              Take Control of Your Health with{' '}
              <span className="hm-gradient-text">HelthMediaCare.</span>
            </h2>
            <p className="hm-cta-desc">
              Sign in with email or phone OTP, or explore the full medicine safety workspace immediately as a guest.
            </p>
            <div className="hm-cta-actions">
              <button type="button" className="hm-btn-hero-primary" onClick={handleGetStarted}>
                <span>Get Started</span>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
              <button type="button" className="hm-btn-hero-secondary" onClick={handleGuestContinue}>
                <span>Continue as Guest</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="hm-footer">
        <div className="hm-container">
          <div className="hm-footer-inner">
            <div className="hm-brand" onClick={() => scrollToSection('hero')}>
              <BrandLogoMark size={28} />
              <span className="hm-brand-name" style={{ fontSize: '1rem' }}>HELTHMEDIACARE</span>
            </div>
            <span>Educational medicine safety &amp; health assistant. Always consult a licensed physician for medical decisions.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
