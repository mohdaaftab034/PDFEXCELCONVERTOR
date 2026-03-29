import { useMemo, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { motion, AnimatePresence } from 'framer-motion'
import { UploadCloud, File, AlertCircle, CheckCircle2 } from 'lucide-react'
import { clsx } from 'clsx'

const DropZone = ({ onFileDrop, acceptedFile, isUploading, progress, compact = false }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles?.length > 0 && onFileDrop) {
      onFileDrop(acceptedFiles[0])
    }
  }, [onFileDrop])

  const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: 10485760, // 10MB
    multiple: false,
    disabled: isUploading || !!acceptedFile && compact
  })

  const state = useMemo(() => {
    if (isUploading) return 'uploading'
    if (isDragReject || fileRejections.length > 0) return 'error'
    if (acceptedFile) return 'complete'
    if (isDragActive) return 'active'
    return 'idle'
  }, [isDragActive, acceptedFile, isUploading, isDragReject, fileRejections])

  const errorMessage = fileRejections[0]?.errors[0]?.message

  return (
    <motion.div
      {...getRootProps()}
      animate={state === 'active' ? { scale: 1.02 } : { scale: 1 }}
      className={clsx(
        "relative w-full rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center overflow-hidden cursor-pointer",
        compact ? "h-40" : "min-h-[280px] p-10",
        state === 'idle' && "border-border-default hover:border-accent-primary hover:bg-background-elevated/50 bg-background-card",
        state === 'active' && "border-accent-primary bg-accent-primary/5",
        state === 'uploading' && "border-accent-primary/50 bg-background-card cursor-default disabled",
        state === 'complete' && "border-accent-success/50 bg-accent-success/5 cursor-default disabled",
        state === 'error' && "border-accent-danger bg-accent-danger/5"
      )}
    >
      <input {...getInputProps()} />
      
      {state === 'idle' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 rounded-2xl border-2 border-accent-primary/20 scale-[1.03] opacity-0 group-hover:opacity-100 group-hover:scale-100 transition-all pointer-events-none" />
      )}

      <AnimatePresence mode="wait">
        {state === 'idle' || state === 'active' ? (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex flex-col items-center text-center space-y-4"
          >
            <div className={clsx(
              "p-4 rounded-full bg-background-elevated transition-colors",
              state === 'active' && "bg-accent-primary/20 text-accent-primary"
            )}>
              <UploadCloud className={clsx("w-10 h-10", state === 'active' ? "text-accent-primary" : "text-text-muted")} />
            </div>
            <div>
              <p className="text-lg font-medium text-text-primary">
                {state === 'active' ? 'Drop it like it\'s hot' : 'Drop your PDF here'}
              </p>
              <p className="text-sm text-text-secondary mt-1">
                or click to browse from your computer
              </p>
            </div>
            {!compact && (
              <div className="flex gap-4 text-xs font-mono text-text-muted mt-2 border-t border-border-default pt-4">
                <span>PDF files only</span>
                <span>•</span>
                <span>Max 10MB</span>
              </div>
            )}
          </motion.div>
        ) : state === 'uploading' ? (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xs flex flex-col items-center text-center z-10"
          >
            <div className="w-12 h-12 rounded-full border-4 border-background-elevated border-t-accent-primary animate-spin mb-4" />
            <p className="text-sm font-medium text-text-primary truncate w-full px-4 mb-3">
              {acceptedFile?.name}
            </p>
            <div className="w-full bg-background-elevated rounded-full h-2 mb-2 overflow-hidden">
              <motion.div 
                className="bg-accent-primary h-2 rounded-full" 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-text-muted font-mono">{progress}% uploaded</p>
          </motion.div>
        ) : state === 'complete' && compact ? (
          <motion.div
            key="complete"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center"
          >
            <CheckCircle2 className="w-10 h-10 text-accent-success mb-2" />
            <p className="text-sm font-medium text-text-primary truncate max-w-[200px]">{acceptedFile?.name}</p>
            <p className="text-xs text-text-muted">Ready to convert</p>
          </motion.div>
        ) : state === 'error' ? (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center"
          >
            <AlertCircle className="w-10 h-10 text-accent-danger mb-3" />
            <p className="text-[15px] font-medium text-accent-danger">{errorMessage || 'Invalid file type or size'}</p>
            <button className="mt-4 px-4 py-2 bg-background-elevated rounded-lg text-sm hover:bg-border-default text-text-primary transition-colors">
              Try again
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  )
}

export default DropZone
