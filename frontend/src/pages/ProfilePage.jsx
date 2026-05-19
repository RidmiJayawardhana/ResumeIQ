import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Shield, Save, Loader2, Calendar, Award } from 'lucide-react'
import { useAuth, api } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name cannot be empty')
    setSaving(true)
    try {
      await api.put('/users/profile', { name })
      toast.success('Profile updated successfully')
    } catch {
      toast.error('Update failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-1">Profile Settings</h2>
        <p className="text-white/40 text-sm">Manage your account information</p>
      </div>

      {/* Avatar Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6 flex items-center gap-5">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-3xl font-bold text-white shadow-[0_0_24px_rgba(56,189,248,0.3)] flex-shrink-0">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-xl font-semibold text-white">{user?.name}</p>
          <p className="text-white/50 text-sm">{user?.email}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`tag ${user?.role === 'admin' ? 'bg-amber-400/15 text-amber-400 border border-amber-400/20' : 'tag-blue'}`}>
              <Shield size={10} />
              {user?.role === 'admin' ? 'Admin' : 'User'}
            </span>
            {user?.lastLogin && (
              <span className="flex items-center gap-1 text-xs text-white/30">
                <Calendar size={10} />
                Last login: {new Date(user.lastLogin).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </motion.div>

      {/* Edit Form */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="glass-card p-6 space-y-5">
        <h3 className="text-base font-semibold text-white">Account Information</h3>

        <div>
          <label className="block text-sm text-white/60 mb-2">Full Name</label>
          <div className="relative">
            <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input type="text" value={name} onChange={e => setName(e.target.value)}
              className="input-field pl-10" placeholder="Your full name" />
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">Email Address</label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
            <input type="email" value={user?.email || ''} disabled
              className="input-field pl-10 opacity-50 cursor-not-allowed" />
          </div>
          <p className="text-xs text-white/30 mt-1">Email cannot be changed</p>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="btn-primary flex items-center gap-2 text-sm">
          {saving
            ? <><Loader2 size={15} className="animate-spin" /> Saving...</>
            : <><Save size={15} /> Save Changes</>
          }
        </button>
      </motion.div>

      {/* Account Info */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="glass-card p-6">
        <h3 className="text-base font-semibold text-white mb-4">Account Details</h3>
        <div className="space-y-3">
          {[
            { label: 'Account ID', value: user?._id },
            { label: 'Role', value: user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) },
            { label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' }
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
              <span className="text-sm text-white/40">{label}</span>
              <span className="text-sm text-white font-medium truncate max-w-xs text-right">{value}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
