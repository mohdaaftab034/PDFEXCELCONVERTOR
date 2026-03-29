import { FileText, X, Clock, HardDrive, FileType } from 'lucide-react'
import { motion } from 'framer-motion'

const formatBytes = (bytes, decimals = 2) => {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

const FilePreview = ({ file, onRemove }) => {
  if (!file) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-background-card border border-border-default rounded-xl p-4 flex items-center gap-4 relative mt-6"
    >
      <div className="w-12 h-12 bg-accent-primary/10 rounded-xl flex items-center justify-center text-accent-primary flex-shrink-0">
        <FileText className="w-6 h-6" />
      </div>
      
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-medium text-text-primary truncate font-mono mb-1.5" title={file.name}>
          {file.name}
        </h4>
        <div className="flex items-center gap-4 text-xs text-text-muted">
          <span className="flex items-center gap-1"><HardDrive className="w-3.5 h-3.5" /> {formatBytes(file.size)}</span>
          <span className="flex items-center gap-1"><FileType className="w-3.5 h-3.5" /> PDF Document</span>
          <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Just now</span>
        </div>
      </div>

      <button
        onClick={onRemove}
        className="p-2 text-text-muted hover:text-accent-danger hover:bg-accent-danger/10 rounded-lg transition-colors absolute top-4 right-4"
        title="Remove file"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

export default FilePreview
