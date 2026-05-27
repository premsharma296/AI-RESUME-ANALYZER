import { useState, useEffect } from 'react'

export function useLocalStorage(key, defaultValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored ? JSON.parse(stored) : defaultValue
    } catch {
      return defaultValue
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Ignore storage errors
    }
  }, [key, value])

  return [value, setValue]
}

export function useSettings() {
  const [settings, setSettings] = useLocalStorage('resumeiq_settings', {
    anthropicKey: '',
    notionToken: '',
    notionDatabaseId: '',
    notionDatabaseName: '',
  })

  const updateSetting = (key, val) =>
    setSettings(prev => ({ ...prev, [key]: val }))

  return { settings, setSettings, updateSetting }
}

export function useAnalysisHistory() {
  const [history, setHistory] = useLocalStorage('resumeiq_history', [])

  const addToHistory = (entry) => {
    setHistory(prev => [
      {
        ...entry,
        id: Date.now().toString(),
        analyzedAt: new Date().toISOString(),
      },
      ...prev.slice(0, 49), // Keep last 50
    ])
  }

  const removeFromHistory = (id) => {
    setHistory(prev => prev.filter(h => h.id !== id))
  }

  const clearHistory = () => setHistory([])

  return { history, addToHistory, removeFromHistory, clearHistory }
}
