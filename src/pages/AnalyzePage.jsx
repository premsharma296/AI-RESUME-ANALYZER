import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ChevronDown, ChevronUp, Sparkles, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import FileUploader from '../components/FileUploader'
import AnalysisLoader from '../components/AnalysisLoader'
import { useSettings, useAnalysisHistory } from '../hooks/useLocalStorage'
import { analyzeResume } from '../utils/claudeApi'
import { extractTextFromFile } from '../utils/fileExtractor'

export default function AnalyzePage() {
  const navigate = useNavigate()
  const { settings, updateSetting } = useSettings()
  const { addToHistory } = useAnalysisHistory()

  const [file, setFile] = useState(null)
  const [apiKey, setApiKey] = useState(settings.anthropicKey || '')
  const [showKey, setShowKey] = useState(false)
  const [jobDesc, setJobDesc] = useState('')
  const [showJobDesc, setShowJobDesc] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')

  const handleAnalyze = async () => {
    setError('')

    if (!file) {
      setError('Please upload a resume file.')
      return
    }
    if (!apiKey.trim()) {
      setError('Please enter your Anthropic API key.')
      return
    }

    // Save API key
    updateSetting('anthropicKey', apiKey.trim())
    setAnalyzing(true)

    try {
      // Extract text
      const resumeText = await extractTextFromFile(file)
      if (!resumeText.trim()) {
        throw new Error('Could not extract text from the file. Please try a different format.')
      }

      // Analyze
      const analysis = await analyzeResume(resumeText, jobDesc, apiKey.trim())

      // Save to history
      const historyEntry = {
        fileName: file.name,
        fileSize: file.size,
        analysis,
        hasJobMatch: !!jobDesc,
      }
      addToHistory(historyEntry)

      // Navigate to results
      navigate('/results', { state: { analysis, fileName: file.name } })
    } catch (err) {
      setError(err.message || 'Analysis failed. Please check your API key and try again.')
      toast.error('Analysis failed')
    } finally {
      setAnalyzing(false)
    }
  }

  if (analyzing) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <AnalysisLoader />
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      <div className="mb-8 animate-in">
        <div className="label mb-2">Step 1 of 1</div>
        <h1
          className="font-display text-3xl font-semibold mb-2"
          style={{ color: 'var(--text-primary)' }}
        >
          Analyze Resume
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Upload a resume and get an AI-powered analysis in seconds.
        </p>
      </div>

      <div className="space-y-5">
        {/* API Key */}
        <div className="card p-5 animate-in" style={{ animationDelay: '50ms' }}>
          <label className="label mb-3 block">Anthropic API Key</label>
          <div className="relative">
            <input
              type={showKey ? 'text' : 'password'}
              className="input-field pr-10"
              placeholder="sk-ant-..."
              value={apiKey}
              onChange={e => setApiKey(e.target.value)}
            />
            <button
              onClick={() => setShowKey(!showKey)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            >
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <p className="text-xs mt-2" style={{ color: 'var(--text-muted)' }}>
            Your key is stored locally and never sent to our servers.{' '}
            <a
              href="https://console.anthropic.com"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--gold)' }}
            >
              Get one free →
            </a>
          </p>
        </div>

        {/* File Upload */}
        <div className="card p-5 animate-in" style={{ animationDelay: '100ms' }}>
          <label className="label mb-3 block">Resume File</label>
          <FileUploader
            onFileSelect={setFile}
            file={file}
          />
        </div>

        {/* Job Description (optional) */}
        <div className="card animate-in" style={{ animationDelay: '150ms' }}>
          <button
            className="w-full p-5 flex items-center justify-between text-left"
            onClick={() => setShowJobDesc(!showJobDesc)}
          >
            <div>
              <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                Job Description{' '}
                <span
                  className="font-normal text-xs ml-2 px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(232,168,32,0.1)', color: 'var(--gold)' }}
                >
                  Optional
                </span>
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                Add to get a job match score and gap analysis
              </div>
            </div>
            {showJobDesc
              ? <ChevronUp size={18} style={{ color: 'var(--text-muted)' }} />
              : <ChevronDown size={18} style={{ color: 'var(--text-muted)' }} />
            }
          </button>

          {showJobDesc && (
            <div className="px-5 pb-5">
              <textarea
                className="input-field resize-none"
                rows={6}
                placeholder="Paste the job description here…"
                value={jobDesc}
                onChange={e => setJobDesc(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div
            className="flex items-start gap-3 p-4 rounded-xl text-sm animate-in"
            style={{
              background: 'rgba(200,64,64,0.08)',
              border: '1px solid rgba(200,64,64,0.2)',
              color: 'var(--crimson)',
            }}
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <div className="animate-in" style={{ animationDelay: '200ms' }}>
          <button
            className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base"
            onClick={handleAnalyze}
            disabled={!file || !apiKey.trim()}
            style={{
              opacity: !file || !apiKey.trim() ? 0.5 : 1,
              cursor: !file || !apiKey.trim() ? 'not-allowed' : 'pointer',
            }}
          >
            <Sparkles size={18} />
            Analyze with AI
          </button>
        </div>
      </div>
    </div>
  )
}
