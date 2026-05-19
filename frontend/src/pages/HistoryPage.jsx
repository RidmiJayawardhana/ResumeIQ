import React, { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Search, Filter, FileText, Trash2, ArrowRight, Target,
  ChevronDown, Clock, TrendingUp, SortAsc, SortDesc, AlertCircle
} from 'lucide-react'
import { api } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { CardSkeleton } from '../components/ui/Skeleton'

const JOB_ROLES = ['', 'Software Engineer', 'Business Analyst', 'Data Analyst', 'UI/UX Designer', 'Project Manager']
const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Newest First' },
  { value: 'createdAt', label: 'Oldest First' },
  { value: '-scores.overall', label: 'Highest Score' },
  { value: 'scores.overall', label: 'Lowest Score' }
]

const ScoreBadge = ({ score }) => {
  const color = score >= 80 ? 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20'
    : score >= 60 ? 'text-sky-400 bg-sky-400/10 border-sky-400/20'
    : score >= 40 ? 'text-amber-400 bg-amber-400/10 border-amber-400/20'
    : 'text-red-400 bg-red-400/10 border-red-400/20'
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-sm font-bold border ${color}`}>
      {score}
    </span>
  )
}

export default function HistoryPage() {
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [sort, setSort] = useState('-createdAt')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    fetchResumes()
  }, [search, role, sort, page])

  const fetchResumes = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, limit: 10, sort, search, role })
      const { data } = await api.get(`/resumes?${params}`)
      setResumes(data.data.resumes)
      setTotalPages(data.data.pagination.pages)
      setTotal(data.data.pagination.total)
    } catch (err) {
      toast.error('Failed to load resumes')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id, e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('Delete this resume analysis?')) return
    setDeleting(id)
    try {
      await api.delete(`/resumes/${id}`)
      setResumes(rs => rs.filter(r => r._id !== id))
      setTotal(t => t - 1)
      toast.success('Resume deleted')
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Resume History</h2>
          <p className="text-white/40 text-sm">{total} analyses found</p>
        </div>
        <Link to="/upload" className="btn-primary text-sm flex items-center gap-2">
          New Analysis
        </Link>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 flex flex-wrap gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className="input-field pl-9 py-2 text-sm"
          />
        </div>

        {/* Role filter */}
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1) }}
          className="input-field py-2 text-sm w-auto bg-navy-800 cursor-pointer">
          <option value="">All Roles</option>
          {JOB_ROLES.filter(Boolean).map(r => <option key={r} value={r}>{r}</option>)}
        </select>

        {/* Sort */}
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="input-field py-2 text-sm w-auto bg-navy-800 cursor-pointer">
          {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {/* Resume List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : resumes.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <FileText size={48} className="mx-auto mb-4 text-white/20" />
          <p className="text-white/50 text-lg font-medium mb-2">No resumes found</p>
          <p className="text-white/30 text-sm mb-6">
            {search || role ? 'Try adjusting your filters' : 'Upload your first resume to get started'}
          </p>
          {!search && !role && (
            <Link to="/upload" className="btn-primary inline-flex items-center gap-2">
              Upload Resume
            </Link>
          )}
        </div>
      ) : (
        <AnimatePresence>
          <div className="space-y-3">
            {resumes.map((resume, i) => (
              <motion.div key={resume._id}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                exit={{ opacity: 0, y: -10 }}>
                <Link to={`/resume/${resume._id}`}
                  className="glass-card p-5 flex items-center gap-4 hover:border-sky-400/20 transition-all group block">
                  {/* Icon */}
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-sky-400/20 to-blue-600/20 flex items-center justify-center flex-shrink-0">
                    <FileText size={18} className="text-sky-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-white truncate">{resume.parsedData?.name || resume.fileName}</p>
                      {resume.status === 'processing' && (
                        <span className="tag-yellow text-xs">Processing...</span>
                      )}
                      {resume.status === 'failed' && (
                        <span className="tag-red text-xs">Failed</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-white/40">
                        <Target size={10} /> {resume.targetRole}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-white/40">
                        <Clock size={10} /> {new Date(resume.createdAt).toLocaleDateString()}
                      </span>
                      {resume.matchPercentage > 0 && (
                        <span className="flex items-center gap-1 text-xs text-white/40">
                          <TrendingUp size={10} /> {resume.matchPercentage}% match
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Scores */}
                  {resume.status === 'completed' && (
                    <div className="flex items-center gap-4 flex-shrink-0">
                      <div className="hidden sm:flex gap-3">
                        {[
                          { label: 'ATS', value: resume.scores?.ats },
                          { label: 'Skills', value: resume.scores?.skills }
                        ].map(({ label, value }) => (
                          <div key={label} className="text-center">
                            <div className="text-xs text-white/30 mb-0.5">{label}</div>
                            <div className={`text-sm font-bold ${value >= 80 ? 'text-emerald-400' : value >= 60 ? 'text-sky-400' : 'text-amber-400'}`}>
                              {value || 0}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-white/30 mb-0.5">Score</div>
                        <ScoreBadge score={resume.scores?.overall || 0} />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={(e) => handleDelete(resume._id, e)}
                      disabled={deleting === resume._id}
                      className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-400/10 transition-all opacity-0 group-hover:opacity-100">
                      {deleting === resume._id
                        ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" />
                        : <Trash2 size={13} />
                      }
                    </button>
                    <ArrowRight size={16} className="text-white/20 group-hover:text-sky-400 transition-colors" />
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
            Previous
          </button>
          <span className="text-sm text-white/50 px-4">
            Page {page} of {totalPages}
          </span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="btn-secondary text-sm py-2 px-4 disabled:opacity-40">
            Next
          </button>
        </div>
      )}
    </div>
  )
}
