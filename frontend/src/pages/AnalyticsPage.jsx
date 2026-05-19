import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
  AreaChart, Area
} from 'recharts'
import { BarChart3, Target, Zap, TrendingUp, Award, FileText } from 'lucide-react'
import { api } from '../context/AuthContext'
import { StatSkeleton, CardSkeleton } from '../components/ui/Skeleton'

const COLORS = ['#38bdf8', '#3d5dae', '#22d3ee', '#818cf8', '#34d399', '#f59e0b']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs border-sky-400/20">
      <p className="text-white/60 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-semibold">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  )
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then(r => setAnalytics(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <StatSkeleton key={i} />)}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
      </div>
    </div>
  )

  if (!analytics || analytics.totalResumes === 0) return (
    <div className="text-center py-24">
      <BarChart3 size={56} className="mx-auto mb-4 text-white/20" />
      <h3 className="text-xl font-semibold text-white mb-2">No Analytics Yet</h3>
      <p className="text-white/40 text-sm">Upload and analyze resumes to see detailed insights here</p>
    </div>
  )

  const statCards = [
    { icon: FileText, label: 'Total Analyzed', value: analytics.totalResumes, color: 'text-sky-400' },
    { icon: Award, label: 'Average Score', value: analytics.avgScore, color: 'text-emerald-400' },
    { icon: Target, label: 'Avg Job Match', value: `${analytics.avgMatch}%`, color: 'text-blue-400' },
    { icon: Zap, label: 'ATS Average', value: analytics.avgATS, color: 'text-amber-400' }
  ]

  // Score trend mock from recentActivity
  const scoreTrend = (analytics.recentActivity || [])
    .reverse()
    .map((r, i) => ({ label: `#${i + 1}`, score: r.score }))

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Analytics Dashboard</h2>
        <p className="text-white/40 text-sm">In-depth insights from your resume analyses</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }} className="stat-card">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/40">{label}</span>
              <Icon size={15} className={color} />
            </div>
            <div className="text-3xl font-bold text-white">{value}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Skills Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
            <BarChart3 size={16} className="text-sky-400" /> Top Skills Frequency
          </h3>
          {analytics.topSkills?.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={analytics.topSkills} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="skill" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} width={100} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#38bdf8" radius={[0, 4, 4, 0]}
                  background={{ fill: 'rgba(255,255,255,0.02)', radius: 4 }}>
                  {analytics.topSkills.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-white/30 text-sm text-center py-16">No data</p>}
        </motion.div>

        {/* Role Distribution Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
            <Target size={16} className="text-sky-400" /> Job Role Distribution
          </h3>
          {analytics.roleDistribution?.length > 0 ? (
            <div className="flex items-center gap-4">
              <PieChart width={160} height={160}>
                <Pie data={analytics.roleDistribution} dataKey="count" cx={75} cy={75}
                  innerRadius={45} outerRadius={70} paddingAngle={4} startAngle={90} endAngle={-270}>
                  {analytics.roleDistribution.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'rgba(19,34,101,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, fontSize: 11 }} />
              </PieChart>
              <div className="flex-1 space-y-2.5">
                {analytics.roleDistribution.map(({ role, count, percentage }, i) => (
                  <div key={role} className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-white/60 flex-1 truncate">{role.split(' ')[0]}</span>
                    <span className="text-xs font-bold text-white">{percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <p className="text-white/30 text-sm text-center py-16">No data</p>}
        </motion.div>

        {/* Score Distribution Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
            <Award size={16} className="text-sky-400" /> Score Distribution
          </h3>
          {analytics.scoreDistribution?.some(s => s.count > 0) ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics.scoreDistribution}>
                <XAxis dataKey="range" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <YAxis tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Resumes" radius={[4, 4, 0, 0]}>
                  {analytics.scoreDistribution.map((entry, i) => {
                    const range = entry.range
                    const color = range === '91-100' ? '#34d399' : range === '76-90' ? '#38bdf8'
                      : range === '61-75' ? '#818cf8' : range === '41-60' ? '#f59e0b' : '#f87171'
                    return <Cell key={i} fill={color} />
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-white/30 text-sm text-center py-16">No data</p>}
        </motion.div>

        {/* Score Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
            <TrendingUp size={16} className="text-sky-400" /> Score Trend
          </h3>
          {scoreTrend.length > 1 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={scoreTrend}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 11 }} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="score" stroke="#38bdf8" strokeWidth={2} fill="url(#scoreGrad)" name="Score" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-44 flex items-center justify-center text-white/30 text-sm">
              Need more analyses to show trends
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
