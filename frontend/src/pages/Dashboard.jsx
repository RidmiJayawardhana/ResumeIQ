import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, TrendingUp, Target, Zap, Upload, ArrowRight, Clock, Award } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useAuth, api } from '../context/AuthContext'
import { StatSkeleton, CardSkeleton } from '../components/ui/Skeleton'

const COLORS = ['#38bdf8', '#3d5dae', '#22d3ee', '#818cf8', '#34d399']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card px-3 py-2 text-xs">
      <p className="text-white/60">{label}</p>
      <p className="text-sky-400 font-semibold">{payload[0]?.value}</p>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchAnalytics()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const { data } = await api.get('/analytics/dashboard')
      setAnalytics(data.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: (i) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }) }

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <StatSkeleton key={i} />)}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  )

  const stats = [
    { icon: FileText, label: 'Total Resumes', value: analytics?.totalResumes || 0, color: 'text-sky-400', sub: 'Analyzed' },
    { icon: Award, label: 'Avg Score', value: `${analytics?.avgScore || 0}`, color: 'text-emerald-400', sub: 'Overall' },
    { icon: Target, label: 'Avg Match', value: `${analytics?.avgMatch || 0}%`, color: 'text-blue-400', sub: 'Job roles' },
    { icon: Zap, label: 'ATS Score', value: `${analytics?.avgATS || 0}`, color: 'text-amber-400', sub: 'Average' }
  ]

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'},{' '}
            <span className="gradient-text">{user?.name?.split(' ')[0]}</span>
          </h2>
          <p className="text-white/40 text-sm mt-1">Here's your resume intelligence overview</p>
        </div>
        <Link to="/upload" className="btn-primary flex items-center gap-2 text-sm">
          <Upload size={16} /> New Analysis
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color, sub }, i) => (
          <motion.div key={label} custom={i} variants={fadeUp} initial="hidden" animate="visible"
            className="stat-card hover-glow-border">
            <div className="flex items-center justify-between">
              <span className="text-xs text-white/40 font-medium">{label}</span>
              <div className={`w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center ${color}`}>
                <Icon size={15} />
              </div>
            </div>
            <div className="text-3xl font-bold text-white">{value}</div>
            <div className="text-xs text-white/30">{sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Top Skills */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-white">Top Skills Found</h3>
            <span className="tag-blue">Frequency</span>
          </div>
          {analytics?.topSkills?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics.topSkills} layout="vertical" margin={{ left: 0, right: 10 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="skill" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} width={90} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#38bdf8" radius={[0, 4, 4, 0]}
                  background={{ fill: 'rgba(255,255,255,0.03)', radius: 4 }} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-white/30">
              <FileText size={32} className="mb-3 opacity-50" />
              <p className="text-sm">No data yet — upload a resume</p>
            </div>
          )}
        </motion.div>

        {/* Role Distribution */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold text-white">Job Role Analysis</h3>
            <span className="tag-blue">Distribution</span>
          </div>
          {analytics?.roleDistribution?.length > 0 ? (
            <div className="flex items-center gap-6">
              <PieChart width={140} height={140}>
                <Pie data={analytics.roleDistribution} dataKey="count" cx={65} cy={65} innerRadius={40} outerRadius={65} paddingAngle={3}>
                  {analytics.roleDistribution.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-2">
                {analytics.roleDistribution.map(({ role, count, percentage }, i) => (
                  <div key={role} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-xs text-white/60 flex-1 truncate">{role}</span>
                    <span className="text-xs font-medium text-white">{percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-48 flex flex-col items-center justify-center text-white/30">
              <Target size={32} className="mb-3 opacity-50" />
              <p className="text-sm">No data yet</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-base font-semibold text-white">Recent Analysis</h3>
          <Link to="/history" className="text-sky-400 text-sm hover:text-sky-300 flex items-center gap-1">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        {analytics?.recentActivity?.length > 0 ? (
          <div className="space-y-3">
            {analytics.recentActivity.map((item) => (
              <Link key={item.id} to={`/resume/${item.id}`}
                className="flex items-center gap-4 p-3 rounded-xl bg-white/3 hover:bg-white/6 border border-white/5 hover:border-sky-400/20 transition-all group">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400/20 to-blue-600/20 flex items-center justify-center flex-shrink-0">
                  <FileText size={16} className="text-sky-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{item.name}</p>
                  <p className="text-xs text-white/40">{item.role}</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className={`text-sm font-bold ${item.score >= 80 ? 'text-emerald-400' : item.score >= 60 ? 'text-sky-400' : 'text-amber-400'}`}>
                      {item.score}
                    </div>
                    <div className="text-xs text-white/30">score</div>
                  </div>
                  <ArrowRight size={14} className="text-white/20 group-hover:text-sky-400 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Upload size={40} className="mx-auto mb-4 text-white/20" />
            <p className="text-white/40 text-sm">No resumes analyzed yet</p>
            <Link to="/upload" className="btn-primary inline-flex items-center gap-2 text-sm mt-4">
              <Upload size={14} /> Analyze First Resume
            </Link>
          </div>
        )}
      </motion.div>
    </div>
  )
}
