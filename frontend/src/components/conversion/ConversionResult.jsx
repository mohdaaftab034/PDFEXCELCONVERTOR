import { motion } from 'framer-motion'
import { CheckCircle2, Download, Send, Cloud } from 'lucide-react'
import Button from '../ui/Button'
import useOutlook from '../../hooks/useOutlook'

const ConversionResult = ({ job, layout = 'full', onConvertAnother, onSendMail }) => {
  const { isConnected } = useOutlook()

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-background-card border ${layout === 'full' ? 'border-accent-success/30' : 'border-border-default'} rounded-2xl p-6 md:p-8 flex flex-col items-center text-center relative overflow-hidden bg-gradient-to-b from-accent-success/5 to-transparent shadow-2xl`}
    >
      <div className="w-20 h-20 rounded-full bg-accent-success/20 flex items-center justify-center mb-6 relative">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
        >
          <CheckCircle2 className="w-10 h-10 text-accent-success" />
        </motion.div>
        <motion.div 
          className="absolute inset-0 rounded-full border border-accent-success/50"
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />
      </div>

      <h2 className="text-2xl font-display font-semibold text-text-primary mb-2">Conversion Complete!</h2>
      <p className="text-text-secondary mb-8">
        Your file <span className="font-mono text-text-primary px-1 py-0.5 bg-background-elevated rounded text-sm">{job?.filename}</span> was successfully converted.
      </p>

      {/* Stats row */}
      <div className="flex bg-background-primary/50 border border-border-default rounded-xl w-full max-w-sm mb-8 divide-x divide-border-default overflow-hidden">
        <div className="flex-1 py-3 px-2">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wider mb-1">Output Size</p>
          <p className="text-sm font-mono text-text-primary">42 KB</p>
        </div>
        <div className="flex-1 py-3 px-2">
          <p className="text-[11px] text-text-muted font-medium uppercase tracking-wider mb-1">Time</p>
          <p className="text-sm font-mono text-text-primary">4.2s</p>
        </div>
        {job?.type === 'bank2excel' && (
          <div className="flex-1 py-3 px-2">
            <p className="text-[11px] text-text-muted font-medium uppercase tracking-wider mb-1">Sheets</p>
            <p className="text-sm font-mono text-text-primary">3</p>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center w-full max-w-lg">
        <Button className="flex-1 py-3 bg-accent-success hover:bg-green-600 text-white min-w-[200px]" icon={Download}>
          Download Output File
        </Button>
        {isConnected && onSendMail && (
          <Button variant="secondary" className="flex-1 py-3 min-w-[200px]" icon={Send} onClick={() => onSendMail(job)}>
            Send via Outlook
          </Button>
        )}
        <Button variant="ghost" className="flex-1 py-3 border-border-default min-w-[200px]" icon={Cloud}>
          Save to OneDrive
        </Button>
        <div className="w-full mt-2">
          <Button variant="ghost" className="text-text-muted hover:text-text-primary" onClick={onConvertAnother}>
            Convert another file
          </Button>
        </div>
      </div>
    </motion.div>
  )
}

export default ConversionResult
