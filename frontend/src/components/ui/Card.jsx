import { motion } from 'framer-motion'
import { twMerge } from 'tailwind-merge'

const Card = ({ children, className, hoverEffect = false, ...props }) => {
  const Component = hoverEffect ? motion.div : 'div'
  const motionProps = hoverEffect ? {
    whileHover: { y: -4, transition: { duration: 0.2 } }
  } : {}

  return (
    <Component
      className={twMerge(
        'bg-background-card backdrop-blur-xl border border-border-subtle rounded-xl overflow-hidden',
        className
      )}
      {...motionProps}
      {...props}
    >
      {children}
    </Component>
  )
}

export default Card
