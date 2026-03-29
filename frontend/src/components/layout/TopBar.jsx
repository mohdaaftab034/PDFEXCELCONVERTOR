import { useLocation } from 'react-router-dom'
import { Bell, Search, Sun, Moon } from 'lucide-react'

const TopBar = ({ title }) => {
  const location = useLocation()
  const pathnames = location.pathname.split('/').filter((x) => x)

  const isLight = document.documentElement.classList.contains('light-theme')
  const toggleTheme = () => {
    document.documentElement.classList.toggle('light-theme')
  }

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-border-default bg-background-primary/80 backdrop-blur-md sticky top-0 z-10 w-full">
      <div className="flex items-center gap-4 flex-1">
        <div>
          <h1 className="text-lg font-display font-bold text-text-primary capitalize">{title || pathnames[0] || 'Dashboard'}</h1>
          <div className="flex items-center text-xs text-text-muted mt-0.5 capitalize">
            <span>DocFlow</span>
            {pathnames.map((name, index) => (
              <span key={name} className="flex items-center">
                <span className="mx-1">/</span>
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative hidden md:block w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input 
            type="text" 
            placeholder="Search files..." 
            className="w-full bg-background-elevated border border-border-default rounded-full py-1.5 pl-9 pr-4 text-sm text-text-primary focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary"
          />
        </div>
        
        <button onClick={toggleTheme} className="p-2 text-text-muted hover:text-text-primary bg-background-elevated rounded-full transition-colors relative">
          {isLight ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        <button className="p-2 text-text-muted hover:text-text-primary bg-background-elevated rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-accent-danger rounded-full border-2 border-background-elevated"></span>
        </button>
      </div>
    </header>
  )
}

export default TopBar
