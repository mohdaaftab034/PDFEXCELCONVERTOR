import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useConversion from '../../hooks/useConversion'
import useJobStatus from '../../hooks/useJobStatus'
import DropZone from '../../components/upload/DropZone'
import FilePreview from '../../components/upload/FilePreview'
import ConversionOptions from '../../components/upload/ConversionOptions'
import ConversionResult from '../../components/conversion/ConversionResult'
import Progress from '../../components/ui/Progress'
import OutlookSendModal from '../../components/outlook/OutlookSendModal'
import ErrorBoundary from '../../components/ErrorBoundary'

const ConvertPageContent = () => {
  const [file, setFile] = useState(null)
  const [activeJobId, setActiveJobId] = useState(null)
  const [showOutlookModal, setShowOutlookModal] = useState(false)
  const [jobForMail, setJobForMail] = useState(null)
  
  const { uploadFile, isUploading, uploadProgress } = useConversion()
  const { job: activeJob, isLoading: isJobLoading } = useJobStatus(activeJobId)

  const handleFileDrop = (acceptedFile) => {
    setFile(acceptedFile)
  }

  const handleRemoveFile = () => {
    setFile(null)
    setActiveJobId(null)
  }

  const handleConvert = async ({ type, viaOutlook }) => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('conversionType', type)
    
    try {
      const newJob = await uploadFile(formData)
      setActiveJobId(newJob.id)
      
      if (viaOutlook) {
        // Option to pre-open modal but wait for process, 
        // For simplicity, wait until job is 'completed' then open modal automatically
        // Handled via effect below if requested? Or just simple approach:
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleConvertAnother = () => {
    setFile(null)
    setActiveJobId(null)
  }

  const handleSendMail = (jobData) => {
    setJobForMail(jobData || activeJob)
    setShowOutlookModal(true)
  }

  // Derive UI state based on active job status
  const jobStatus = activeJob?.status || 'idle'
  const isProcessing = jobStatus === 'processing' || isUploading || (activeJobId && isJobLoading)
  const isCompleted = jobStatus === 'completed'
  const isFailed = jobStatus === 'failed'

  const getProgressLabel = () => {
    if (isUploading) return 'Uploading file...'
    if (jobStatus === 'processing') return 'Extracting data & generating Excel...'
    if (jobStatus === 'completed') return 'Done!'
    return 'Preparing...'
  }

  const getProgressValue = () => {
    if (isUploading) return uploadProgress * 0.4 // First 40% is upload
    if (jobStatus === 'processing') return 40 + (Math.random() * 50) // Fake progress 40-90%
    if (jobStatus === 'completed') return 100
    return 0
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 lg:mb-10 text-center">
        <h2 className="text-3xl font-display font-semibold text-text-primary mb-2">Convert PDF</h2>
        <p className="text-text-secondary">Upload a bank statement or document to get started</p>
      </div>

      <AnimatePresence mode="wait">
        {(!file || (!isProcessing && !isCompleted && !isFailed)) && (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <DropZone onFileDrop={handleFileDrop} acceptedFile={file} />
          </motion.div>
        )}

        {file && !isProcessing && !isCompleted && !isFailed && (
          <motion.div
            key="options"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <FilePreview file={file} onRemove={handleRemoveFile} />
            <ConversionOptions onConvert={handleConvert} isStarting={isUploading} />
          </motion.div>
        )}

        {(isProcessing || isUploading) && (
          <motion.div
            key="progress"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-background-card border border-border-default rounded-2xl p-8 md:p-12 flex flex-col items-center justify-center text-center mt-6 shadow-xl"
          >
            <div className="w-24 h-24 mb-8 relative">
              <svg className="animate-spin-slow w-full h-full text-accent-primary" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="70 180" className="opacity-20" />
                <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="4" strokeDasharray="140 80" />
                <circle cx="50" cy="50" r="25" fill="none" stroke="currentColor" strokeWidth="6" strokeDasharray="30 120" className="opacity-60" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center font-mono text-sm font-medium">
                {Math.round(getProgressValue())}%
              </div>
            </div>
            
            <h3 className="text-lg font-medium text-text-primary mb-2">Processing Document</h3>
            <p className="text-sm font-mono text-text-muted mb-6 bg-background-elevated px-3 py-1 rounded-full">{file?.name}</p>
            
            <div className="w-full max-w-md">
              <Progress value={getProgressValue()} label={getProgressLabel()} />
            </div>
          </motion.div>
        )}

        {isCompleted && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-6"
          >
            <ConversionResult 
              job={activeJob} 
              onConvertAnother={handleConvertAnother}
              onSendMail={handleSendMail}
            />
          </motion.div>
        )}

        {isFailed && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-accent-danger/10 border border-accent-danger/20 rounded-2xl p-8 text-center mt-6"
          >
            <div className="w-16 h-16 bg-accent-danger/20 rounded-full flex items-center justify-center mx-auto mb-4 text-accent-danger">
              <span className="text-2xl">⚠️</span>
            </div>
            <h3 className="text-xl font-medium text-accent-danger mb-2">Conversion Failed</h3>
            <p className="text-accent-danger/80 mb-6">{activeJob?.error || 'Document could not be processed.'}</p>
            <div className="flex justify-center gap-4">
              <button 
                className="px-6 py-2 bg-background-card border border-border-default rounded-lg font-medium hover:bg-background-elevated transition-colors"
                onClick={() => setActiveJobId(null)}
              >
                Try Again
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <OutlookSendModal 
        isOpen={showOutlookModal} 
        onClose={() => setShowOutlookModal(false)}
        job={jobForMail}
      />
    </div>
  )
}

const ConvertPage = () => (
  <ErrorBoundary>
    <ConvertPageContent />
  </ErrorBoundary>
)

export default ConvertPage
