import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react'
import { formatFileSize, validateResumeFile } from '../utils/fileExtractor'

export default function FileUploader({ onFileSelect, file, error }) {
  const [dragError, setDragError] = useState('')

  const onDrop = useCallback((accepted, rejected) => {
    setDragError('')
    if (rejected.length > 0) {
      setDragError('Invalid file. Please use PDF, DOCX, or TXT.')
      return
    }
    if (accepted.length > 0) {
      try {
        validateResumeFile(accepted[0])
        onFileSelect(accepted[0])
      } catch (e) {
        setDragError(e.message)
      }
    }
  }, [onFileSelect])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt'],
    },
    multiple: false,
  })

  const displayError = dragError || error

  if (file) {
    return (
      <div
        className="rounded-xl p-4 flex items-center gap-4 border animate-in"
        style={{
          background: 'rgba(107,143,107,0.08)',
          borderColor: 'rgba(107,143,107,0.3)',
        }}
      >
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
          style={{ background: 'rgba(107,143,107,0.15)' }}
        >
          <FileText size={18} style={{ color: 'var(--sage)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div
            className="text-sm font-medium truncate"
            style={{ color: 'var(--text-primary)' }}
          >
            {file.name}
          </div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {formatFileSize(file.size)} · {file.name.split('.').pop()?.toUpperCase()}
          </div>
        </div>
        <CheckCircle size={18} style={{ color: 'var(--sage)', shrink: 0 }} />
        <button
          onClick={() => onFileSelect(null)}
          className="p-1.5 rounded-lg transition-colors hover:bg-white/5"
          style={{ color: 'var(--text-muted)' }}
        >
          <X size={16} />
        </button>
      </div>
    )
  }

  return (
    <div>
      <div
        {...getRootProps()}
        className={`
          rounded-xl border-2 border-dashed p-10 text-center cursor-pointer
          transition-all duration-200
          ${isDragActive ? 'dropzone-active' : ''}
        `}
        style={{
          borderColor: isDragActive ? 'var(--gold)' : 'var(--border)',
          background: isDragActive ? 'rgba(232,168,32,0.04)' : 'transparent',
        }}
      >
        <input {...getInputProps()} />
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'rgba(232,168,32,0.1)', border: '1px solid rgba(232,168,32,0.2)' }}
        >
          <Upload size={24} style={{ color: 'var(--gold)' }} />
        </div>
        <div className="font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
          Drop your resume here
        </div>
        <div className="text-sm mb-4" style={{ color: 'var(--text-muted)' }}>
          or click to browse files
        </div>
        <div className="flex items-center justify-center gap-2">
          {['PDF', 'DOCX', 'TXT'].map(fmt => (
            <span key={fmt} className="tag text-xs">{fmt}</span>
          ))}
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>· Max 10MB</span>
        </div>
      </div>

      {displayError && (
        <div
          className="mt-3 flex items-center gap-2 text-sm p-3 rounded-lg"
          style={{ background: 'rgba(200,64,64,0.08)', color: 'var(--crimson)' }}
        >
          <AlertCircle size={15} />
          {displayError}
        </div>
      )}
    </div>
  )
}
