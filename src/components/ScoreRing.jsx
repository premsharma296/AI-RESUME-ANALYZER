import React, { useEffect, useState } from 'react'

export default function ScoreRing({ score = 0, size = 120, strokeWidth = 8, label = 'Overall' }) {
  const [animatedScore, setAnimatedScore] = useState(0)
  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const offset = circumference - (animatedScore / 100) * circumference

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(score)
    }, 100)
    return () => clearTimeout(timer)
  }, [score])

  const color =
    score >= 80 ? '#6b8f6b' :
    score >= 60 ? '#e8a820' :
    score >= 40 ? '#e08030' : '#c84040'

  const bgColor = 'rgba(255,255,255,0.05)'

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="score-ring"
          style={{ transform: 'rotate(-90deg)' }}
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={bgColor}
            strokeWidth={strokeWidth}
          />
          {/* Score arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
        </svg>
        {/* Score text */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <span
            className="font-display font-bold"
            style={{ fontSize: size * 0.22, color: 'var(--text-primary)', lineHeight: 1 }}
          >
            {score}
          </span>
          <span
            className="font-mono text-center"
            style={{ fontSize: size * 0.09, color: 'var(--text-muted)', marginTop: 2 }}
          >
            /100
          </span>
        </div>
      </div>
      <span className="label">{label}</span>
    </div>
  )
}
