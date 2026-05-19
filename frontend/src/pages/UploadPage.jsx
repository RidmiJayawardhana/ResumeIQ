import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, FileText, X, CheckCircle, Loader2, Target, ChevronDown } from 'lucide-react'
import { api } from '../context/AuthContext'
import toast from 'react-hot-toast'

const JOB_ROLES = ['Software Engineer', 'Business Analyst', 'Data Analyst', 'UI/UX Designer', 'Project Manager']

export default function UploadPage() {
  const [file, setFile] = useState(null)
  const [targetRole, setTargetRole] = useState('Software Engineer')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const navigate = useNavigate()

  const onDrop = useCallback((accepted, rejected) => {
    if (rejected.length > 0) {
      toast.error('Only PDF files are allowed')
      return
    }
    if (accepted[0]) setFile(accepted[0])
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024
  })

  const handleUpload = async () => {
    if (!file) return toast.error('Please select a PDF file')
    setUploading(true)
    setProgress(0)

    // Simulate progress
    const progressInterval = setInterval(() => {
      setProgress(p => Math.min(p + Math.random() * 15, 85))
    }, 300)

    try {
      const formData = new FormData()
      formData.append('resume', file)
      formData.append('targetRole', targetRole)

      const { data } = await api.post('/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      clearInterval(progressInterval)
      setProgress(100)

      toast.success('Resume uploaded! Analysis in progress...')
      setTimeout(() => {
        navigate(`/resume/${data.data.resumeId}`)
      }, 1000)
    } catch (err) {
      clearInterval(progressInterval)
      setProgress(0)
      toast.error(err?.response?.data?.message || 'Upload failed. Please try again.')
      setUploading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h2 className="text-2xl font-bold text-white mb-2">Upload Your Resume</h2>
        <p className="text-white/50 text-sm">Upload a PDF and our AI will analyze it against your target job role</p>
      </motion.div>

      {/* Job Role Selection */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg bg-sky-400/20 flex items-center justify-center">
            <Target size={16} className="text-sky-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Target Job Role</h3>
            <p className="text-xs text-white/40">Select the role to match your resume against</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {JOB_ROLES.map(role => (
            <button key={role} onClick={() => setTargetRole(role)}
              className={`px-4 py-3 rounded-xl text-sm font-medium text-left transition-all duration-200
                ${targetRole === role
                  ? 'bg-gradient-to-r from-sky-500/20 to-blue-600/20 border border-sky-400/40 text-sky-400'
                  : 'bg-white/5 border border-white/10 text-white/60 hover:bg-white/10 hover:text-white'
                }`}>
              {role}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Upload Area */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <div
          {...getRootProps()}
          className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-300
            ${isDragActive
              ? 'border-sky-400 bg-sky-400/10 scale-[1.01]'
              : file
                ? 'border-emerald-400/40 bg-emerald-400/5'
                : 'border-white/15 bg-white/3 hover:border-sky-400/40 hover:bg-sky-400/5'
            }`}
        >
          <input {...getInputProps()} />

          <AnimatePresence mode="wait">
            {file ? (
              <motion.div key="file" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-emerald-400/20 flex items-center justify-center">
                  <FileText size={28} className="text-emerald-400" />
                </div>
                <p className="text-white font-semibold mb-1">{file.name}</p>
                <p className="text-white/40 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB — PDF</p>
                <button
                  onClick={(e) => { e.stopPropagation(); setFile(null) }}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs text-red-400/70 hover:text-red-400 transition-colors"
                >
                  <X size={12} /> Remove file
                </button>
              </motion.div>
            ) : (
              <motion.div key="empty" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <div className={`w-20 h-20 mx-auto mb-6 rounded-2xl flex items-center justify-center transition-all
                  ${isDragActive ? 'bg-sky-400/30 scale-110' : 'bg-white/5'}`}>
                  <Upload size={32} className={isDragActive ? 'text-sky-400' : 'text-white/30'} />
                </div>
                <p className="text-white font-semibold mb-2 text-lg">
                  {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume'}
                </p>
                <p className="text-white/40 text-sm mb-4">or click to browse files</p>
                <span className="tag-blue">PDF only — max 10MB</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Upload Progress */}
      <AnimatePresence>
        {uploading && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {progress < 100
                  ? <Loader2 size={16} className="text-sky-400 animate-spin" />
                  : <CheckCircle size={16} className="text-emerald-400" />
                }
                <span className="text-sm font-medium text-white">
                  {progress < 100 ? 'Analyzing resume with AI...' : 'Analysis complete!'}
                </span>
              </div>
              <span className="text-sm font-bold gradient-text">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <motion.div className="h-full bg-gradient-to-r from-sky-400 to-blue-600 rounded-full"
                initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
            </div>
            <div className="mt-3 flex gap-2 flex-wrap">
              {['Parsing PDF', 'Extracting Skills', 'AI Analysis', 'Calculating Scores'].map((step, i) => (
                <span key={step} className={`text-xs px-2 py-1 rounded-full transition-all duration-500
                  ${progress > i * 25 ? 'bg-sky-400/20 text-sky-400' : 'bg-white/5 text-white/30'}`}>
                  {step}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Submit */}
      {!uploading && (
        <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          onClick={handleUpload} disabled={!file}
          className="btn-primary w-full flex items-center justify-center gap-3 py-4 text-base">
          <Upload size={18} />
          Analyze Resume with AI
        </motion.button>
      )}

      {/* Tips */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        className="glass-card p-5">
        <h4 className="text-sm font-semibold text-white mb-3">Tips for best results</h4>
        <ul className="space-y-2">
          {[
            'Use a clean, well-formatted PDF resume',
            'Ensure text is selectable (not scanned image)',
            'Include a clear Skills section',
            'List your work experience with job titles'
          ].map(tip => (
            <li key={tip} className="flex items-start gap-2 text-sm text-white/50">
              <CheckCircle size={14} className="text-sky-400 flex-shrink-0 mt-0.5" />
              {tip}
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  )
}
