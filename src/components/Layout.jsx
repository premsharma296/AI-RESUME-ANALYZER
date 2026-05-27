import React, { useState } from 'react'
import { Outlet, NavLink, useLocation } from 'react-router-dom'
import {
  FileSearch, LayoutDashboard, History,
  Settings, ChevronRight, Cpu, BookOpen, Menu, X
} from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', exact: true },
  { to: '/analyze', icon: FileSearch, label: 'Analyze Resume' },
  { to: '/history', icon: History, label: 'History' },
  { to: '/notion-setup', icon: BookOpen, label: 'Notion Setup' },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--bg-primary)' }}>
      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{
          background: 'var(--bg-secondary)',
          borderRight: '1px solid var(--border)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6" style={{ borderBottom: '1px solid var(--border)' }}>
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #e8a820, #c88f10)' }}
          >
            <Cpu size={18} className="text-ink-950" />
          </div>
          <div>
            <div className="font-display font-semibold text-base" style={{ color: 'var(--text-primary)' }}>
              ResumeIQ
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>AI Analyzer</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `
                flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm
                transition-all duration-200 group relative
                ${isActive
                  ? 'text-gold-400'
                  : 'hover:text-[var(--text-primary)]'
                }
              `}
              style={({ isActive }) => ({
                color: isActive ? 'var(--gold)' : 'var(--text-muted)',
                background: isActive ? 'rgba(232,168,32,0.08)' : 'transparent',
                border: isActive ? '1px solid rgba(232,168,32,0.15)' : '1px solid transparent',
              })}
            >
              <Icon size={17} />
              <span className="font-body">{label}</span>
              {location.pathname === to && (
                <ChevronRight size={14} className="ml-auto" style={{ color: 'var(--gold)' }} />
              )}
            </NavLink>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-6 py-5" style={{ borderTop: '1px solid var(--border)' }}>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            <div className="font-mono mb-1">v1.0.0</div>
            <div>Powered by Claude AI</div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header
          className="lg:hidden flex items-center gap-4 px-4 py-4"
          style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}
        >
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ color: 'var(--text-muted)' }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="font-display font-semibold" style={{ color: 'var(--text-primary)' }}>
            ResumeIQ
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
