import { twMerge } from 'tailwind-merge'

const variants = {
  default: 'bg-background-elevated text-text-secondary border-border-default',
  success: 'bg-accent-success/10 text-accent-success border-accent-success/20',
  warning: 'bg-accent-warning/10 text-accent-warning border-accent-warning/20',
  danger: 'bg-accent-danger/10 text-accent-danger border-accent-danger/20',
  info: 'bg-accent-primary/10 text-accent-primary border-accent-primary/20',
  purple: 'bg-accent-secondary/10 text-accent-secondary border-accent-secondary/20',
}

const Badge = ({ children, variant = 'default', className }) => {
  return (
    <span className={twMerge(
      'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
      variants[variant],
      className
    )}>
      {children}
    </span>
  )
}

export default Badge
