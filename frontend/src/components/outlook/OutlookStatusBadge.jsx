import { Link } from 'react-router-dom'
import useOutlook from '../../hooks/useOutlook'

const OutlookStatusBadge = () => {
  const { isConnected, isStatusLoading } = useOutlook()

  if (isStatusLoading) {
    return <div className="w-24 h-6 bg-background-elevated animate-pulse rounded-full" />
  }

  if (isConnected) {
    return (
      <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-accent-success/10 border border-accent-success/20 text-xs font-medium text-accent-success cursor-default">
        <span className="w-1.5 h-1.5 rounded-full bg-accent-success mr-1.5 animate-pulse"></span>
        Outlook Connected
      </div>
    )
  }

  return (
    <Link to="/settings" className="inline-flex items-center px-2.5 py-1 rounded-full bg-background-elevated border border-border-default text-xs font-medium text-text-secondary hover:text-text-primary hover:border-border-default transition-colors">
      <span className="w-1.5 h-1.5 rounded-full bg-text-muted mr-1.5"></span>
      Connect Outlook
    </Link>
  )
}

export default OutlookStatusBadge
