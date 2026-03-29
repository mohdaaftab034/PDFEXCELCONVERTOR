import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { FileSpreadsheet, FileText, File, Download, Send, Trash2, RotateCw, XCircle } from 'lucide-react'
import Card from '../ui/Card'
import Button from '../ui/Button'
import Tooltip from '../ui/Tooltip'
import JobStatusBadge from './JobStatusBadge'
import useOutlook from '../../hooks/useOutlook'

const formatBytes = (bytes) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

const typeConfig = {
  bank2excel: { icon: FileSpreadsheet, color: 'text-accent-success', bg: 'bg-accent-success/10', label: 'Bank → Excel' },
  pdf2word: { icon: FileText, color: 'text-accent-primary', bg: 'bg-accent-primary/10', label: 'PDF → Word' },
  pdf2pdf: { icon: File, color: 'text-text-secondary', bg: 'bg-background-elevated', label: 'Compress PDF' },
}

const JobCard = ({ job, compact = false, onSendMail }) => {
  const [expanded, setExpanded] = useState(false)
  const { isConnected } = useOutlook()
  
  const config = typeConfig[job.type] || typeConfig.pdf2pdf

  const handleDownload = (e) => {
    e.stopPropagation()
    // Trigger download
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    // Delete job
  }

  const handleSend = (e) => {
    e.stopPropagation()
    if (onSendMail && isConnected) onSendMail(job)
  }

  return (
    <Card 
      hoverEffect={!compact && job.status === 'completed'}
      className="transition-all duration-200"
      onClick={() => !compact && job.status === 'completed' && setExpanded(!expanded)}
    >
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 cursor-pointer">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${config.bg} ${config.color}`}>
          <config.icon className="w-6 h-6" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="text-sm font-medium text-text-primary truncate font-mono" title={job.filename}>
              {job.filename}
            </h4>
            <span className="text-xs px-2 py-0.5 rounded-md bg-background-elevated text-text-secondary border border-border-default whitespace-nowrap">
              {config.label}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-text-muted">
            <span>{formatDistanceToNow(new Date(job.createdAt), { addSuffix: true })}</span>
            <span>•</span>
            <span>{formatBytes(job.sizeIn)} {job.sizeOut && `→ ${formatBytes(job.sizeOut)}`}</span>
            {job.sheetCount && (
              <>
                <span>•</span>
                <span>{job.sheetCount} sheets</span>
              </>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3 sm:gap-4 mt-2 sm:mt-0 justify-between sm:justify-end border-t border-border-default pt-3 sm:border-0 sm:pt-0">
          <JobStatusBadge status={job.status} />
          
          <div className="flex items-center gap-1.5" onClick={e => e.stopPropagation()}>
            {job.status === 'completed' && (
              <>
                <Tooltip content="Download file">
                  <Button variant="ghost" size="sm" className="px-2" onClick={handleDownload}>
                    <Download className="w-4 h-4 text-text-primary" />
                  </Button>
                </Tooltip>
                {isConnected && (
                  <Tooltip content="Send via Outlook">
                    <Button variant="ghost" size="sm" className="px-2 hidden sm:flex" onClick={handleSend}>
                      <Send className="w-4 h-4 text-accent-primary" />
                    </Button>
                  </Tooltip>
                )}
              </>
            )}
            
            {job.status === 'processing' && (
              <Tooltip content="Cancel conversion">
                <Button variant="ghost" size="sm" className="px-2">
                  <XCircle className="w-4 h-4 text-text-muted hover:text-accent-danger" />
                </Button>
              </Tooltip>
            )}
            
            {job.status === 'failed' && (
              <Tooltip content="Retry conversion">
                <Button variant="ghost" size="sm" className="px-2">
                  <RotateCw className="w-4 h-4 text-text-primary" />
                </Button>
              </Tooltip>
            )}
            
            {(job.status === 'completed' || job.status === 'failed') && (
              <Tooltip content="Delete">
                <Button variant="ghost" size="sm" className="px-2" onClick={handleDelete}>
                  <Trash2 className="w-4 h-4 text-text-muted hover:text-accent-danger" />
                </Button>
              </Tooltip>
            )}
          </div>
        </div>
      </div>
      
      {!compact && (
        <AnimatePresence>
          {expanded && job.status === 'completed' && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-border-default bg-background-primary/30 px-5 relative overflow-hidden"
            >
              <div className="py-4 grid grid-cols-2 md:grid-cols-4 gap-4 pb-4">
                <div>
                  <p className="text-xs text-text-muted mb-1">Conversion Time</p>
                  <p className="text-sm font-medium text-text-primary">12.4 seconds</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">Original Size</p>
                  <p className="text-sm font-medium text-text-primary">{formatBytes(job.sizeIn)}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">New Size</p>
                  <p className="text-sm font-medium text-text-primary">{formatBytes(job.sizeOut)}</p>
                </div>
                <div>
                  <p className="text-xs text-text-muted mb-1">Pages Processed</p>
                  <p className="text-sm font-medium text-text-primary">14 pages</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </Card>
  )
}

export default JobCard
