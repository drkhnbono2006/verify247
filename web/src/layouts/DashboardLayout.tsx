import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom'
import { Shield, LayoutDashboard, Activity, PieChart, Globe, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { to: '/dash', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/dash/feed', icon: Activity, label: 'Live Feed', end: false },
  { to: '/dash/breakdown', icon: PieChart, label: 'Breakdown', end: false },
  { to: '/dash/sites', icon: Globe, label: 'Sites', end: false },
]

export function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    navigate('/login')
    return null
  }

  return (
    <div className="min-h-screen bg-navy flex">
      <aside className="w-64 border-r border-border bg-surface flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link to="/" className="flex items-center gap-2 text-text font-semibold">
            <Shield className="w-5 h-5 text-accent" />
            <span>Verify247</span>
          </Link>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-accent/10 text-accent font-medium'
                    : 'text-text-muted hover:text-text hover:bg-surface-light'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-text-muted mb-2 truncate">{user.email}</div>
          <button
            onClick={logout}
            className="flex items-center gap-2 text-sm text-text-muted hover:text-danger transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
