import { motion } from 'framer-motion'
import Badge from '../ui/Badge'
import { MoreHorizontal, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'

const statusConfig = {
  queued: { 
    variant: 'default', 
    label: 'Queued', 
    icon: MoreHorizontal 
  },
  processing: { 
    variant: 'info', 
    label: 'Processing', 
    icon: Loader2,
    iconClass: 'animate-spin'
  },
  completed: { 
    variant: 'success', 
    label: 'Completed', 
    icon: CheckCircle2 
  },
  failed: { 
    variant: 'danger', 
    label: 'Failed', 
    icon: AlertCircle 
  }
}

const JobStatusBadge = ({ status = 'queued' }) => {
  const config = statusConfig[status] || statusConfig.queued
  const Icon = config.icon

  return (
    <Badge variant={config.variant} className="gap-1.5 pl-1.5">
      <motion.div layout>
        <Icon className={`w-3.5 h-3.5 ${config.iconClass || ''}`} />
      </motion.div>
      <motion.span layout>{config.label}</motion.span>
    </Badge>
  )
}

export default JobStatusBadge
