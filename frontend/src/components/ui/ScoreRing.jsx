import React, { useEffect, useState } from 'react'

export default function ScoreRing({ score = 0, size = 120, strokeWidth = 8, label, color = '#38bdf8' }) {
  const [animated, setAnimated] = useState(0)
  const r = (size / 2) - strokeWidth
  const circ = 2 * Math.PI * r
  const offset = circ - (animated / 100) * circ

  useEffect(() => {
    const timer = setTimeout(() => {
      let current = 0
      const step = score / 40
      const interval = setInterval(() => {
        current = Math.min(current + step, score)
        setAnimated(Math.round(current))
        if (current >= score) clearInterval(interval)
      }, 25)
      return () => clearInterval(interval)
    }, 300)
    return () => clearTimeout(timer)
  }, [score])

  const getColor = (s) => {
    if (s >= 80) return '#34d399'
    if (s >= 60) return '#38bdf8'
    if (s >= 40) return '#f59e0b'
    return '#f87171'
  }

  const ringColor = color === 'auto' ? getColor(score) : color

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {/* Background ring */}
          <circle cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} />
          {/* Progress ring */}
          <circle cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={ringColor} strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.05s ease', filter: `drop-shadow(0 0 6px ${ringColor}60)` }}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-white leading-none">{animated}</span>
          <span className="text-xs text-white/40">/100</span>
        </div>
      </div>
      {label && <span className="text-xs font-medium text-white/60 text-center">{label}</span>}
    </div>
  )
}
