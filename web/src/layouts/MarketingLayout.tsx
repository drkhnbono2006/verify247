import { Outlet, Link } from 'react-router-dom'
import { Shield } from 'lucide-react'

export function MarketingLayout() {
  return (
    <div className="min-h-screen bg-navy">
      <header className="fixed top-0 w-full z-50 border-b border-border bg-navy/80 backdrop-blur-xl">
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-text font-semibold text-lg">
            <Shield className="w-6 h-6 text-accent" />
            <span>Verify247</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/demo" className="text-text-muted hover:text-text transition-colors text-sm">
              Live Demo
            </Link>
            <Link to="/login" className="text-text-muted hover:text-text transition-colors text-sm">
              Dashboard
            </Link>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-text transition-colors text-sm"
            >
              GitHub
            </a>
            <Link
              to="/login"
              className="px-4 py-2 bg-accent hover:bg-accent-hover text-white text-sm font-medium rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </nav>
      </header>
      <main className="pt-16">
        <Outlet />
      </main>
      <footer className="border-t border-border py-12 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-text-muted text-sm">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-accent" />
            <span>Verify247 — Open Source</span>
          </div>
          <div className="flex gap-6">
            <a href="https://github.com" className="hover:text-text transition-colors">GitHub</a>
            <Link to="/demo" className="hover:text-text transition-colors">Demo</Link>
            <span>MIT License</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
