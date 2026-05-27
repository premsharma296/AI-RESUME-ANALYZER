import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Trash2, FileSearch, ChevronRight, AlertTriangle
} from 'lucide-react'
import { useAnalysisHistory } from '../hooks/useLocalStorage'

export default function HistoryPage() {
  const navigate = useNavigate()
  const { history, removeFromHistory, clearHistory } = useAnalysisHistory()
  const [confirmClear, setConfirmClear] = useState(false)

  const handleView = (item) => {
    navigate('/results', { state: { analysis: item.analysis, fileName: item.fileName } })
  }

  const scoreColor = (s) =>
    s >= 80 ? 'var(--sage)' :
    s >= 60 ? 'var(--gold)' :
    s >= 40 ? '#e08030' : 'var(--crimson)'

  return (
    <div className="p-6 lg:p-10 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8 animate-in">
        <div>
          <div className="label mb-2">Analysis History</div>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Past Analyses
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {history.length} {history.length === 1 ? 'analysis' : 'analyses'} saved locally
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex gap-2">
            {!confirmClear ? (
              <button
                className="btn-secondary flex items-center gap-2 text-sm py-2 px-3"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={14} />
                Clear All
              </button>
            ) : (
              <>
                <button
                  className="text-sm py-2 px-3 rounded-lg transition-all"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={() => setConfirmClear(false)}
                >
                  Cancel
                </button>
                <button
                  className="flex items-center gap-2 text-sm py-2 px-3 rounded-lg font-medium"
                  style={{
                    background: 'rgba(200,64,64,0.12)',
                    color: 'var(--crimson)',
                    border: '1px solid rgba(200,64,64,0.2)',
                  }}
                  onClick={() => {
                    clearHistory()
                    setConfirmClear(false)
                  }}
                >
                  <AlertTriangle size={14} /> Confirm Clear
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div
          className="card p-16 text-center animate-in"
          style={{ animationDelay: '100ms' }}
        >
          <FileSearch
            size={40}
            className="mx-auto mb-4"
            style={{ color: 'var(--text-muted)' }}
          />
          <h2
            className="font-display text-xl font-semibold mb-2"
            style={{ color: 'var(--text-primary)' }}
          >
            No analyses yet
          </h2>
          <p className="text-sm mb-6" style={{ color: 'var(--text-muted)' }}>
            Analyze your first resume to see it appear here
          </p>
          <button
            className="btn-primary mx-auto flex items-center gap-2"
            onClick={() => navigate('/analyze')}
          >
            <FileSearch size={17} /> Analyze Resume
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item, i) => (
            <div
              key={item.id}
              className="card card-hover p-5 cursor-pointer flex items-center gap-4 animate-in"
              style={{ animationDelay: `${i * 40}ms` }}
              onClick={() => handleView(item)}
            >
              {/* Score */}
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center shrink-0 font-display font-bold text-xl"
                style={{
                  background: `${scoreColor(item.analysis?.overallScore || 0)}15`,
                  border: `1px solid ${scoreColor(item.analysis?.overallScore || 0)}25`,
                  color: scoreColor(item.analysis?.overallScore || 0),
                }}
              >
                {item.analysis?.overallScore || '?'}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div
                  className="font-medium truncate"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {item.analysis?.candidateName || 'Unknown Candidate'}
                </div>
                <div className="text-xs mt-0.5 flex flex-wrap gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>
                    {item.analysis?.currentRole || 'No role detected'}
                  </span>
                  <span style={{ color: 'var(--border-strong)' }}>·</span>
                  <span style={{ color: 'var(--text-muted)' }}>
                    {item.fileName}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  {item.hasJobMatch && (
                    <span className="tag text-xs">Job Match</span>
                  )}
                  <span
                    className="text-xs font-mono"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {new Date(item.analyzedAt).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    })}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  className="p-2 rounded-lg transition-all hover:bg-white/5"
                  style={{ color: 'var(--text-muted)' }}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (confirm('Remove this analysis?')) {
                      removeFromHistory(item.id)
                    }
                  }}
                >
                  <Trash2 size={15} />
                </button>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
