import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft, RefreshCw, User, Mail, Phone, Briefcase, GraduationCap,
  Award, CheckCircle, XCircle, Lightbulb, Target, Zap, BarChart3,
  FileText, Clock, TrendingUp, AlertCircle, ChevronDown
} from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, Tooltip } from 'recharts'
import { api } from '../context/AuthContext'
import ScoreRing from '../components/ui/ScoreRing'
import { CardSkeleton } from '../components/ui/Skeleton'
import toast from 'react-hot-toast'

const JOB_ROLES = ['Software Engineer', 'Business Analyst', 'Data Analyst', 'UI/UX Designer', 'Project Manager']

export default function ResumeDetailPage() {
  const { id } = useParams()
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [polling, setPolling] = useState(false)
  const [reanalyzing, setReanalyzing] = useState(false)
  const [selectedRole, setSelectedRole] = useState('')
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    fetchResume()
  }, [id])

  const fetchResume = async () => {
    try {
      const { data } = await api.get(`/resumes/${id}`)
      const r = data.data.resume
      setResume(r)
      setSelectedRole(r.targetRole)

      // Poll if still processing
      if (r.status === 'processing') {
        setPolling(true)
        const interval = setInterval(async () => {
          try {
            const { data: d } = await api.get(`/resumes/${id}`)
            if (d.data.resume.status !== 'processing') {
              setResume(d.data.resume)
              setPolling(false)
              clearInterval(interval)
              toast.success('Analysis complete!')
            }
          } catch { clearInterval(interval) }
        }, 2000)
        return () => clearInterval(interval)
      }
    } catch (err) {
      toast.error('Failed to load resume')
    } finally {
      setLoading(false)
    }
  }

  const handleReanalyze = async () => {
    if (selectedRole === resume.targetRole) return
    setReanalyzing(true)
    try {
      const { data } = await api.put(`/resumes/${id}/analyze`, { targetRole: selectedRole })
      setResume(data.data.resume)
      toast.success(`Re-analyzed for ${selectedRole}`)
    } catch {
      toast.error('Re-analysis failed')
    } finally {
      setReanalyzing(false)
    }
  }

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => <CardSkeleton key={i} />)}
      </div>
      <CardSkeleton />
    </div>
  )

  if (!resume) return (
    <div className="text-center py-20">
      <AlertCircle size={48} className="mx-auto mb-4 text-white/20" />
      <p className="text-white/50">Resume not found</p>
      <Link to="/history" className="btn-primary inline-flex mt-4">Back to History</Link>
    </div>
  )

  if (resume.status === 'processing' || polling) return (
    <div className="flex flex-col items-center justify-center py-24 gap-6">
      <div className="w-20 h-20 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">AI Analysis in Progress</h3>
        <p className="text-white/50 text-sm">Parsing your resume and calculating scores...</p>
      </div>
      <div className="flex gap-2">
        {['Extracting Data', 'Skill Matching', 'Score Calculation'].map((s, i) => (
          <span key={s} className="tag-blue text-xs animate-pulse" style={{ animationDelay: `${i * 0.3}s` }}>{s}</span>
        ))}
      </div>
    </div>
  )

  const { parsedData, scores, analysis, matchPercentage, matchingSkills, missingSkills, skillDistribution, targetRole } = resume

  const radarData = [
    { subject: 'ATS', value: scores?.ats || 0 },
    { subject: 'Skills', value: scores?.skills || 0 },
    { subject: 'Experience', value: scores?.experience || 0 },
    { subject: 'Formatting', value: scores?.formatting || 0 },
    { subject: 'Match', value: matchPercentage || 0 }
  ]

  const TABS = ['overview', 'skills', 'analysis', 'suggestions']

  return (
    <div className="space-y-6 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link to="/history" className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h2 className="text-xl font-bold text-white">{parsedData?.name || resume.fileName}</h2>
            <p className="text-white/40 text-xs">{new Date(resume.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select value={selectedRole} onChange={e => setSelectedRole(e.target.value)}
            className="input-field py-2 text-sm w-auto pr-8 bg-navy-800 cursor-pointer">
            {JOB_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
          </select>
          <button onClick={handleReanalyze} disabled={reanalyzing || selectedRole === resume.targetRole}
            className="btn-outline flex items-center gap-2 py-2 text-sm disabled:opacity-40 disabled:cursor-not-allowed">
            <RefreshCw size={14} className={reanalyzing ? 'animate-spin' : ''} />
            Re-analyze
          </button>
        </div>
      </div>

      {/* Score Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Overall', value: scores?.overall, color: 'auto' },
          { label: 'ATS Score', value: scores?.ats, color: '#38bdf8' },
          { label: 'Skills', value: scores?.skills, color: '#818cf8' },
          { label: 'Experience', value: scores?.experience, color: '#34d399' },
          { label: 'Formatting', value: scores?.formatting, color: '#f59e0b' }
        ].map(({ label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }} className="glass-card p-5 flex flex-col items-center">
            <ScoreRing score={value || 0} size={90} strokeWidth={7} label={label} color={color} />
          </motion.div>
        ))}
      </div>

      {/* Match Banner */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-card p-5 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-sky-400/20 to-blue-600/20 flex items-center justify-center">
            <Target size={22} className="text-sky-400" />
          </div>
          <div>
            <p className="text-xs text-white/40 mb-0.5">Job Role Match</p>
            <p className="text-lg font-bold text-white">{targetRole}</p>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className={`text-4xl font-black ${matchPercentage >= 80 ? 'text-emerald-400' : matchPercentage >= 60 ? 'text-sky-400' : 'text-amber-400'}`}>
              {matchPercentage}%
            </div>
            <p className="text-xs text-white/40">Match Rate</p>
          </div>
          <div className="w-32 h-3 bg-white/10 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${matchPercentage}%` }} transition={{ delay: 0.5, duration: 1 }}
              className={`h-full rounded-full ${matchPercentage >= 80 ? 'bg-emerald-400' : matchPercentage >= 60 ? 'bg-sky-400' : 'bg-amber-400'}`} />
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-0">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-all border-b-2 -mb-px
              ${activeTab === tab ? 'border-sky-400 text-sky-400' : 'border-transparent text-white/50 hover:text-white'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>

        {/* OVERVIEW TAB */}
        {activeTab === 'overview' && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Parsed Info */}
            <div className="glass-card p-6 space-y-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <User size={16} className="text-sky-400" /> Parsed Information
              </h3>
              <div className="space-y-3">
                {[
                  { icon: User, label: 'Name', value: parsedData?.name },
                  { icon: Mail, label: 'Email', value: parsedData?.email },
                  { icon: Phone, label: 'Phone', value: parsedData?.phone }
                ].map(({ icon: Icon, label, value }) => value && (
                  <div key={label} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                    <Icon size={14} className="text-white/30 flex-shrink-0" />
                    <span className="text-xs text-white/40 w-16 flex-shrink-0">{label}</span>
                    <span className="text-sm text-white truncate">{value}</span>
                  </div>
                ))}
              </div>

              {parsedData?.summary && (
                <div className="mt-4 p-3 bg-white/3 rounded-xl border border-white/5">
                  <p className="text-xs text-white/40 mb-1">Summary</p>
                  <p className="text-sm text-white/70 leading-relaxed">{parsedData.summary}</p>
                </div>
              )}
            </div>

            {/* Radar Chart */}
            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <BarChart3 size={16} className="text-sky-400" /> Score Breakdown
              </h3>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.08)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} />
                  <Radar name="Score" dataKey="value" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.15} strokeWidth={2} />
                  <Tooltip contentStyle={{ background: 'rgba(19,34,101,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Education */}
            {parsedData?.education?.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                  <GraduationCap size={16} className="text-sky-400" /> Education
                </h3>
                <div className="space-y-3">
                  {parsedData.education.map((edu, i) => (
                    <div key={i} className="flex gap-3 p-3 bg-white/3 rounded-xl">
                      <div className="w-8 h-8 rounded-lg bg-sky-400/20 flex items-center justify-center flex-shrink-0">
                        <GraduationCap size={14} className="text-sky-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{edu.degree}</p>
                        <p className="text-xs text-white/50">{edu.institution} {edu.year && `— ${edu.year}`}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Experience */}
            {parsedData?.experience?.length > 0 && (
              <div className="glass-card p-6">
                <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                  <Briefcase size={16} className="text-sky-400" /> Experience
                </h3>
                <div className="space-y-3">
                  {parsedData.experience.map((exp, i) => (
                    <div key={i} className="p-3 bg-white/3 rounded-xl border border-white/5">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{exp.title}</p>
                        {exp.duration && <span className="text-xs text-white/30 flex-shrink-0">{exp.duration}</span>}
                      </div>
                      {exp.company && <p className="text-xs text-sky-400 mt-0.5">{exp.company}</p>}
                      {exp.description && <p className="text-xs text-white/50 mt-2 leading-relaxed">{exp.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SKILLS TAB */}
        {activeTab === 'skills' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <CheckCircle size={16} className="text-emerald-400" /> Matching Skills
                <span className="tag-green ml-auto">{matchingSkills?.length || 0} found</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {matchingSkills?.map(skill => (
                  <span key={skill} className="tag-green">{skill}</span>
                ))}
                {!matchingSkills?.length && <p className="text-white/40 text-sm">No matching skills detected</p>}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <XCircle size={16} className="text-red-400" /> Missing Skills
                <span className="tag-red ml-auto">{missingSkills?.length || 0} missing</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {missingSkills?.map(skill => (
                  <span key={skill} className="tag-red">{skill}</span>
                ))}
                {!missingSkills?.length && <p className="text-emerald-400 text-sm flex items-center gap-2"><CheckCircle size={14} /> Excellent! All key skills present</p>}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <FileText size={16} className="text-sky-400" /> All Detected Skills
              </h3>
              <div className="flex flex-wrap gap-2">
                {parsedData?.skills?.map(skill => (
                  <span key={skill} className="tag-blue">{skill}</span>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white mb-4">Skill Distribution</h3>
              <div className="space-y-4">
                {[
                  { label: 'Technical Skills', value: skillDistribution?.technical, color: 'bg-sky-400' },
                  { label: 'Soft Skills', value: skillDistribution?.soft, color: 'bg-emerald-400' },
                  { label: 'Tools', value: skillDistribution?.tools, color: 'bg-amber-400' },
                  { label: 'Languages', value: skillDistribution?.languages, color: 'bg-purple-400' }
                ].map(({ label, value, color }) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-white/60">{label}</span>
                      <span className="text-white font-medium">{value || 0}%</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${value || 0}%` }} transition={{ delay: 0.3, duration: 0.8 }}
                        className={`h-full ${color} rounded-full`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ANALYSIS TAB */}
        {activeTab === 'analysis' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <TrendingUp size={16} className="text-emerald-400" /> Strengths
              </h3>
              <div className="space-y-2">
                {analysis?.strengths?.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 bg-emerald-400/5 border border-emerald-400/15 rounded-xl">
                    <CheckCircle size={14} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-white/80">{s}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <AlertCircle size={16} className="text-amber-400" /> Areas to Improve
              </h3>
              <div className="space-y-2">
                {analysis?.weaknesses?.map((w, i) => (
                  <div key={i} className="flex items-start gap-2 p-2.5 bg-amber-400/5 border border-amber-400/15 rounded-xl">
                    <AlertCircle size={14} className="text-amber-400 flex-shrink-0 mt-0.5" />
                    <span className="text-sm text-white/80">{w}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <Zap size={16} className="text-sky-400" /> ATS Keywords Found
              </h3>
              <div className="flex flex-wrap gap-2">
                {analysis?.atsKeywords?.map(kw => (
                  <span key={kw} className="tag-blue capitalize">{kw}</span>
                ))}
              </div>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-base font-semibold text-white flex items-center gap-2 mb-4">
                <Award size={16} className="text-sky-400" /> Certifications
              </h3>
              {parsedData?.certifications?.length > 0 ? (
                <div className="space-y-2">
                  {parsedData.certifications.map((cert, i) => (
                    <div key={i} className="flex items-center gap-2 p-2.5 bg-white/3 rounded-xl">
                      <Award size={14} className="text-amber-400 flex-shrink-0" />
                      <span className="text-sm text-white/80">{cert}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-white/40 text-sm">No certifications detected</p>
              )}
            </div>
          </div>
        )}

        {/* SUGGESTIONS TAB */}
        {activeTab === 'suggestions' && (
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
              <Lightbulb size={18} className="text-sky-400" /> AI-Powered Recommendations
            </h3>
            <div className="space-y-3">
              {analysis?.suggestions?.map((s, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-start gap-4 p-4 bg-white/3 border border-white/8 hover:border-sky-400/20 rounded-xl transition-all group">
                  <div className="w-7 h-7 rounded-lg bg-sky-400/20 flex items-center justify-center flex-shrink-0 text-sky-400 text-xs font-bold group-hover:bg-sky-400/30 transition-colors">
                    {i + 1}
                  </div>
                  <p className="text-sm text-white/75 leading-relaxed">{s}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
