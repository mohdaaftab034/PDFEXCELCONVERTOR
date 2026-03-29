import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, FileUp, History, Settings, ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import useOutlook from '../../hooks/useOutlook'
import Tooltip from '../ui/Tooltip'
import { clsx } from 'clsx'

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Convert', icon: FileUp, path: '/convert' },
  { name: 'History', icon: History, path: '/history' },
  { name: 'Settings', icon: Settings, path: '/settings' },
]

const Sidebar = ({ isCollapsed, setIsCollapsed }) => {
  const { user, clearAuth } = useAuthStore()
  const { isConnected } = useOutlook()
  const location = useLocation()

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 64 : 240 }}
      className="relative h-screen bg-background-secondary border-r border-border-default flex flex-col transition-all duration-300 z-20 flex-shrink-0"
    >
      <div className="h-16 flex items-center px-4 border-b border-border-default overflow-hidden whitespace-nowrap">
        <div className="flex items-center text-accent-primary gap-2">
          <svg className="w-8 h-8 flex-shrink-0" viewBox="0 0 100 100">
            <defs>
              <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#4F6EF7', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#7C3AED', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <rect width="100" height="100" rx="20" fill="url(#logo-grad)" />
            <text x="50" y="65" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="45" fill="white" textAnchor="middle">DF</text>
          </svg>
          {!isCollapsed && <span className="text-xl font-display font-bold text-text-primary ml-2 tracking-tight">DocFlow</span>}
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2 overflow-hidden">
        {navItems.map((item) => {
          const isActive = location.pathname.startsWith(item.path)
          const content = (
            <Link
              key={item.name}
              to={item.path}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group relative",
                isActive ? "bg-accent-primary/10 text-accent-primary" : "text-text-secondary hover:bg-background-elevated hover:text-text-primary"
              )}
            >
              {isActive && (
                <motion.div layoutId="activeNav" className="absolute left-0 top-0 bottom-0 w-1 bg-accent-primary rounded-r-full" />
              )}
              <item.icon className={clsx("w-5 h-5 flex-shrink-0", isActive ? "text-accent-primary" : "text-text-muted group-hover:text-text-primary")} />
              
              {!isCollapsed && (
                <span className="font-medium whitespace-nowrap flex-1 flex items-center justify-between">
                  {item.name}
                  {item.name === 'Settings' && (
                    <span className={clsx("w-2 h-2 rounded-full", isConnected ? "bg-accent-success" : "bg-text-muted")} title="Outlook Status" />
                  )}
                </span>
              )}
            </Link>
          )

          return isCollapsed ? (
            <Tooltip content={item.name} key={item.name}>
              {content}
            </Tooltip>
          ) : content
        })}
      </nav>

      <div className="p-3 border-t border-border-default">
        {!isCollapsed ? (
          <div className="flex items-center gap-3 p-2 bg-background-elevated rounded-xl">
            <div className="w-10 h-10 rounded-full bg-accent-primary/20 flex items-center justify-center text-accent-primary font-bold overflow-hidden flex-shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0 pr-2">
              <p className="text-sm font-medium text-text-primary truncate">{user?.name || 'User'}</p>
              <p className="text-xs text-text-muted truncate">{user?.email || 'user@example.com'}</p>
            </div>
            <button onClick={clearAuth} className="p-1.5 text-text-muted hover:text-accent-danger hover:bg-background-primary rounded-lg transition-colors">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Tooltip content="Logout">
              <button onClick={clearAuth} className="w-10 h-10 rounded-full bg-background-elevated flex items-center justify-center text-text-muted hover:text-accent-danger hover:bg-background-primary transition-colors">
                <LogOut className="w-5 h-5" />
              </button>
            </Tooltip>
          </div>
        )}
      </div>

      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-20 bg-background-card border border-border-default rounded-full p-1 text-text-muted hover:text-text-primary z-30 shadow-sm"
      >
        {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </motion.aside>
  )
}

export default Sidebar
