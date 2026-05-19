import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles, ArrowRight, Brain, Target, BarChart3, Shield,
  CheckCircle, ChevronRight, Star, Zap, Users, TrendingUp,
  FileText, Award, Clock, Upload
} from 'lucide-react'

// Animated counter hook
const useCounter = (end, duration = 2000, start = false) => {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!start) return
    let startTime = null
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp
      const progress = Math.min((timestamp - startTime) / duration, 1)
      setCount(Math.floor(progress * end))
      if (progress < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [end, duration, start])
  return count
}

const FEATURES = [
  { icon: Brain, title: 'AI-Powered Analysis', desc: 'Advanced NLP algorithms analyze your resume against industry standards and job requirements.' },
  { icon: Target, title: 'Job Role Matching', desc: 'Match your skills against 5+ job roles and see exactly what you need to improve.' },
  { icon: BarChart3, title: 'Resume Score Dashboard', desc: 'Get detailed scores for ATS compatibility, skills, experience, and formatting.' },
  { icon: Shield, title: 'ATS Optimization', desc: 'Ensure your resume passes Applicant Tracking Systems with smart keyword analysis.' },
  { icon: Zap, title: 'Instant Insights', desc: 'Receive actionable recommendations in seconds, not hours.' },
  { icon: TrendingUp, title: 'Progress Tracking', desc: 'Track improvement over multiple resume versions with historical analytics.' }
]

const TESTIMONIALS = [
  { name: 'Emily R.', role: 'Software Engineer at Google', text: 'ResumeIQ helped me identify exactly what was missing. Got my dream job within 3 weeks!', rating: 5 },
  { name: 'Marcus L.', role: 'Data Analyst at Meta', text: 'The ATS score analysis was eye-opening. My interview rate jumped from 5% to 40%.', rating: 5 },
  { name: 'Priya K.', role: 'Product Manager at Stripe', text: 'The job role matching feature is brilliant. It showed me gaps I never would have spotted.', rating: 5 }
]

const JOB_ROLES = ['Software Engineer', 'Data Analyst', 'UI/UX Designer', 'Business Analyst', 'Project Manager']

export default function LandingPage() {
  const [statsVisible, setStatsVisible] = useState(false)
  const [activeRole, setActiveRole] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setStatsVisible(true), 800)
    const roleTimer = setInterval(() => setActiveRole(a => (a + 1) % JOB_ROLES.length), 2500)
    return () => { clearTimeout(timer); clearInterval(roleTimer) }
  }, [])

  const resumes = useCounter(50000, 2500, statsVisible)
  const accuracy = useCounter(94, 2000, statsVisible)
  const users = useCounter(12000, 2200, statsVisible)

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } }
  }

  const stagger = {
    visible: { transition: { staggerChildren: 0.12 } }
  }

  return (
    <div className="min-h-screen bg-navy-950 text-white overflow-x-hidden font-poppins">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-navy-950/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.4)]">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold">
              Resume<span className="gradient-text">IQ</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-white transition-colors">How It Works</a>
            <a href="#testimonials" className="hover:text-white transition-colors">Reviews</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
        {/* Background orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="orb orb-1 absolute" />
          <div className="orb orb-2 absolute" />
          <div className="orb orb-3 absolute" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 text-center">
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sky-400/10 border border-sky-400/20 rounded-full px-4 py-2 text-sm text-sky-400 mb-8">
            <Sparkles size={14} />
            <span>AI-Powered Resume Intelligence Platform</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
            <span className="text-white">Analyze Your Resume</span>
            <br />
            <span className="gradient-text">Score. Match. Win.</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl text-white/60 max-w-2xl mx-auto mb-4 leading-relaxed">
            Upload your resume and get an AI-powered analysis with ATS scores, job role matching, and professional recommendations — in seconds.
          </motion.p>

          {/* Dynamic role text */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="mb-10 h-8 flex items-center justify-center gap-2">
            <span className="text-white/40 text-sm">Optimized for:</span>
            <motion.span key={activeRole}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="text-sky-400 text-sm font-medium border border-sky-400/30 px-3 py-1 rounded-full bg-sky-400/10">
              {JOB_ROLES[activeRole]}
            </motion.span>
          </motion.div>

          {/* CTA Buttons */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <Link to="/register"
              className="btn-primary flex items-center gap-2 text-base px-8 py-4 shadow-[0_0_30px_rgba(56,189,248,0.3)]">
              <Upload size={18} />
              Analyze My Resume
              <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
              Sign In
              <ChevronRight size={16} />
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="grid grid-cols-3 gap-6 max-w-lg mx-auto">
            {[
              { value: `${resumes.toLocaleString()}+`, label: 'Resumes Analyzed' },
              { value: `${accuracy}%`, label: 'Match Accuracy' },
              { value: `${users.toLocaleString()}+`, label: 'Active Users' }
            ].map(({ value, label }) => (
              <div key={label} className="glass-card p-4 text-center">
                <div className="text-2xl font-bold gradient-text">{value}</div>
                <div className="text-xs text-white/40 mt-1">{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div variants={stagger} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="text-center mb-16">
            <motion.p variants={fadeUp} className="text-sky-400 text-sm font-medium tracking-widest uppercase mb-3">Process</motion.p>
            <motion.h2 variants={fadeUp} className="section-title mb-4">How ResumeIQ Works</motion.h2>
            <motion.p variants={fadeUp} className="text-white/50 max-w-xl mx-auto">Three simple steps to a job-winning resume</motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', icon: Upload, title: 'Upload Your Resume', desc: 'Drag and drop your PDF resume. Our system securely processes it instantly.' },
              { step: '02', icon: Brain, title: 'AI Analysis', desc: 'Our AI engine analyzes your skills, experience, formatting, and ATS compatibility.' },
              { step: '03', icon: Target, title: 'Get Your Score', desc: 'Receive detailed scores, job match percentages, and actionable improvement tips.' }
            ].map(({ step, icon: Icon, title, desc }, i) => (
              <motion.div key={step} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                className="glass-card-hover p-8 text-center relative">
                <div className="absolute -top-4 -left-4 w-8 h-8 bg-sky-400/20 border border-sky-400/30 rounded-lg flex items-center justify-center text-xs font-bold text-sky-400">
                  {step}
                </div>
                <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-sky-400/20 to-blue-600/20 border border-sky-400/20 flex items-center justify-center">
                  <Icon size={28} className="text-sky-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-3">{title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-navy-900/30 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 relative">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" variants={stagger} viewport={{ once: true }}>
            <motion.p variants={fadeUp} className="text-sky-400 text-sm font-medium tracking-widest uppercase mb-3">Features</motion.p>
            <motion.h2 variants={fadeUp} className="section-title mb-4">Everything You Need to Succeed</motion.h2>
            <motion.p variants={fadeUp} className="text-white/50 max-w-xl mx-auto">Comprehensive tools to transform your resume from good to exceptional</motion.p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }} viewport={{ once: true }}
                className="glass-card-hover p-7">
                <div className="w-12 h-12 mb-5 rounded-xl bg-gradient-to-br from-sky-400/20 to-blue-600/20 border border-sky-400/20 flex items-center justify-center">
                  <Icon size={22} className="text-sky-400" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div className="text-center mb-16" initial="hidden" whileInView="visible" variants={stagger} viewport={{ once: true }}>
            <motion.p variants={fadeUp} className="text-sky-400 text-sm font-medium tracking-widest uppercase mb-3">Reviews</motion.p>
            <motion.h2 variants={fadeUp} className="section-title mb-4">Trusted by Professionals</motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map(({ name, role, text, rating }, i) => (
              <motion.div key={name}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.12 }} viewport={{ once: true }}
                className="glass-card p-7">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: rating }).map((_, j) => (
                    <Star key={j} size={14} className="text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-white/70 text-sm leading-relaxed mb-6 italic">"{text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-sm font-bold text-white">
                    {name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{name}</p>
                    <p className="text-xs text-white/40">{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            className="glass-card p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-sky-400/5 to-blue-600/5 pointer-events-none" />
            <div className="relative z-10">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.4)]">
                <Sparkles size={28} className="text-white" />
              </div>
              <h2 className="text-4xl font-bold text-white mb-4">Ready to Land Your Dream Job?</h2>
              <p className="text-white/50 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of professionals who've improved their resume score and secured better opportunities.
              </p>
              <Link to="/register" className="btn-primary text-lg px-10 py-4 inline-flex items-center gap-3">
                <Upload size={20} />
                Start Analyzing for Free
                <ArrowRight size={20} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/30">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-sky-400" />
            <span>ResumeIQ — AI-Powered Resume Intelligence</span>
          </div>
          <p>© {new Date().getFullYear()} ResumeIQ. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
