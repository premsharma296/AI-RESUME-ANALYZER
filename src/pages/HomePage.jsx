import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileSearch, Zap, BookOpen, BarChart2,
  ChevronRight, Shield, Target, TrendingUp
} from 'lucide-react'
import { useSettings, useAnalysisHistory } from '../hooks/useLocalStorage'

const FEATURES = [
  {
    icon: Zap,
    title: 'AI-Powered Analysis',
    desc: 'Claude analyzes your resume across 5 dimensions with deep contextual understanding.',
    color: 'var(--gold)',
  },
  {
    icon: Target,
    title: 'ATS Optimization',
    desc: 'Identify and fix issues that cause automated systems to reject your application.',
    color: 'var(--sage)',
  },
  {
    icon: BookOpen,
    title: 'Notion Integration',
    desc: 'Save analyses directly to your Notion workspace with rich, structured data.',
    color: '#8b6fc8',
  },
  {
    icon: TrendingUp,
    title: 'Job Match Score',
    desc: 'Paste a job description to get a tailored compatibility score and gap analysis.',
    color: 'var(--gold)',
  },
]

export default function HomePage() {
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { history } = useAnalysisHistory()

  const hasKey = !!settings.anthropicKey
  const hasNotion = !!(settings.notionToken && settings.notionDatabaseId)

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-10">
      {/* Hero */}
      <div className="animate-in" style={{ animationDelay: '0ms' }}>
        <div className="label mb-3">AI Resume Intelligence</div>
        <h1
          className="font-display text-4xl lg:text-5xl font-bold mb-4 leading-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          Understand your resume{' '}
          <span className="text-gradient">like never before</span>
        </h1>
        <p
          className="text-lg max-w-xl leading-relaxed"
          style={{ color: 'var(--text-secondary)', fontWeight: 300 }}
        >
          Upload your resume and get a comprehensive AI analysis — scores, insights,
          actionable improvements, and optional Notion sync in seconds.
        </p>
      </div>

      {/* Status bar */}
      <div
        className="card p-4 flex flex-wrap gap-4 animate-in"
        style={{ animationDelay: '100ms' }}
      >
        <StatusItem
          label="API Key"
          value={hasKey ? 'Configured' : 'Not set'}
          ok={hasKey}
          action={() => navigate('/analyze')}
          actionLabel="Set key"
          showAction={!hasKey}
        />
        <div
          className="w-px self-stretch"
          style={{ background: 'var(--border)' }}
        />
        <StatusItem
          label="Notion"
          value={hasNotion ? settings.notionDatabaseName || 'Connected' : 'Not connected'}
          ok={hasNotion}
          action={() => navigate('/notion-setup')}
          actionLabel="Setup"
          showAction={!hasNotion}
        />
        <div
          className="w-px self-stretch hidden sm:block"
          style={{ background: 'var(--border)' }}
        />
        <StatusItem
          label="Analyses"
          value={`${history.length} total`}
          ok={history.length > 0}
          action={() => navigate('/history')}
          actionLabel="View"
          showAction={history.length > 0}
        />
      </div>

      {/* CTA */}
      <div className="flex gap-3 animate-in" style={{ animationDelay: '150ms' }}>
        <button
          className="btn-primary flex items-center gap-2"
          onClick={() => navigate('/analyze')}
        >
          <FileSearch size={17} />
          Analyze Resume
        </button>
        {!hasNotion && (
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={() => navigate('/notion-setup')}
          >
            <BookOpen size={17} />
            Setup Notion
          </button>
        )}
      </div>

      {/* Recent analyses */}
      {history.length > 0 && (
        <div className="animate-in" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title text-lg">Recent Analyses</h2>
            <button
              onClick={() => navigate('/history')}
              className="text-sm flex items-center gap-1 transition-colors"
              style={{ color: 'var(--gold)' }}
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {history.slice(0, 3).map(item => (
              <RecentCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      )}

      {/* Features */}
      <div className="animate-in" style={{ animationDelay: '250ms' }}>
        <h2 className="section-title text-lg mb-6">What You Get</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FEATURES.map((f, i) => (
            <FeatureCard key={i} {...f} />
          ))}
        </div>
      </div>
    </div>
  )
}

function StatusItem({ label, value, ok, action, actionLabel, showAction }) {
  return (
    <div className="flex items-center gap-3 flex-1 min-w-0">
      <div
        className="w-2 h-2 rounded-full shrink-0"
        style={{ background: ok ? 'var(--sage)' : 'var(--crimson)' }}
      />
      <div className="min-w-0">
        <div className="label">{label}</div>
        <div
          className="text-sm truncate"
          style={{ color: ok ? 'var(--text-primary)' : 'var(--text-muted)' }}
        >
          {value}
        </div>
      </div>
      {showAction && (
        <button
          onClick={action}
          className="ml-auto text-xs flex items-center gap-0.5 shrink-0"
          style={{ color: 'var(--gold)' }}
        >
          {actionLabel} <ChevronRight size={12} />
        </button>
      )}
    </div>
  )
}

function RecentCard({ item }) {
  const score = item.analysis?.overallScore || 0
  const color =
    score >= 80 ? 'var(--sage)' :
    score >= 60 ? 'var(--gold)' : 'var(--crimson)'

  return (
    <div
      className="card card-hover p-4 cursor-pointer"
      style={{ borderColor: 'var(--border)' }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="min-w-0 flex-1">
          <div
            className="font-medium text-sm truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {item.analysis?.candidateName || 'Unknown'}
          </div>
          <div className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
            {item.analysis?.currentRole || 'No role detected'}
          </div>
        </div>
        <div
          className="font-display font-bold text-xl ml-3 shrink-0"
          style={{ color }}
        >
          {score}
        </div>
      </div>
      <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
        {new Date(item.analyzedAt).toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
        })}
      </div>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, desc, color }) {
  return (
    <div className="card card-hover p-5">
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
        style={{ background: `${color}15`, border: `1px solid ${color}25` }}
      >
        <Icon size={18} style={{ color }} />
      </div>
      <div className="font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>{title}</div>
      <div className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{desc}</div>
    </div>
  )
}
