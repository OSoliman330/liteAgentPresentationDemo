import { NavLink } from 'react-router-dom'
import { Zap, Network, Database, Sliders } from 'lucide-react'

const navItems = [
  { to: '/demo', label: 'Live Demo', icon: Zap },
  { to: '/architecture', label: 'Architecture', icon: Network },
  { to: '/knowledge', label: 'Knowledge Hub', icon: Database },
  { to: '/customization', label: 'Customization', icon: Sliders },
]

export default function Navigation() {
  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-3 bg-slate-900/95 backdrop-blur-md border-b border-slate-700/60"
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div className="relative w-8 h-8">
          <div className="absolute inset-0 rounded-full bg-blue-500 opacity-20 animate-ping" />
          <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center glow-blue">
            <Zap className="w-4 h-4 text-white" />
          </div>
        </div>
        <div>
          <div className="text-sm font-bold text-white leading-tight">AutoAgent</div>
          <div className="text-xs text-blue-400 leading-tight">Lighting Division</div>
        </div>
      </div>

      {/* Nav Links */}
      <div className="flex items-center gap-1" role="menubar">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            role="menuitem"
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40 glow-blue'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
              }`
            }
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>

      {/* Status badge */}
      <div className="flex items-center gap-2 text-xs text-slate-500">
        <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" aria-hidden="true" />
        <span>System Online</span>
      </div>
    </nav>
  )
}
