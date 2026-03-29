import { motion } from 'framer-motion'
import JobCard from './JobCard'
import { FileUp } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../ui/Card'

const JobList = ({ jobs, isLoading, onSendMail, compact = false }) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4 sm:p-5 flex items-center gap-4 animate-pulse">
            <div className="w-12 h-12 bg-border-subtle rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-border-subtle rounded w-1/3" />
              <div className="h-3 bg-border-subtle rounded w-1/4" />
            </div>
            <div className="w-24 h-6 bg-border-subtle rounded-full hidden sm:block" />
          </Card>
        ))}
      </div>
    )
  }

  if (!jobs || jobs.length === 0) {
    return (
      <div className="text-center py-16 px-4 bg-background-elevated/30 border border-border-dashed border-border-default rounded-2xl flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-background-card rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-border-default">
          <FileUp className="w-8 h-8 text-text-muted" />
        </div>
        <h3 className="text-lg font-medium text-text-primary mb-2">No conversions yet</h3>
        <p className="text-text-secondary max-w-sm mb-6 text-sm">
          Upload your first PDF document to see it appear in your history and start managing your converted files.
        </p>
        <Link to="/convert" className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm bg-accent-primary text-white font-medium hover:bg-blue-600 transition-colors">
          Convert a file now
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-3 relative">
      <motion.div initial="hidden" animate="show" variants={{
        hidden: { opacity: 0 },
        show: {
          opacity: 1,
          transition: { staggerChildren: 0.1 }
        }
      }}>
        {jobs.map((job) => (
          <motion.div key={job.id} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} className="mb-3">
            <JobCard job={job} compact={compact} onSendMail={onSendMail} />
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export default JobList
