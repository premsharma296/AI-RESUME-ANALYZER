import React, { useEffect, useState } from 'react'
import { Cpu } from 'lucide-react'

const STEPS = [
  { label: 'Extracting resume content…', duration: 1200 },
  { label: 'Identifying skills & experience…', duration: 1800 },
  { label: 'Scoring ATS compatibility…', duration: 1500 },
  { label: 'Analyzing keyword density…', duration: 1400 },
  { label: 'Generating improvement insights…', duration: 2000 },
  { label: 'Finalizing report…', duration: 800 },
]

export default function AnalysisLoader() {
  const [step, setStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let elapsed = 0
    const total = STEPS.reduce((s, st) => s + st.duration, 0)
    let currentStep = 0
    let stepElapsed = 0

    const interval = setInterval(() => {
      elapsed += 80
      stepElapsed += 80

      setProgress(Math.min((elapsed / total) * 100, 95))

      if (stepElapsed >= STEPS[currentStep]?.duration && currentStep < STEPS.length - 1) {
        currentStep++
        stepElapsed = 0
        setStep(currentStep)
      }
    }, 80)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      {/* Animated icon */}
      <div className="relative mb-8">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, rgba(232,168,32,0.15), rgba(232,168,32,0.05))',
            border: '1px solid rgba(232,168,32,0.2)',
            boxShadow: '0 0 40px rgba(232,168,32,0.1)',
          }}
        >
          <Cpu
            size={32}
            style={{ color: 'var(--gold)', animation: 'pulseSoft 1.5s ease-in-out infinite' }}
          />
        </div>
        {/* Orbiting dots */}
        <div
          className="absolute inset-0"
          style={{ animation: 'spin 3s linear infinite' }}
        >
          <div
            className="absolute w-3 h-3 rounded-full"
            style={{
              background: 'var(--gold)',
              top: '-6px',
              left: '50%',
              transform: 'translateX(-50%)',
              opacity: 0.6,
            }}
          />
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>

      <h2
        className="font-display text-2xl font-semibold mb-2"
        style={{ color: 'var(--text-primary)' }}
      >
        Analyzing Your Resume
      </h2>
      <p className="text-sm mb-8" style={{ color: 'var(--text-muted)' }}>
        Claude AI is reviewing your document in detail
      </p>

      {/* Progress bar */}
      <div className="w-full max-w-sm mb-6">
        <div className="progress-bar" style={{ height: 6 }}>
          <div
            className="progress-fill"
            style={{ width: `${progress}%`, transition: 'width 0.08s linear' }}
          />
        </div>
        <div className="flex justify-between mt-2">
          <span className="label">{Math.round(progress)}% complete</span>
          <div className="dot-loader">
            <span /><span /><span />
          </div>
        </div>
      </div>

      {/* Current step */}
      <div
        className="px-4 py-2.5 rounded-lg border"
        style={{
          borderColor: 'var(--border)',
          background: 'var(--bg-card)',
          color: 'var(--text-secondary)',
          fontSize: 13,
        }}
      >
        {STEPS[step]?.label}
      </div>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mt-6">
        {STEPS.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-500"
            style={{
              width: i === step ? 20 : 6,
              height: 6,
              background: i <= step ? 'var(--gold)' : 'var(--border)',
            }}
          />
        ))}
      </div>
    </div>
  )
}
