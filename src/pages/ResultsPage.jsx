import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, BookOpen, Download, ChevronDown, ChevronUp,
  CheckCircle, XCircle, AlertTriangle, Briefcase, GraduationCap,
  Wrench, Target, TrendingUp, Send
} from 'lucide-react'
import toast from 'react-hot-toast'
import ScoreRing from '../components/ScoreRing'
import ScoreBar from '../components/ScoreBar'
import { useSettings } from '../hooks/useLocalStorage'
import { saveToNotion } from '../utils/notionApi'

export default function ResultsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { analysis, fileName } = location.state || {}

  const [savingToNotion, setSavingToNotion] = useState(false)
  const [savedToNotion, setSavedToNotion] = useState(false)
  const [expandedSection, setExpandedSection] = useState('improvements')

  if (!analysis) {
    return (
      <div className="p-10 text-center">
        <p style={{ color: 'var(--text-muted)' }}>No analysis data found.</p>
        <button
          className="btn-primary mt-4"
          onClick={() => navigate('/analyze')}
        >
          Go Back
        </button>
      </div>
    )
  }

  const handleSaveToNotion = async () => {
    if (!settings.notionToken || !settings.notionDatabaseId) {
      toast.error('Notion not configured. Go to Notion Setup.')
      navigate('/notion-setup')
      return
    }

    setSavingToNotion(true)
    try {
      await saveToNotion(settings.notionToken, settings.notionDatabaseId, analysis)
      setSavedToNotion(true)
      toast.success('Saved to Notion successfully!')
    } catch (err) {
      toast.error(err.message || 'Failed to save to Notion')
    } finally {
      setSavingToNotion(false)
    }
  }

  const handleDownload = () => {
    const content = generateReport(analysis, fileName)
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resume-analysis-${Date.now()}.md`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Report downloaded!')
  }

  const scoreColor = (s) =>
    s >= 80 ? 'var(--sage)' :
    s >= 60 ? 'var(--gold)' :
    s >= 40 ? '#e08030' : 'var(--crimson)'

  const toggleSection = (s) =>
    setExpandedSection(prev => prev === s ? null : s)

  return (
    <div className="p-6 lg:p-10 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8 animate-in">
        <div>
          <button
            onClick={() => navigate('/analyze')}
            className="flex items-center gap-1.5 text-sm mb-3 transition-colors"
            style={{ color: 'var(--text-muted)' }}
          >
            <ArrowLeft size={15} /> New Analysis
          </button>
          <h1
            className="font-display text-3xl font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {analysis.candidateName || 'Resume Analysis'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
            {analysis.currentRole || 'Role not detected'} · {analysis.totalExperience || ''}
          </p>
        </div>

        <div className="flex gap-2">
          <button
            className="btn-secondary flex items-center gap-2 text-sm py-2 px-4"
            onClick={handleDownload}
          >
            <Download size={15} />
            Download
          </button>
          <button
            className={`flex items-center gap-2 text-sm py-2 px-4 rounded-lg font-medium transition-all ${
              savedToNotion ? 'opacity-60 cursor-default' : ''
            }`}
            onClick={handleSaveToNotion}
            disabled={savingToNotion || savedToNotion}
            style={{
              background: savedToNotion
                ? 'rgba(107,143,107,0.2)'
                : 'rgba(255,255,255,0.06)',
              border: '1px solid ' + (savedToNotion ? 'rgba(107,143,107,0.3)' : 'var(--border-strong)'),
              color: savedToNotion ? 'var(--sage)' : 'var(--text-secondary)',
            }}
          >
            {savedToNotion
              ? <><CheckCircle size={15} /> Saved</>
              : savingToNotion
              ? <><span className="dot-loader"><span/><span/><span/></span> Saving…</>
              : <><BookOpen size={15} /> Save to Notion</>
            }
          </button>
        </div>
      </div>

      {/* Score overview */}
      <div
        className="card p-6 mb-6 animate-in"
        style={{ animationDelay: '50ms' }}
      >
        <div className="flex flex-wrap items-center gap-8">
          <ScoreRing score={analysis.overallScore || 0} size={110} />

          <div className="flex-1 min-w-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <ScoreBar label="Content Quality" score={analysis.scores?.content || 0} delay={100} />
              <ScoreBar label="ATS Compatibility" score={analysis.scores?.atsCompatibility || 0} delay={200} />
              <ScoreBar label="Keyword Density" score={analysis.scores?.keywords || 0} delay={300} />
              <ScoreBar label="Impact & Achievements" score={analysis.scores?.impact || 0} delay={400} />
              <ScoreBar label="Formatting" score={analysis.scores?.formatting || 0} delay={500} />
            </div>
          </div>
        </div>

        {analysis.summary && (
          <>
            <hr className="divider" />
            <p
              className="text-sm leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              {analysis.summary}
            </p>
          </>
        )}

        {analysis.verdict && (
          <div
            className="mt-4 px-4 py-3 rounded-lg text-sm"
            style={{
              background: 'rgba(232,168,32,0.07)',
              border: '1px solid rgba(232,168,32,0.15)',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ color: 'var(--gold)' }}>Verdict: </span>
            {analysis.verdict}
          </div>
        )}
      </div>

      {/* Job Match (if available) */}
      {analysis.jobMatch && (
        <div
          className="card p-5 mb-6 animate-in"
          style={{ animationDelay: '100ms' }}
        >
          <div className="flex items-center gap-3 mb-4">
            <Target size={18} style={{ color: 'var(--gold)' }} />
            <h2 className="section-title text-base">Job Match Analysis</h2>
            <span
              className="font-display font-bold text-2xl ml-auto"
              style={{ color: scoreColor(analysis.jobMatch.score) }}
            >
              {analysis.jobMatch.score}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {analysis.jobMatch.matchedSkills?.length > 0 && (
              <div>
                <div className="label mb-2">✓ Matched Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.jobMatch.matchedSkills.slice(0, 8).map(s => (
                    <span key={s} className="tag-green tag">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {analysis.jobMatch.gapSkills?.length > 0 && (
              <div>
                <div className="label mb-2">✗ Missing Skills</div>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.jobMatch.gapSkills.slice(0, 8).map(s => (
                    <span key={s} className="tag-red tag">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {analysis.jobMatch.recommendation && (
            <p
              className="text-sm mt-4"
              style={{ color: 'var(--text-secondary)' }}
            >
              {analysis.jobMatch.recommendation}
            </p>
          )}
        </div>
      )}

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Strengths */}
        <div
          className="card p-5 animate-in"
          style={{ animationDelay: '150ms' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={17} style={{ color: 'var(--sage)' }} />
            <h2 className="section-title text-base">Strengths</h2>
          </div>
          <div className="space-y-2">
            {(analysis.strengths || []).map((s, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <CheckCircle size={15} className="mt-0.5 shrink-0" style={{ color: 'var(--sage)' }} />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{s}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Weaknesses */}
        <div
          className="card p-5 animate-in"
          style={{ animationDelay: '200ms' }}
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle size={17} style={{ color: 'var(--gold)' }} />
            <h2 className="section-title text-base">Areas to Improve</h2>
          </div>
          <div className="space-y-2">
            {(analysis.weaknesses || []).map((w, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <XCircle size={15} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{w}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Improvements */}
      <AccordionSection
        id="improvements"
        icon={<Wrench size={17} style={{ color: 'var(--gold)' }} />}
        title="Actionable Improvements"
        expanded={expandedSection === 'improvements'}
        onToggle={() => toggleSection('improvements')}
        delay={250}
      >
        <div className="space-y-3">
          {(analysis.improvements || []).map((imp, i) => (
            <div
              key={i}
              className="p-4 rounded-lg"
              style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
            >
              <div className="flex items-start gap-3 mb-2">
                <span
                  className="px-2 py-0.5 rounded text-xs font-mono uppercase tracking-wide shrink-0"
                  style={{
                    background:
                      imp.priority === 'high' ? 'rgba(200,64,64,0.12)' :
                      imp.priority === 'medium' ? 'rgba(232,168,32,0.12)' : 'rgba(107,143,107,0.12)',
                    color:
                      imp.priority === 'high' ? 'var(--crimson)' :
                      imp.priority === 'medium' ? 'var(--gold)' : 'var(--sage)',
                  }}
                >
                  {imp.priority}
                </span>
                <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                  {imp.category}
                </div>
              </div>
              <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                {imp.suggestion}
              </p>
              {imp.example && (
                <div
                  className="text-xs p-2.5 rounded"
                  style={{
                    background: 'rgba(232,168,32,0.05)',
                    border: '1px solid rgba(232,168,32,0.1)',
                    color: 'var(--text-muted)',
                    fontFamily: '"DM Sans", sans-serif',
                  }}
                >
                  💡 {imp.example}
                </div>
              )}
            </div>
          ))}
        </div>
      </AccordionSection>

      {/* Skills */}
      <AccordionSection
        id="skills"
        icon={<Wrench size={17} style={{ color: 'var(--sage)' }} />}
        title="Skills Analysis"
        expanded={expandedSection === 'skills'}
        onToggle={() => toggleSection('skills')}
        delay={300}
      >
        <div className="space-y-4">
          {analysis.skills?.technical?.length > 0 && (
            <div>
              <div className="label mb-2.5">Technical Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.skills.technical.map(s => (
                  <span key={s} className="tag">{s}</span>
                ))}
              </div>
            </div>
          )}
          {analysis.skills?.soft?.length > 0 && (
            <div>
              <div className="label mb-2.5">Soft Skills</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.skills.soft.map(s => (
                  <span key={s} className="tag-green tag">{s}</span>
                ))}
              </div>
            </div>
          )}
          {analysis.skills?.missing?.length > 0 && (
            <div>
              <div className="label mb-2.5">Recommended Additions</div>
              <div className="flex flex-wrap gap-1.5">
                {analysis.skills.missing.map(s => (
                  <span key={s} className="tag-red tag">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </AccordionSection>

      {/* Experience */}
      {analysis.experience?.length > 0 && (
        <AccordionSection
          id="experience"
          icon={<Briefcase size={17} style={{ color: '#8b6fc8' }} />}
          title="Work Experience"
          expanded={expandedSection === 'experience'}
          onToggle={() => toggleSection('experience')}
          delay={350}
        >
          <div className="space-y-4">
            {analysis.experience.map((exp, i) => (
              <div
                key={i}
                className="p-4 rounded-lg"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                      {exp.role}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {exp.company}
                    </div>
                  </div>
                  <span
                    className="text-xs font-mono shrink-0"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    {exp.duration}
                  </span>
                </div>
                {exp.highlights?.length > 0 && (
                  <ul className="space-y-1 mt-2">
                    {exp.highlights.slice(0, 3).map((h, j) => (
                      <li key={j} className="text-xs flex gap-2" style={{ color: 'var(--text-secondary)' }}>
                        <span style={{ color: 'var(--gold)' }}>·</span>
                        {h}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </AccordionSection>
      )}

      {/* Education */}
      {analysis.education?.length > 0 && (
        <AccordionSection
          id="education"
          icon={<GraduationCap size={17} style={{ color: 'var(--gold)' }} />}
          title="Education"
          expanded={expandedSection === 'education'}
          onToggle={() => toggleSection('education')}
          delay={400}
        >
          <div className="space-y-3">
            {analysis.education.map((edu, i) => (
              <div
                key={i}
                className="p-4 rounded-lg flex items-start gap-3"
                style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(232,168,32,0.1)' }}
                >
                  <GraduationCap size={14} style={{ color: 'var(--gold)' }} />
                </div>
                <div>
                  <div className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    {edu.degree} {edu.field ? `in ${edu.field}` : ''}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {edu.institution} {edu.year ? `· ${edu.year}` : ''}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>
      )}

      {/* ATS Warnings */}
      {analysis.atsWarnings?.length > 0 && (
        <div
          className="card p-5 mt-6 animate-in"
          style={{ animationDelay: '450ms', borderColor: 'rgba(200,64,64,0.2)' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={17} style={{ color: 'var(--crimson)' }} />
            <h2 className="section-title text-base">ATS Warnings</h2>
          </div>
          <div className="space-y-2">
            {analysis.atsWarnings.map((w, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <XCircle size={14} className="mt-0.5 shrink-0" style={{ color: 'var(--crimson)' }} />
                <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{w}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function AccordionSection({ id, icon, title, children, expanded, onToggle, delay = 0 }) {
  return (
    <div
      className="card mb-4 overflow-hidden animate-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <button
        className="w-full flex items-center justify-between p-5 text-left"
        onClick={onToggle}
      >
        <div className="flex items-center gap-2.5">
          {icon}
          <span className="section-title text-base">{title}</span>
        </div>
        {expanded
          ? <ChevronUp size={16} style={{ color: 'var(--text-muted)' }} />
          : <ChevronDown size={16} style={{ color: 'var(--text-muted)' }} />
        }
      </button>
      {expanded && (
        <div className="px-5 pb-5">
          <hr className="divider mt-0 mb-4" />
          {children}
        </div>
      )}
    </div>
  )
}

function generateReport(analysis, fileName) {
  return `# Resume Analysis Report
**File:** ${fileName || 'Unknown'}
**Date:** ${new Date().toLocaleDateString()}
**Candidate:** ${analysis.candidateName || 'Unknown'}

## Overall Score: ${analysis.overallScore}/100

${analysis.summary || ''}

## Score Breakdown
- Content Quality: ${analysis.scores?.content || 0}/100
- ATS Compatibility: ${analysis.scores?.atsCompatibility || 0}/100
- Keywords: ${analysis.scores?.keywords || 0}/100
- Impact: ${analysis.scores?.impact || 0}/100
- Formatting: ${analysis.scores?.formatting || 0}/100

## Strengths
${(analysis.strengths || []).map(s => `- ${s}`).join('\n')}

## Areas to Improve
${(analysis.weaknesses || []).map(w => `- ${w}`).join('\n')}

## Improvements
${(analysis.improvements || []).map(i =>
  `### [${i.priority?.toUpperCase()}] ${i.category}\n${i.suggestion}\n${i.example ? `*Example: ${i.example}*` : ''}`
).join('\n\n')}

## Technical Skills
${(analysis.skills?.technical || []).join(', ')}

## ATS Warnings
${(analysis.atsWarnings || []).map(w => `⚠️ ${w}`).join('\n')}

---
*Generated by ResumeIQ powered by Claude AI*
`
}
