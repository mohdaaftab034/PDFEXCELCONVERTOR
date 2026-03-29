import { useState } from 'react'
import Button from '../ui/Button'
import useOutlook from '../../hooks/useOutlook'

const OutlookConnectButton = ({ minimal = false }) => {
  const { isConnected, isStatusLoading, connect, disconnect, isConnecting, isDisconnecting, status } = useOutlook()
  const [isHovered, setIsHovered] = useState(false)

  if (isStatusLoading) {
    return <div className="h-10 bg-background-elevated rounded-lg w-40 animate-pulse" />
  }

  const msIcon = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" className="w-4 h-4 mr-2">
      <rect x="1" y="1" width="9" height="9" fill="#f25022"/>
      <rect x="11" y="1" width="9" height="9" fill="#7fba00"/>
      <rect x="1" y="11" width="9" height="9" fill="#00a4ef"/>
      <rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
    </svg>
  )

  if (isConnected) {
    if (minimal) {
      return (
        <span className="inline-flex items-center text-sm">
          <span className="w-2 h-2 rounded-full bg-accent-success mr-2"></span>
          Connected
        </span>
      )
    }

    return (
      <div 
        className="flex items-center justify-between p-3 border border-border-default rounded-xl block bg-background-elevated hover:bg-background-elevated/80 transition-colors"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center p-2">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 21" className="w-full h-full">
              <rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium text-text-primary">Outlook Connected</p>
              <span className="w-2 h-2 rounded-full bg-accent-success"></span>
            </div>
            <p className="text-xs text-text-muted">{status?.email || 'Authenticated Account'}</p>
          </div>
        </div>
        {isHovered ? (
          <Button variant="ghost" size="sm" onClick={() => disconnect()} isLoading={isDisconnecting} className="text-accent-danger hover:text-accent-danger hover:bg-accent-danger/10">
            Disconnect
          </Button>
        ) : (
          <Button variant="ghost" size="sm" className="pointer-events-none opacity-50">
            Active
          </Button>
        )}
      </div>
    )
  }

  return (
    <Button 
      variant="ghost" 
      onClick={() => connect()} 
      isLoading={isConnecting}
      className="border border-border-default bg-background-card hover:bg-background-elevated"
    >
      {msIcon}
      Connect Outlook
    </Button>
  )
}

export default OutlookConnectButton
