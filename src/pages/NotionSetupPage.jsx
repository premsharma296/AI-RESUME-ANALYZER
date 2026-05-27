import React, { useState } from 'react'
import {
  BookOpen, CheckCircle, ExternalLink, RefreshCw,
  Eye, EyeOff, Database, Plus, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useSettings } from '../hooks/useLocalStorage'
import {
  testNotionConnection,
  searchDatabases,
  createResumeDatabase,
} from '../utils/notionApi'

const STEPS = [
  {
    n: 1,
    title: 'Create a Notion Integration',
    desc: 'Go to notion.so/my-integrations and create a new internal integration.',
    link: 'https://www.notion.so/my-integrations',
    linkLabel: 'Open Notion Integrations →',
  },
  {
    n: 2,
    title: 'Copy Integration Token',
    desc: 'After creating the integration, copy the "Internal Integration Token" (starts with "secret_").',
  },
  {
    n: 3,
    title: 'Share a Page with Integration',
    desc: 'Open a Notion page, click "..." → "Add connections" → select your integration. We\'ll create the database there.',
  },
]

export default function NotionSetupPage() {
  const { settings, updateSetting } = useSettings()
  const [token, setToken] = useState(settings.notionToken || '')
  const [showToken, setShowToken] = useState(false)
  const [testing, setTesting] = useState(false)
  const [connected, setConnected] = useState(!!settings.notionToken)
  const [databases, setDatabases] = useState([])
  const [loadingDBs, setLoadingDBs] = useState(false)
  const [creatingDB, setCreatingDB] = useState(false)
  const [error, setError] = useState('')

  const handleTest = async () => {
    setError('')
    setTesting(true)
    try {
      await testNotionConnection(token)
      updateSetting('notionToken', token)
      setConnected(true)
      toast.success('Connected to Notion!')
      await loadDatabases(token)
    } catch (err) {
      setError(err.message || 'Connection failed. Check your token.')
      setConnected(false)
    } finally {
      setTesting(false)
    }
  }

  const loadDatabases = async (tkn) => {
    setLoadingDBs(true)
    try {
      const dbs = await searchDatabases(tkn || token)
      setDatabases(dbs)
    } catch {
      // Silently fail
    } finally {
      setLoadingDBs(false)
    }
  }

  const handleSelectDatabase = (db) => {
    updateSetting('notionDatabaseId', db.id)
    updateSetting('notionDatabaseName', db.title?.[0]?.plain_text || 'Notion DB')
    toast.success(`Selected: ${db.title?.[0]?.plain_text || 'Database'}`)
  }

  const handleCreateDatabase = async () => {
    setError('')
    const pageId = prompt(
      'Enter the Notion Page ID where you want to create the database.\n\n' +
      'You can find the Page ID in the page URL:\n' +
      'notion.so/Your-Page-Name-[PAGE_ID_HERE]'
    )
    if (!pageId) return

    setCreatingDB(true)
    try {
      const db = await createResumeDatabase(token, pageId.replace(/-/g, ''))
      updateSetting('notionDatabaseId', db.id)
      updateSetting('notionDatabaseName', 'Resume Analyses')
      toast.success('Database created successfully!')
      await loadDatabases()
    } catch (err) {
      setError(err.message || 'Failed to create database')
    } finally {
      setCreatingDB(false)
    }
  }

  const isConfigured = settings.notionToken && settings.notionDatabaseId

  return (
    <div className="p-6 lg:p-10 max-w-2xl mx-auto">
      <div className="mb-8 animate-in">
        <div className="label mb-2">Integration</div>
        <h1
          className="font-display text-3xl font-semibold mb-2"
          style={{ color: 'var(--text-primary)' }}
        >
          Notion Setup
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          Connect to Notion to automatically save all resume analyses to your workspace.
        </p>
      </div>

      {/* Status banner */}
      {isConfigured && (
        <div
          className="card p-4 mb-6 flex items-center gap-3 animate-in"
          style={{
            borderColor: 'rgba(107,143,107,0.3)',
            background: 'rgba(107,143,107,0.06)',
          }}
        >
          <CheckCircle size={18} style={{ color: 'var(--sage)' }} />
          <div className="flex-1">
            <div className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Notion Connected
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Saving to: {settings.notionDatabaseName || 'Database configured'}
            </div>
          </div>
        </div>
      )}

      {/* Setup steps */}
      <div className="space-y-3 mb-6">
        {STEPS.map((step) => (
          <div
            key={step.n}
            className="card p-5 animate-in"
            style={{ animationDelay: `${step.n * 50}ms` }}
          >
            <div className="flex items-start gap-4">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-mono font-bold mt-0.5"
                style={{ background: 'rgba(232,168,32,0.15)', color: 'var(--gold)' }}
              >
                {step.n}
              </div>
              <div className="flex-1">
                <div className="font-medium text-sm mb-1" style={{ color: 'var(--text-primary)' }}>
                  {step.title}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {step.desc}
                </p>
                {step.link && (
                  <a
                    href={step.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs mt-2"
                    style={{ color: 'var(--gold)' }}
                  >
                    {step.linkLabel} <ExternalLink size={11} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Token input */}
      <div
        className="card p-5 mb-5 animate-in"
        style={{ animationDelay: '200ms' }}
      >
        <label className="label mb-3 block">Integration Token</label>
        <div className="relative mb-3">
          <input
            type={showToken ? 'text' : 'password'}
            className="input-field pr-10"
            placeholder="secret_..."
            value={token}
            onChange={e => {
              setToken(e.target.value)
              setConnected(false)
            }}
          />
          <button
            onClick={() => setShowToken(!showToken)}
            className="absolute right-3 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-muted)' }}
          >
            {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        <div className="flex gap-2">
          <button
            className="btn-primary flex items-center gap-2 text-sm py-2.5 px-4"
            onClick={handleTest}
            disabled={testing || !token.trim()}
            style={{ opacity: !token.trim() ? 0.5 : 1 }}
          >
            {testing ? (
              <><RefreshCw size={14} className="animate-spin" /> Testing…</>
            ) : (
              <><CheckCircle size={14} /> Test Connection</>
            )}
          </button>

          {connected && (
            <button
              className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4"
              onClick={() => loadDatabases()}
              disabled={loadingDBs}
            >
              <RefreshCw size={14} className={loadingDBs ? 'animate-spin' : ''} />
              Refresh Databases
            </button>
          )}
        </div>
      </div>

      {/* Database selection */}
      {connected && (
        <div
          className="card p-5 animate-in"
          style={{ animationDelay: '250ms' }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <label className="label block mb-0.5">Select Database</label>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Choose an existing database or create a new one
              </p>
            </div>
            <button
              className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
              onClick={handleCreateDatabase}
              disabled={creatingDB}
            >
              {creatingDB
                ? <RefreshCw size={13} className="animate-spin" />
                : <Plus size={13} />
              }
              Create New
            </button>
          </div>

          {loadingDBs ? (
            <div className="flex items-center gap-2 text-sm" style={{ color: 'var(--text-muted)' }}>
              <RefreshCw size={14} className="animate-spin" /> Loading databases…
            </div>
          ) : databases.length === 0 ? (
            <div
              className="text-center py-6 rounded-lg"
              style={{ background: 'var(--bg-secondary)', border: '1px dashed var(--border)' }}
            >
              <Database size={24} className="mx-auto mb-2" style={{ color: 'var(--text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                No databases found. Make sure you've shared pages with your integration.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {databases.map(db => {
                const name = db.title?.[0]?.plain_text || 'Untitled'
                const isSelected = settings.notionDatabaseId === db.id
                return (
                  <button
                    key={db.id}
                    onClick={() => handleSelectDatabase(db)}
                    className="w-full text-left p-3 rounded-lg transition-all"
                    style={{
                      background: isSelected ? 'rgba(232,168,32,0.08)' : 'var(--bg-secondary)',
                      border: `1px solid ${isSelected ? 'rgba(232,168,32,0.25)' : 'var(--border)'}`,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <Database size={15} style={{ color: isSelected ? 'var(--gold)' : 'var(--text-muted)' }} />
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>{name}</span>
                      {isSelected && (
                        <CheckCircle size={14} className="ml-auto" style={{ color: 'var(--sage)' }} />
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && (
        <div
          className="mt-4 flex items-start gap-3 p-4 rounded-xl text-sm animate-in"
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
    </div>
  )
}
