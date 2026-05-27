import React, { useEffect, useState } from 'react'

export default function ScoreBar({ label, score = 0, delay = 0 }) {
  const [animated, setAnimated] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), delay)
    return () => clearTimeout(t)
  }, [delay])

  const color =
    score >= 80 ? 'var(--sage)' :
    score >= 60 ? 'var(--gold)' :
    score >= 40 ? '#e08030' : 'var(--crimson)'

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span
          className="font-mono text-sm font-medium"
          style={{ color }}
        >
          {score}
        </span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: animated ? `${score}%` : '0%',
            background: `linear-gradient(90deg, ${color} 0%, ${color}cc 100%)`,
            transitionDelay: `${delay}ms`,
          }}
        />
      </div>
    </div>
  )
}
