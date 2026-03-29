import { motion } from 'framer-motion'

const Progress = ({ value = 0, label, color = 'bg-accent-primary' }) => {
  const percentage = Math.min(Math.max(value, 0), 100)

  return (
    <div className="w-full">
      {label && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-sm font-medium text-text-secondary">{label}</span>
          <span className="text-sm font-medium text-text-secondary">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className="h-2 w-full bg-background-elevated rounded-full overflow-hidden">
        <motion.div
          className={`h-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}

export default Progress
